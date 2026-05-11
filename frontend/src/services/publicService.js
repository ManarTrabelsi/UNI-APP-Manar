import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Récupérer les statistiques publiques
export const getPublicStats = async () => {
  try {
    const response = await axios.get(`${API_URL}/public/stats`);
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    throw error;
  }
};
