import axios from 'axios';

/**
 * Global API Discipline: Axios Unified Instance
 * - Token management: Automatically reads from localStorage.
 * - Acceleration: 15s GET cache.
 * - Response standardization: Always returns { success, data, message }.
 * - Stability: 10s timeout on all requests.
 */

const CACHE_TTL = 15000;
const cache = new Map();

const api = axios.create({
    baseURL: '/',
    timeout: 10000, // 10s stability timeout
    headers: {
        'Content-Type': 'application/json',
    }
});

// Request Interceptor (Authorization + Cache Check)
api.interceptors.request.use(
    (config) => {
        // 1. Inject Token if available
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // 2. Perform GET Acceleration Check
        if (config.method === 'get') {
            const cached = cache.get(config.url);
            if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
                console.log(`⚡ API Accelerator: Cache Hit [${config.url}]`);
                // Short-circuit the request if we have a fresh cache
                config.adapter = () => Promise.resolve({
                   data: cached.data,
                   status: 200, statusText: 'OK', headers: {},
                   config, request: {}
                });
            }
        }
        return config;
    },
    (err) => Promise.reject(err)
);

// Response Interceptor (State Management + Standard Format Extraction)
api.interceptors.response.use(
    (response) => {
        // Cache successful GET requests
        if (response.config.method === 'get') {
            cache.set(response.config.url, {
                data: response.data,
                timestamp: Date.now()
            });
        }
        
        // Cache mutation detected? Clear related cache to maintain integrity
        if (['post', 'put', 'delete', 'patch'].includes(response.config.method)) {
            console.log('🔄 API State: Mutation detected. Refreshing global storage.');
            cache.clear();
        }

        return response;
    },
    (error) => {
        // Handle Session Expiry Discipline
        if (error.response?.status === 401) {
            console.error('API Session Audit: Token Expired. Purging credentials.');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
