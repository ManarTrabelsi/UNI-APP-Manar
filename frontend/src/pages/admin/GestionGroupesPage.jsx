import React, { useState, useEffect } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiUsers, FiGrid,
  FiRefreshCw, FiFilter, FiX, FiSave, FiAlertCircle,
  FiCheckCircle, FiInfo, FiCalendar, FiUserPlus,
  FiMaximize, FiMinimize
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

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
   OCCUPATION RATE BAR
───────────────────────────────────────────── */
const OccupationBar = ({ current, max }) => {
  const percentage = max > 0 ? (current / max) * 100 : 0;
  let color = 'blue';
  if (percentage >= 90) color = 'red';
  else if (percentage >= 75) color = 'amber';
  else if (percentage >= 50) color = 'green';
  else color = 'blue';

  return (
    <div className="w-full">
      <div className="flex justify-between text-[9px] text-slate-500 mb-0.5">
        <span>{current}/{max}</span>
        <span>{Math.round(percentage)}%</span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-300 bg-${color}-500`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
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
      <FiUsers size={36} className="text-slate-300" />
    </div>
    <h3 className="text-xl font-bold text-slate-700 mb-2">
      {hasFilters ? 'Aucun groupe trouvé' : 'Aucun groupe'}
    </h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
      {hasFilters 
        ? 'Aucun groupe ne correspond à vos critères de recherche'
        : 'Commencez par créer un premier groupe d\'étudiants'}
    </p>
    {!hasFilters && (
      <button
        onClick={onAction}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
      >
        <FiPlus size={14} />
        Nouveau groupe
      </button>
    )}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const GererGroupes = () => {
  const [groupes, setGroupes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGroupe, setEditingGroupe] = useState(null);
  const [filterNiveau, setFilterNiveau] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, groupe: null });
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    nom: '',
    niveau: '',
    anneeUniversitaire: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
    capaciteMax: 40,
    effectifActuel: 0
  });

  useEffect(() => {
    fetchGroupes();
    fetchNiveaux();
    fetchFilieres();
  }, []);

  const fetchGroupes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/groupes');
      setGroupes(res.data.groupes || []);
    } catch (error) {
      console.error('Erreur chargement groupes:', error);
      toast.error('Impossible de charger les groupes');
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
    total: groupes.length,
    placesTotales: groupes.reduce((sum, g) => sum + (g.capaciteMax || 0), 0),
    effectifTotal: groupes.reduce((sum, g) => sum + (g.effectifActuel || 0), 0),
    tauxRemplissage: 0
  };
  stats.tauxRemplissage = stats.placesTotales > 0 
    ? Math.round((stats.effectifTotal / stats.placesTotales) * 100) 
    : 0;

  const filteredGroupes = filterNiveau
    ? groupes.filter(g => g.niveau?._id === filterNiveau || g.niveau === filterNiveau)
    : groupes;

  const hasFilters = !!filterNiveau;

  const openCreateModal = () => {
    setEditingGroupe(null);
    setErrors({});
    setForm({
      nom: '',
      niveau: niveaux[0]?._id || '',
      anneeUniversitaire: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
      capaciteMax: 40,
      effectifActuel: 0
    });
    setShowModal(true);
  };

  const openEditModal = (groupe) => {
    setEditingGroupe(groupe);
    setErrors({});
    setForm({
      nom: groupe.nom || '',
      niveau: groupe.niveau?._id || groupe.niveau || '',
      anneeUniversitaire: groupe.anneeUniversitaire || '',
      capaciteMax: groupe.capaciteMax || 40,
      effectifActuel: groupe.effectifActuel || 0
    });
    setShowModal(true);
  };

  const openDeleteConfirm = (groupe) => {
    setDeleteConfirm({ isOpen: true, groupe });
  };

  const handleDeleteConfirm = async () => {
    const groupe = deleteConfirm.groupe;
    if (!groupe) return;
    
    try {
      await api.delete(`/groupes/${groupe._id}`);
      toast.success('Groupe supprimé avec succès');
      fetchGroupes();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer ce groupe');
    } finally {
      setDeleteConfirm({ isOpen: false, groupe: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.nom.trim()) newErrors.nom = 'Le nom du groupe est requis';
    if (!form.niveau) newErrors.niveau = 'Le niveau est requis';
    if (form.capaciteMax < 1 || form.capaciteMax > 200) newErrors.capaciteMax = 'Capacité entre 1 et 200';
    if (form.effectifActuel < 0) newErrors.effectifActuel = 'Effectif invalide';
    if (form.effectifActuel > form.capaciteMax) newErrors.effectifActuel = `L'effectif ne peut pas dépasser la capacité (${form.capaciteMax})`;
    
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
      if (editingGroupe) {
        await api.put(`/groupes/${editingGroupe._id}`, form);
        toast.success('Groupe modifié avec succès');
      } else {
        await api.post('/groupes', form);
        toast.success('Groupe créé avec succès');
      }
      setShowModal(false);
      fetchGroupes();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const getNiveauInfo = (niveau) => {
    if (!niveau) return 'Niveau inconnu';
    const filiere = filieres.find(f => f._id === niveau.filiere);
    return `${filiere?.code || ''} - ${niveau.nom}`;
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
                Gérer les groupes
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Créez, modifiez et gérez les groupes d'étudiants
            </p>
          </div>
          
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-bold rounded-xl hover:shadow-lg transition-all duration-200"
          >
            <FiPlus size={14} />
            Nouveau groupe
          </button>
        </div>

        {/* Cartes statistiques */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Total groupes" value={stats.total} color="blue" icon={FiUsers} />
          <StatCard label="Places totales" value={stats.placesTotales} color="emerald" icon={FiMaximize} />
          <StatCard label="Étudiants inscrits" value={stats.effectifTotal} color="violet" icon={FiUserPlus} />
          <StatCard label="Taux remplissage" value={`${stats.tauxRemplissage}%`} color="amber" icon={FiMinimize} />
        </div>

        {/* Filtre par niveau */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <FiFilter size={14} className="text-slate-400" />
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filtrer par niveau :</label>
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
            
            {filterNiveau && (
              <button
                onClick={() => setFilterNiveau('')}
                className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1"
              >
                <FiX size={12} />
                Effacer
              </button>
            )}
          </div>
        </div>

        {/* Liste des groupes */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Groupe</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Niveau</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Année universitaire</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Occupation</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Capacité</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGroupes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
                      <EmptyState onAction={openCreateModal} hasFilters={hasFilters} />
                    </td>
                  </tr>
                ) : (
                  filteredGroupes.map((groupe) => (
                    <tr key={groupe._id} className="hover:bg-slate-50/80 transition-all duration-200">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                            <FiUsers size={14} className="text-blue-600" />
                          </div>
                          <span className="font-semibold text-slate-800">{groupe.nom}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">{getNiveauInfo(groupe.niveau)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <FiCalendar size={12} className="text-slate-400" />
                          <span className="text-sm text-slate-600">{groupe.anneeUniversitaire}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <OccupationBar current={groupe.effectifActuel || 0} max={groupe.capaciteMax || 0} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-sm font-semibold text-slate-700">{groupe.capaciteMax}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-1">
                          <button
                            onClick={() => openEditModal(groupe)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                            title="Modifier"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(groupe)}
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
          {filteredGroupes.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-[11px] text-slate-500 px-4 pb-3">
              <span className="flex items-center gap-1">
                <FiUsers size={11} />
                Total: {groupes.length} groupes
              </span>
              <span>
                Affichage de {filteredGroupes.length} groupe{filteredGroupes.length > 1 ? 's' : ''}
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
                    <FiUsers size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      {editingGroupe ? 'Modifier groupe' : 'Nouveau groupe'}
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {editingGroupe ? 'Modifiez les informations ci-dessous' : 'Remplissez les informations ci-dessous'}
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
                  Nom du groupe <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={(e) => setForm({...form, nom: e.target.value})}
                  placeholder="Ex: G1, G2, TD1, TP1..."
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

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <FiCalendar size={12} />
                  Année universitaire
                </label>
                <input
                  type="text"
                  value={form.anneeUniversitaire}
                  onChange={(e) => setForm({...form, anneeUniversitaire: e.target.value})}
                  placeholder="2024-2025"
                  pattern="\d{4}-\d{4}"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all"
                />
                <p className="text-[10px] text-slate-400 mt-1.5">Format: 2024-2025</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <FiMaximize size={12} />
                    Capacité max
                  </label>
                  <input
                    type="number"
                    value={form.capaciteMax}
                    onChange={(e) => setForm({...form, capaciteMax: parseInt(e.target.value)})}
                    min="1"
                    max="200"
                    className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all ${
                      errors.capaciteMax ? 'border-red-400 bg-red-50' : 'border-slate-200'
                    }`}
                  />
                  {errors.capaciteMax && <p className="text-xs text-red-500 mt-1">{errors.capaciteMax}</p>}
                </div>
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <FiUserPlus size={12} />
                    Effectif actuel
                  </label>
                  <input
                    type="number"
                    value={form.effectifActuel}
                    onChange={(e) => setForm({...form, effectifActuel: parseInt(e.target.value)})}
                    min="0"
                    disabled={!!editingGroupe}
                    className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all ${
                      editingGroupe ? 'bg-slate-100 text-slate-500' : 'bg-white'
                    } ${errors.effectifActuel ? 'border-red-400 bg-red-50' : 'border-slate-200'}`}
                  />
                  {errors.effectifActuel && <p className="text-xs text-red-500 mt-1">{errors.effectifActuel}</p>}
                  {editingGroupe && (
                    <p className="text-[10px] text-amber-600 mt-1">
                      L'effectif est géré automatiquement via les inscriptions
                    </p>
                  )}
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
                  {editingGroupe ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmation suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, groupe: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le groupe"
        message={`Êtes-vous sûr de vouloir supprimer le groupe "${deleteConfirm.groupe?.nom}" ? Cette action est irréversible.`}
        confirmText="Oui, supprimer"
        cancelText="Annuler"
        type="danger"
      />
    </div>
  );
};

export default GererGroupes;