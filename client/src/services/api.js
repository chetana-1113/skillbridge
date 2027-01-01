import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Central Axios instance used across the entire React application.
 * Automatically attaches the JWT Bearer token from localStorage to every request.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('skillbridge_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If token is invalid/expired on a protected request, notify AuthContext to log out
    if (
      error.response?.status === 401 &&
      !error.config?.url?.includes('/auth/login') &&
      !error.config?.url?.includes('/auth/register')
    ) {
      window.dispatchEvent(new CustomEvent('skillbridge:unauthorized'));
    }
    return Promise.reject(error);
  }
);

/**
 * Extract a clean human-readable message from any Axios error object.
 */
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ERR_NETWORK') {
    return 'Unable to reach the server. Please check if the backend API is running.';
  }
  return error?.message || fallback;
};

export { API_BASE_URL };
export default api;
