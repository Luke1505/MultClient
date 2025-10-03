const axios = require('axios');
const logger = require('./logger');

const API_BASE_URL = 'https://mult.megaluke.de/api/';

/**
 * Get all available apps from the API
 * @returns {Promise<Object>} Dictionary of apps
 */
async function getAllApps() {
  try {
    const response = await axios.get(`${API_BASE_URL}apps`);
    if (response.data && response.data.data) {
      return response.data.data;
    }
    return {};
  } catch (error) {
    logger.error('Error fetching apps', { error: error.message });
    throw error;
  }
}

/**
 * Get specific app info by ID
 * @param {string} appId - The app ID to fetch
 * @returns {Promise<Object>} App information
 */
async function getAppInfo(appId) {
  try {
    const response = await axios.get(`${API_BASE_URL}apps/${appId}`);
    logger.debug('API Response', { appId, data: response.data });
    if (response.data && response.data.data) {
      const data = response.data.data;
      const id = data._id || data.id || appId;
      return {
        [id]: {
          Name: data.name,
          Type: data.type,
          Link: data.download
        }
      };
    }
    return {};
  } catch (error) {
    logger.error(`Error fetching app ${appId}`, { error: error.message });
    throw error;
  }
}

module.exports = {
  getAllApps,
  getAppInfo
};
