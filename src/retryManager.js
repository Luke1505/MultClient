const logger = require('./logger');
const config = require('./config');

class RetryManager {
  constructor() {
    this.retries = new Map(); // installId -> retryCount
  }

  shouldRetry(installId) {
    if (!config.get('installation.retryOnFailure')) {
      return false;
    }

    const retryCount = this.retries.get(installId) || 0;
    const maxRetries = config.get('installation.maxRetries');

    return retryCount < maxRetries;
  }

  incrementRetry(installId) {
    const current = this.retries.get(installId) || 0;
    this.retries.set(installId, current + 1);
    logger.info(`Retry attempt ${current + 1} for installation`, { installId });
    return current + 1;
  }

  getRetryCount(installId) {
    return this.retries.get(installId) || 0;
  }

  reset(installId) {
    this.retries.delete(installId);
  }

  clear() {
    this.retries.clear();
  }

  async retryWithDelay(installId, retryFn, delayMs = 2000) {
    const retryCount = this.incrementRetry(installId);

    logger.info(`Waiting ${delayMs}ms before retry ${retryCount}`, { installId });

    return new Promise((resolve) => {
      setTimeout(async () => {
        try {
          const result = await retryFn();
          this.reset(installId); // Success, reset retry count
          resolve(result);
        } catch (error) {
          resolve(Promise.reject(error));
        }
      }, delayMs);
    });
  }
}

module.exports = new RetryManager();
