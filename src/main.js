const { app, BrowserWindow, Tray, Menu, ipcMain, protocol, Notification, shell } = require('electron');
const path = require('path');
const requestHandler = require('./requestHandler');
const installer = require('./installer');
const { registerProtocol } = require('./protocol-setup');
const config = require('./config');
const logger = require('./logger');
const installQueue = require('./installQueue');
const retryManager = require('./retryManager');
const autoUpdater = require('./autoUpdater');

let mainWindow = null;
let tray = null;

// Listen to queue events
installQueue.on('started', () => updateTrayMenu());
installQueue.on('progress', () => updateTrayMenu());
installQueue.on('completed', () => updateTrayMenu());
installQueue.on('failed', () => updateTrayMenu());
installQueue.on('cancelled', () => updateTrayMenu());

// Protocol handler registration
app.setAsDefaultProtocolClient('mult');

function createWindow() {
  // Minimal hidden window - required for Electron to run
  mainWindow = new BrowserWindow({
    show: false,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Prevent window from ever showing
  mainWindow.on('show', () => {
    mainWindow.hide();
  });
}

function createTray() {
  const trayIconPath = path.join(__dirname, '../assets/tray-icon.png');
  tray = new Tray(trayIconPath);

  updateTrayMenu();

  tray.setToolTip('Mult Client');

  tray.on('click', () => {
    // Don't show window on click, just update menu
    updateTrayMenu();
  });
}

function updateTrayMenu() {
  const menuItems = [];
  const activeInstalls = installQueue.getActive();
  const queuedInstalls = installQueue.getQueued();
  const stats = installQueue.getStats();

  // Active installations
  if (activeInstalls.length > 0) {
    menuItems.push({
      label: `🔄 Installing (${activeInstalls.length})`,
      enabled: false
    });

    activeInstalls.forEach(install => {
      const progressBar = '█'.repeat(Math.floor(install.progress / 10)) + '░'.repeat(10 - Math.floor(install.progress / 10));
      menuItems.push({
        label: `  ${install.name}`,
        sublabel: config.get('ui.showPercentage') ? `${progressBar} ${install.progress}%` : progressBar,
        submenu: [
          {
            label: '🗙 Cancel Installation',
            click: () => {
              if (installQueue.cancel(install.id)) {
                logger.info('Installation cancelled by user', { id: install.id, name: install.name });
                showNotification('Installation Cancelled', `Cancelled ${install.name}`);
                checkAutoClose();
              }
            }
          }
        ]
      });
    });

    menuItems.push({ type: 'separator' });
  }

  // Queued installations
  if (queuedInstalls.length > 0) {
    menuItems.push({
      label: `⏳ Queued (${queuedInstalls.length})`,
      enabled: false
    });
    queuedInstalls.slice(0, 5).forEach(install => {
      menuItems.push({
        label: `  ${install.name}`,
        submenu: [
          {
            label: '🗙 Remove from Queue',
            click: () => {
              if (installQueue.cancel(install.id)) {
                logger.info('Installation removed from queue', { id: install.id, name: install.name });
                showNotification('Removed from Queue', `${install.name} removed`);
              }
            }
          }
        ]
      });
    });
    if (queuedInstalls.length > 5) {
      menuItems.push({
        label: `  ... and ${queuedInstalls.length - 5} more`,
        enabled: false
      });
    }
    menuItems.push({ type: 'separator' });
  }

  // Status
  if (activeInstalls.length === 0 && queuedInstalls.length === 0) {
    menuItems.push({
      label: '✓ Ready',
      enabled: false
    });
    menuItems.push({ type: 'separator' });
  }

  // Stats submenu
  const history = installQueue.getHistory(5);
  const historyItems = history.length > 0 ? history.map(item => ({
    label: `${item.status === 'completed' ? '✓' : '✗'} ${item.name}`,
    enabled: false
  })) : [{ label: 'No history', enabled: false }];

  menuItems.push({
    label: `📊 Stats (${stats.completed} installed, ${stats.failed} failed)`,
    submenu: [
      { label: `Active: ${stats.active}`, enabled: false },
      { label: `Completed: ${stats.completed}`, enabled: false },
      { label: `Failed: ${stats.failed}`, enabled: false },
      { type: 'separator' },
      { label: 'Recent:', enabled: false },
      ...historyItems,
      { type: 'separator' },
      {
        label: 'Clear History',
        click: () => {
          installQueue.clearHistory();
          updateTrayMenu();
        }
      }
    ]
  });

  menuItems.push({ type: 'separator' });

  // Settings submenu
  menuItems.push({
    label: '⚙️ Settings',
    submenu: [
      {
        label: 'Notifications',
        submenu: [
          {
            label: 'Enable Notifications',
            type: 'checkbox',
            checked: config.get('notifications.enabled'),
            click: () => {
              config.set('notifications.enabled', !config.get('notifications.enabled'));
              logger.info('Notifications toggled', { enabled: config.get('notifications.enabled') });
            }
          },
          {
            label: 'Show Start Notifications',
            type: 'checkbox',
            checked: config.get('notifications.showStart'),
            click: () => {
              config.set('notifications.showStart', !config.get('notifications.showStart'));
            }
          },
          {
            label: 'Show Progress Notifications',
            type: 'checkbox',
            checked: config.get('notifications.showProgress'),
            click: () => {
              config.set('notifications.showProgress', !config.get('notifications.showProgress'));
            }
          },
          {
            label: 'Show Completion Notifications',
            type: 'checkbox',
            checked: config.get('notifications.showComplete'),
            click: () => {
              config.set('notifications.showComplete', !config.get('notifications.showComplete'));
            }
          },
          {
            label: 'Show Error Notifications',
            type: 'checkbox',
            checked: config.get('notifications.showErrors'),
            click: () => {
              config.set('notifications.showErrors', !config.get('notifications.showErrors'));
            }
          }
        ]
      },
      {
        label: 'Behavior',
        submenu: [
          {
            label: 'Auto-close when done',
            type: 'checkbox',
            checked: config.get('behavior.autoClose'),
            click: () => {
              config.set('behavior.autoClose', !config.get('behavior.autoClose'));
            }
          },
          {
            label: 'Silent Mode',
            type: 'checkbox',
            checked: config.get('behavior.silentMode'),
            click: () => {
              config.set('behavior.silentMode', !config.get('behavior.silentMode'));
            }
          }
        ]
      },
      {
        label: 'Installation',
        submenu: [
          {
            label: 'Parallel installations',
            type: 'checkbox',
            checked: config.get('installation.parallelInstalls'),
            click: () => {
              config.set('installation.parallelInstalls', !config.get('installation.parallelInstalls'));
            }
          },
          {
            label: 'Retry on failure',
            type: 'checkbox',
            checked: config.get('installation.retryOnFailure'),
            click: () => {
              config.set('installation.retryOnFailure', !config.get('installation.retryOnFailure'));
            }
          },
          {
            label: 'Clean up downloads',
            type: 'checkbox',
            checked: config.get('installation.cleanupDownloads'),
            click: () => {
              config.set('installation.cleanupDownloads', !config.get('installation.cleanupDownloads'));
            }
          }
        ]
      },
      {
        label: 'UI',
        submenu: [
          {
            label: 'Show percentage',
            type: 'checkbox',
            checked: config.get('ui.showPercentage'),
            click: () => {
              config.set('ui.showPercentage', !config.get('ui.showPercentage'));
              updateTrayMenu();
            }
          },
          {
            label: 'Show progress in tray',
            type: 'checkbox',
            checked: config.get('ui.showProgressInTray'),
            click: () => {
              config.set('ui.showProgressInTray', !config.get('ui.showProgressInTray'));
              updateTrayMenu();
            }
          }
        ]
      },
      { type: 'separator' },
      {
        label: 'Open Config Folder',
        click: () => {
          shell.openPath(app.getPath('userData'));
        }
      },
      {
        label: 'Open Logs Folder',
        click: () => {
          shell.showItemInFolder(logger.getLogPath());
        }
      },
      {
        label: 'Clear Logs',
        click: () => {
          if (logger.clearLogs()) {
            showNotification('Logs Cleared', 'All log files have been deleted');
          }
        }
      },
      { type: 'separator' },
      {
        label: 'Reset to Defaults',
        click: () => {
          config.reset();
          logger.info('Settings reset to defaults');
          showNotification('Settings Reset', 'All settings reset to default values');
          updateTrayMenu();
        }
      }
    ]
  });

  menuItems.push({ type: 'separator' });

  // Update menu item if update is available
  if (autoUpdater.isUpdateAvailable()) {
    menuItems.push({
      label: '🔄 Update Available',
      click: () => {
        autoUpdater.quitAndInstall();
      }
    });
    menuItems.push({ type: 'separator' });
  }

  menuItems.push(
    {
      label: 'About',
      click: () => {
        const aboutText = `Mult Client v${app.getVersion()}\n\nA modern, silent application installer\n\nStats:\n- Total installed: ${stats.completed}\n- Total failed: ${stats.failed}\n- Total cancelled: ${stats.cancelled}`;
        logger.info('About dialog requested');
        showNotification('Mult Client', aboutText);
      }
    },
    {
      label: 'Check for Updates',
      click: () => {
        autoUpdater.checkForUpdates();
        showNotification('Checking for Updates', 'Checking for updates...');
      }
    },
    { type: 'separator' },
    {
      label: 'Force Quit',
      click: () => {
        logger.warn('Force quit by user');
        app.exit(0);
      }
    },
    {
      label: 'Quit',
      click: () => {
        if (activeInstalls.length > 0) {
          showNotification('Installations in Progress', `${activeInstalls.length} installation(s) still running. Use Force Quit to exit immediately.`);
          logger.warn('Quit attempted with active installations');
        } else {
          logger.info('App quit by user');
          app.quit();
        }
      }
    }
  );

  const contextMenu = Menu.buildFromTemplate(menuItems);
  tray.setContextMenu(contextMenu);

  // Update tooltip
  if (activeInstalls.length > 0) {
    const names = activeInstalls.map(i => `${i.name} (${i.progress}%)`).join(', ');
    tray.setToolTip(`Installing: ${names}`);
  } else if (queuedInstalls.length > 0) {
    tray.setToolTip(`${queuedInstalls.length} in queue`);
  } else {
    tray.setToolTip('Mult Client - Ready');
  }
}

function showNotification(title, body) {
  if (!config.get('notifications.enabled')) return;

  new Notification({
    title,
    body,
    icon: path.join(__dirname, '../assets/icon.png'),
    silent: !config.get('notifications.sound')
  }).show();
}

function checkAutoClose() {
  const activeInstalls = installQueue.getActive();
  const queuedInstalls = installQueue.getQueued();

  if (activeInstalls.length === 0 && queuedInstalls.length === 0 && config.get('behavior.autoClose')) {
    const delay = config.get('behavior.autoCloseDelay');
    logger.info(`All installations complete. Auto-closing in ${delay}ms`);

    setTimeout(() => {
      if (installQueue.getActive().length === 0 && installQueue.getQueued().length === 0) {
        logger.info('Auto-closing app');
        app.quit();
      }
    }, delay);
  }
}

async function handleInstall(installId) {
  let programInfo = null;

  try {
    // Get program info from API
    logger.info(`Fetching info for app ID: ${installId}`);
    const programData = await requestHandler.getAppInfo(installId);
    programInfo = programData[installId];

    if (!programInfo) {
      logger.error('Program not found', { installId });
      showNotification('Installation Failed', `App not found: ${installId}`);
      return;
    }

    // Add to queue
    const queueItem = installQueue.add(installId, programInfo.Name, programInfo);

    // Show start notification
    if (config.get('notifications.showStart')) {
      showNotification('Installation Started', `Installing ${programInfo.Name}...`);
    }

    // Start installation
    installQueue.start(installId);

    // Install the program
    await installer.installProgram(
      installId,
      programInfo,
      (progress) => {
        installQueue.updateProgress(installId, progress);

        // Show progress notification if enabled
        if (config.get('notifications.showProgress') && progress % 25 === 0 && progress > 0 && progress < 100) {
          showNotification(programInfo.Name, `Installation ${progress}% complete`);
        }
      }
    );

    // Mark as complete
    installQueue.complete(installId, true);

    // Show completion notification
    if (config.get('notifications.showComplete')) {
      showNotification('Installation Complete', `${programInfo.Name} has been installed successfully!`);
    }

    logger.info('Installation completed successfully', { name: programInfo.Name, id: installId });

  } catch (error) {
    logger.error('Installation failed', { error: error.message, id: installId, name: programInfo?.Name });

    // Retry if enabled
    if (retryManager.shouldRetry(installId)) {
      const retryCount = retryManager.getRetryCount(installId);
      logger.info(`Retrying installation (attempt ${retryCount + 1})`, { installId, name: programInfo?.Name });

      showNotification(
        'Retrying Installation',
        `Retrying ${programInfo?.Name} (attempt ${retryCount + 1}/${config.get('installation.maxRetries')})...`
      );

      try {
        await retryManager.retryWithDelay(installId, async () => {
          return await installer.installProgram(
            installId,
            programInfo,
            (progress) => installQueue.updateProgress(installId, progress)
          );
        }, 2000);

        // Retry succeeded
        installQueue.complete(installId, true);
        if (config.get('notifications.showComplete')) {
          showNotification('Installation Complete', `${programInfo.Name} installed after retry`);
        }
        logger.info('Installation succeeded after retry', { installId, name: programInfo?.Name });
        return;

      } catch (retryError) {
        logger.error('Retry also failed', { error: retryError.message, installId });
        // Continue to mark as failed below
      }
    }

    // Mark as failed (no more retries)
    installQueue.complete(installId, false, error);
    retryManager.reset(installId);

    // Show error notification
    if (config.get('notifications.showErrors')) {
      showNotification(
        'Installation Failed',
        `Failed to install ${programInfo?.Name || 'program'}: ${error.message}`
      );
    }
  } finally {
    checkAutoClose();
  }
}

async function handleMultiInstall(installIds) {
  logger.info('Multi-install started', { count: installIds.length, ids: installIds });

  if (config.get('installation.parallelInstalls')) {
    // Install all in parallel
    const installPromises = installIds.map(id =>
      handleInstall(id).catch(error => {
        logger.error(`Failed to install ${id}`, { error: error.message });
        // Continue with other installations even if one fails
      })
    );

    await Promise.all(installPromises);
  } else {
    // Install sequentially
    for (const id of installIds) {
      try {
        await handleInstall(id);
      } catch (error) {
        logger.error(`Failed to install ${id}`, { error: error.message });
        // Continue with next installation
      }
    }
  }

  logger.info('Multi-install completed');
}

async function handleUninstall(appId) {
  logger.info('Attempting to uninstall app', { id: appId });

  try {
    const programData = await requestHandler.getAppInfo(appId);
    const programInfo = programData[appId];

    if (!programInfo) {
      showNotification('Uninstall Failed', `App not found: ${appId}`);
      return;
    }

    showNotification('Uninstalling', `Uninstalling ${programInfo.Name}...`);

    // Use winget to uninstall
    const { spawn } = require('child_process');
    const uninstall = spawn('winget', [
      'uninstall',
      '-e',
      '--id',
      programInfo.Link,
      '--silent'
    ], {
      windowsHide: true
    });

    uninstall.on('close', (code) => {
      if (code === 0) {
        logger.info('Uninstall successful', { name: programInfo.Name });
        showNotification('Uninstall Complete', `${programInfo.Name} has been uninstalled`);
      } else {
        logger.error('Uninstall failed', { name: programInfo.Name, code });
        showNotification('Uninstall Failed', `Failed to uninstall ${programInfo.Name}`);
      }
    });

  } catch (error) {
    logger.error('Uninstall error', { error: error.message, id: appId });
    showNotification('Uninstall Failed', `Error: ${error.message}`);
  }
}

async function handleUpdate(appId) {
  logger.info('Attempting to update app', { id: appId });

  try {
    const programData = await requestHandler.getAppInfo(appId);
    const programInfo = programData[appId];

    if (!programInfo) {
      showNotification('Update Failed', `App not found: ${appId}`);
      return;
    }

    showNotification('Updating', `Updating ${programInfo.Name}...`);

    // Use winget to update
    const { spawn } = require('child_process');
    const update = spawn('winget', [
      'upgrade',
      '-e',
      '--id',
      programInfo.Link,
      '--silent',
      '--accept-package-agreements',
      '--accept-source-agreements'
    ], {
      windowsHide: true
    });

    let output = '';

    update.stdout.on('data', (data) => {
      output += data.toString();
    });

    update.on('close', (code) => {
      if (code === 0 || output.includes('No applicable update found')) {
        logger.info('Update successful', { name: programInfo.Name });
        showNotification('Update Complete', `${programInfo.Name} is up to date`);
      } else {
        logger.error('Update failed', { name: programInfo.Name, code });
        showNotification('Update Failed', `Failed to update ${programInfo.Name}`);
      }
    });

  } catch (error) {
    logger.error('Update error', { error: error.message, id: appId });
    showNotification('Update Failed', `Error: ${error.message}`);
  }
}

// Handle protocol URLs
function handleProtocolUrl(url) {
  logger.info('Protocol URL received', { url });
  if (!url) return;

  // Remove protocol and any trailing slashes
  const cleanUrl = url.replace('mult://', '').replace(/\/$/, '');

  const urlParts = cleanUrl.split('/');
  const command = urlParts[0];
  const args = urlParts.slice(1);

  logger.info('Parsed protocol command', { command, args });

  switch (command) {
    case 'install':
      if (args[0]) {
        logger.info('Single install requested', { id: args[0] });
        handleInstall(args[0]);
      }
      break;
    case 'multiinstall':
      if (args[0]) {
        const ids = args[0].split(',');
        handleMultiInstall(ids);
      }
      break;
    case 'uninstall':
      if (args[0]) {
        logger.info('Uninstall requested', { id: args[0] });
        handleUninstall(args[0]);
      }
      break;
    case 'update':
      if (args[0]) {
        logger.info('Update requested', { id: args[0] });
        handleUpdate(args[0]);
      }
      break;
  }
}

// Prevent error dialogs from showing
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error: error.message, stack: error.stack });
  // Don't show error dialog, just log it
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection', { reason: reason?.message || reason });
  // Don't show error dialog, just log it
});

