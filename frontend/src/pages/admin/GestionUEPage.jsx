import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const GererUE = () => {
  const [ues, setUes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUE, setEditingUE] = useState(null);
  const [filterNiveau, setFilterNiveau] = useState('');
  const [filterSemestre, setFilterSemestre] = useState('');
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

  // Filtrer les UE
  let filteredUes = ues;
  if (filterNiveau) {
    filteredUes = filteredUes.filter(ue => ue.niveau?._id === filterNiveau || ue.niveau === filterNiveau);
  }
  if (filterSemestre) {
    filteredUes = filteredUes.filter(ue => ue.semestre === filterSemestre);
  }

  const openCreateModal = () => {
    setEditingUE(null);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.codeUE || !form.nom || !form.niveau) {
      toast.error('Le code, le nom et le niveau sont obligatoires');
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

  const deleteUE = async (ue) => {
    if (!window.confirm(`Supprimer l'UE "${ue.codeUE} - ${ue.nom}" ?`)) return;
    
    try {
      await api.delete(`/ues/${ue._id}`);
      toast.success('UE supprimée avec succès');
      fetchUEs();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer cette UE');
    }
  };

  const getNiveauInfo = (niveau) => {
    if (!niveau) return 'Niveau inconnu';
    const filiere = filieres.find(f => f._id === niveau.filiere);
    return `${filiere?.code || '?'} - ${niveau.nom}`;
  };

  const getSemestreBadge = (semestre) => {
    const colors = {
      S1: 'bg-blue-100 text-blue-700',
      S2: 'bg-green-100 text-green-700',
      S3: 'bg-purple-100 text-purple-700',
      S4: 'bg-orange-100 text-orange-700',
      S5: 'bg-red-100 text-red-700',
      S6: 'bg-indigo-100 text-indigo-700',
      S7: 'bg-pink-100 text-pink-700',
      S8: 'bg-cyan-100 text-cyan-700',
      S9: 'bg-emerald-100 text-emerald-700',
      S10: 'bg-amber-100 text-amber-700'
    };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[semestre] || 'bg-slate-100 text-slate-700'}`}>{semestre}</span>;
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
          <h1 className="text-2xl font-bold text-slate-800">📖 Gérer les UE</h1>
          <p className="text-slate-500 text-sm mt-1">Unités d'Enseignement - Structure pédagogique</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          ➕ Nouvelle UE
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl border shadow-sm p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-slate-600">Niveau :</label>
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
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-slate-600">Semestre :</label>
            <select
              value={filterSemestre}
              onChange={(e) => setFilterSemestre(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Tous les semestres</option>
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
          
          {(filterNiveau || filterSemestre) && (
            <button
              onClick={() => { setFilterNiveau(''); setFilterSemestre(''); }}
              className="text-sm text-red-500 hover:text-red-700"
            >
              ✕ Effacer
            </button>
          )}
        </div>
      </div>

      {/* Liste des UE */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Code</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">UE</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Niveau</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Semestre</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Crédits</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Coeff</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>

            </thead>
            <tbody className="divide-y">
              {filteredUes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    Aucune UE trouvée
                  </td>
                </tr>
              ) : (
                filteredUes.map(ue => (
                  <tr key={ue._id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <span className="font-mono text-sm font-bold text-blue-600">{ue.codeUE}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-800">{ue.nom}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">{getNiveauInfo(ue.niveau)}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {getSemestreBadge(ue.semestre)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm font-semibold text-green-600">{ue.credits}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm text-slate-600">{ue.coefficient}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(ue)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Modifier"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteUE(ue)}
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
                {editingUE ? '✏️ Modifier UE' : '➕ Nouvelle UE'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Code UE * <span className="text-xs text-slate-400 font-normal">(ex: UE31, UE32)</span>
                </label>
                <input
                  type="text"
                  value={form.codeUE}
                  onChange={(e) => setForm({...form, codeUE: e.target.value.toUpperCase()})}
                  placeholder="UE31"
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
                  placeholder="Algorithmique et Programmation"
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Semestre</label>
                  <select
                    value={form.semestre}
                    onChange={(e) => setForm({...form, semestre: e.target.value})}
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
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Crédits ECTS</label>
                  <input
                    type="number"
                    value={form.credits}
                    onChange={(e) => setForm({...form, credits: parseInt(e.target.value)})}
                    min="1"
                    max="30"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Coefficient</label>
                  <input
                    type="number"
                    value={form.coefficient}
                    onChange={(e) => setForm({...form, coefficient: parseFloat(e.target.value)})}
                    step="0.5"
                    min="0.5"
                    max="5"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="actif"
                    checked={form.actif}
                    onChange={(e) => setForm({...form, actif: e.target.checked})}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <label htmlFor="actif" className="text-sm text-slate-700">UE active</label>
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
                  {editingUE ? '💾 Enregistrer' : '➕ Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GererUE;