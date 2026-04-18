import api from './api';

export const notesService = {
  publier: (data) => api.post('/notes', data),
  lister: (params) => api.get('/notes', { params }),
  mesNotes: (params) => api.get('/notes/mes-notes', { params }),
  modifier: (id, data) => api.patch(`/notes/${id}`, data),
  supprimer: (id) => api.delete(`/notes/${id}`),
};