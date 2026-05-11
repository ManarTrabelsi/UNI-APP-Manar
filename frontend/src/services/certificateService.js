import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Créer une instance axios avec configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Créer une demande de certificat
export const creerDemandeCertificat = async (data) => {
  const response = await api.post('/certificates', data);
  return response.data;
};

// Obtenir mes certificats (étudiant)
export const getMesCertificats = async (params = {}) => {
  const response = await api.get('/certificates/mes-certificats', { params });
  return response.data;
};

// Obtenir tous les certificats (admin/scolarité)
export const getTousLesCertificats = async (params = {}) => {
  const response = await api.get('/certificates', { params });
  return response.data;
};

// Obtenir un certificat par ID
export const getCertificatById = async (id) => {
  const response = await api.get(`/certificates/${id}`);
  return response.data;
};

// Générer le certificat PDF (admin/scolarité)
export const genererCertificat = async (id) => {
  const response = await api.post(`/certificates/${id}/generer`);
  return response.data;
};

// Télécharger le certificat PDF
export const telechargerCertificat = async (id) => {
  const response = await api.get(`/certificates/${id}/download`, {
    responseType: 'blob',
  });
  return response.data;
};

// Changer le statut d'un certificat (admin/scolarité)
export const changerStatutCertificat = async (id, data) => {
  const response = await api.patch(`/certificates/${id}/statut`, data);
  return response.data;
};

// Obtenir les statistiques (admin/scolarité)
export const getStatistiquesCertificats = async (params = {}) => {
  const response = await api.get('/certificates/statistiques', { params });
  return response.data;
};

export default {
  creerDemandeCertificat,
  getMesCertificats,
  getTousLesCertificats,
  getCertificatById,
  genererCertificat,
  telechargerCertificat,
  changerStatutCertificat,
  getStatistiquesCertificats,
};
