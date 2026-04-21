import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const GererNiveaux = () => {
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingNiveau, setEditingNiveau] = useState(null);
  const [filterFiliere, setFilterFiliere] = useState('');
  const [form, setForm] = useState({
    nom: '',
    cycle: 'preparatoire',
    filiere: '',
    semestreDebut: 'S1',
    semestreFin: 'S2',
    creditTotal: 60,
    seuilValidation: 10
  });

  // Charger les données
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

  // Filtrer les niveaux par filière
  const filteredNiveaux = filterFiliere
    ? niveaux.filter(n => n.filiere?._id === filterFiliere || n.filiere === filterFiliere)
    : niveaux;

  // Ouvrir modal pour créer
  const openCreateModal = () => {
    setEditingNiveau(null);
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

  // Ouvrir modal pour modifier
  const openEditModal = (niveau) => {
    setEditingNiveau(niveau);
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

  // Sauvegarder
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.nom || !form.filiere) {
      toast.error('Le nom et la filière sont obligatoires');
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

  // Supprimer
  const deleteNiveau = async (niveau) => {
    if (!window.confirm(`Supprimer le niveau "${niveau.nom}" ?`)) return;
    
    try {
      await api.delete(`/niveaux/${niveau._id}`);
      toast.success('Niveau supprimé avec succès');
      fetchNiveaux();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer ce niveau');
    }
  };

  const getCycleBadge = (cycle) => {
    const cycles = {
      preparatoire: { text: '📘 Cycle Préparatoire', color: 'bg-blue-100 text-blue-700' },
      ingenieur: { text: '🎓 Cycle Ingénieur', color: 'bg-green-100 text-green-700' },
      licence: { text: '📖 Licence', color: 'bg-purple-100 text-purple-700' },
      master: { text: '📚 Master', color: 'bg-orange-100 text-orange-700' }
    };
    const c = cycles[cycle] || { text: cycle, color: 'bg-slate-100 text-slate-700' };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${c.color}`}>{c.text}</span>;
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
          <h1 className="text-2xl font-bold text-slate-800">📚 Gérer les niveaux</h1>
          <p className="text-slate-500 text-sm mt-1">Créez, modifiez et gérez les niveaux d'études</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          ➕ Nouveau niveau
        </button>
      </div>

      {/* Filtre par filière */}
      <div className="bg-white rounded-xl border shadow-sm p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <label className="text-sm font-semibold text-slate-600">Filtrer par filière :</label>
          <select
            value={filterFiliere}
            onChange={(e) => setFilterFiliere(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">Toutes les filières</option>
            {filieres.map(f => (
              <option key={f._id} value={f._id}>{f.code} - {f.nom}</option>
            ))}
          </select>
          {filterFiliere && (
            <button
              onClick={() => setFilterFiliere('')}
              className="text-sm text-red-500 hover:text-red-700"
            >
              ✕ Effacer
            </button>
          )}
        </div>
      </div>

      {/* Liste des niveaux */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Niveau</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Cycle</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Filière</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Semestres</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Crédits</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Seuil</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredNiveaux.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    Aucun niveau trouvé
                  </td>
                </tr>
              ) : (
                filteredNiveaux.map(niveau => (
                  <tr key={niveau._id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-800">{niveau.nom}</span>
                    </td>
                    <td className="py-3 px-4">
                      {getCycleBadge(niveau.cycle)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">
                        {niveau.filiere?.code} - {niveau.filiere?.nom}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">
                        {niveau.semestreDebut} → {niveau.semestreFin}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm font-semibold text-blue-600">{niveau.creditTotal}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm font-semibold text-orange-600">{niveau.seuilValidation}/20</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(niveau)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Modifier"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteNiveau(niveau)}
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
          <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">
                {editingNiveau ? '✏️ Modifier niveau' : '➕ Nouveau niveau'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Niveau - SELECT corrigé */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Niveau * <span className="text-xs text-slate-400 font-normal">(CP1, ING1, etc.)</span>
                </label>
                <select
                  value={form.nom}
                  onChange={(e) => setForm({...form, nom: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                >
                  <option value="">Sélectionner un niveau</option>
                  <optgroup label="📘 Cycle Préparatoire">
                    <option value="CP1">CP1 - 1ère année préparatoire</option>
                    <option value="CP2">CP2 - 2ème année préparatoire</option>
                  </optgroup>
                  <optgroup label="🎓 Cycle Ingénieur">
                    <option value="ING1">ING1 - 1ère année ingénieur</option>
                    <option value="ING2">ING2 - 2ème année ingénieur</option>
                    <option value="ING3">ING3 - 3ème année ingénieur</option>
                  </optgroup>
                  <optgroup label="📖 Licence">
                    <option value="L1">L1 - 1ère année licence</option>
                    <option value="L2">L2 - 2ème année licence</option>
                    <option value="L3">L3 - 3ème année licence</option>
                  </optgroup>
                  <optgroup label="📚 Master">
                    <option value="M1">M1 - 1ère année master</option>
                    <option value="M2">M2 - 2ème année master</option>
                  </optgroup>
                </select>
              </div>

              {/* Cycle */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Cycle</label>
                <select
                  value={form.cycle}
                  onChange={(e) => setForm({...form, cycle: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="preparatoire">📘 Cycle Préparatoire</option>
                  <option value="ingenieur">🎓 Cycle Ingénieur</option>
                  <option value="licence">📖 Licence</option>
                  <option value="master">📚 Master</option>
                </select>
              </div>

              {/* Filière */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Filière *</label>
                <select
                  value={form.filiere}
                  onChange={(e) => setForm({...form, filiere: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                >
                  <option value="">Sélectionner une filière</option>
                  {filieres.map(f => (
                    <option key={f._id} value={f._id}>{f.code} - {f.nom}</option>
                  ))}
                </select>
              </div>

              {/* Semestres */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Semestre début</label>
                  <select
                    value={form.semestreDebut}
                    onChange={(e) => setForm({...form, semestreDebut: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="S1">S1</option>
                    <option value="S2">S2</option>
                    <option value="S3">S3</option>
                    <option value="S4">S4</option>
                    <option value="S5">S5</option>
                    <option value="S6">S6</option>
                    <option value="S7">S7</option>
                    <option value="S8">S8</option>
                    <option value="S9">S9</option>
                    <option value="S10">S10</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Semestre fin</label>
                  <select
                    value={form.semestreFin}
                    onChange={(e) => setForm({...form, semestreFin: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="S1">S1</option>
                    <option value="S2">S2</option>
                    <option value="S3">S3</option>
                    <option value="S4">S4</option>
                    <option value="S5">S5</option>
                    <option value="S6">S6</option>
                    <option value="S7">S7</option>
                    <option value="S8">S8</option>
                    <option value="S9">S9</option>
                    <option value="S10">S10</option>
                  </select>
                </div>
              </div>

              {/* Crédits et Seuil */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Crédits ECTS</label>
                  <input
                    type="number"
                    value={form.creditTotal}
                    onChange={(e) => setForm({...form, creditTotal: parseInt(e.target.value)})}
                    min="30"
                    max="120"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Seuil validation (/20)</label>
                  <input
                    type="number"
                    value={form.seuilValidation}
                    onChange={(e) => setForm({...form, seuilValidation: parseFloat(e.target.value)})}
                    step="0.5"
                    min="0"
                    max="20"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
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
                  {editingNiveau ? '💾 Enregistrer' : '➕ Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GererNiveaux;