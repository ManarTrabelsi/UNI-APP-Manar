// frontend/src/services/stats.service.js
import api from './api';

export const statsService = {
  // Dashboard admin
  getDashboard: () => api.get('/admin/dashboard'),
  
  // Classement général
  getClassement: (params) => api.get('/admin/classement', { params }),
  
  // Statistiques mensuelles
  getStatsMensuelles: (annee) => api.get('/admin/stats/mensuelles', { params: { annee } }),
  
  // Statistiques par UE
  getStatsReussiteUE: (params) => api.get('/admin/stats/reussite-ue', { params }),
  
  // Statistiques par filière
  getStatsFiliere: (filiereId) => api.get(`/admin/stats/filiere/${filiereId}`),
};