import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://freelancepivot.com/api';

// Get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('access_token');
};

// Create axios instance with auth header
const createAuthHeaders = () => {
  const token = getAuthToken();
  return {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json'
    }
  };
};

// Create API instance
export const api = {
  get: async (endpoint, config = {}) => {
    return await axios.get(`${API_BASE_URL}${endpoint}`, {
      ...createAuthHeaders(),
      ...config
    });
  },
  
  post: async (endpoint, data, config = {}) => {
    return await axios.post(`${API_BASE_URL}${endpoint}`, data, {
      ...createAuthHeaders(),
      ...config
    });
  },
  
  put: async (endpoint, data, config = {}) => {
    return await axios.put(`${API_BASE_URL}${endpoint}`, data, {
      ...createAuthHeaders(),
      ...config
    });
  },
  
  delete: async (endpoint, config = {}) => {
    return await axios.delete(`${API_BASE_URL}${endpoint}`, {
      ...createAuthHeaders(),
      ...config
    });
  },
  
  patch: async (endpoint, data, config = {}) => {
    return await axios.patch(`${API_BASE_URL}${endpoint}`, data, {
      ...createAuthHeaders(),
      ...config
    });
  }
};

export default api;