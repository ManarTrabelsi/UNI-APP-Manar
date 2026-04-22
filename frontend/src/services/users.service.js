import api from './api';

export const usersService = {
  tous:         (params) => api.get('/users', { params }),
  un:           (id)     => api.get(`/users/${id}`),
  modifier:     (id, d)  => api.patch(`/users/${id}`, d),
  toggleActif:  (id)     => api.patch(`/users/${id}/actif`),
  changerRole:  (id, d)  => api.patch(`/users/${id}/role`, d),
  supprimer:    (id)     => api.delete(`/users/${id}`),
};