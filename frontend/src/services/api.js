// frontend/src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs 401 (token expiré)
// ⚠️ IMPORTANT : Ne pas rediriger pour la route /auth/connexion
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Vérifier si c'est une erreur 401
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      // Ne pas rediriger si c'est la requête de connexion
      const isLoginRequest = url.includes('/auth/connexion');
      
      if (!isLoginRequest) {
        // Seulement pour les requêtes protégées (hors login)
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;