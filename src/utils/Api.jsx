import axios from "axios";

// Determine API base URL:
// 1) use VITE_API_BASE if provided
// 2) else when running in Vite dev mode (import.meta.env.DEV) default to local backend
// 3) otherwise fall back to production API
const baseURL = import.meta.env.VITE_API_BASE
  || (import.meta.env.DEV ? 'http://127.0.0.1:8000/api' : 'http://127.0.0.1:8000/api');

const api = axios.create({
  baseURL,
});

// Attach token from localStorage automatically if present
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
    }
  } catch (e) {
    // ignore
  }
  return config;
});

export const getPost = () => {
  return api.get("/branches/");
};

export default api;