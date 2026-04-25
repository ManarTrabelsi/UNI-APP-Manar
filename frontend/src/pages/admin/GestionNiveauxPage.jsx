import React, { useState, useEffect } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiBook, FiGrid,
  FiRefreshCw, FiFilter, FiX, FiSave, FiAlertCircle,
  FiCheckCircle, FiInfo, FiCalendar, FiAward,
  FiTrendingUp, FiStar, FiClipboard
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const CYCLES = [
  { value: 'preparatoire', label: 'Cycle Préparatoire', color: 'blue', icon: FiBook },
  { value: 'ingenieur', label: 'Cycle Ingénieur', color: 'emerald', icon: FiAward },
  { value: 'licence', label: 'Licence', color: 'violet', icon: FiStar },
  { value: 'master', label: 'Master', color: 'amber', icon: FiTrendingUp }
];

const SEMESTRES = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10'];

const getCycleConfig = (cycle) => {
  return CYCLES.find(c => c.value === cycle) || CYCLES[0];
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
const StatCard = ({ label, value, color, icon: Icon }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
    violet: 'from-violet-500 to-violet-600'
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
          <p className={`text-2xl font-black bg-gradient-to-r ${colors[color]} bg-clip-text text-transparent`}>
            {value}
          </p>
        </div>
        <div className={`w-10 h-10 rounded-xl bg-${color}-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
          <Icon size={18} className={`text-${color}-600`} />
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   CYCLE BADGE
───────────────────────────────────────────── */
const CycleBadge = ({ cycle }) => {
  const config = getCycleConfig(cycle);
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border bg-${config.color}-50 text-${config.color}-700 border-${config.color}-200`}>
      <Icon size={9} />
      {config.label}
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
      {hasFilters ? 'Aucun niveau trouvé' : 'Aucun niveau'}
    </h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
      {hasFilters 
        ? 'Aucun niveau ne correspond à vos critères de recherche'
        : 'Commencez par créer un premier niveau d\'études'}
    </p>
    {!hasFilters && (
      <button
        onClick={onAction}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
      >
        <FiPlus size={14} />
        Nouveau niveau
      </button>
    )}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const GererNiveaux = () => {
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingNiveau, setEditingNiveau] = useState(null);
  const [filterFiliere, setFilterFiliere] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, niveau: null });
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    nom: '',
    cycle: 'preparatoire',
    filiere: '',
    semestreDebut: 'S1',
    semestreFin: 'S2',
    creditTotal: 60,
    seuilValidation: 10
  });

  useEffect(() => {
    fetchNiveaux();
    fetchFilieres();
  }, []);

  const fetchNiveaux = async () => {
    setLoading(true);
    try {
      const res = await api.get('/niveaux');
      setNiveaux(res.data.niveaux || []);
    } catch (error) {
      console.error('Erreur chargement niveaux:', error);
      toast.error('Impossible de charger les niveaux');
    } finally {
      setLoading(false);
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
    total: niveaux.length,
    preparatoire: niveaux.filter(n => n.cycle === 'preparatoire').length,
    ingenieur: niveaux.filter(n => n.cycle === 'ingenieur').length,
    licenceMaster: niveaux.filter(n => n.cycle === 'licence' || n.cycle === 'master').length
  };

  const filteredNiveaux = filterFiliere
    ? niveaux.filter(n => n.filiere?._id === filterFiliere || n.filiere === filterFiliere)
    : niveaux;

  const hasFilters = !!filterFiliere;

  const openCreateModal = () => {
    setEditingNiveau(null);
    setErrors({});
    setForm({
      nom: '',
      cycle: 'preparatoire',
      filiere: filieres[0]?._id || '',
      semestreDebut: 'S1',
      semestreFin: 'S2',
      creditTotal: 60,
      seuilValidation: 10
    });
    setShowModal(true);
  };

  const openEditModal = (niveau) => {
    setEditingNiveau(niveau);
    setErrors({});
    setForm({
      nom: niveau.nom || '',
      cycle: niveau.cycle || 'preparatoire',
      filiere: niveau.filiere?._id || niveau.filiere || '',
      semestreDebut: niveau.semestreDebut || 'S1',
      semestreFin: niveau.semestreFin || 'S2',
      creditTotal: niveau.creditTotal || 60,
      seuilValidation: niveau.seuilValidation || 10
    });
    setShowModal(true);
  };

  const openDeleteConfirm = (niveau) => {
    setDeleteConfirm({ isOpen: true, niveau });
  };

  const handleDeleteConfirm = async () => {
    const niveau = deleteConfirm.niveau;
    if (!niveau) return;
    
    try {
      await api.delete(`/niveaux/${niveau._id}`);
      toast.success('Niveau supprimé avec succès');
      fetchNiveaux();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer ce niveau');
    } finally {
      setDeleteConfirm({ isOpen: false, niveau: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.nom) newErrors.nom = 'Le nom du niveau est requis';
    if (!form.filiere) newErrors.filiere = 'La filière est requise';
    if (form.creditTotal < 30 || form.creditTotal > 120) newErrors.creditTotal = 'Crédits entre 30 et 120';
    if (form.seuilValidation < 0 || form.seuilValidation > 20) newErrors.seuilValidation = 'Seuil entre 0 et 20';
    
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
      if (editingNiveau) {
        await api.put(`/niveaux/${editingNiveau._id}`, form);
        toast.success('Niveau modifié avec succès');
      } else {
        await api.post('/niveaux', form);
        toast.success('Niveau créé avec succès');
      }
      setShowModal(false);
      fetchNiveaux();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const getNiveauOptions = () => {
    return [
      { group: 'preparatoire', label: 'Cycle Préparatoire', options: [
        { value: 'CP1', label: 'CP1 - 1ère année préparatoire' },
        { value: 'CP2', label: 'CP2 - 2ème année préparatoire' }
      ]},
      { group: 'ingenieur', label: 'Cycle Ingénieur', options: [
        { value: 'ING1', label: 'ING1 - 1ère année ingénieur' },
        { value: 'ING2', label: 'ING2 - 2ème année ingénieur' },
        { value: 'ING3', label: 'ING3 - 3ème année ingénieur' }
      ]},
      { group: 'licence', label: 'Licence', options: [
        { value: 'L1', label: 'L1 - 1ère année licence' },
        { value: 'L2', label: 'L2 - 2ème année licence' },
        { value: 'L3', label: 'L3 - 3ème année licence' }
      ]},
      { group: 'master', label: 'Master', options: [
        { value: 'M1', label: 'M1 - 1ère année master' },
        { value: 'M2', label: 'M2 - 2ème année master' }
      ]}
    ];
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
                Gérer les niveaux
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Créez, modifiez et gérez les niveaux d'études
            </p>
          </div>
          
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-bold rounded-xl hover:shadow-lg transition-all duration-200"
          >
            <FiPlus size={14} />
            Nouveau niveau
          </button>
        </div>

        {/* Cartes statistiques */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total niveaux" value={stats.total} color="blue" icon={FiBook} />
          <StatCard label="Préparatoire" value={stats.preparatoire} color="violet" icon={FiStar} />
          <StatCard label="Ingénieur" value={stats.ingenieur} color="emerald" icon={FiAward} />
          <StatCard label="Licence/Master" value={stats.licenceMaster} color="amber" icon={FiTrendingUp} />
        </div>

        {/* Filtre par filière */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <FiFilter size={14} className="text-slate-400" />
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filtrer par filière :</label>
            </div>
            <select
              value={filterFiliere}
              onChange={(e) => setFilterFiliere(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white"
            >
              <option value="">Toutes les filières</option>
              {filieres.map(f => (
                <option key={f._id} value={f._id}>{f.code} - {f.nom}</option>
              ))}
            </select>
            
            {filterFiliere && (
              <button
                onClick={() => setFilterFiliere('')}
                className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1"
              >
                <FiX size={12} />
                Effacer
              </button>
            )}
          </div>
        </div>

        {/* Liste des niveaux */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Niveau</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Cycle</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filière</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Semestres</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Crédits</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Seuil</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredNiveaux.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center">
                      <EmptyState onAction={openCreateModal} hasFilters={hasFilters} />
                    </td>
                  </tr>
                ) : (
                  filteredNiveaux.map((niveau) => (
                    <tr key={niveau._id} className="hover:bg-slate-50/80 transition-all duration-200">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                            <FiClipboard size={14} className="text-blue-600" />
                          </div>
                          <span className="font-semibold text-slate-800">{niveau.nom}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <CycleBadge cycle={niveau.cycle} />
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">
                          {niveau.filiere?.code} - {niveau.filiere?.nom}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <FiCalendar size={12} className="text-slate-400" />
                          <span className="text-sm text-slate-600">
                            {niveau.semestreDebut} → {niveau.semestreFin}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-sm font-bold text-blue-600">{niveau.creditTotal}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-sm font-bold text-amber-600">{niveau.seuilValidation}/20</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-1">
                          <button
                            onClick={() => openEditModal(niveau)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                            title="Modifier"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(niveau)}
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
          {filteredNiveaux.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-[11px] text-slate-500 px-4 pb-3">
              <span className="flex items-center gap-1">
                <FiBook size={11} />
                Total: {niveaux.length} niveaux
              </span>
              <span>
                Affichage de {filteredNiveaux.length} niveau{filteredNiveaux.length > 1 ? 'x' : ''}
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
                      {editingNiveau ? 'Modifier niveau' : 'Nouveau niveau'}
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {editingNiveau ? 'Modifiez les informations ci-dessous' : 'Remplissez les informations ci-dessous'}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
                  <FiX size={18} className="text-slate-400" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Niveau */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Niveau <span className="text-red-500 text-xs">*</span>
                </label>
                <select
                  value={form.nom}
                  onChange={(e) => setForm({...form, nom: e.target.value})}
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white ${
                    errors.nom ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <option value="">Sélectionner un niveau</option>
                  {getNiveauOptions().map(group => (
                    <optgroup key={group.group} label={group.label}>
                      {group.options.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {errors.nom && <p className="text-xs text-red-500 mt-1">{errors.nom}</p>}
              </div>

              {/* Cycle */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Cycle
                </label>
                <select
                  value={form.cycle}
                  onChange={(e) => setForm({...form, cycle: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white"
                >
                  {CYCLES.map(cycle => (
                    <option key={cycle.value} value={cycle.value}>{cycle.label}</option>
                  ))}
                </select>
              </div>

              {/* Filière */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Filière <span className="text-red-500 text-xs">*</span>
                </label>
                <select
                  value={form.filiere}
                  onChange={(e) => setForm({...form, filiere: e.target.value})}
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white ${
                    errors.filiere ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                >
                  <option value="">Sélectionner une filière</option>
                  {filieres.map(f => (
                    <option key={f._id} value={f._id}>{f.code} - {f.nom}</option>
                  ))}
                </select>
                {errors.filiere && <p className="text-xs text-red-500 mt-1">{errors.filiere}</p>}
              </div>

              {/* Semestres */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <FiCalendar size={12} />
                    Semestre début
                  </label>
                  <select
                    value={form.semestreDebut}
                    onChange={(e) => setForm({...form, semestreDebut: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white"
                  >
                    {SEMESTRES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <FiCalendar size={12} />
                    Semestre fin
                  </label>
                  <select
                    value={form.semestreFin}
                    onChange={(e) => setForm({...form, semestreFin: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white"
                  >
                    {SEMESTRES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Crédits et Seuil */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <FiAward size={12} />
                    Crédits ECTS
                  </label>
                  <input
                    type="number"
                    value={form.creditTotal}
                    onChange={(e) => setForm({...form, creditTotal: parseInt(e.target.value)})}
                    min="30"
                    max="120"
                    className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all ${
                      errors.creditTotal ? 'border-red-400 bg-red-50' : 'border-slate-200'
                    }`}
                  />
                  {errors.creditTotal && <p className="text-xs text-red-500 mt-1">{errors.creditTotal}</p>}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <FiCheckCircle size={12} />
                    Seuil validation (/20)
                  </label>
                  <input
                    type="number"
                    value={form.seuilValidation}
                    onChange={(e) => setForm({...form, seuilValidation: parseFloat(e.target.value)})}
                    step="0.5"
                    min="0"
                    max="20"
                    className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all ${
                      errors.seuilValidation ? 'border-red-400 bg-red-50' : 'border-slate-200'
                    }`}
                  />
                  {errors.seuilValidation && <p className="text-xs text-red-500 mt-1">{errors.seuilValidation}</p>}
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
                  {editingNiveau ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmation suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, niveau: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le niveau"
        message={`Êtes-vous sûr de vouloir supprimer le niveau "${deleteConfirm.niveau?.nom}" ? Cette action est irréversible et peut affecter les groupes associés.`}
        confirmText="Oui, supprimer"
        cancelText="Annuler"
        type="danger"
      />
    </div>
  );
};

export default GererNiveaux;