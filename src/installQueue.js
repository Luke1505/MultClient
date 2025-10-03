const { EventEmitter } = require('events');
const logger = require('./logger');
const config = require('./config');

class InstallQueue extends EventEmitter {
  constructor() {
    super();
    this.queue = [];
    this.history = [];
    this.activeInstalls = new Map();
  }

  add(id, name, programInfo) {
    const item = {
      id,
      name,
      programInfo,
      status: 'queued',
      progress: 0,
      addedAt: Date.now(),
      startedAt: null,
      completedAt: null,
      error: null
    };

    this.queue.push(item);
    this.emit('added', item);
    logger.info(`Added to queue: ${name}`, { id });

    return item;
  }

  start(id) {
    const item = this.queue.find(i => i.id === id);
    if (!item) return;

    item.status = 'installing';
    item.startedAt = Date.now();
    this.activeInstalls.set(id, item);
    this.emit('started', item);
    logger.info(`Installation started: ${item.name}`, { id });
  }

  updateProgress(id, progress) {
    const item = this.activeInstalls.get(id);
    if (!item) return;

    item.progress = progress;
    this.emit('progress', item);
  }

  complete(id, success = true, error = null) {
    const item = this.activeInstalls.get(id);
    if (!item) return;

    item.status = success ? 'completed' : 'failed';
    item.completedAt = Date.now();
    item.error = error;

    this.activeInstalls.delete(id);
    this.queue = this.queue.filter(i => i.id !== id);
    this.history.unshift(item);

    // Keep only last 50 history items
    if (this.history.length > 50) {
      this.history = this.history.slice(0, 50);
    }

    this.emit(success ? 'completed' : 'failed', item);
    logger.info(`Installation ${success ? 'completed' : 'failed'}: ${item.name}`, {
      id,
      duration: item.completedAt - item.startedAt,
      error: error?.message
    });
  }

  cancel(id) {
    const item = this.activeInstalls.get(id) || this.queue.find(i => i.id === id);
    if (!item) return false;

    item.status = 'cancelled';
    item.completedAt = Date.now();

    this.activeInstalls.delete(id);
    this.queue = this.queue.filter(i => i.id !== id);
    this.history.unshift(item);

    this.emit('cancelled', item);
    logger.info(`Installation cancelled: ${item.name}`, { id });
    return true;
  }

  getActive() {
    return Array.from(this.activeInstalls.values());
  }

  getQueued() {
    return this.queue.filter(i => i.status === 'queued');
  }

  getHistory(limit = 10) {
    return this.history.slice(0, limit);
  }

  getStats() {
    const completed = this.history.filter(i => i.status === 'completed').length;
    const failed = this.history.filter(i => i.status === 'failed').length;
    const cancelled = this.history.filter(i => i.status === 'cancelled').length;

    return {
      active: this.activeInstalls.size,
      queued: this.queue.filter(i => i.status === 'queued').length,
      completed,
      failed,
      cancelled,
      total: completed + failed + cancelled
    };
  }

  clear() {
    this.queue = [];
    this.activeInstalls.clear();
  }

  clearHistory() {
    this.history = [];
    logger.info('Installation history cleared');
  }
}

module.exports = new InstallQueue();
