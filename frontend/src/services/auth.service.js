import api from './api';

export const authService = {
  inscription: (data)          => api.post('/auth/inscription', data),
  connexion:   (data)          => api.post('/auth/connexion', data),
  moi:         ()              => api.get('/auth/moi'),
  changerMotDePasse: (data)    => api.patch('/auth/changer-mot-de-passe', data),
  modifierProfil:   (data)     => api.patch('/auth/modifier-profil', data),
};