import { useState, useEffect } from 'react';
import { FiMail, FiUser, FiClock, FiAlertCircle } from 'react-icons/fi';
import { messageService } from '../../services/messageService';
import { useAuth } from '../../context/AuthContext';
import { io } from 'socket.io-client';

const MessagerieEtudiant = () => {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [nonLus, setNonLus] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    chargerMessages();
    chargerNonLus();

    // Connexion Socket.IO
    const socket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000');
    
    socket.emit('join', user._id);

    socket.on('nouveau-message', (data) => {
      setMessages(prev => [data.message, ...prev]);
      setNonLus(prev => prev + 1);
    });

    return () => socket.disconnect();
  }, [user._id]);

  const chargerMessages = async () => {
    try {
      const { data } = await messageService.getMessagesRecus();
      setMessages(data.data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const chargerNonLus = async () => {
    try {
      const { data } = await messageService.getNombreNonLus();
      setNonLus(data.data.nonLus);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const marquerLu = async (messageId) => {
    try {
      await messageService.marquerCommeLu(messageId);
      chargerNonLus();
    } catch (error) {
      console.error('Erreur:', error);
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
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <FiMail className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Mes Messages</h1>
              <p className="text-slate-600">Messages de vos enseignants</p>
            </div>
          </div>
          {nonLus > 0 && (
            <div className="bg-red-500 text-white px-4 py-2 rounded-full font-semibold">
              {nonLus} non lu{nonLus > 1 ? 's' : ''}
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Liste des messages */}
          <div className="lg:col-span-1 bg-white rounded-2xl shadow-lg border border-slate-200 p-4">
            <h2 className="font-bold text-slate-900 mb-4">Boîte de réception</h2>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {messages.map((message) => {
                const estLu = message.lu?.some(l => l.etudiant === user._id);
                return (
                  <div
                    key={message._id}
                    onClick={() => {
                      setSelectedMessage(message);
                      if (!estLu) marquerLu(message._id);
                    }}
                    className={`p-3 rounded-xl cursor-pointer transition-all ${
                      selectedMessage?._id === message._id
                        ? 'bg-blue-50 border-2 border-blue-500'
                        : estLu
                        ? 'bg-slate-50 hover:bg-slate-100'
                        : 'bg-blue-50 border-2 border-blue-200 hover:bg-blue-100'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <h3 className={`font-semibold text-sm ${!estLu ? 'text-blue-900' : 'text-slate-700'}`}>
                        {message.sujet}
                      </h3>
                      {!estLu && <div className="w-2 h-2 bg-blue-600 rounded-full"></div>}
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <FiUser size={10} />
                      {message.expediteur?.nom} {message.expediteur?.prenom}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(message.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Détail du message */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
            {selectedMessage ? (
              <div>
                <div className="border-b border-slate-200 pb-4 mb-4">
                  <div className="flex items-start justify-between mb-3">
                    <h2 className="text-2xl font-bold text-slate-900">{selectedMessage.sujet}</h2>
                    <span className={`text-xs px-3 py-1 rounded-full border ${getPrioriteColor(selectedMessage.priorite)}`}>
                      {selectedMessage.priorite}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-600">
                    <span className="flex items-center gap-1">
                      <FiUser size={14} />
                      {selectedMessage.expediteur?.nom} {selectedMessage.expediteur?.prenom}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiClock size={14} />
                      {new Date(selectedMessage.createdAt).toLocaleString('fr-FR')}
                    </span>
                  </div>
                </div>
                <div className="prose max-w-none">
                  <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {selectedMessage.contenu}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <FiMail className="text-slate-300 mb-4" size={64} />
                <p className="text-slate-500 text-lg">Sélectionnez un message pour le lire</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessagerieEtudiant;
