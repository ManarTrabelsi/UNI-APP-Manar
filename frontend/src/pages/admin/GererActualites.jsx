import React, { useState, useEffect } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiEye, FiEyeOff, 
  FiCalendar, FiUser, FiClock, FiAlertCircle,
  FiX, FiSend, FiSave, FiFilter, FiRefreshCw,
  FiBell, FiFlag, FiStar, FiBookOpen, FiInfo
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const CATEGORIES = [
  { value: 'evenement', label: 'Événement', color: 'violet', icon: FiStar },
  { value: 'examen', label: 'Examen', color: 'red', icon: FiBookOpen },
  { value: 'inscription', label: 'Inscription', color: 'blue', icon: FiUser },
  { value: 'resultat', label: 'Résultat', color: 'emerald', icon: FiFlag },
  { value: 'general', label: 'Général', color: 'slate', icon: FiInfo }
];

const getCategorieConfig = (categorie) => {
  return CATEGORIES.find(c => c.value === categorie) || CATEGORIES[4];
};

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const formatDate = (date) => {
  if (!date) return 'Non définie';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const formatLongDate = (date) => {
  if (!date) return 'Non définie';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
};

const isExpired = (expirationDate) => {
  if (!expirationDate) return false;
  return new Date(expirationDate) < new Date();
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
   ACTUALITE CARD
───────────────────────────────────────────── */
const ActualiteCard = ({ actualite, onEdit, onDelete, onToggleVisible }) => {
  const categConfig = getCategorieConfig(actualite.categorie);
  const Icon = categConfig.icon;
  const expired = isExpired(actualite.dateExpiration);
  const isVisible = actualite.visible !== false;

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
      <div className="p-5">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="flex-1 min-w-0">
            {/* Badges */}
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border bg-${categConfig.color}-50 text-${categConfig.color}-700 border-${categConfig.color}-200`}>
                <Icon size={9} />
                {categConfig.label}
              </span>
              {!isVisible && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border bg-orange-50 text-orange-700 border-orange-200">
                  <FiEyeOff size={8} />
                  Masqué
                </span>
              )}
              {expired && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border bg-red-50 text-red-700 border-red-200">
                  <FiClock size={8} />
                  Expiré
                </span>
              )}
            </div>
            
            {/* Titre et contenu */}
            <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
              {actualite.titre}
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed whitespace-pre-wrap">
              {actualite.contenu}
            </p>
            
            {/* Métadonnées */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <FiCalendar size={10} />
                Publié le {formatDate(actualite.createdAt)}
              </span>
              <span className="w-1 h-1 bg-slate-300 rounded-full" />
              <span className="flex items-center gap-1">
                <FiUser size={10} />
                Par {actualite.auteur?.prenom} {actualite.auteur?.nom}
              </span>
              {actualite.dateExpiration && (
                <>
                  <span className="w-1 h-1 bg-slate-300 rounded-full" />
                  <span className={`flex items-center gap-1 ${expired ? 'text-red-500' : 'text-amber-600'}`}>
                    <FiClock size={10} />
                    Expire le {formatDate(actualite.dateExpiration)}
                  </span>
                </>
              )}
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onToggleVisible(actualite)}
              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
              title={isVisible ? 'Masquer' : 'Publier'}
            >
              {isVisible ? <FiEye size={16} /> : <FiEyeOff size={16} />}
            </button>
            <button
              onClick={() => onEdit(actualite)}
              className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all duration-200"
              title="Modifier"
            >
              <FiEdit2 size={16} />
            </button>
            <button
              onClick={() => onDelete(actualite)}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
              title="Supprimer"
            >
              <FiTrash2 size={16} />
            </button>
          </div>
        </div>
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
      <div className="bg-white rounded-2xl border border-slate-100 p-4 animate-pulse">
        <div className="h-10 bg-slate-100 rounded-lg w-48" />
      </div>
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse">
            <div className="flex justify-between">
              <div className="flex-1 space-y-3">
                <div className="flex gap-2">
                  <div className="h-6 w-20 bg-slate-200 rounded-full" />
                  <div className="h-6 w-16 bg-slate-200 rounded-full" />
                </div>
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="space-y-1">
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-2/3" />
                </div>
                <div className="h-3 bg-slate-100 rounded w-1/3" />
              </div>
              <div className="flex gap-1">
                <div className="w-8 h-8 bg-slate-100 rounded-lg" />
                <div className="w-8 h-8 bg-slate-100 rounded-lg" />
                <div className="w-8 h-8 bg-slate-100 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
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
      <FiBell size={36} className="text-slate-300" />
    </div>
    <h3 className="text-xl font-bold text-slate-700 mb-2">Aucune actualité</h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
      Vous n'avez pas encore publié d'actualité. Cliquez sur le bouton ci-dessous pour créer votre première annonce.
    </p>
    <button
      onClick={onAction}
      className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
    >
      <FiPlus size={14} />
      Publier une actualité
    </button>
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const GererActualites = () => {
  const [actualites, setActualites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingActualite, setEditingActualite] = useState(null);
  const [filterCategorie, setFilterCategorie] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, actualite: null });
  const [form, setForm] = useState({
    titre: '',
    contenu: '',
    categorie: 'general',
    dateExpiration: '',
    visible: true
  });

  useEffect(() => {
    fetchActualites();
  }, []);

  const fetchActualites = async () => {
    setLoading(true);
    try {
      const res = await api.get('/actualites');
      setActualites(res.data.actualites || []);
    } catch (error) {
      console.error('Erreur chargement actualités:', error);
      toast.error('Impossible de charger les actualités');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingActualite(null);
    setForm({
      titre: '',
      contenu: '',
      categorie: 'general',
      dateExpiration: '',
      visible: true
    });
    setShowModal(true);
  };

  const openEditModal = (actualite) => {
    setEditingActualite(actualite);
    setForm({
      titre: actualite.titre || '',
      contenu: actualite.contenu || '',
      categorie: actualite.categorie || 'general',
      dateExpiration: actualite.dateExpiration ? actualite.dateExpiration.split('T')[0] : '',
      visible: actualite.visible !== false
    });
    setShowModal(true);
  };

  const openDeleteConfirm = (actualite) => {
    setDeleteConfirm({ isOpen: true, actualite });
  };

  const handleDeleteConfirm = async () => {
    const actualite = deleteConfirm.actualite;
    if (!actualite) return;
    
    try {
      await api.delete(`/actualites/${actualite._id}`);
      toast.success('Actualité supprimée avec succès');
      fetchActualites();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error('Impossible de supprimer cette actualité');
    } finally {
      setDeleteConfirm({ isOpen: false, actualite: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.titre || !form.contenu) {
      toast.error('Le titre et le contenu sont obligatoires');
      return;
    }

    try {
      if (editingActualite) {
        await api.put(`/actualites/${editingActualite._id}`, form);
        toast.success('Actualité modifiée avec succès');
      } else {
        await api.post('/actualites', form);
        toast.success('Actualité publiée avec succès');
      }
      setShowModal(false);
      fetchActualites();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const toggleVisible = async (actualite) => {
    try {
      await api.put(`/actualites/${actualite._id}`, { visible: !actualite.visible });
      toast.success(actualite.visible ? 'Actualité masquée' : 'Actualité publiée');
      fetchActualites();
    } catch (error) {
      console.error('Erreur modification visibilité:', error);
      toast.error('Erreur lors de la modification');
    }
  };

  const filteredActualites = filterCategorie
    ? actualites.filter(a => a.categorie === filterCategorie)
    : actualites;

  if (loading) {
    return <SkeletonLoader />;
  }

  const selectedCategConfig = getCategorieConfig(form.categorie);
  const SelectedCategIcon = selectedCategConfig.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Gérer les actualités
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Publiez et gérez les annonces de l'institut
            </p>
          </div>
          
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-bold rounded-xl hover:shadow-lg transition-all duration-200"
          >
            <FiPlus size={14} />
            Publier une actualité
          </button>
        </div>

        {/* Filtre par catégorie */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <FiFilter size={14} className="text-slate-400" />
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Catégorie :</label>
            </div>
            <select
              value={filterCategorie}
              onChange={(e) => setFilterCategorie(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200 bg-white"
            >
              <option value="">Toutes les catégories</option>
              {CATEGORIES.map(cat => {
                const Icon = cat.icon;
                return (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                );
              })}
            </select>
            
            {filterCategorie && (
              <button
                onClick={() => setFilterCategorie('')}
                className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1"
              >
                <FiX size={12} />
                Effacer
              </button>
            )}
          </div>
        </div>

        {/* Liste des actualités */}
        {filteredActualites.length === 0 ? (
          <EmptyState onAction={openCreateModal} />
        ) : (
          <div className="space-y-4">
            {filteredActualites.map(actualite => (
              <ActualiteCard
                key={actualite._id}
                actualite={actualite}
                onEdit={openEditModal}
                onDelete={openDeleteConfirm}
                onToggleVisible={toggleVisible}
              />
            ))}
          </div>
        )}
      </div>

      {/* MODAL CRÉATION/MODIFICATION */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <FiBell size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      {editingActualite ? 'Modifier l\'actualité' : 'Nouvelle actualité'}
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {editingActualite ? 'Modifiez les informations ci-dessous' : 'Remplissez les informations ci-dessous'}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
                  <FiX size={18} className="text-slate-400" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Titre */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Titre <span className="text-red-500 text-xs">*</span>
                </label>
                <input
                  type="text"
                  value={form.titre}
                  onChange={(e) => setForm({...form, titre: e.target.value})}
                  placeholder="Titre de l'actualité"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200"
                  required
                />
              </div>

              {/* Catégorie */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Catégorie
                </label>
                <div className="relative">
                  <select
                    value={form.categorie}
                    onChange={(e) => setForm({...form, categorie: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none appearance-none bg-white"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <SelectedCategIcon size={14} className={`text-${selectedCategConfig.color}-500`} />
                  </div>
                </div>
              </div>

              {/* Contenu */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  Contenu <span className="text-red-500 text-xs">*</span>
                </label>
                <textarea
                  value={form.contenu}
                  onChange={(e) => setForm({...form, contenu: e.target.value})}
                  rows="6"
                  placeholder="Détails de l'actualité..."
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none resize-none transition-all duration-200"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1.5">
                  {form.contenu.length} caractères
                </p>
              </div>

              {/* Date d'expiration */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <FiCalendar size={12} />
                  Date d'expiration
                </label>
                <input
                  type="date"
                  value={form.dateExpiration}
                  onChange={(e) => setForm({...form, dateExpiration: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200"
                />
                <p className="text-[10px] text-slate-400 mt-1.5">
                  Laissez vide pour une durée illimitée
                </p>
              </div>

              {/* Visibilité */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <input
                  type="checkbox"
                  id="visible"
                  checked={form.visible}
                  onChange={(e) => setForm({...form, visible: e.target.checked})}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500/20"
                />
                <label htmlFor="visible" className="text-sm font-medium text-slate-700">
                  Publier immédiatement
                </label>
              </div>

              {/* Boutons */}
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
                  {editingActualite ? <FiSave size={14} /> : <FiSend size={14} />}
                  {editingActualite ? 'Enregistrer' : 'Publier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de confirmation suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, actualite: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer l'actualité"
        message={`Êtes-vous sûr de vouloir supprimer l'actualité "${deleteConfirm.actualite?.titre}" ? Cette action est irréversible.`}
        confirmText="Oui, supprimer"
        cancelText="Annuler"
        type="danger"
      />
    </div>
  );
};

export default GererActualites;