// frontend/src/services/api.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,  // Add this for CORS with credentials
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  console.log('API Request - Token from localStorage:', token ? token.substring(0, 50) + '...' : 'No token');
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // REMOVE this line - it's causing CORS issues
  // config.headers['X-Token-Check'] = token ? 'yes' : 'no';
  
  console.log('API Request Headers:', config.headers);
  return config;
}, (error) => {
  console.error('Request interceptor error:', error);
  return Promise.reject(error);
});

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('API Response Success:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('API Response Error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    
    if (error.response?.status === 401) {
      console.log('Token expired or invalid - redirecting to login');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    if (error.response?.status === 422) {
      console.log('JWT Validation Failed');
      localStorage.removeItem('token');
    }
    
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
  testNoJWT: () => api.get('/auth/test-no-jwt'),
  debugToken: () => api.post('/auth/debug-token'),
  jwtConfig: () => api.get('/auth/jwt-config'),
  // Remove debug and test endpoints for now
};

export default api;