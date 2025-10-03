const { app } = require('electron');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const logger = require('./logger');

/**
 * Register the mult:// protocol handler in Windows registry
 */
function registerProtocol() {
  if (process.platform !== 'win32') return;

  const exePath = app.getPath('exe');
  const appPath = path.dirname(exePath);
  const registryFile = path.join(appPath, '.protocol-registered');

  // Check if already registered
  if (fs.existsSync(registryFile)) {
    logger.info('Protocol already registered');
    return;
  }

  try {
    logger.info('Registering mult:// protocol handler...');

    // Create registry entries using reg add command
    const commands = [
      `reg add "HKCU\\Software\\Classes\\mult" /ve /d "URL:Mult Installer Protocol" /f`,
      `reg add "HKCU\\Software\\Classes\\mult" /v "URL Protocol" /d "" /f`,
      `reg add "HKCU\\Software\\Classes\\mult\\shell" /f`,
      `reg add "HKCU\\Software\\Classes\\mult\\shell\\open" /f`,
      `reg add "HKCU\\Software\\Classes\\mult\\shell\\open\\command" /ve /d "\\"${exePath}\\" \\"%1\\"" /f`
    ];

    for (const cmd of commands) {
      try {
        execSync(cmd, { stdio: 'ignore' });
      } catch (error) {
        logger.error(`Failed to execute registry command`, { cmd, error: error.message });
      }
    }

    // Mark as registered
    fs.writeFileSync(registryFile, new Date().toISOString());
    logger.info('Protocol registered successfully');
  } catch (error) {
    logger.error('Failed to register protocol', { error: error.message });
  }
}

/**
 * Unregister the protocol (for cleanup)
 */
function unregisterProtocol() {
  if (process.platform !== 'win32') return;

  try {
    execSync('reg delete "HKCU\\Software\\Classes\\mult" /f', { stdio: 'ignore' });
    logger.info('Protocol unregistered');
  } catch (error) {
    // Ignore errors if key doesn't exist
  }
}

module.exports = {
  registerProtocol,
  unregisterProtocol
};
