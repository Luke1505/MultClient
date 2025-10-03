const fs = require('fs');
const path = require('path');
const { app } = require('electron');

// Default configuration
const DEFAULT_CONFIG = {
  notifications: {
    enabled: true,
    showStart: true,
    showProgress: false,
    showComplete: true,
    showErrors: true,
    sound: false
  },
  behavior: {
    autoClose: true,
    autoCloseDelay: 3000, // milliseconds
    startMinimized: true,
    runOnStartup: false,
    silentMode: true
  },
  installation: {
    parallelInstalls: true,
    maxParallel: 3,
    retryOnFailure: true,
    maxRetries: 2,
    cleanupDownloads: true,
    installationDirectory: 'default' // 'default' uses system default
  },
  ui: {
    theme: 'dark',
    trayIconColor: 'default',
    showProgressInTray: true,
    showPercentage: true,
    animateIcon: true
  },
  logging: {
    enabled: true,
    level: 'info', // 'debug', 'info', 'warn', 'error'
    saveToFile: true,
    maxLogSize: 5242880 // 5MB
  }
};

class Config {
  constructor() {
    this.configPath = path.join(app.getPath('userData'), 'config.json');
    this.config = this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.configPath)) {
        const data = fs.readFileSync(this.configPath, 'utf8');
        return { ...DEFAULT_CONFIG, ...JSON.parse(data) };
      }
    } catch (error) {
      console.error('Error loading config:', error);
    }
    return { ...DEFAULT_CONFIG };
  }

  isFirstRun() {
    return !fs.existsSync(this.configPath);
  }

  save() {
    try {
      const dir = path.dirname(this.configPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
      return true;
    } catch (error) {
      console.error('Error saving config:', error);
      return false;
    }
  }

  get(key) {
    const keys = key.split('.');
    let value = this.config;
    for (const k of keys) {
      value = value?.[k];
    }
    return value;
  }

  set(key, value) {
    const keys = key.split('.');
    let obj = this.config;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!obj[keys[i]]) obj[keys[i]] = {};
      obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = value;
    this.save();
  }

  reset() {
    this.config = { ...DEFAULT_CONFIG };
    this.save();
  }

  getAll() {
    return { ...this.config };
  }
}

module.exports = new Config();
