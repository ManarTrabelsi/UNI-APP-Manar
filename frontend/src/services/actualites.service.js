import api from './api';

export const actualitesService = {
  publier: (data) => api.post('/actualites', data),
  lister: (params) => api.get('/actualites', { params }),
  modifier: (id, data) => api.put(`/actualites/${id}`, data),
  toggleVisible: (id) => api.patch(`/actualites/${id}/visible`),
  supprimer: (id) => api.delete(`/actualites/${id}`),
};