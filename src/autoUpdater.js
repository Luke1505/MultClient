const { autoUpdater } = require('electron-updater');
const { dialog } = require('electron');
const logger = require('./logger');
const config = require('./config');

class AutoUpdater {
  constructor() {
    this.initialized = false;
    this.updateAvailable = false;
  }

  init(mainWindow) {
    if (this.initialized) return;

    logger.info('Initializing auto-updater');

    // Configure auto-updater
    autoUpdater.autoDownload = false;
    autoUpdater.autoInstallOnAppQuit = true;

    // Check for updates on startup (after 3 seconds)
    setTimeout(() => {
      this.checkForUpdates();
    }, 3000);

    // Check for updates every 6 hours
    setInterval(() => {
      this.checkForUpdates();
    }, 6 * 60 * 60 * 1000);

    // Event handlers
    autoUpdater.on('checking-for-update', () => {
      logger.info('Checking for updates...');
    });

    autoUpdater.on('update-available', (info) => {
      this.updateAvailable = true;
      logger.info('Update available', { version: info.version });

      if (config.get('notifications.enabled')) {
        const { Notification } = require('electron');
        new Notification({
          title: 'Update Available',
          body: `Version ${info.version} is available. Update will be installed on next restart.`,
          silent: true
        }).show();
      }

      // Download update automatically
      autoUpdater.downloadUpdate();
    });

    autoUpdater.on('update-not-available', (info) => {
      logger.info('App is up to date', { version: info.version });
      this.updateAvailable = false;
    });

    autoUpdater.on('error', (err) => {
      logger.error('Auto-updater error', { error: err.message });
      this.updateAvailable = false;
    });

    autoUpdater.on('download-progress', (progressObj) => {
      logger.debug('Update download progress', {
        percent: progressObj.percent,
        transferred: progressObj.transferred,
        total: progressObj.total
      });
    });

    autoUpdater.on('update-downloaded', (info) => {
      logger.info('Update downloaded', { version: info.version });

      if (config.get('notifications.enabled')) {
        const { Notification } = require('electron');
        new Notification({
          title: 'Update Ready',
          body: 'Update will be installed when you quit the app.',
          silent: true
        }).show();
      }
    });

    this.initialized = true;
  }

  async checkForUpdates() {
    try {
      logger.info('Manually checking for updates');
      await autoUpdater.checkForUpdates();
    } catch (error) {
      logger.error('Failed to check for updates', { error: error.message });
    }
  }

  async downloadUpdate() {
    try {
      logger.info('Downloading update');
      await autoUpdater.downloadUpdate();
    } catch (error) {
      logger.error('Failed to download update', { error: error.message });
    }
  }

  quitAndInstall() {
    logger.info('Quitting and installing update');
    autoUpdater.quitAndInstall(false, true);
  }

  isUpdateAvailable() {
    return this.updateAvailable;
  }
}

module.exports = new AutoUpdater();
