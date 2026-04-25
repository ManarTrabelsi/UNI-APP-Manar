import React, { useState, useEffect } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiBook, FiGrid,
  FiAward, FiRefreshCw, FiFilter, FiX, FiSave,
  FiAlertCircle, FiCheckCircle, FiInfo, FiCalendar
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const SEMESTRES = [
  'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'
];

const SEMESTRE_COLORS = {
  S1: 'blue', S2: 'emerald', S3: 'violet', S4: 'amber',
  S5: 'red', S6: 'indigo', S7: 'pink', S8: 'cyan',
  S9: 'emerald', S10: 'amber'
};

const getSemestreConfig = (semestre) => {
  const color = SEMESTRE_COLORS[semestre] || 'slate';
  return { color, icon: FiCalendar };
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
   SEMESTRE BADGE
───────────────────────────────────────────── */
const SemestreBadge = ({ semestre }) => {
  const config = getSemestreConfig(semestre);
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border bg-${config.color}-50 text-${config.color}-700 border-${config.color}-200`}>
      <Icon size={9} />
      {semestre}
    </span>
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
      {hasFilters ? 'Aucune UE trouvée' : 'Aucune UE'}
    </h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
      {hasFilters 
        ? 'Aucune UE ne correspond à vos critères de recherche'
        : 'Commencez par créer une première UE'}
    </p>
    {!hasFilters && (
      <button
        onClick={onAction}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
      >
        <FiPlus size={14} />
        Nouvelle UE
      </button>
    )}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const GererUE = () => {
  const [ues, setUes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUE, setEditingUE] = useState(null);
  const [filterNiveau, setFilterNiveau] = useState('');
  const [filterSemestre, setFilterSemestre] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, ue: null });
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    codeUE: '',
    nom: '',
    credits: 6,
    coefficient: 1,
    semestre: 'S1',
    niveau: '',
    actif: true
  });

  useEffect(() => {
    fetchUEs();
    fetchNiveaux();
    fetchFilieres();
  }, []);

  const fetchUEs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/ues');
      setUes(res.data.ues || []);
    } catch (error) {
      console.error('Erreur chargement UE:', error);
      toast.error('Impossible de charger les UE');
    } finally {
      setLoading(false);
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
    total: ues.length,
    actifs: ues.filter(u => u.actif !== false).length,
    semestres: {
      S1: ues.filter(u => u.semestre === 'S1').length,
      S2: ues.filter(u => u.semestre === 'S2').length,
      S3: ues.filter(u => u.semestre === 'S3').length,
      S4: ues.filter(u => u.semestre === 'S4').length,
      S5: ues.filter(u => u.semestre === 'S5').length,
      S6: ues.filter(u => u.semestre === 'S6').length
    }
  };

  // Filtrer les UE
  let filteredUes = ues;
  if (filterNiveau) {
    filteredUes = filteredUes.filter(ue => ue.niveau?._id === filterNiveau || ue.niveau === filterNiveau);
  }
  if (filterSemestre) {
    filteredUes = filteredUes.filter(ue => ue.semestre === filterSemestre);
  }

  const hasFilters = !!(filterNiveau || filterSemestre);

  const openCreateModal = () => {
    setEditingUE(null);
    setErrors({});
    setForm({
      codeUE: '',
      nom: '',
      credits: 6,
      coefficient: 1,
      semestre: 'S1',
      niveau: niveaux[0]?._id || '',
      actif: true
    });
    setShowModal(true);
  };

  const openEditModal = (ue) => {
    setEditingUE(ue);
    setErrors({});
    setForm({
      codeUE: ue.codeUE || '',
      nom: ue.nom || '',
      credits: ue.credits || 6,
      coefficient: ue.coefficient || 1,
      semestre: ue.semestre || 'S1',
      niveau: ue.niveau?._id || ue.niveau || '',
      actif: ue.actif !== false
    });
    setShowModal(true);
  };

  const openDeleteConfirm = (ue) => {
    setDeleteConfirm({ isOpen: true, ue });
  };

  const handleDeleteConfirm = async () => {
    const ue = deleteConfirm.ue;
    if (!ue) return;
    
    try {
      await api.delete(`/ues/${ue._id}`);
      toast.success('UE supprimée avec succès');
      fetchUEs();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer cette UE');
    } finally {
      setDeleteConfirm({ isOpen: false, ue: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.codeUE.trim()) newErrors.codeUE = 'Le code UE est requis';
    if (!form.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!form.niveau) newErrors.niveau = 'Le niveau est requis';
    if (form.credits < 1 || form.credits > 30) newErrors.credits = 'Crédits entre 1 et 30';
    if (form.coefficient < 0.5 || form.coefficient > 10) newErrors.coefficient = 'Coefficient entre 0.5 et 10';
    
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
      if (editingUE) {
        await api.put(`/ues/${editingUE._id}`, form);
        toast.success('UE modifiée avec succès');
      } else {
        await api.post('/ues', form);
        toast.success('UE créée avec succès');
      }
      setShowModal(false);
      fetchUEs();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const getNiveauInfo = (niveau) => {
    if (!niveau) return 'Niveau inconnu';
    const filiere = filieres.find(f => f._id === niveau.filiere);
    return `${filiere?.code || '?'} - ${niveau.nom}`;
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
                Gérer les UE
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Unités d'Enseignement - Structure pédagogique
            </p>
          </div>
          
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-bold rounded-xl hover:shadow-lg transition-all duration-200"
          >
            <FiPlus size={14} />
            Nouvelle UE
          </button>
        </div>

        {/* Cartes statistiques */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total UE" value={stats.total} color="blue" />
          <StatCard label="Actives" value={stats.actifs} color="emerald" />
          <StatCard label="S1/S2" value={stats.semestres.S1 + stats.semestres.S2} color="violet" />
          <StatCard label="S3/S4" value={stats.semestres.S3 + stats.semestres.S4} color="amber" />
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
              onChange={(e) => setFilterNiveau(e.target.value)}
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
            
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Semestre :</label>
              <select
                value={filterSemestre}
                onChange={(e) => setFilterSemestre(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white"
              >
                <option value="">Tous les semestres</option>
                {SEMESTRES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            
            {(filterNiveau || filterSemestre) && (
              <button
                onClick={() => { setFilterNiveau(''); setFilterSemestre(''); }}
                className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1"
              >
                <FiX size={12} />
                Effacer
              </button>
            )}
          </div>
        </div>

        {/* Tableau des UE */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Code</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">UE</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Niveau</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Semestre</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Crédits</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Coeff</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <EmptyState onAction={openCreateModal} hasFilters={hasFilters} />
                    </td>
                  </tr>
                ) : (
                  filteredUes.map((ue) => (
                    <tr key={ue._id} className="hover:bg-slate-50/80 transition-all duration-200">
                      <td className="py-3 px-4">
                        <span className="font-mono text-sm font-bold text-blue-600">{ue.codeUE}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="font-semibold text-slate-800">{ue.nom}</span>
                          {ue.actif === false && (
                            <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              Inactive
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">{getNiveauInfo(ue.niveau)}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <SemestreBadge semestre={ue.semestre} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-sm font-bold text-emerald-600">{ue.credits}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-sm text-slate-600">{ue.coefficient}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-1">
                          <button
                            onClick={() => openEditModal(ue)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                            title="Modifier"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(ue)}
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
          {filteredUes.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-[11px] text-slate-500 px-4 pb-3">
              <span className="flex items-center gap-1">
                <FiBook size={11} />
                Total: {ues.length} UE
              </span>
              <span>
                Affichage de {filteredUes.length} UE{filteredUes.length > 1 ? 's' : ''}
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
                      {editingUE ? 'Modifier UE' : 'Nouvelle UE'}
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {editingUE ? 'Modifiez les informations ci-dessous' : 'Remplissez les informations ci-dessous'}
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
                  Code UE <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={form.codeUE}
                  onChange={(e) => setForm({...form, codeUE: e.target.value.toUpperCase()})}
                  placeholder="EX: UE31"
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all uppercase ${
                    errors.codeUE ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                />
                {errors.codeUE && <p className="text-xs text-red-500 mt-1">{errors.codeUE}</p>}
                <p className="text-[10px] text-slate-400 mt-1.5">Exemple: UE31, UE32</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Nom <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={(e) => setForm({...form, nom: e.target.value})}
                  placeholder="Algorithmique et Programmation"
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all ${
                    errors.nom ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                />
                {errors.nom && <p className="text-xs text-red-500 mt-1">{errors.nom}</p>}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Niveau <span className="text-red-500 text-xs">*</span>
                </label>
                <select
                  value={form.niveau}
                  onChange={(e) => setForm({...form, niveau: e.target.value})}
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white ${
                    errors.niveau ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <option value="">Sélectionner un niveau</option>
                  {niveaux.map(n => {
                    const filiere = filieres.find(f => f._id === n.filiere);
                    return (
                      <option key={n._id} value={n._id}>
                        {filiere?.code || '?'} - {n.nom}
                      </option>
                    );
                  })}
                </select>
                {errors.niveau && <p className="text-xs text-red-500 mt-1">{errors.niveau}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    Semestre
                  </label>
                  <select
                    value={form.semestre}
                    onChange={(e) => setForm({...form, semestre: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white"
                  >
                    {SEMESTRES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    Crédits ECTS
                  </label>
                  <input
                    type="number"
                    value={form.credits}
                    onChange={(e) => setForm({...form, credits: parseInt(e.target.value)})}
                    min="1"
                    max="30"
                    className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all ${
                      errors.credits ? 'border-red-400 bg-red-50' : 'border-slate-200'
                    }`}
                  />
                  {errors.credits && <p className="text-xs text-red-500 mt-1">{errors.credits}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <input
                    type="checkbox"
                    id="actif"
                    checked={form.actif}
                    onChange={(e) => setForm({...form, actif: e.target.checked})}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500/20"
                  />
                  <label htmlFor="actif" className="text-sm font-medium text-slate-700">
                    UE active
                  </label>
                </div>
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
                  {editingUE ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmation suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, ue: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer l'UE"
        message={`Êtes-vous sûr de vouloir supprimer l'UE "${deleteConfirm.ue?.codeUE} - ${deleteConfirm.ue?.nom}" ? Cette action est irréversible.`}
        confirmText="Oui, supprimer"
        cancelText="Annuler"
        type="danger"
      />
    </div>
  );
};

export default GererUE;