// App event handlers
app.whenReady().then(() => {
  logger.info('App starting', {
    version: app.getVersion(),
    platform: process.platform,
    electron: process.versions.electron
  });

  // Register protocol handler on first run
  registerProtocol();

  createWindow();
  createTray();

  // Initialize auto-updater
  autoUpdater.init(mainWindow);

  logger.info('App initialized successfully');

  // Handle protocol on Windows
  if (process.platform === 'win32') {
    logger.debug('Process argv', { argv: process.argv });
    // Check all arguments for the protocol URL
    const protocolUrl = process.argv.find(arg => arg.startsWith('mult://'));
    if (protocolUrl) {
      logger.info('Protocol URL received', { url: protocolUrl });
      handleProtocolUrl(protocolUrl);
    }
  }

  // Test installation (comment out for production)
  // setTimeout(() => handleInstall('63c411dcd76b89477a989b69'), 2000);
});

app.on('open-url', (event, url) => {
  event.preventDefault();
  handleProtocolUrl(url);
});

app.on('second-instance', (event, commandLine) => {
  // Handle protocol URL from second instance
  const url = commandLine.find(arg => arg.startsWith('mult://'));
  if (url) {
    handleProtocolUrl(url);
  }

  // Show window if hidden
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
  }
});

app.on('window-all-closed', () => {
  // Don't quit on window close if installations are running
  if (installQueue.getActive().length === 0) {
    app.quit();
  }
});

// Disable default error dialogs
app.on('render-process-gone', (event, webContents, details) => {
  logger.error('Render process gone', { details });
  // Don't show error dialog
  event.preventDefault();
});

app.on('child-process-gone', (event, details) => {
  logger.error('Child process gone', { details });
});

// Disable GPU if causing issues
app.disableHardwareAcceleration();

// IPC handlers
ipcMain.handle('get-installations', () => {
  return currentInstallations;
});

// Make sure only one instance runs
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}
