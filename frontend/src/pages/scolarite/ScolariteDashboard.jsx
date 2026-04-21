import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';

const ScolariteDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    etudiants: 0,
    demandesEnAttente: 0,
    inscriptionsCeMois: 0,
    filieres: 0
  });
  const [demandesRecentes, setDemandesRecentes] = useState([]);
  const [inscriptionsRecentes, setInscriptionsRecentes] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Récupérer les statistiques
      const usersRes = await api.get('/users?role=etudiant&limit=500');
      const demandesRes = await api.get('/demandes');
      const inscriptionsRes = await api.get('/inscriptions');
      const filieresRes = await api.get('/filieres');

      const etudiants = usersRes.data.users?.length || 0;
      const demandesEnAttente = (demandesRes.data.demandes || []).filter(d => d.statut === 'en_attente').length;
      
      // Inscriptions de ce mois
      const now = new Date();
      const inscriptionsCeMois = (inscriptionsRes.data.inscriptions || []).filter(ins => {
        const date = new Date(ins.createdAt);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }).length;

      const filieres = filieresRes.data.filieres?.length || 0;

      setStats({
        etudiants,
        demandesEnAttente,
        inscriptionsCeMois,
        filieres
      });

      // 2. Dernières demandes en attente
      const demandes = (demandesRes.data.demandes || [])
        .filter(d => d.statut === 'en_attente')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      setDemandesRecentes(demandes);

      // 3. Dernières inscriptions
      const inscriptions = (inscriptionsRes.data.inscriptions || [])
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      setInscriptionsRecentes(inscriptions);

    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
      toast.error('Impossible de charger le tableau de bord');
    } finally {
      setLoading(false);
    }
  };

  const getTypeLabel = (type) => {
    const types = {
      attestation_inscription: '📄 Attestation',
      releve_notes: '📊 Relevé de notes',
      reclamation: '⚠️ Réclamation',
      autre: '📝 Autre'
    };
    return types[type] || type;
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = Math.floor((now - d) / (1000 * 60 * 60 * 24));
    
    if (diff === 0) return "Aujourd'hui";
    if (diff === 1) return "Hier";
    if (diff < 7) return `Il y a ${diff} jours`;
    return d.toLocaleDateString('fr-FR');
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/4"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-100 rounded-xl"></div>)}
          </div>
          <div className="h-64 bg-slate-100 rounded-xl"></div>
          <div className="h-64 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      {/* En-tête */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">📋 Tableau de bord - Scolarité</h1>
        <p className="text-slate-500 text-sm mt-1">Bienvenue, voici l'activité de l'institut</p>
      </div>

      {/* 4 Cartes statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Étudiants</p>
              <p className="text-2xl font-bold text-slate-800">{stats.etudiants}</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Demandes en attente</p>
              <p className="text-2xl font-bold text-amber-600">{stats.demandesEnAttente}</p>
            </div>
            <div className="text-3xl">📋</div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Inscriptions ce mois</p>
              <p className="text-2xl font-bold text-green-600">{stats.inscriptionsCeMois}</p>
            </div>
            <div className="text-3xl">📝</div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border p-4 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Filières</p>
              <p className="text-2xl font-bold text-slate-800">{stats.filieres}</p>
            </div>
            <div className="text-3xl">🏫</div>
          </div>
        </div>
      </div>

      {/* Demandes en attente */}
      <div className="bg-white rounded-xl border shadow-sm mb-6 overflow-hidden">
        <div className="p-4 bg-amber-50 border-b flex justify-between items-center">
          <div>
            <h2 className="font-bold text-slate-800">📋 Demandes en attente</h2>
            <p className="text-xs text-slate-500 mt-0.5">{stats.demandesEnAttente} demande(s) à traiter</p>
          </div>
          <button 
            onClick={() => navigate('/scolarite/demandes')}
            className="text-sm text-blue-600 font-semibold hover:text-blue-800"
          >
            Voir toutes →
          </button>
        </div>
        <div className="divide-y">
          {demandesRecentes.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <div className="text-4xl mb-2">✅</div>
              <p className="text-sm">Aucune demande en attente</p>
            </div>
          ) : (
            demandesRecentes.map(demande => (
              <div key={demande._id} className="p-4 hover:bg-slate-50 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-800">
                        {getTypeLabel(demande.type)}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDate(demande.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">
                      {demande.etudiant?.prenom} {demande.etudiant?.nom}
                    </p>
                    <p className="text-xs text-slate-400 line-clamp-1">
                      {demande.description}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/scolarite/demandes')}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition"
                  >
                    Traiter
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Dernières inscriptions */}
      <div className="bg-white rounded-xl border shadow-sm mb-6 overflow-hidden">
        <div className="p-4 bg-green-50 border-b flex justify-between items-center">
          <div>
            <h2 className="font-bold text-slate-800">📝 Dernières inscriptions</h2>
            <p className="text-xs text-slate-500 mt-0.5">Les 5 dernières inscriptions</p>
          </div>
          <button 
            onClick={() => navigate('/scolarite/inscriptions')}
            className="text-sm text-blue-600 font-semibold hover:text-blue-800"
          >
            Voir toutes →
          </button>
        </div>
        <div className="divide-y">
          {inscriptionsRecentes.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <div className="text-4xl mb-2">📭</div>
              <p className="text-sm">Aucune inscription récente</p>
            </div>
          ) : (
            inscriptionsRecentes.map(inscription => (
              <div key={inscription._id} className="p-4 hover:bg-slate-50 transition">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800">
                        {inscription.etudiant?.prenom} {inscription.etudiant?.nom}
                      </span>
                      <span className="text-xs text-slate-400">
                        {inscription.etudiant?.email}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      <span>🎓 {inscription.groupe?.niveau?.nom || 'Niveau'}</span>
                      <span>👥 Groupe {inscription.groupe?.nom}</span>
                      <span>📅 {formatDate(inscription.createdAt)}</span>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    inscription.statut === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {inscription.statut === 'active' ? '✅ Active' : inscription.statut}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => navigate('/scolarite/inscriptions')}
          className="bg-white p-4 rounded-xl border text-center hover:shadow-md transition group"
        >
          <div className="text-2xl mb-1 group-hover:scale-110 transition">📝</div>
          <p className="text-sm font-semibold text-slate-700">Nouvelle inscription</p>
        </button>
        <button
          onClick={() => navigate('/scolarite/demandes')}
          className="bg-white p-4 rounded-xl border text-center hover:shadow-md transition group"
        >
          <div className="text-2xl mb-1 group-hover:scale-110 transition">📋</div>
          <p className="text-sm font-semibold text-slate-700">Traiter demandes</p>
        </button>
        <button
          onClick={() => navigate('/scolarite/notes')}
          className="bg-white p-4 rounded-xl border text-center hover:shadow-md transition group"
        >
          <div className="text-2xl mb-1 group-hover:scale-110 transition">⭐</div>
          <p className="text-sm font-semibold text-slate-700">Publier notes</p>
        </button>
        <button
          onClick={() => navigate('/actualites')}
          className="bg-white p-4 rounded-xl border text-center hover:shadow-md transition group"
        >
          <div className="text-2xl mb-1 group-hover:scale-110 transition">📢</div>
          <p className="text-sm font-semibold text-slate-700">Actualités</p>
        </button>
      </div>

      {/* Bouton refresh */}
      <button
        onClick={fetchDashboardData}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition"
      >
        🔄
      </button>
    </div>
  );
};

export default ScolariteDashboard;