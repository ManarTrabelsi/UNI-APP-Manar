import React, { useState, useEffect } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiBook, FiGrid,
  FiRefreshCw, FiFilter, FiX, FiSave, FiAlertCircle,
  FiCheckCircle, FiInfo, FiAward, FiBriefcase,
  FiMapPin, FiFileText
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const DEPARTEMENTS = [
  { value: 'informatique', label: 'Informatique', color: 'blue', icon: FiBook },
  { value: 'energetique', label: 'Énergétique', color: 'amber', icon: FiAward },
  { value: 'electronique', label: 'Électronique', color: 'emerald', icon: FiGrid },
  { value: 'mecanique', label: 'Mécanique', color: 'orange', icon: FiBriefcase },
  { value: 'civil', label: 'Génie Civil', color: 'violet', icon: FiMapPin }
];

const getDepartementConfig = (departement) => {
  return DEPARTEMENTS.find(d => d.value === departement) || DEPARTEMENTS[0];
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
    violet: 'from-violet-500 to-violet-600',
    red: 'from-red-500 to-red-600',
    orange: 'from-orange-500 to-orange-600'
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
   DEPARTEMENT BADGE
───────────────────────────────────────────── */
const DepartementBadge = ({ departement }) => {
  const config = getDepartementConfig(departement);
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
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-slate-100 animate-pulse">
            <div className="h-3 bg-slate-200 rounded w-16 mb-2" />
            <div className="h-6 bg-slate-200 rounded w-12" />
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
        <div className="h-12 bg-slate-100" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => (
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
const EmptyState = ({ onAction }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-lg py-16 flex flex-col items-center text-center px-8">
    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-6">
      <FiBook size={36} className="text-slate-300" />
    </div>
    <h3 className="text-xl font-bold text-slate-700 mb-2">Aucune filière</h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
      Commencez par créer une première filière de l'institut
    </p>
    <button
      onClick={onAction}
      className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
    >
      <FiPlus size={14} />
      Nouvelle filière
    </button>
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const GererFilieres = () => {
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFiliere, setEditingFiliere] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, filiere: null });
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    code: '',
    nom: '',
    departement: 'informatique',
    description: ''
  });

  useEffect(() => {
    fetchFilieres();
  }, []);

  const fetchFilieres = async () => {
    setLoading(true);
    try {
      const res = await api.get('/filieres');
      setFilieres(res.data.filieres || []);
    } catch (error) {
      console.error('Erreur chargement:', error);
      toast.error('Impossible de charger les filières');
    } finally {
      setLoading(false);
    }
  };

  // Statistiques par département
  const stats = {
    total: filieres.length,
    informatique: filieres.filter((f) => f.departement === 'informatique').length,
    energetique: filieres.filter((f) => f.departement === 'energetique').length,
    electronique: filieres.filter((f) => f.departement === 'electronique').length,
    mecanique: filieres.filter((f) => f.departement === 'mecanique').length,
    civil: filieres.filter((f) => f.departement === 'civil').length
  };

  const openCreateModal = () => {
    setEditingFiliere(null);
    setErrors({});
    setForm({
      code: '',
      nom: '',
      departement: 'informatique',
      description: ''
    });
    setShowModal(true);
  };

  const openEditModal = (filiere) => {
    setEditingFiliere(filiere);
    setErrors({});
    setForm({
      code: filiere.code || '',
      nom: filiere.nom || '',
      departement: filiere.departement || 'informatique',
      description: filiere.description || ''
    });
    setShowModal(true);
  };

  const openDeleteConfirm = (filiere) => {
    setDeleteConfirm({ isOpen: true, filiere });
  };

  const handleDeleteConfirm = async () => {
    const filiere = deleteConfirm.filiere;
    if (!filiere) return;
    
    try {
      await api.delete(`/filieres/${filiere._id}`);
      toast.success('Filière supprimée avec succès');
      fetchFilieres();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer cette filière');
    } finally {
      setDeleteConfirm({ isOpen: false, filiere: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.code.trim()) newErrors.code = 'Le code est requis';
    if (!form.nom.trim()) newErrors.nom = 'Le nom est requis';
    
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
      if (editingFiliere) {
        await api.put(`/filieres/${editingFiliere._id}`, form);
        toast.success('Filière modifiée avec succès');
      } else {
        await api.post('/filieres', form);
        toast.success('Filière créée avec succès');
      }
      setShowModal(false);
      fetchFilieres();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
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
                Gérer les filières
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Créez, modifiez et gérez les filières de l'institut
            </p>
          </div>
          
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-bold rounded-xl hover:shadow-lg transition-all duration-200"
          >
            <FiPlus size={14} />
            Nouvelle filière
          </button>
        </div>

        {/* Cartes statistiques */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <StatCard label="Total" value={stats.total} color="blue" icon={FiBook} />
          <StatCard label="Informatique" value={stats.informatique} color="blue" icon={FiBook} />
          <StatCard label="Énergétique" value={stats.energetique} color="amber" icon={FiAward} />
          <StatCard label="Électronique" value={stats.electronique} color="emerald" icon={FiGrid} />
          <StatCard label="Mécanique/Civil" value={stats.mecanique + stats.civil} color="violet" icon={FiBriefcase} />
        </div>

        {/* Liste des filières */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Code</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filière</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Département</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Description</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filieres.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-16 text-center">
                      <EmptyState onAction={openCreateModal} />
                    </td>
                  </tr>
                ) : (
                  filieres.map((filiere) => {
                    const deptConfig = getDepartementConfig(filiere.departement);
                    const DeptIcon = deptConfig.icon;
                    
                    return (
                      <tr key={filiere._id} className="hover:bg-slate-50/80 transition-all duration-200">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                              <FiCheckCircle size={14} className="text-blue-600" />
                            </div>
                            <span className="font-mono text-sm font-bold text-blue-600">{filiere.code}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-800">{filiere.nom}</span>
                        </td>
                        <td className="py-3 px-4">
                          <DepartementBadge departement={filiere.departement} />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <FiFileText size={12} className="text-slate-400" />
                            <span className="text-sm text-slate-500 line-clamp-1">
                              {filiere.description || '—'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-center gap-1">
                            <button
                              onClick={() => openEditModal(filiere)}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                              title="Modifier"
                            >
                              <FiEdit2 size={16} />
                            </button>
                            <button
                              onClick={() => openDeleteConfirm(filiere)}
                              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                              title="Supprimer"
                            >
                              <FiTrash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          
          {/* Résumé */}
          {filieres.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-[11px] text-slate-500 px-4 pb-3">
              <span className="flex items-center gap-1">
                <FiBook size={11} />
                Total: {filieres.length} filière{filieres.length > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* MODAL CRÉATION/MODIFICATION */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <FiBook size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      {editingFiliere ? 'Modifier filière' : 'Nouvelle filière'}
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {editingFiliere ? 'Modifiez les informations ci-dessous' : 'Remplissez les informations ci-dessous'}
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
                  Code <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({...form, code: e.target.value.toUpperCase()})}
                  placeholder="EX: INF"
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all uppercase ${
                    errors.code ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                />
                {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code}</p>}
                <p className="text-[10px] text-slate-400 mt-1.5">Exemple: INF, MEC, GEN</p>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Nom <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={(e) => setForm({...form, nom: e.target.value})}
                  placeholder="Informatique"
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all ${
                    errors.nom ? 'border-red-400 bg-red-50' : 'border-slate-200'
                  }`}
                />
                {errors.nom && <p className="text-xs text-red-500 mt-1">{errors.nom}</p>}
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Département
                </label>
                <div className="relative">
                  <select
                    value={form.departement}
                    onChange={(e) => setForm({...form, departement: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-white appearance-none"
                  >
                    {DEPARTEMENTS.map((dept) => (
                      <option key={dept.value} value={dept.value}>
                        {dept.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <FiBriefcase size={14} className="text-slate-400" />
                  </div>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({...form, description: e.target.value})}
                  rows="3"
                  placeholder="Description de la filière..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-1.5">
                  {form.description.length} caractères
                </p>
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
                  {editingFiliere ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmation suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, filiere: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer la filière"
        message={`Êtes-vous sûr de vouloir supprimer la filière "${deleteConfirm.filiere?.nom}" ? Cette action est irréversible.`}
        confirmText="Oui, supprimer"
        cancelText="Annuler"
        type="danger"
      />
    </div>
  );
};

export default GererFilieres;