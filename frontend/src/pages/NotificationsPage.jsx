import React, { useState, useEffect } from 'react';
import { FiBell, FiCheck, FiBook, FiFileText, FiRefreshCw, FiFilter } from 'react-icons/fi';
import { getNotifications, markAsRead, markAllAsRead } from '../services/notificationService';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread
  const navigate = useNavigate();

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await getNotifications({
        limit: 50,
        nonLues: filter === 'unread',
      });
      setNotifications(data.notifications || []);
    } catch (error) {
      console.error('Erreur chargement notifications:', error);
      toast.error('Erreur lors du chargement des notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [filter]);

  const handleMarkAsRead = async (notificationId, lien) => {
    try {
      await markAsRead(notificationId);
      setNotifications(prev =>
        prev.map(n => (n._id === notificationId ? { ...n, lu: true } : n))
      );

      if (lien) {
        navigate(lien);
      }
    } catch (error) {
      console.error('Erreur marquer comme lue:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, lu: true })));
      toast.success('Toutes les notifications ont été marquées comme lues');
    } catch (error) {
      console.error('Erreur marquer toutes comme lues:', error);
      toast.error('Erreur lors du marquage des notifications');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'cours':
        return <FiBook className="text-blue-600" size={20} />;
      case 'devoir':
        return <FiFileText className="text-orange-600" size={20} />;
      default:
        return <FiBell className="text-slate-600" size={20} />;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const unreadCount = notifications.filter(n => !n.lu).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Notifications
              </h1>
            </div>
            {unreadCount > 0 && (
              <p className="text-sm text-slate-500 font-medium ml-3">
                {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadNotifications}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200 disabled:opacity-50"
            >
              <FiRefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Actualiser</span>
            </button>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 hover:shadow-lg transition-all duration-200"
              >
                <FiCheck size={13} />
                <span className="hidden sm:inline">Tout marquer</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <FiFilter size={12} className="text-slate-400" />
          <div className="flex gap-1.5">
            <button
              onClick={() => setFilter('all')}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-bold transition-all duration-200 ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/20'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
              }`}
            >
              Toutes
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-bold transition-all duration-200 ${
                filter === 'unread'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/20'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
              }`}
            >
              Non lues {unreadCount > 0 && `(${unreadCount})`}
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
            <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto" />
            <p className="text-sm text-slate-500 mt-4">Chargement des notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 py-20 flex flex-col items-center text-center px-8 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-5">
              <FiBell size={28} className="text-slate-300" />
            </div>
            <h3 className="font-bold text-slate-700 text-base mb-1.5">
              {filter === 'unread' ? 'Aucune notification non lue' : 'Aucune notification'}
            </h3>
            <p className="text-sm text-slate-400 max-w-xs">
              {filter === 'unread'
                ? 'Vous avez lu toutes vos notifications'
                : 'Vous recevrez des notifications ici'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif._id}
                onClick={() => handleMarkAsRead(notif._id, notif.lien)}
                className={`bg-white rounded-xl border border-slate-100 p-5 hover:shadow-lg hover:border-blue-200 transition-all duration-300 cursor-pointer ${
                  !notif.lu ? 'ring-2 ring-blue-100' : ''
                }`}
              >
                <div className="flex gap-4">
                  <div className="shrink-0 w-12 h-12 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-slate-900 text-base">
                          {notif.titre}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                          {notif.message}
                        </p>
                        <p className="text-xs text-slate-400 mt-2">
                          {formatDate(notif.createdAt)}
                        </p>
                      </div>
                      {!notif.lu && (
                        <span className="shrink-0 w-3 h-3 bg-blue-600 rounded-full animate-pulse" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
