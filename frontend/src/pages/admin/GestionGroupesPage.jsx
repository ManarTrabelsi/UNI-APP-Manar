import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const GererGroupes = () => {
  const [groupes, setGroupes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGroupe, setEditingGroupe] = useState(null);
  const [filterNiveau, setFilterNiveau] = useState('');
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

  const filteredGroupes = filterNiveau
    ? groupes.filter(g => g.niveau?._id === filterNiveau || g.niveau === filterNiveau)
    : groupes;

  const openCreateModal = () => {
    setEditingGroupe(null);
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
    setForm({
      nom: groupe.nom || '',
      niveau: groupe.niveau?._id || groupe.niveau || '',
      anneeUniversitaire: groupe.anneeUniversitaire || '',
      capaciteMax: groupe.capaciteMax || 40,
      effectifActuel: groupe.effectifActuel || 0
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.nom || !form.niveau) {
      toast.error('Le nom et le niveau sont obligatoires');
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

  const deleteGroupe = async (groupe) => {
    if (!window.confirm(`Supprimer le groupe "${groupe.nom}" ?`)) return;
    
    try {
      await api.delete(`/groupes/${groupe._id}`);
      toast.success('Groupe supprimé avec succès');
      fetchGroupes();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer ce groupe');
    }
  };

  const getNiveauInfo = (niveau) => {
    if (!niveau) return 'Niveau inconnu';
    const filiere = filieres.find(f => f._id === niveau.filiere);
    return `${filiere?.code || ''} - ${niveau.nom}`;
  };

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
          <h1 className="text-2xl font-bold text-slate-800">👥 Gérer les groupes</h1>
          <p className="text-slate-500 text-sm mt-1">Créez, modifiez et gérez les groupes d'étudiants</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          ➕ Nouveau groupe
        </button>
      </div>

      {/* Filtre par niveau */}
      <div className="bg-white rounded-xl border shadow-sm p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <label className="text-sm font-semibold text-slate-600">Filtrer par niveau :</label>
          <select
            value={filterNiveau}
            onChange={(e) => setFilterNiveau(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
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
            <button onClick={() => setFilterNiveau('')} className="text-sm text-red-500 hover:text-red-700">
              ✕ Effacer
            </button>
          )}
        </div>
      </div>

      {/* Liste des groupes */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Groupe</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Niveau</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Année universitaire</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Effectif</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Capacité</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              
</tr>
            </thead>
            <tbody className="divide-y">
              {filteredGroupes.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400">
                    Aucun groupe trouvé
                  </td>
                </tr>
              ) : (
                filteredGroupes.map(groupe => (
                  <tr key={groupe._id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-800">{groupe.nom}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">{getNiveauInfo(groupe.niveau)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">{groupe.anneeUniversitaire}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm font-semibold text-blue-600">{groupe.effectifActuel || 0}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm text-slate-600">{groupe.capaciteMax}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(groupe)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Modifier"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteGroupe(groupe)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Supprimer"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">
                {editingGroupe ? '✏️ Modifier groupe' : '➕ Nouveau groupe'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nom du groupe *</label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={(e) => setForm({...form, nom: e.target.value})}
                  placeholder="G1, G2, TD1, TP1..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Niveau *</label>
                <select
                  value={form.niveau}
                  onChange={(e) => setForm({...form, niveau: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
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
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Année universitaire</label>
                <input
                  type="text"
                  value={form.anneeUniversitaire}
                  onChange={(e) => setForm({...form, anneeUniversitaire: e.target.value})}
                  placeholder="2024-2025"
                  pattern="\d{4}-\d{4}"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Capacité max</label>
                  <input
                    type="number"
                    value={form.capaciteMax}
                    onChange={(e) => setForm({...form, capaciteMax: parseInt(e.target.value)})}
                    min="1"
                    max="100"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Effectif actuel</label>
                  <input
                    type="number"
                    value={form.effectifActuel}
                    onChange={(e) => setForm({...form, effectifActuel: parseInt(e.target.value)})}
                    min="0"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    disabled={editingGroupe}
                  />
                </div>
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
                  {editingGroupe ? '💾 Enregistrer' : '➕ Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GererGroupes;