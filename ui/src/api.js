import axios from 'axios';
import { auth } from './auth';

const api = axios.create({
  baseURL: '/api/v1',
});

api.interceptors.request.use((config) => {
  const token = auth.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // ✅ При 401 просто очищаем токены. 
    // App.jsx подписан на событие 'authStateChanged' и сам скроет Navbar.
    // ProtectedRoute перенаправит на /login при следующем рендере.
    if (error.response?.status === 401) {
      auth.clearTokens(); 
    }
    return Promise.reject(error);
  }
);

export default api;