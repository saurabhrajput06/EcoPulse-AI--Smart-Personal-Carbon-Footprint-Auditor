import axios from 'axios';

const DEFAULT_API_URL = import.meta.env.PROD
  ? 'https://ecopulse-ai-smart-personal-carbon.onrender.com'
  : 'http://localhost:5000';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/$/, '');
export const TOKEN_STORAGE_KEY = 'ecopulse_token';
export const USER_STORAGE_KEY = 'ecopulse_user';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT Bearer token automatically when present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const registerRequest = async (payload) => {
  const { data } = await api.post('/api/auth/register', payload);
  return data;
};

export const loginRequest = async (payload) => {
  const { data } = await api.post('/api/auth/login', payload);
  return data;
};

export const calculateAuditRequest = async (payload) => {
  const { data } = await api.post('/api/audit/calculate', payload);
  return data;
};

export const fetchAuditHistoryRequest = async () => {
  const { data } = await api.get('/api/audit/history');
  return data;
};

export const deleteAuditRequest = async (id) => {
  const { data } = await api.delete(`/api/audit/${id}`);
  return data;
};

export const clearAuditHistoryRequest = async () => {
  const { data } = await api.delete('/api/audit/history');
  return data;
};

export default api;
