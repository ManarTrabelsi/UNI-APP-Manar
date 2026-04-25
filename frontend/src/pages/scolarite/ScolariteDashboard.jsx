import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiUsers, FiFileText, FiUserPlus, FiGrid, FiClock,
  FiTrendingUp, FiCheckCircle, FiAlertCircle, FiRefreshCw,
  FiCalendar, FiMail, FiBookOpen, FiAward, FiArrowRight,
  FiStar, FiBell, FiUserCheck
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const TYPE_DEMANDE = {
  attestation_inscription: { label: 'Attestation d\'inscription', color: 'blue', icon: FiFileText },
  releve_notes: { label: 'Relevé de notes', color: 'emerald', icon: FiAward },
  reclamation: { label: 'Réclamation', color: 'amber', icon: FiAlertCircle },
  autre: { label: 'Autre', color: 'slate', icon: FiFileText }
};

const STATUT_COLORS = {
  active: 'emerald',
  pending: 'amber',
  completed: 'blue',
  cancelled: 'red'
};

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const formatDate = (date) => {
  const d = new Date(date);
  const now = new Date();
  const diff = Math.floor((now - d) / (1000 * 60 * 60 * 24));
  
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Hier";
  if (diff < 7) return `Il y a ${diff} jours`;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
};

const getTypeConfig = (type) => {
  return TYPE_DEMANDE[type] || TYPE_DEMANDE.autre;
};

