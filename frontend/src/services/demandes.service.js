import api from './api';

export const demandesService = {
  creer:         (formData) => api.post('/demandes', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  mesDemandes:   (params)   => api.get('/demandes/mes-demandes', { params }),
  toutes:        (params)   => api.get('/demandes', { params }),
  unedemande:    (id)       => api.get(`/demandes/${id}`),
  modifier:      (id, data) => api.put(`/demandes/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changerStatut: (id, data) => api.patch(`/demandes/${id}/statut`, data),
  supprimer:     (id)       => api.delete(`/demandes/${id}`),
};