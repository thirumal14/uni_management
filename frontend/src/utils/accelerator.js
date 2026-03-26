import axios from 'axios';

/**
 * System Accelerator: Global In-Memory Cache
 * Strategy: Cache GET requests for 15s. Invalidate ALL cache on any mutation (POST/PUT/DELETE).
 * Rationale: Dramatically reduces redundant Atlas API hits and improves UI feels.
 */
const cache = new Map();
const CACHE_TTL = 15000;

axios.interceptors.request.use(
  (config) => {
    if (config.method.toLowerCase() === 'get') {
      const cached = cache.get(config.url);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        console.log(`🚀 Accelerator: Serving from Cache [${config.url}]`);
        config.adapter = () => Promise.resolve({
           data: cached.data,
           status: 200,
           statusText: 'OK',
           headers: {},
           config,
           request: {}
        });
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axios.interceptors.response.use(
  (response) => {
    const method = response.config.method.toLowerCase();
    if (method === 'get') {
      cache.set(response.config.url, {
        data: response.data,
        timestamp: Date.now()
      });
    } else if (['post', 'put', 'delete', 'patch'].includes(method)) {
      console.log('🔄 Accelerator: Mutation detected. Refreshing global cache state.');
      cache.clear();
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

console.log('⚡ System Acceleration: Enabled for UniManage');
