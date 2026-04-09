import axios from 'axios';

const api = axios.create({
  // Adjust this URL to match your backend port
  baseURL: 'http://127.0.0.1:8000/api/v1',
});

// 🛡️ Request Interceptor: Attaches JWT to every outgoing call
api.interceptors.request.use((config) => {
  // 🔍 Must match the exact key used in your Login.jsx
  const token = localStorage.getItem('token'); 
  
  if (token) {
    // 🎯 Note: 'Bearer ' (with a space) is the standard format
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;