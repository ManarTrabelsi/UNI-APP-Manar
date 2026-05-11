// frontend/src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache'
  },
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Token envoyé:', token.substring(0, 20) + '...');
    } else {
      console.warn('⚠️ Aucun token trouvé dans localStorage');
    }
    console.log('📤 Requête:', config.method.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('❌ Erreur intercepteur request:', error);
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les réponses et erreurs
api.interceptors.response.use(
  (response) => {
    console.log('📥 Réponse:', response.config.url, 'Status:', response.status);
    console.log('📦 Données reçues:', response.data);
    return response;
  },
  (error) => {
    console.error('❌ Erreur réponse:', error.config?.url, error.response?.status);
    
    // Vérifier si c'est une erreur 401
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      const isLoginRequest = url.includes('/auth/connexion');
      
      if (!isLoginRequest) {
        console.warn('🚪 Token invalide ou expiré, redirection vers login');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;