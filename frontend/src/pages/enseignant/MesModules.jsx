import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiBook, FiGrid, FiFileText, FiUpload, FiChevronDown, 
  FiChevronUp, FiRefreshCw, FiPlus, FiAward, FiClock,
  FiInfo, FiTrendingUp, FiUsers, FiCalendar
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const REGIME_CONFIG = {
  RM: { label: 'Régime Mixte', color: 'blue', style: 'bg-blue-50 text-blue-700 border-blue-200' },
  CC: { label: 'Contrôle Continu', color: 'emerald', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  SOUT: { label: 'Soutenance', color: 'violet', style: 'bg-violet-50 text-violet-700 border-violet-200' }
};

const TYPE_ICONS = {
  CM: { icon: FiBook, label: 'CM', color: 'blue' },
  TD: { icon: FiUsers, label: 'TD', color: 'emerald' },
  TP: { icon: FiGrid, label: 'TP', color: 'amber' }
};

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const getRegimeBadge = (regime) => {
  const config = REGIME_CONFIG[regime] || { label: regime, style: 'bg-slate-100 text-slate-700 border-slate-200' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${config.style}`}>
      <span className={`w-1.5 h-1.5 rounded-full bg-${config.color || 'slate'}-500`} />
      {config.label}
    </span>
  );
};

const getTypeIcon = (type) => {
  const config = TYPE_ICONS[type] || TYPE_ICONS.CM;
  const Icon = config.icon;
  return { Icon, label: config.label, color: config.color };
};

const formatHeures = (heures) => {
  if (!heures) return '0h';
  return `${heures}h`;
};

/* ─────────────────────────────────────────────
   SKELETON LOADER
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="h-8 bg-slate-200 rounded-lg w-48 animate-pulse" />
        <div className="h-4 bg-slate-100 rounded-lg w-64 animate-pulse" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-slate-100 animate-pulse">
            <div className="h-8 w-8 bg-slate-200 rounded-lg mb-2" />
            <div className="h-7 w-12 bg-slate-200 rounded mb-1" />
            <div className="h-3 w-16 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
            <div className="h-28 bg-slate-100" />
            <div className="p-4 space-y-3">
              <div className="h-4 bg-slate-200 rounded w-3/4" />
              <div className="h-10 bg-slate-100 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   STATS CARD
───────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, color }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
    violet: 'from-violet-500 to-violet-600'
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 p-4 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${colors[color]} flex items-center justify-center shadow-md`}>
          <Icon size={16} className="text-white" />
        </div>
        <div>
          <p className="text-2xl font-black text-slate-800">{value}</p>
          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{label}</p>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   MODULE CARD
───────────────────────────────────────────── */
const ModuleCard = ({ module, isExpanded, onToggle, onCreerDevoir, onDeposerCours }) => {
  const { Icon: TypeIcon, label: typeLabel, color: typeColor } = getTypeIcon(module.type);
  
  const heuresTotal = (module.cmHeures || 0) + (module.tdHeures || 0) + (module.tpHeures || 0);

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Header avec gradient */}
      <div className={`bg-gradient-to-r from-${typeColor}-600 to-${typeColor}-500 p-5 text-white`}>
        <div className="flex flex-wrap justify-between items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <TypeIcon size={14} className="text-white/80" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                {typeLabel} · ECUE
              </span>
            </div>
            <h3 className="font-bold text-lg">{module.codeECUE}</h3>
            <p className="text-sm text-white/90 mt-1 line-clamp-2">{module.nom}</p>
          </div>
          {getRegimeBadge(module.regime)}
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        {/* Heures */}
        <div className="flex flex-wrap justify-between items-center mb-4 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap gap-3">
            {module.cmHeures > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 rounded-lg">
                <FiBook size={11} className="text-blue-600" />
                <span className="text-xs font-semibold text-blue-700">CM {formatHeures(module.cmHeures)}</span>
              </div>
            )}
            {module.tdHeures > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 rounded-lg">
                <FiUsers size={11} className="text-emerald-600" />
                <span className="text-xs font-semibold text-emerald-700">TD {formatHeures(module.tdHeures)}</span>
              </div>
            )}
            {module.tpHeures > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 rounded-lg">
                <FiGrid size={11} className="text-amber-600" />
                <span className="text-xs font-semibold text-amber-700">TP {formatHeures(module.tpHeures)}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 rounded-lg">
            <FiAward size={11} className="text-slate-500" />
            <span className="text-xs font-semibold text-slate-600">Coeff {module.coefficient}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onCreerDevoir(module)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-blue-50 text-blue-700 rounded-xl text-sm font-semibold hover:bg-blue-100 hover:shadow-md transition-all duration-200"
          >
            <FiFileText size={14} />
            Créer devoir
          </button>
          <button
            onClick={() => onDeposerCours(module)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-semibold hover:bg-emerald-100 hover:shadow-md transition-all duration-200"
          >
            <FiUpload size={14} />
            Déposer cours
          </button>
          <button
            onClick={() => onToggle(module._id)}
            className="px-3 py-2.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all duration-200"
          >
            {isExpanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
          </button>
        </div>

        {/* Détails supplémentaires */}
        {isExpanded && (
          <div className="mt-4 p-4 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-100 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-start gap-2">
              <FiInfo size={14} className="text-slate-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</p>
                <p className="text-sm text-slate-600">{module.description || 'Aucune description fournie'}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <FiClock size={12} className="text-slate-400" />
                <span className="text-xs text-slate-600">
                  <span className="font-semibold">Volume horaire total:</span> {heuresTotal}h
                </span>
              </div>
              <div className="flex items-center gap-2">
                <FiTrendingUp size={12} className="text-slate-400" />
                <span className="text-xs text-slate-600">
                  <span className="font-semibold">Régime:</span> {module.regime}
                </span>
              </div>
            </div>
            {module.formuleCalcul && (
              <div className="flex items-start gap-2 pt-2 border-t border-slate-100">
                <FiAward size={14} className="text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Formule de calcul</p>
                  <p className="text-xs font-mono text-slate-600 bg-slate-100 px-2 py-1 rounded-lg inline-block">
                    {module.formuleCalcul}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = () => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-lg py-20 px-8 flex flex-col items-center text-center">
    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-6">
      <FiBook size={36} className="text-slate-300" />
    </div>
    <h3 className="text-xl font-bold text-slate-700 mb-2">Aucun module</h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed">
      Vous n'êtes actuellement affecté à aucun module.  
      Contactez l'administration pour ajouter vos enseignements.
    </p>
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const MesModules = () => {
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedModuleId, setExpandedModuleId] = useState(null);

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    setLoading(true);
    try {
      const res = await api.get('/enseignant/mes-modules');
      let modulesData = [];
      if (Array.isArray(res.data)) {
        modulesData = res.data;
      } else if (res.data && res.data.data && Array.isArray(res.data.data)) {
        modulesData = res.data.data;
      }
      setModules(modulesData);
    } catch (error) {
      console.error('Erreur chargement modules:', error);
      toast.error('Impossible de charger vos modules');
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (moduleId) => {
    setExpandedModuleId(expandedModuleId === moduleId ? null : moduleId);
  };

  const totalHeures = (type) => {
    return modules.reduce((sum, m) => sum + (m[type] || 0), 0);
  };

  if (loading) {
    return <SkeletonLoader />;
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
                Mes modules
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Les modules (ECUE) que vous enseignez cette année
            </p>
          </div>
          
          <button
            onClick={fetchModules}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200"
          >
            <FiRefreshCw size={13} className="group-hover:rotate-180 transition-transform duration-500" />
            <span className="hidden sm:inline">Actualiser</span>
          </button>
        </div>

        {/* Statistiques */}
        {modules.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={FiGrid} label="Modules" value={modules.length} color="blue" />
            <StatCard icon={FiBook} label="Heures CM" value={totalHeures('cmHeures')} color="violet" />
            <StatCard icon={FiUsers} label="Heures TD" value={totalHeures('tdHeures')} color="emerald" />
            <StatCard icon={FiGrid} label="Heures TP" value={totalHeures('tpHeures')} color="amber" />
          </div>
        )}

        {/* Liste des modules */}
        {modules.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {modules.map(module => (
              <ModuleCard
                key={module._id}
                module={module}
                isExpanded={expandedModuleId === module._id}
                onToggle={toggleExpand}
                onCreerDevoir={() => navigate('/enseignant/devoirs/creer', { state: { ecueId: module._id } })}
                onDeposerCours={() => navigate('/enseignant/cours/deposer', { state: { ecueId: module._id } })}
              />
            ))}
          </div>
        )}

        {/* Bouton refresh flottant */}
        <button
          onClick={fetchModules}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-blue-500 text-white p-3.5 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-200 z-40"
        >
          <FiRefreshCw size={18} />
        </button>
      </div>
    </div>
  );
};

export default MesModules;