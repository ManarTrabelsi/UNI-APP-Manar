import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const GererFilieres = () => {
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFiliere, setEditingFiliere] = useState(null);
  const [form, setForm] = useState({
    code: '',
    nom: '',
    departement: 'informatique',
    description: ''
  });

  // Charger les filières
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

  // Ouvrir modal pour créer
  const openCreateModal = () => {
    setEditingFiliere(null);
    setForm({
      code: '',
      nom: '',
      departement: 'informatique',
      description: ''
    });
    setShowModal(true);
  };

  // Ouvrir modal pour modifier
  const openEditModal = (filiere) => {
    setEditingFiliere(filiere);
    setForm({
      code: filiere.code || '',
      nom: filiere.nom || '',
      departement: filiere.departement || 'informatique',
      description: filiere.description || ''
    });
    setShowModal(true);
  };

  // Sauvegarder (création ou modification)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.code || !form.nom) {
      toast.error('Le code et le nom sont obligatoires');
      return;
    }

    try {
      if (editingFiliere) {
        // Modification
        await api.put(`/filieres/${editingFiliere._id}`, form);
        toast.success('Filière modifiée avec succès');
      } else {
        // Création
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

  // Supprimer une filière
  const deleteFiliere = async (filiere) => {
    if (!window.confirm(`Supprimer la filière "${filiere.nom}" ?`)) return;
    
    try {
      await api.delete(`/filieres/${filiere._id}`);
      toast.success('Filière supprimée avec succès');
      fetchFilieres();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer cette filière');
    }
  };

  const getDepartementBadge = (departement) => {
    const depts = {
      informatique: { text: '💻 Informatique', color: 'bg-blue-100 text-blue-700' },
      energetique: { text: '⚡ Énergétique', color: 'bg-yellow-100 text-yellow-700' },
      electronique: { text: '🔌 Électronique', color: 'bg-green-100 text-green-700' },
      mecanique: { text: '🔧 Mécanique', color: 'bg-orange-100 text-orange-700' },
      civil: { text: '🏗️ Génie Civil', color: 'bg-purple-100 text-purple-700' }
    };
    const d = depts[departement] || { text: departement, color: 'bg-slate-100 text-slate-700' };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${d.color}`}>{d.text}</span>;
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
      {/* En-tête */}
      <div className="flex flex-wrap justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">🏫 Gérer les filières</h1>
          <p className="text-slate-500 text-sm mt-1">Créez, modifiez et gérez les filières de l'institut</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          ➕ Nouvelle filière
        </button>
      </div>

      {/* Liste des filières */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Code</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Nom</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Département</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Description</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y">
              {filieres.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-400">
                    Aucune filière trouvée
                  </td>
                </tr>
              ) : (
                filieres.map(filiere => (
                  <tr key={filiere._id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <span className="font-mono text-sm font-semibold text-blue-600">{filiere.code}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-800">{filiere.nom}</span>
                    </td>
                    <td className="py-3 px-4">
                      {getDepartementBadge(filiere.departement)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-500 line-clamp-1">
                        {filiere.description || '—'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(filiere)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Modifier"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteFiliere(filiere)}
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

      {/* MODAL CRÉATION/MODIFICATION */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">
                {editingFiliere ? '✏️ Modifier filière' : '➕ Nouvelle filière'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Code * <span className="text-xs text-slate-400 font-normal">(ex: INF, MEC, GEN)</span>
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({...form, code: e.target.value.toUpperCase()})}
                  placeholder="INF"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nom *</label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={(e) => setForm({...form, nom: e.target.value})}
                  placeholder="Informatique"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Département</label>
                <select
                  value={form.departement}
                  onChange={(e) => setForm({...form, departement: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="informatique">💻 Informatique</option>
                  <option value="energetique">⚡ Énergétique</option>
                  <option value="electronique">🔌 Électronique</option>
                  <option value="mecanique">🔧 Mécanique</option>
                  <option value="civil">🏗️ Génie Civil</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({...form, description: e.target.value})}
                  rows="3"
                  placeholder="Description de la filière..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                />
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
                  {editingFiliere ? '💾 Enregistrer' : '➕ Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GererFilieres;