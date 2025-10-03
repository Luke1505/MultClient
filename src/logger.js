const fs = require('fs');
const path = require('path');
const { app } = require('electron');
const config = require('./config');

class Logger {
  constructor() {
    this.logPath = path.join(app.getPath('userData'), 'logs', 'app.log');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    const dir = path.dirname(this.logPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  log(level, message, data = null) {
    if (!config.get('logging.enabled')) return;

    const levels = { debug: 0, info: 1, warn: 2, error: 3 };
    const configLevel = config.get('logging.level');

    if (levels[level] < levels[configLevel]) return;

    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level: level.toUpperCase(),
      message,
      data
    };

    // Console output
    const logMessage = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    console.log(logMessage, data || '');

    // File output
    if (config.get('logging.saveToFile')) {
      this.writeToFile(logEntry);
    }
  }

  writeToFile(entry) {
    try {
      const logLine = JSON.stringify(entry) + '\n';

      // Check file size and rotate if needed
      if (fs.existsSync(this.logPath)) {
        const stats = fs.statSync(this.logPath);
        const maxSize = config.get('logging.maxLogSize');

        if (stats.size > maxSize) {
          this.rotateLog();
        }
      }

      fs.appendFileSync(this.logPath, logLine);
    } catch (error) {
      console.error('Error writing to log file:', error);
    }
  }

  rotateLog() {
    const backupPath = this.logPath.replace('.log', `.${Date.now()}.log`);
    fs.renameSync(this.logPath, backupPath);

    // Keep only last 5 log files
    const logDir = path.dirname(this.logPath);
    const files = fs.readdirSync(logDir)
      .filter(f => f.endsWith('.log'))
      .map(f => ({ name: f, time: fs.statSync(path.join(logDir, f)).mtime.getTime() }))
      .sort((a, b) => b.time - a.time);

    if (files.length > 5) {
      files.slice(5).forEach(f => {
        fs.unlinkSync(path.join(logDir, f.name));
      });
    }
  }

  debug(message, data) { this.log('debug', message, data); }
  info(message, data) { this.log('info', message, data); }
  warn(message, data) { this.log('warn', message, data); }
  error(message, data) { this.log('error', message, data); }

  getLogPath() {
    return this.logPath;
  }

  clearLogs() {
    try {
      const logDir = path.dirname(this.logPath);
      const files = fs.readdirSync(logDir);
      files.forEach(f => {
        fs.unlinkSync(path.join(logDir, f));
      });
      return true;
    } catch (error) {
      console.error('Error clearing logs:', error);
      return false;
    }
  }
}

module.exports = new Logger();
