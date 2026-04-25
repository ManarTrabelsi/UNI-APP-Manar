import React, { useState, useEffect } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiBook, FiGrid,
  FiClock, FiAward, FiRefreshCw, FiFilter,
  FiX, FiSave, FiAlertCircle, FiCheckCircle,
  FiInfo, FiCalendar, FiUsers, FiFileText
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const REGIME_CONFIG = [
  { value: 'CC', label: 'CC - Contrôle Continu', color: 'emerald', icon: FiCheckCircle },
  { value: 'RM', label: 'RM - Régime Mixte', color: 'blue', icon: FiUsers },
  { value: 'SOUT', label: 'SOUT - Soutenance', color: 'violet', icon: FiFileText }
];

const getRegimeConfig = (regime) => {
  return REGIME_CONFIG.find(r => r.value === regime) || REGIME_CONFIG[0];
};

/* ─────────────────────────────────────────────
   CONFIRMATION MODAL
───────────────────────────────────────────── */
const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirmer', cancelText = 'Annuler', type = 'danger' }) => {
  if (!isOpen) return null;

  const typeStyles = {
    danger: {
      icon: 'text-red-600',
      button: 'bg-gradient-to-r from-red-600 to-red-500 hover:shadow-red-500/30',
      bg: 'bg-red-50'
    },
    warning: {
      icon: 'text-amber-600',
      button: 'bg-gradient-to-r from-amber-600 to-amber-500 hover:shadow-amber-500/30',
      bg: 'bg-amber-50'
    },
    info: {
      icon: 'text-blue-600',
      button: 'bg-gradient-to-r from-blue-600 to-blue-500 hover:shadow-blue-500/30',
      bg: 'bg-blue-50'
    }
  };

  const style = typeStyles[type] || typeStyles.danger;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 text-center">
          <div className={`w-14 h-14 mx-auto rounded-full ${style.bg} flex items-center justify-center mb-4`}>
            <FiAlertCircle size={28} className={style.icon} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
          <p className="text-sm text-slate-500 mb-6">{message}</p>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all">
              {cancelText}
            </button>
            <button onClick={onConfirm} className={`flex-1 py-2.5 ${style.button} text-white rounded-xl font-bold transition-all duration-200 shadow-md`}>
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   STATS CARD
───────────────────────────────────────────── */
const StatCard = ({ label, value, color }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
    violet: 'from-violet-500 to-violet-600'
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-all duration-200">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-black bg-gradient-to-r ${colors[color]} bg-clip-text text-transparent`}>
        {value}
      </p>
    </div>
  );
};

