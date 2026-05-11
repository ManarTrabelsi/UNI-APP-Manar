import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiBook, FiUsers, FiFileText, FiStar, FiClock, 
  FiCalendar, FiTrendingUp, FiChevronRight, FiRefreshCw,
  FiAlertCircle, FiCheckCircle, FiUpload, FiPlus, FiGrid,
  FiDownload, FiEye, FiAward
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   SKELETON LOADER
───────────────────────────────────────────── */
const DashboardSkeleton = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div className="space-y-2">
          <div className="h-8 bg-slate-200 rounded-lg w-64 animate-pulse" />
          <div className="h-4 bg-slate-100 rounded-lg w-48 animate-pulse" />
        </div>
        <div className="h-10 bg-slate-200 rounded-xl w-28 animate-pulse" />
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-slate-100 animate-pulse">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <div className="h-8 w-8 bg-slate-200 rounded-lg" />
                <div className="h-7 w-12 bg-slate-200 rounded" />
                <div className="h-3 w-16 bg-slate-100 rounded" />
              </div>
              <div className="h-10 w-10 bg-slate-100 rounded-full" />
            </div>
          </div>
        ))}
      </div>
      
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <div className="h-6 bg-slate-200 rounded w-48" />
        </div>
        <div className="divide-y divide-slate-100">
          {[1, 2, 3].map(i => (
            <div key={i} className="p-5">
              <div className="flex justify-between">
                <div className="space-y-2 flex-1">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                  <div className="h-3 bg-slate-100 rounded w-2/3" />
                </div>
                <div className="h-9 w-24 bg-slate-200 rounded-lg" />
              </div>
            </div>
          ))}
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
    blue: { bg: 'from-blue-500 to-blue-600', iconBg: 'bg-blue-100', iconColor: 'text-blue-600', trend: 'text-blue-600' },
    emerald: { bg: 'from-emerald-500 to-emerald-600', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600', trend: 'text-emerald-600' },
    amber: { bg: 'from-amber-500 to-amber-600', iconBg: 'bg-amber-100', iconColor: 'text-amber-600', trend: 'text-amber-600' },
    red: { bg: 'from-red-500 to-red-600', iconBg: 'bg-red-100', iconColor: 'text-red-600', trend: 'text-red-600' }
  };

  const style = colors[color] || colors.blue;

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">{label}</p>
          <p className="text-3xl font-black text-slate-800">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <FiTrendingUp size={10} className={style.trend} />
              <span className={`text-[10px] font-semibold ${style.trend}`}>{trendValue}</span>
              <span className="text-[10px] text-slate-400 ml-1">vs mois dernier</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl ${style.iconBg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={22} className={style.iconColor} />
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   DEVOIR CARD
───────────────────────────────────────────── */
const DevoirANoterCard = ({ devoir, onNoter, formatDate }) => {
  return (
    <div className="group p-5 hover:bg-gradient-to-r hover:from-amber-50/50 hover:to-transparent transition-all duration-300 border-b border-slate-100 last:border-b-0">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <h3 className="font-bold text-slate-800 group-hover:text-amber-700 transition-colors">
              {devoir.titre}
            </h3>
            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[9px] font-bold rounded-full">
              {devoir.aNoter} copie{devoir.aNoter > 1 ? 's' : ''} à noter
            </span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <FiBook size={10} />
              {devoir.ecue?.codeECUE}
            </span>
            <span className="flex items-center gap-1">
              <FiCalendar size={10} />
              Limite: {formatDate(devoir.dateLimite)}
            </span>
            <span className="flex items-center gap-1 text-amber-600 font-medium">
              <FiClock size={10} />
              En attente de notation
            </span>
          </div>
        </div>
        <button
          onClick={() => onNoter(devoir)}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-500 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
        >
          <FiStar size={14} />
          Noter
        </button>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   MODULE CARD
───────────────────────────────────────────── */
const ModuleCard = ({ module, onCreerDevoir, onDeposerCours }) => {
  return (
    <div className="group p-5 hover:bg-gradient-to-r hover:from-slate-50/50 hover:to-transparent transition-all duration-300 border-b border-slate-100 last:border-b-0">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">
              {module.codeECUE}
            </span>
            <h3 className="font-semibold text-slate-800 group-hover:text-blue-700 transition-colors">
              {module.nom}
            </h3>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
            {module.cmHeures > 0 && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-slate-100 rounded-full">
                <FiBook size={10} />
                CM: {module.cmHeures}h
              </span>
            )}
            {module.tdHeures > 0 && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-slate-100 rounded-full">
                <FiUsers size={10} />
                TD: {module.tdHeures}h
              </span>
            )}
            {module.tpHeures > 0 && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-slate-100 rounded-full">
                <FiGrid size={10} />
                TP: {module.tpHeures}h
              </span>
            )}
            <span className="flex items-center gap-1 px-2 py-0.5 bg-slate-100 rounded-full">
              <FiAward size={10} />
              Coeff: {module.coefficient}
            </span>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => onDeposerCours(module)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold hover:bg-emerald-100 hover:shadow-md transition-all duration-200"
            title="Déposer un cours"
          >
            <FiUpload size={12} />
            Cours
          </button>
          <button
            onClick={() => onCreerDevoir(module)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-100 hover:shadow-md transition-all duration-200"
            title="Créer un devoir"
          >
            <FiFileText size={12} />
            Devoir
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = ({ title, message, icon: Icon, actionLabel, onAction }) => (
  <div className="py-16 flex flex-col items-center text-center px-8">
    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-5">
      <Icon size={32} className="text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-700 text-lg mb-2">{title}</h3>
    <p className="text-sm text-slate-400 max-w-xs mb-6">{message}</p>
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
      >
        <FiPlus size={14} />
        {actionLabel}
      </button>
    )}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const EnseignantDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    modules: 0,
    etudiants: 0,
    devoirs: 0,
    aNoter: 0
  });
  const [devoirsANoter, setDevoirsANoter] = useState([]);
  const [modules, setModules] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    console.log('🔄 Début chargement dashboard...');
    
    try {
      // 1. Charger les modules
      console.log('📚 Chargement des modules...');
      const modulesRes = await api.get('/enseignant/mes-modules');
      console.log('✅ Réponse modules:', modulesRes);
      
      let modulesData = [];
      
      // Gérer différents formats de réponse
      if (Array.isArray(modulesRes.data)) {
        console.log('📦 Format: Array direct');
        modulesData = modulesRes.data;
      } else if (modulesRes.data && modulesRes.data.data && Array.isArray(modulesRes.data.data)) {
        console.log('📦 Format: {data: [...]}');
        modulesData = modulesRes.data.data;
      } else if (modulesRes.data && modulesRes.data.modules && Array.isArray(modulesRes.data.modules)) {
        console.log('📦 Format: {modules: [...]}');
        modulesData = modulesRes.data.modules;
      } else {
        console.warn('⚠️ Format de réponse inattendu:', modulesRes.data);
      }
      
      console.log('📚 Modules chargés:', modulesData.length, modulesData);
      setModules(modulesData);

      // 2. Charger les devoirs
      console.log('📝 Chargement des devoirs...');
      const devoirsRes = await api.get('/assignments/enseignant/mes-devoirs');
      console.log('✅ Réponse devoirs:', devoirsRes);
      
      const devoirs = devoirsRes.data.assignments || devoirsRes.data.data || devoirsRes.data || [];
      console.log('📝 Devoirs chargés:', devoirs.length);
      
      let aNoterCount = 0;
      const devoirsAvecSoumissions = [];
      
      // 3. Charger les soumissions pour chaque devoir
      for (const devoir of devoirs) {
        try {
          const soumissionsRes = await api.get(`/assignments/${devoir._id}/soumissions`);
          const soumissions = soumissionsRes.data.soumissions || soumissionsRes.data.data || soumissionsRes.data || [];
          const nonNotes = soumissions.filter(s => s.statut !== 'graded' && s.statut !== 'pending');
          
          if (nonNotes.length > 0) {
            aNoterCount += nonNotes.length;
            devoirsAvecSoumissions.push({
              ...devoir,
              aNoter: nonNotes.length,
              soumissions: nonNotes.slice(0, 3)
            });
          }
        } catch (e) {
          console.error('❌ Erreur chargement soumissions pour devoir', devoir._id, ':', e);
        }
      }
      
      console.log('⭐ Devoirs à noter:', aNoterCount);
      setDevoirsANoter(devoirsAvecSoumissions.slice(0, 5));
      
      // 4. Calculer les stats
      let totalEtudiants = modulesData.length * 24; // Estimation
      
      const newStats = {
        modules: modulesData.length,
        etudiants: totalEtudiants,
        devoirs: devoirs.length,
        aNoter: aNoterCount
      };
      
      console.log('📊 Stats calculées:', newStats);
      setStats(newStats);
      
      console.log('✅ Dashboard chargé avec succès');

    } catch (error) {
      console.error('❌ Erreur chargement dashboard:', error);
      console.error('Détails:', error.response?.data || error.message);
      toast.error('Impossible de charger le tableau de bord');
    } finally {
      setLoading(false);
      console.log('🏁 Fin chargement dashboard');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit'
    });
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Tableau de bord
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Vue d'ensemble de votre activité enseignante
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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            icon={FiBook} 
            label="Modules" 
            value={stats.modules} 
            color="blue"
            trend={true}
            trendValue="+0"
          />
          <StatCard 
            icon={FiUsers} 
            label="Étudiants" 
            value={stats.etudiants} 
            color="emerald"
            trend={true}
            trendValue="+12"
          />
          <StatCard 
            icon={FiFileText} 
            label="Devoirs créés" 
            value={stats.devoirs} 
            color="amber"
            trend={true}
            trendValue="+3"
          />
          <StatCard 
            icon={FiStar} 
            label="À noter" 
            value={stats.aNoter} 
            color="red"
          />
        </div>

        {/* Section : Devoirs à noter */}
        {devoirsANoter.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-amber-50/50 to-transparent">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <FiStar size={18} className="text-amber-600" />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800">Devoirs à noter</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {stats.aNoter} soumission{stats.aNoter > 1 ? 's' : ''} en attente de notation
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => navigate('/enseignant/devoirs/noter')}
                  className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Voir tout
                  <FiChevronRight size={14} />
                </button>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {devoirsANoter.map(devoir => (
                <DevoirANoterCard 
                  key={devoir._id} 
                  devoir={devoir} 
                  onNoter={() => navigate('/enseignant/devoirs/noter')}
                  formatDate={formatDate}
                />
              ))}
            </div>
          </div>
        )}

        {/* Section : Mes modules */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50/50 to-transparent">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                  <FiGrid size={18} className="text-blue-600" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-800">Mes modules</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {modules.length} module{modules.length > 1 ? 's' : ''} cette année
                  </p>
                </div>
              </div>
              <button 
                onClick={() => navigate('/enseignant/mes-modules')}
                className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                Voir détail
                <FiChevronRight size={14} />
              </button>
            </div>
          </div>
          
          {modules.length === 0 ? (
            <EmptyState 
              icon={FiBook}
              title="Aucun module"
              message="Aucun module ne vous a été attribué pour cette année"
              actionLabel="Voir mon planning"
              onAction={() => navigate('/enseignant/emploi-du-temps')}
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {modules.slice(0, 5).map(module => (
                <ModuleCard 
                  key={module._id} 
                  module={module} 
                  onCreerDevoir={() => navigate('/enseignant/devoirs/creer')}
                  onDeposerCours={() => navigate('/enseignant/cours/deposer')}
                />
              ))}
            </div>
          )}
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

export default EnseignantDashboard;