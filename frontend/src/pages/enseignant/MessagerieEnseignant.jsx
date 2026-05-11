import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { FiSend, FiMail, FiUsers, FiAlertCircle, FiTrash2, FiClock } from 'react-icons/fi';
import { messageService } from '../../services/messageService';
import api from '../../services/api';

const MessagerieEnseignant = () => {
  const [messages, setMessages] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    typeDestinataire: 'tous',
    groupe: '',
    sujet: '',
    contenu: '',
    priorite: 'normale'
  });

  useEffect(() => {
    chargerMessages();
    chargerGroupes();
  }, []);

  const chargerMessages = async () => {
    try {
      const { data } = await messageService.getMessagesEnvoyes();
      setMessages(data.data);
    } catch (error) {
      console.error('Erreur chargement messages:', error);
    }
  };

  const chargerGroupes = async () => {
    try {
      const { data } = await api.get('/groupes');
      setGroupes(data.data || []);
    } catch (error) {
      console.error('Erreur chargement groupes:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await messageService.envoyerMessage(formData);
      toast.success('Message envoyé avec succès !');
      setFormData({
        typeDestinataire: 'tous',
        groupe: '',
        sujet: '',
        contenu: '',
        priorite: 'normale'
      });
      chargerMessages();
    } catch (error) {
      toast.error('Erreur lors de l\'envoi du message');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const supprimerMessage = async (messageId) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce message ?')) return;

    try {
      await messageService.supprimerMessage(messageId);
      toast.success('Message supprimé');
      chargerMessages();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const getPrioriteColor = (priorite) => {
    switch (priorite) {
      case 'urgente': return 'bg-red-100 text-red-700 border-red-200';
      case 'importante': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <FiMail className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Messagerie</h1>
              <p className="text-slate-600">Communiquez avec vos étudiants en temps réel</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Formulaire d'envoi */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FiSend className="text-blue-600" />
              Nouveau message
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Destinataires */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Destinataires
                </label>
                <select
                  value={formData.typeDestinataire}
                  onChange={(e) => setFormData({ ...formData, typeDestinataire: e.target.value, groupe: '' })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  required
                >
                  <option value="tous">Tous les étudiants</option>
                  <option value="groupe">Un groupe spécifique</option>
                </select>
              </div>

              {/* Sélection du groupe */}
              {formData.typeDestinataire === 'groupe' && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Groupe
                  </label>
                  <select
                    value={formData.groupe}
                    onChange={(e) => setFormData({ ...formData, groupe: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    required
                  >
                    <option value="">Sélectionner un groupe</option>
                    {groupes.map(groupe => (
                      <option key={groupe._id} value={groupe._id}>
                        {groupe.nom}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Priorité */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Priorité
                </label>
                <select
                  value={formData.priorite}
                  onChange={(e) => setFormData({ ...formData, priorite: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="normale">Normale</option>
                  <option value="importante">Importante</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>

              {/* Sujet */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Sujet
                </label>
                <input
                  type="text"
                  value={formData.sujet}
                  onChange={(e) => setFormData({ ...formData, sujet: e.target.value })}
                  placeholder="Objet du message"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  required
                />
              </div>

              {/* Contenu */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Message
                </label>
                <textarea
                  value={formData.contenu}
                  onChange={(e) => setFormData({ ...formData, contenu: e.target.value })}
                  placeholder="Écrivez votre message ici..."
                  rows="6"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none"
                  required
                />
              </div>

              {/* Bouton d'envoi */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Envoi en cours...</span>
                  </>
                ) : (
                  <>
                    <FiSend size={18} />
                    <span>Envoyer le message</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Liste des messages envoyés */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <FiClock className="text-indigo-600" />
              Messages envoyés
            </h2>

            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <FiMail className="mx-auto text-slate-300 mb-3" size={48} />
                  <p className="text-slate-500">Aucun message envoyé</p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message._id}
                    className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900">{message.sujet}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-1 rounded-full border ${getPrioriteColor(message.priorite)}`}>
                            {message.priorite}
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <FiUsers size={12} />
                            {message.typeDestinataire === 'tous' ? 'Tous' : message.groupe?.nom || 'Groupe'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => supprimerMessage(message._id)}
                        className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2">{message.contenu}</p>
                    <p className="text-xs text-slate-400 mt-2">
                      {new Date(message.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessagerieEnseignant;
