import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const GererActualites = () => {
  const [actualites, setActualites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingActualite, setEditingActualite] = useState(null);
  const [filterCategorie, setFilterCategorie] = useState('');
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

  const deleteActualite = async (actualite) => {
    if (!window.confirm(`Supprimer l'actualité "${actualite.titre}" ?`)) return;
    
    try {
      await api.delete(`/actualites/${actualite._id}`);
      toast.success('Actualité supprimée avec succès');
      fetchActualites();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error('Impossible de supprimer cette actualité');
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

  const getCategorieBadge = (categorie) => {
    const categories = {
      evenement: { text: '🎉 Événement', color: 'bg-purple-100 text-purple-700' },
      examen: { text: '📝 Examen', color: 'bg-red-100 text-red-700' },
      inscription: { text: '📋 Inscription', color: 'bg-blue-100 text-blue-700' },
      resultat: { text: '📊 Résultat', color: 'bg-green-100 text-green-700' },
      general: { text: '📢 Général', color: 'bg-slate-100 text-slate-700' }
    };
    const c = categories[categorie] || categories.general;
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${c.color}`}>{c.text}</span>;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const filteredActualites = filterCategorie
    ? actualites.filter(a => a.categorie === filterCategorie)
    : actualites;

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-slate-200 rounded w-1/4"></div>
          <div className="h-64 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">📢 Gérer les actualités</h1>
          <p className="text-slate-500 text-sm mt-1">Publiez et gérez les annonces</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          ➕ Publier une actualité
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl border shadow-sm p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-slate-600">Catégorie :</label>
            <select
              value={filterCategorie}
              onChange={(e) => setFilterCategorie(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Toutes</option>
              <option value="evenement">🎉 Événement</option>
              <option value="examen">📝 Examen</option>
              <option value="inscription">📋 Inscription</option>
              <option value="resultat">📊 Résultat</option>
              <option value="general">📢 Général</option>
            </select>
          </div>
          
          {filterCategorie && (
            <button
              onClick={() => setFilterCategorie('')}
              className="text-sm text-red-500 hover:text-red-700"
            >
              ✕ Effacer
            </button>
          )}
        </div>
      </div>

      {/* Liste des actualités */}
      <div className="space-y-4">
        {filteredActualites.length === 0 ? (
          <div className="bg-white rounded-xl border shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-lg font-semibold text-slate-700">Aucune actualité</h3>
            <p className="text-slate-400 text-sm mt-1">Cliquez sur "Publier une actualité" pour commencer</p>
          </div>
        ) : (
          filteredActualites.map(actualite => (
            <div key={actualite._id} className="bg-white rounded-xl border shadow-sm overflow-hidden hover:shadow-md transition">
              <div className="p-5">
                <div className="flex flex-wrap justify-between items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      {getCategorieBadge(actualite.categorie)}
                      {!actualite.visible && (
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
                          👁️ Masqué
                        </span>
                      )}
                      {actualite.dateExpiration && new Date(actualite.dateExpiration) < new Date() && (
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                          ⚠️ Expiré
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">{actualite.titre}</h3>
                    <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">
                      {actualite.contenu}
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                      <span>📅 Publié le {formatDate(actualite.createdAt)}</span>
                      <span>👤 Par {actualite.auteur?.prenom} {actualite.auteur?.nom}</span>
                      {actualite.dateExpiration && (
                        <span>⏰ Expire le {formatDate(actualite.dateExpiration)}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleVisible(actualite)}
                      className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition"
                      title={actualite.visible ? 'Masquer' : 'Publier'}
                    >
                      {actualite.visible ? '👁️' : '👁️‍🗨️'}
                    </button>
                    <button
                      onClick={() => openEditModal(actualite)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Modifier"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => deleteActualite(actualite)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL CRÉATION/MODIFICATION */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">
                {editingActualite ? '✏️ Modifier actualité' : '➕ Publier une actualité'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Titre *</label>
                <input
                  type="text"
                  value={form.titre}
                  onChange={(e) => setForm({...form, titre: e.target.value})}
                  placeholder="Titre de l'actualité"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Catégorie</label>
                <select
                  value={form.categorie}
                  onChange={(e) => setForm({...form, categorie: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="general">📢 Général</option>
                  <option value="evenement">🎉 Événement</option>
                  <option value="examen">📝 Examen</option>
                  <option value="inscription">📋 Inscription</option>
                  <option value="resultat">📊 Résultat</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Contenu *</label>
                <textarea
                  value={form.contenu}
                  onChange={(e) => setForm({...form, contenu: e.target.value})}
                  rows="6"
                  placeholder="Détails de l'actualité..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Date d'expiration (optionnel)</label>
                <input
                  type="date"
                  value={form.dateExpiration}
                  onChange={(e) => setForm({...form, dateExpiration: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
                <p className="text-xs text-slate-400 mt-1">Laissez vide pour une durée illimitée</p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="visible"
                  checked={form.visible}
                  onChange={(e) => setForm({...form, visible: e.target.checked})}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <label htmlFor="visible" className="text-sm text-slate-700">Publier immédiatement</label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-semibold hover:bg-slate-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  {editingActualite ? '💾 Enregistrer' : '📢 Publier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GererActualites;