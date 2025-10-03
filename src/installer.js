const { exec, spawn } = require('child_process');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { promisify } = require('util');
const logger = require('./logger');

const execAsync = promisify(exec);

/**
 * Get the Windows default app installation directory
 * @returns {string} Installation directory path
 */
function getInstallationDirectory() {
  if (process.platform === 'win32') {
    try {
      // Try to read from Windows registry
      const { execSync } = require('child_process');
      const result = execSync(
        'reg query "HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\StorageSense\\Parameters\\StoragePolicy" /v 01 2>nul',
        { encoding: 'utf8' }
      );

      // Parse registry output for custom app install location
      const match = result.match(/01\s+REG_SZ\s+(.+)/);
      if (match && match[1]) {
        return match[1].trim();
      }
    } catch (error) {
      // Registry key not found or error reading, use default
      logger.debug('Using default installation directory');
    }

    return process.env.ProgramFiles || 'C:\\Program Files';
  } else if (process.platform === 'darwin') {
    return '/Applications';
  } else {
    return '/opt';
  }
}

/**
 * Get the downloads directory
 * @returns {string} Downloads directory path
 */
function getDownloadsDirectory() {
  if (process.platform === 'win32') {
    return path.join(os.homedir(), 'Downloads', 'MultClient');
  } else {
    return path.join(os.homedir(), 'Downloads', 'MultClient');
  }
}

/**
 * Ensure directory exists
 * @param {string} dirPath - Directory path
 */
function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Download a file with progress tracking
 * @param {string} url - URL to download from
 * @param {string} destinationPath - Where to save the file
 * @param {Function} onProgress - Progress callback (0-100)
 * @returns {Promise<string>} Path to downloaded file
 */
async function downloadFile(url, destinationPath, onProgress) {
  ensureDirectoryExists(path.dirname(destinationPath));

  const response = await axios({
    method: 'GET',
    url: url,
    responseType: 'stream',
    onDownloadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 50) / progressEvent.total);
        onProgress(percentCompleted); // 0-50% for download
      }
    }
  });

  const writer = fs.createWriteStream(destinationPath);
  response.data.pipe(writer);

  return new Promise((resolve, reject) => {
    writer.on('finish', () => {
      onProgress(50); // Download complete
      resolve(destinationPath);
    });
    writer.on('error', reject);
  });
}

/**
 * Install MSI file
 * @param {string} filePath - Path to MSI file
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<void>}
 */
async function installMSI(filePath, onProgress) {
  return new Promise((resolve, reject) => {
    onProgress(60);

    const msiexec = spawn('msiexec', [
      '/i',
      filePath,
      '/qn',
      '/norestart',
      '/passive'
    ], {
      windowsHide: true
    });

    let progressInterval = setInterval(() => {
      // Simulate progress from 60-95%
      const currentProgress = 60 + Math.random() * 35;
      onProgress(Math.round(currentProgress));
    }, 1000);

    msiexec.on('close', (code) => {
      clearInterval(progressInterval);
      if (code === 0) {
        onProgress(100);
        resolve();
      } else {
        reject(new Error(`MSI installation failed with code ${code}`));
      }
    });

    msiexec.on('error', (error) => {
      clearInterval(progressInterval);
      reject(error);
    });
  });
}

/**
 * Install EXE file
 * @param {string} filePath - Path to EXE file
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<void>}
 */
async function installEXE(filePath, onProgress) {
  return new Promise((resolve, reject) => {
    onProgress(60);

    const installer = spawn(filePath, ['/S', '/v/qn'], {
      windowsHide: true
    });

    let progressInterval = setInterval(() => {
      // Simulate progress from 60-95%
      const currentProgress = 60 + Math.random() * 35;
      onProgress(Math.round(currentProgress));
    }, 1000);

    installer.on('close', (code) => {
      clearInterval(progressInterval);
      if (code === 0) {
        onProgress(100);
        resolve();
      } else {
        reject(new Error(`EXE installation failed with code ${code}`));
      }
    });

    installer.on('error', (error) => {
      clearInterval(progressInterval);
      reject(error);
    });
  });
}