/* ─────────────────────────────────────────────
   REGIME BADGE
───────────────────────────────────────────── */
const RegimeBadge = ({ regime }) => {
  const config = getRegimeConfig(regime);
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border bg-${config.color}-50 text-${config.color}-700 border-${config.color}-200`}>
      <Icon size={9} />
      {config.label}
    </span>
  );
};

/* ─────────────────────────────────────────────
   HEURES DISPLAY
───────────────────────────────────────────── */
const HeuresDisplay = ({ cm, td, tp }) => {
  const heures = [];
  if (cm > 0) heures.push(`CM: ${cm}h`);
  if (td > 0) heures.push(`TD: ${td}h`);
  if (tp > 0) heures.push(`TP: ${tp}h`);
  
  if (heures.length === 0) return <span className="text-xs text-slate-400">—</span>;
  
  return (
    <div className="flex flex-wrap gap-1 justify-center">
      {heures.map((h, i) => (
        <span key={i} className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-full">
          {h}
        </span>
      ))}
    </div>
  );
};

/* ─────────────────────────────────────────────
   SKELETON LOADER
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="space-y-2">
          <div className="h-8 bg-slate-200 rounded-lg w-48 animate-pulse" />
          <div className="h-4 bg-slate-100 rounded-lg w-64 animate-pulse" />
        </div>
        <div className="h-10 bg-slate-200 rounded-xl w-40 animate-pulse" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-slate-100 animate-pulse">
            <div className="h-3 bg-slate-200 rounded w-16 mb-2" />
            <div className="h-6 bg-slate-200 rounded w-12" />
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 p-4 animate-pulse">
        <div className="flex gap-4">
          <div className="h-10 bg-slate-100 rounded-xl w-48" />
          <div className="h-10 bg-slate-100 rounded-xl w-48" />
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
        <div className="h-12 bg-slate-100" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-slate-50 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = ({ onAction, hasFilters }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-lg py-16 flex flex-col items-center text-center px-8">
    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-6">
      <FiBook size={36} className="text-slate-300" />
    </div>
    <h3 className="text-xl font-bold text-slate-700 mb-2">
      {hasFilters ? 'Aucun ECUE trouvé' : 'Aucun ECUE'}
    </h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
      {hasFilters 
        ? 'Aucun ECUE ne correspond à vos critères de recherche'
        : 'Commencez par créer un premier ECUE'}
    </p>
    {!hasFilters && (
      <button
        onClick={onAction}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
      >
        <FiPlus size={14} />
        Nouvel ECUE
      </button>
    )}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const GestionECUEPage = () => {
  const [ecues, setEcues] = useState([]);
  const [ues, setUes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingECUE, setEditingECUE] = useState(null);
  const [filterUE, setFilterUE] = useState('');
  const [filterNiveau, setFilterNiveau] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, ecue: null });
  const [form, setForm] = useState({
    codeECUE: '',
    nom: '',
    ue: '',
    coefficient: 2,
    regime: 'CC',
    formuleCalcul: '',
    cmHeures: 0,
    tdHeures: 0,
    tpHeures: 0,
    actif: true
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchECUEs();
    fetchUEs();
    fetchNiveaux();
    fetchFilieres();
  }, []);

  const fetchECUEs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/ecues');
      setEcues(res.data.ecues || []);
    } catch (error) {
      console.error('Erreur chargement ECUE:', error);
      toast.error('Impossible de charger les ECUE');
    } finally {
      setLoading(false);
    }
  };

  const fetchUEs = async () => {
    try {
      const res = await api.get('/ues');
      setUes(res.data.ues || []);
    } catch (error) {
      console.error('Erreur chargement UE:', error);
    }
  };

  const fetchNiveaux = async () => {
    try {
      const res = await api.get('/niveaux');
      setNiveaux(res.data.niveaux || []);
    } catch (error) {
      console.error('Erreur chargement niveaux:', error);
    }
  };

  const fetchFilieres = async () => {
    try {
      const res = await api.get('/filieres');
      setFilieres(res.data.filieres || []);
    } catch (error) {
      console.error('Erreur chargement filieres:', error);
    }
  };

  // Statistiques
  const stats = {
    total: ecues.length,
    actifs: ecues.filter(e => e.actif !== false).length,
    regimes: {
      CC: ecues.filter(e => e.regime === 'CC').length,
      RM: ecues.filter(e => e.regime === 'RM').length,
      SOUT: ecues.filter(e => e.regime === 'SOUT').length
    }
  };

  // Filtrer les ECUE
  let filteredEcues = ecues;
  if (filterUE) {
    filteredEcues = filteredEcues.filter(ecue => ecue.ue?._id === filterUE || ecue.ue === filterUE);
  }
  if (filterNiveau) {
    const uesDuNiveau = ues.filter(ue => ue.niveau?._id === filterNiveau || ue.niveau === filterNiveau);
    const ueIds = uesDuNiveau.map(ue => ue._id);
    filteredEcues = filteredEcues.filter(ecue => ueIds.includes(ecue.ue?._id || ecue.ue));
  }

  const hasFilters = !!(filterNiveau || filterUE);

  const openCreateModal = () => {
    setEditingECUE(null);
    setErrors({});
    setForm({
      codeECUE: '',
      nom: '',
      ue: ues[0]?._id || '',
      coefficient: 2,
      regime: 'CC',
      formuleCalcul: '',
      cmHeures: 0,
      tdHeures: 0,
      tpHeures: 0,
      actif: true
    });
    setShowModal(true);
  };

  const openEditModal = (ecue) => {
    setEditingECUE(ecue);
    setErrors({});
    setForm({
      codeECUE: ecue.codeECUE || '',
      nom: ecue.nom || '',
      ue: ecue.ue?._id || ecue.ue || '',
      coefficient: ecue.coefficient || 2,
      regime: ecue.regime || 'CC',
      formuleCalcul: ecue.formuleCalcul || '',
      cmHeures: ecue.cmHeures || 0,
      tdHeures: ecue.tdHeures || 0,
      tpHeures: ecue.tpHeures || 0,
      actif: ecue.actif !== false
    });
    setShowModal(true);
  };

  const openDeleteConfirm = (ecue) => {
    setDeleteConfirm({ isOpen: true, ecue });
  };

  const handleDeleteConfirm = async () => {
    const ecue = deleteConfirm.ecue;
    if (!ecue) return;
    
    try {
      await api.delete(`/ecues/${ecue._id}`);
      toast.success('ECUE supprimé avec succès');
      fetchECUEs();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer cet ECUE');
    } finally {
      setDeleteConfirm({ isOpen: false, ecue: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.codeECUE.trim()) newErrors.codeECUE = 'Le code ECUE est requis';
    if (!form.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!form.ue) newErrors.ue = "L'UE parente est requise";
    if (form.coefficient < 0.5 || form.coefficient > 10) newErrors.coefficient = 'Coefficient entre 0.5 et 10';
    if (form.cmHeures < 0) newErrors.cmHeures = 'Valeur invalide';
    if (form.tdHeures < 0) newErrors.tdHeures = 'Valeur invalide';
    if (form.tpHeures < 0) newErrors.tpHeures = 'Valeur invalide';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    try {
      if (editingECUE) {
        await api.put(`/ecues/${editingECUE._id}`, form);
        toast.success('ECUE modifié avec succès');
      } else {
        await api.post('/ecues', form);
        toast.success('ECUE créé avec succès');
      }
      setShowModal(false);
      fetchECUEs();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const getUeInfo = (ue) => {
    if (!ue) return 'UE inconnue';
    const niveau = niveaux.find(n => n._id === (ue.niveau?._id || ue.niveau));
    const filiere = filieres.find(f => f._id === niveau?.filiere);
    return `${filiere?.code || '?'} - ${niveau?.nom || '?'} - ${ue.codeUE}`;
  };

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Gérer les ECUE
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Modules d'enseignement - Éléments Constitutifs d'UE
            </p>
          </div>
          
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-bold rounded-xl hover:shadow-lg transition-all duration-200"
          >
            <FiPlus size={14} />
            Nouvel ECUE
          </button>
        </div>

        {/* Cartes statistiques */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total ECUE" value={stats.total} color="blue" />
          <StatCard label="Actifs" value={stats.actifs} color="emerald" />
          <StatCard label="CC" value={stats.regimes.CC} color="emerald" />
          <StatCard label="RM / SOUT" value={stats.regimes.RM + stats.regimes.SOUT} color="violet" />
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <FiFilter size={14} className="text-slate-400" />
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Niveau :</label>
            </div>
            <select
              value={filterNiveau}
              onChange={(e) => {
                setFilterNiveau(e.target.value);
                setFilterUE('');
              }}
              className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white"
            >
              <option value="">Tous les niveaux</option>
              {niveaux.map(n => {
                const filiere = filieres.find(f => f._id === n.filiere);
                return (
                  <option key={n._id} value={n._id}>
                    {filiere?.code || '?'} - {n.nom}
                  </option>
                );
              })}
            </select>
            
            {filterNiveau && (
              <>
                <div className="flex items-center gap-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">UE :</label>
                  <select
                    value={filterUE}
                    onChange={(e) => setFilterUE(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white"
                  >
                    <option value="">Toutes les UE</option>
                    {ues.filter(ue => ue.niveau?._id === filterNiveau || ue.niveau === filterNiveau).map(ue => (
                      <option key={ue._id} value={ue._id}>{ue.codeUE} - {ue.nom}</option>
                    ))}
                  </select>
                </div>
                
                <button
                  onClick={() => { setFilterNiveau(''); setFilterUE(''); }}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1"
                >
                  <FiX size={12} />
                  Effacer
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tableau des ECUE */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Code</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">ECUE</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">UE parente</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Régime</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Heures</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Coeff</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEcues.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-16 text-center">
                      <EmptyState onAction={openCreateModal} hasFilters={hasFilters} />
                    </td>
                  </tr>
                ) : (
                  filteredEcues.map((ecue) => (
                    <tr key={ecue._id} className="hover:bg-slate-50/80 transition-all duration-200">
                      <td className="py-3 px-4">
                        <span className="font-mono text-sm font-bold text-blue-600">{ecue.codeECUE}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="font-semibold text-slate-800">{ecue.nom}</span>
                          {ecue.actif === false && (
                            <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              Inactif
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">{getUeInfo(ecue.ue)}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <RegimeBadge regime={ecue.regime} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <HeuresDisplay cm={ecue.cmHeures} td={ecue.tdHeures} tp={ecue.tpHeures} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-sm font-bold text-amber-600">{ecue.coefficient}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-1">
                          <button
                            onClick={() => openEditModal(ecue)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                            title="Modifier"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(ecue)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                            title="Supprimer"
                          >
                            <FiTrash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Résumé */}
          {filteredEcues.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-[11px] text-slate-500 px-4 pb-3">
              <span className="flex items-center gap-1">
                <FiBook size={11} />
                Total: {ecues.length} ECUE
              </span>
              <span>
                Affichage de {filteredEcues.length} ECUE{filteredEcues.length > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* MODAL CRÉATION/MODIFICATION */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <FiBook size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      {editingECUE ? 'Modifier ECUE' : 'Nouvel ECUE'}
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {editingECUE ? 'Modifiez les informations ci-dessous' : 'Remplissez les informations ci-dessous'}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
                  <FiX size={18} className="text-slate-400" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Code ECUE <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={form.codeECUE}
                  onChange={(e) => setForm({...form, codeECUE: e.target.value.toUpperCase()})}
                  placeholder="EX: ALGO301"
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all uppercase ${
                    errors.codeECUE ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                />
                {errors.codeECUE && <p className="text-xs text-red-500 mt-1">{errors.codeECUE}</p>}
                <p className="text-[10px] text-slate-400 mt-1.5">Exemple: ALGO301, PROG302</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Nom <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={(e) => setForm({...form, nom: e.target.value})}
                  placeholder="Algorithmique Avancée"
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all ${
                    errors.nom ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                />
                {errors.nom && <p className="text-xs text-red-500 mt-1">{errors.nom}</p>}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  UE parente <span className="text-red-500 text-xs">*</span>
                </label>
                <select
                  value={form.ue}
                  onChange={(e) => setForm({...form, ue: e.target.value})}
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white ${
                    errors.ue ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <option value="">Sélectionner une UE</option>
                  {ues.map(ue => (
                    <option key={ue._id} value={ue._id}>
                      {ue.codeUE} - {ue.nom}
                    </option>
                  ))}
                </select>
                {errors.ue && <p className="text-xs text-red-500 mt-1">{errors.ue}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    Régime
                  </label>
                  <select
                    value={form.regime}
                    onChange={(e) => setForm({...form, regime: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white"
                  >
                    {REGIME_CONFIG.map(r => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    Coefficient
                  </label>
                  <input
                    type="number"
                    value={form.coefficient}
                    onChange={(e) => setForm({...form, coefficient: parseFloat(e.target.value)})}
                    step="0.5"
                    min="0.5"
                    max="10"
                    className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all ${
                      errors.coefficient ? 'border-red-400 bg-red-50' : 'border-slate-200'
                    }`}
                  />
                  {errors.coefficient && <p className="text-xs text-red-500 mt-1">{errors.coefficient}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="flex items-center gap-1 text-sm font-semibold text-slate-700 mb-2">
                    CM (h)
                  </label>
                  <input
                    type="number"
                    value={form.cmHeures}
                    onChange={(e) => setForm({...form, cmHeures: parseInt(e.target.value) || 0})}
                    min="0"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-sm font-semibold text-slate-700 mb-2">
                    TD (h)
                  </label>
                  <input
                    type="number"
                    value={form.tdHeures}
                    onChange={(e) => setForm({...form, tdHeures: parseInt(e.target.value) || 0})}
                    min="0"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-sm font-semibold text-slate-700 mb-2">
                    TP (h)
                  </label>
                  <input
                    type="number"
                    value={form.tpHeures}
                    onChange={(e) => setForm({...form, tpHeures: parseInt(e.target.value) || 0})}
                    min="0"
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Formule de calcul
                </label>
                <input
                  type="text"
                  value={form.formuleCalcul}
                  onChange={(e) => setForm({...form, formuleCalcul: e.target.value})}
                  placeholder="Ex: (3*DS + 7*EXAMEN)/10"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all"
                />
                <p className="text-[10px] text-slate-400 mt-1.5">
                  Formule pour le calcul automatique de la moyenne
                </p>
              </div>

              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <input
                  type="checkbox"
                  id="actif"
                  checked={form.actif}
                  onChange={(e) => setForm({...form, actif: e.target.checked})}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500/20"
                />
                <label htmlFor="actif" className="text-sm font-medium text-slate-700">
                  ECUE actif (visible pour les enseignants et étudiants)
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white py-2.5 rounded-xl font-bold hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <FiSave size={14} />
                  {editingECUE ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmation suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, ecue: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer l'ECUE"
        message={`Êtes-vous sûr de vouloir supprimer l'ECUE "${deleteConfirm.ecue?.codeECUE} - ${deleteConfirm.ecue?.nom}" ? Cette action est irréversible.`}
        confirmText="Oui, supprimer"
        cancelText="Annuler"
        type="danger"
      />
    </div>
  );
};

export default GestionECUEPage;