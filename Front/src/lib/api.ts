import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('@CDA:token');

    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403 || error.response?.status === 401) {
      console.warn("Sessão inválida. Redirecionando...");
      if (typeof window !== 'undefined') {
        localStorage.removeItem('@CDA:token');
        // Força um recarregamento para o Gate do __root.tsx agir
        window.location.href = '/auth';
      }
    }
    return Promise.reject(error);
  }
);