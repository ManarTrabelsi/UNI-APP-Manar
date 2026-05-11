import api from './api';

/**
 * Récupérer les notifications de l'utilisateur connecté
 */
export const getNotifications = async (params = {}) => {
  const { limit = 20, nonLues = false } = params;
  const response = await api.get('/notifications', {
    params: { limit, nonLues },
  });
  return response.data;
};

/**
 * Compter les notifications non lues
 */
export const getUnreadCount = async () => {
  const response = await api.get('/notifications/count');
  return response.data;
};

/**
 * Marquer une notification comme lue
 */
export const markAsRead = async (notificationId) => {
  const response = await api.put(`/notifications/${notificationId}/lire`);
  return response.data;
};

/**
 * Marquer toutes les notifications comme lues
 */
export const markAllAsRead = async () => {
  const response = await api.put('/notifications/lire-toutes');
  return response.data;
};

export default {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};
