import api from './api';

export const statsService = {
  resume:              () => api.get('/stats/resume'),
  parStatut:           () => api.get('/stats/demandes'),
  parType:             () => api.get('/stats/demandes-par-type'),
  parMois:             () => api.get('/stats/demandes-par-mois'),
  utilisateurs:        () => api.get('/stats/utilisateurs'),
  tempsTraitement:     () => api.get('/stats/temps-traitement-moyen'),
};