/**
 * Install via Winget
 * @param {string} packageId - Winget package ID
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<void>}
 */
async function installWinget(packageId, onProgress) {
  return new Promise((resolve, reject) => {
    onProgress(20);

    const winget = spawn('winget', [
      'install',
      '-e',
      '--id',
      packageId,
      '--accept-package-agreements',
      '--accept-source-agreements',
      '--silent'
    ], {
      windowsHide: true
    });

    let output = '';
    let errorOutput = '';
    let progressValue = 20;

    winget.stdout.on('data', (data) => {
      const text = data.toString();
      output += text;
      logger.debug('Winget output', { output: text });

      // Parse winget output for progress if available
      progressValue = Math.min(progressValue + 5, 90);
      onProgress(progressValue);
    });

    winget.stderr.on('data', (data) => {
      errorOutput += data.toString();
      logger.debug('Winget stderr', { error: data.toString() });
    });

    winget.on('close', (code) => {
      // Check if already installed (winget returns code -1978335189 or contains specific text)
      const alreadyInstalled = output.includes('already installed') ||
                                output.includes('No applicable update found') ||
                                errorOutput.includes('already installed');

      if (code === 0 || alreadyInstalled) {
        onProgress(100);
        resolve();
      } else {
        const error = new Error(`Winget installation failed with code ${code}`);
        if (alreadyInstalled) {
          error.message = 'Package already installed';
        }
        reject(error);
      }
    });

    winget.on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * Install via Microsoft Store
 * @param {string} appId - Microsoft Store app ID
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<void>}
 */
async function installMicrosoftStore(appId, onProgress) {
  // Use winget for Microsoft Store apps
  return installWinget(appId, onProgress);
}

/**
 * Main install function
 * @param {string} installId - Installation ID
 * @param {Object} programInfo - Program information {Name, Type, Link}
 * @param {Function} onProgress - Progress callback (0-100)
 * @returns {Promise<void>}
 */
async function installProgram(installId, programInfo, onProgress) {
  const { Name, Type, Link } = programInfo;
  const downloadsDir = getDownloadsDirectory();

  onProgress(0);

  try {
    switch (Type.toLowerCase()) {
      case 'msi': {
        const fileName = path.basename(Link) || `${Name}.msi`;
        const filePath = path.join(downloadsDir, fileName);

        await downloadFile(Link, filePath, onProgress);
        await installMSI(filePath, onProgress);

        // Cleanup downloaded file
        try {
          fs.unlinkSync(filePath);
        } catch (e) {
          logger.error('Could not delete temporary file', { error: e.message });
        }
        break;
      }

      case 'exe': {
        const fileName = path.basename(Link) || `${Name}.exe`;
        const filePath = path.join(downloadsDir, fileName);

        await downloadFile(Link, filePath, onProgress);
        await installEXE(filePath, onProgress);

        // Cleanup downloaded file
        try {
          fs.unlinkSync(filePath);
        } catch (e) {
          logger.error('Could not delete temporary file', { error: e.message });
        }
        break;
      }

      case 'winget':
        await installWinget(Link, onProgress);
        break;

      case 'mss':
        await installMicrosoftStore(Link, onProgress);
        break;

      default:
        throw new Error(`Unsupported installation type: ${Type}`);
    }

    onProgress(100);
  } catch (error) {
    logger.error(`Installation error for ${Name}`, { error: error.message });
    // Check if it's "already installed" error
    if (error.message && error.message.includes('already installed')) {
      logger.info(`${Name} is already installed, treating as success`);
      onProgress(100);
      return; // Don't throw, treat as success
    }
    throw error;
  }
}

module.exports = {
  installProgram,
  getInstallationDirectory,
  getDownloadsDirectory
};
