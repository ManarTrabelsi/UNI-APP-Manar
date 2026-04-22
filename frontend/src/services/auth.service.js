// frontend/src/services/auth.service.js
import api from './api';

export const authService = {
  connexion: (credentials) => api.post('/auth/connexion', credentials),
  moi: () => api.get('/auth/moi'),
  changerMotDePasse: (data) => api.patch('/auth/changer-mot-de-passe', data),
  modifierProfil: (data) => api.patch('/auth/modifier-profil', data),
};