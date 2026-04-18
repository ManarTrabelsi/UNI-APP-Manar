import api from './api';

export const coursService = {
  deposer: (formData) => api.post('/cours', formData, { 
    headers: { 'Content-Type': 'multipart/form-data' } 
  }),
  lister: (params) => api.get('/cours', { params }),
  mesCours: (params) => api.get('/cours/mes-cours', { params }),
  mesModules: () => api.get('/cours/mes-modules'),
  getEtudiants: (params) => api.get('/cours/etudiants', { params }),
  modifier: (id, formData) => api.put(`/cours/${id}`, formData, { 
    headers: { 'Content-Type': 'multipart/form-data' } 
  }),
  supprimer: (id) => api.delete(`/cours/${id}`),
};