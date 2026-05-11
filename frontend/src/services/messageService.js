import api from './api';

export const messageService = {
  // Envoyer un message
  envoyerMessage: (data) => api.post('/messages', data),
  
  // Récupérer les messages envoyés (enseignant)
  getMessagesEnvoyes: (params) => api.get('/messages/envoyes', { params }),
  
  // Récupérer les messages reçus (étudiant)
  getMessagesRecus: (params) => api.get('/messages/recus', { params }),
  
  // Marquer comme lu
  marquerCommeLu: (messageId) => api.patch(`/messages/${messageId}/lu`),
  
  // Obtenir le nombre de messages non lus
  getNombreNonLus: () => api.get('/messages/non-lus'),
  
  // Supprimer un message
  supprimerMessage: (messageId) => api.delete(`/messages/${messageId}`)
};