/* ─────────────────────────────────────────────
   SKELETON LOADER
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="h-8 bg-slate-200 rounded-lg w-64 animate-pulse" />
        <div className="h-4 bg-slate-100 rounded-lg w-80 animate-pulse" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 animate-pulse">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <div className="h-3 bg-slate-200 rounded w-20" />
                <div className="h-7 bg-slate-200 rounded w-12" />
              </div>
              <div className="w-10 h-10 bg-slate-100 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
          <div className="h-16 bg-slate-100" />
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-slate-50 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
          <div className="h-16 bg-slate-100" />
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-slate-50 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   STATS CARD
───────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, color, trend, trendValue }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
    violet: 'from-violet-500 to-violet-600'
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-black text-slate-800 mt-1">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <FiTrendingUp size={10} className="text-emerald-500" />
              <span className="text-[10px] font-semibold text-emerald-600">{trendValue}</span>
              <span className="text-[10px] text-slate-400 ml-1">vs mois dernier</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${colors[color]} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   ACTION CARD
───────────────────────────────────────────── */
const ActionCard = ({ icon: Icon, label, description, onClick, color }) => {
  const colors = {
    blue: 'from-blue-50 to-blue-100/50 group-hover:from-blue-100 group-hover:to-blue-200/50 text-blue-600',
    emerald: 'from-emerald-50 to-emerald-100/50 group-hover:from-emerald-100 group-hover:to-emerald-200/50 text-emerald-600',
    amber: 'from-amber-50 to-amber-100/50 group-hover:from-amber-100 group-hover:to-amber-200/50 text-amber-600',
    violet: 'from-violet-50 to-violet-100/50 group-hover:from-violet-100 group-hover:to-violet-200/50 text-violet-600'
  };

  return (
    <button
      onClick={onClick}
      className={`group p-4 rounded-xl border border-slate-100 text-left hover:shadow-md transition-all duration-200 bg-gradient-to-r ${colors[color]}`}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">
          <Icon size={18} className={`text-${color}-600`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-slate-800">{label}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">{description}</p>
        </div>
        <FiArrowRight size={14} className="text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-200 shrink-0" />
      </div>
    </button>
  );
};

/* ─────────────────────────────────────────────
   DEMANDE CARD
───────────────────────────────────────────── */
const DemandeCard = ({ demande, onTraiter }) => {
  const typeConfig = getTypeConfig(demande.type);
  const Icon = typeConfig.icon;
  
  return (
    <div className="group p-4 hover:bg-slate-50/80 transition-all duration-200 border-b border-slate-100 last:border-b-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className={`w-6 h-6 rounded-lg bg-${typeConfig.color}-100 flex items-center justify-center`}>
              <Icon size={11} className={`text-${typeConfig.color}-600`} />
            </div>
            <p className="text-sm font-semibold text-slate-800">{typeConfig.label}</p>
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <FiClock size={8} />
              {formatDate(demande.createdAt)}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            {demande.etudiant?.prenom} {demande.etudiant?.nom}
          </p>
          <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
            {demande.description}
          </p>
        </div>
        <button
          onClick={() => onTraiter(demande)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-[11px] font-semibold hover:bg-blue-100 hover:shadow-sm transition-all duration-200"
        >
          <FiFileText size={11} />
          Traiter
        </button>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   INSCRIPTION CARD
───────────────────────────────────────────── */
const InscriptionCard = ({ inscription }) => {
  const statutColor = STATUT_COLORS[inscription.statut] || 'slate';
  const isActive = inscription.statut === 'active';
  
  return (
    <div className="group p-4 hover:bg-slate-50/80 transition-all duration-200 border-b border-slate-100 last:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-7 h-7 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 flex items-center justify-center text-white text-[10px] font-bold">
                {inscription.etudiant?.prenom?.[0]}{inscription.etudiant?.nom?.[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {inscription.etudiant?.prenom} {inscription.etudiant?.nom}
                </p>
                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <FiMail size={8} />
                  {inscription.etudiant?.email}
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[10px] text-slate-500">
            <span className="flex items-center gap-1">
              <FiBookOpen size={8} />
              {inscription.groupe?.niveau?.nom || 'Niveau non défini'}
            </span>
            <span className="w-1 h-1 bg-slate-300 rounded-full" />
            <span className="flex items-center gap-1">
              <FiUsers size={8} />
              Groupe {inscription.groupe?.nom}
            </span>
            <span className="w-1 h-1 bg-slate-300 rounded-full" />
            <span className="flex items-center gap-1">
              <FiCalendar size={8} />
              {formatDate(inscription.createdAt)}
            </span>
          </div>
        </div>
        <div className="shrink-0">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold border bg-${statutColor}-50 text-${statutColor}-700 border-${statutColor}-200`}>
            {isActive ? <FiCheckCircle size={9} /> : <FiClock size={9} />}
            {isActive ? 'Active' : inscription.statut || 'En attente'}
          </span>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = ({ title, message, icon: Icon }) => (
  <div className="py-12 flex flex-col items-center text-center px-4">
    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-4">
      <Icon size={24} className="text-slate-300" />
    </div>
    <p className="text-sm font-medium text-slate-500">{title}</p>
    <p className="text-[11px] text-slate-400 mt-0.5">{message}</p>
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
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
      const usersRes = await api.get('/users?role=etudiant&limit=500');
      const demandesRes = await api.get('/demandes');
      const inscriptionsRes = await api.get('/inscriptions');
      const filieresRes = await api.get('/filieres');

      const etudiants = usersRes.data.users?.length || 0;
      const demandesEnAttente = (demandesRes.data.demandes || []).filter(d => d.statut === 'en_attente').length;
      
      const now = new Date();
      const inscriptionsCeMois = (inscriptionsRes.data.inscriptions || []).filter(ins => {
        const date = new Date(ins.createdAt);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }).length;

      const filieres = filieresRes.data.filieres?.length || 0;

      setStats({ etudiants, demandesEnAttente, inscriptionsCeMois, filieres });

      const demandes = (demandesRes.data.demandes || [])
        .filter(d => d.statut === 'en_attente')
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      setDemandesRecentes(demandes);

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

  const handleTraiterDemande = (demande) => {
    navigate('/scolarite/demandes');
  };

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Tableau de bord - Scolarité
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Vue d'ensemble de l'activité de l'institut
            </p>
          </div>
          
          <button
            onClick={fetchDashboardData}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200"
          >
            <FiRefreshCw size={13} className="group-hover:rotate-180 transition-transform duration-500" />
            <span className="hidden sm:inline">Actualiser</span>
          </button>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={FiUsers} label="Étudiants" value={stats.etudiants} color="blue" trend="+12%" />
          <StatCard icon={FiFileText} label="Demandes en attente" value={stats.demandesEnAttente} color="amber" />
          <StatCard icon={FiUserPlus} label="Inscriptions ce mois" value={stats.inscriptionsCeMois} color="emerald" trend="+8%" />
          <StatCard icon={FiGrid} label="Filières" value={stats.filieres} color="violet" />
        </div>

        {/* Contenu principal - 2 colonnes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Colonne gauche : Demandes en attente */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-amber-50/50 to-transparent">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <FiFileText size={18} className="text-amber-600" />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800">Demandes en attente</h2>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {stats.demandesEnAttente} demande{stats.demandesEnAttente > 1 ? 's' : ''} à traiter
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => navigate('/scolarite/demandes')}
                  className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Voir toutes
                  <FiArrowRight size={11} />
                </button>
              </div>
            </div>
            
            <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
              {demandesRecentes.length === 0 ? (
                <EmptyState 
                  title="Aucune demande en attente"
                  message="Toutes les demandes ont été traitées"
                  icon={FiCheckCircle}
                />
              ) : (
                demandesRecentes.map(demande => (
                  <DemandeCard 
                    key={demande._id} 
                    demande={demande} 
                    onTraiter={handleTraiterDemande}
                  />
                ))
              )}
            </div>
          </div>

          {/* Colonne droite : Dernières inscriptions */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-emerald-50/50 to-transparent">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <FiUserPlus size={18} className="text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800">Dernières inscriptions</h2>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Les 5 dernières inscriptions
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => navigate('/scolarite/inscriptions')}
                  className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Voir toutes
                  <FiArrowRight size={11} />
                </button>
              </div>
            </div>
            
            <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
              {inscriptionsRecentes.length === 0 ? (
                <EmptyState 
                  title="Aucune inscription récente"
                  message="Les nouvelles inscriptions apparaîtront ici"
                  icon={FiUserPlus}
                />
              ) : (
                inscriptionsRecentes.map(inscription => (
                  <InscriptionCard key={inscription._id} inscription={inscription} />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Actions rapides */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <ActionCard 
            icon={FiUserPlus}
            label="Nouvelle inscription"
            description="Inscrire un étudiant"
            onClick={() => navigate('/scolarite/inscriptions')}
            color="blue"
          />
          <ActionCard 
            icon={FiFileText}
            label="Traiter demandes"
            description="Gérer les demandes"
            onClick={() => navigate('/scolarite/demandes')}
            color="amber"
          />
          <ActionCard 
            icon={FiAward}
            label="Publier notes"
            description="Saisir les résultats"
            onClick={() => navigate('/scolarite/notes')}
            color="emerald"
          />
          <ActionCard 
            icon={FiBell}
            label="Actualités"
            description="Publier une annonce"
            onClick={() => navigate('/actualites')}
            color="violet"
          />
        </div>

        {/* Bouton refresh flottant */}
        <button
          onClick={fetchDashboardData}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-blue-500 text-white p-3.5 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-200 z-40"
        >
          <FiRefreshCw size={18} />
        </button>
      </div>
    </div>
  );
};

export default ScolariteDashboard;