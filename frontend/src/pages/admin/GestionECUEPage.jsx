import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const GererECUE = () => {
  const [ecues, setEcues] = useState([]);
  const [ues, setUes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingECUE, setEditingECUE] = useState(null);
  const [filterUE, setFilterUE] = useState('');
  const [filterNiveau, setFilterNiveau] = useState('');
  const [form, setForm] = useState({
    codeECUE: '',
    nom: '',
    ue: '',
    coefficient: 2,
    regime: 'CC',
    formuleCalcul: '',
    cmHeures: 0,
    tdHeures: 0,
    tpHeures: 0,
    actif: true
  });

  useEffect(() => {
    fetchECUEs();
    fetchUEs();
    fetchNiveaux();
    fetchFilieres();
  }, []);

  const fetchECUEs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/ecues');
      setEcues(res.data.ecues || []);
    } catch (error) {
      console.error('Erreur chargement ECUE:', error);
      toast.error('Impossible de charger les ECUE');
    } finally {
      setLoading(false);
    }
  };

  const fetchUEs = async () => {
    try {
      const res = await api.get('/ues');
      setUes(res.data.ues || []);
    } catch (error) {
      console.error('Erreur chargement UE:', error);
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

  // Filtrer les ECUE
  let filteredEcues = ecues;
  if (filterUE) {
    filteredEcues = filteredEcues.filter(ecue => ecue.ue?._id === filterUE || ecue.ue === filterUE);
  }
  if (filterNiveau) {
    const uesDuNiveau = ues.filter(ue => ue.niveau?._id === filterNiveau || ue.niveau === filterNiveau);
    const ueIds = uesDuNiveau.map(ue => ue._id);
    filteredEcues = filteredEcues.filter(ecue => ueIds.includes(ecue.ue?._id || ecue.ue));
  }

  const openCreateModal = () => {
    setEditingECUE(null);
    setForm({
      codeECUE: '',
      nom: '',
      ue: ues[0]?._id || '',
      coefficient: 2,
      regime: 'CC',
      formuleCalcul: '',
      cmHeures: 0,
      tdHeures: 0,
      tpHeures: 0,
      actif: true
    });
    setShowModal(true);
  };

  const openEditModal = (ecue) => {
    setEditingECUE(ecue);
    setForm({
      codeECUE: ecue.codeECUE || '',
      nom: ecue.nom || '',
      ue: ecue.ue?._id || ecue.ue || '',
      coefficient: ecue.coefficient || 2,
      regime: ecue.regime || 'CC',
      formuleCalcul: ecue.formuleCalcul || '',
      cmHeures: ecue.cmHeures || 0,
      tdHeures: ecue.tdHeures || 0,
      tpHeures: ecue.tpHeures || 0,
      actif: ecue.actif !== false
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.codeECUE || !form.nom || !form.ue) {
      toast.error('Le code, le nom et l\'UE sont obligatoires');
      return;
    }

    try {
      if (editingECUE) {
        await api.put(`/ecues/${editingECUE._id}`, form);
        toast.success('ECUE modifié avec succès');
      } else {
        await api.post('/ecues', form);
        toast.success('ECUE créé avec succès');
      }
      setShowModal(false);
      fetchECUEs();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const deleteECUE = async (ecue) => {
    if (!window.confirm(`Supprimer l'ECUE "${ecue.codeECUE} - ${ecue.nom}" ?`)) return;
    
    try {
      await api.delete(`/ecues/${ecue._id}`);
      toast.success('ECUE supprimé avec succès');
      fetchECUEs();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer cet ECUE');
    }
  };

  const getUeInfo = (ue) => {
    if (!ue) return 'UE inconnue';
    const niveau = niveaux.find(n => n._id === (ue.niveau?._id || ue.niveau));
    const filiere = filieres.find(f => f._id === niveau?.filiere);
    return `${filiere?.code || '?'} - ${niveau?.nom || '?'} - ${ue.codeUE}`;
  };

  const getRegimeBadge = (regime) => {
    const regimes = {
      RM: { text: 'RM - Régime Mixte', color: 'bg-blue-100 text-blue-700' },
      CC: { text: 'CC - Contrôle Continu', color: 'bg-green-100 text-green-700' },
      SOUT: { text: 'SOUT - Soutenance', color: 'bg-purple-100 text-purple-700' }
    };
    const r = regimes[regime] || { text: regime, color: 'bg-slate-100 text-slate-700' };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${r.color}`}>{r.text}</span>;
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
          <h1 className="text-2xl font-bold text-slate-800">📘 Gérer les ECUE</h1>
          <p className="text-slate-500 text-sm mt-1">Modules d'enseignement - Éléments Constitutifs d'UE</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          ➕ Nouveau ECUE
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl border shadow-sm p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-slate-600">Niveau :</label>
            <select
              value={filterNiveau}
              onChange={(e) => {
                setFilterNiveau(e.target.value);
                setFilterUE('');
              }}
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
          
          {filterNiveau && (
            <div className="flex items-center gap-2">
              <label className="text-sm font-semibold text-slate-600">UE :</label>
              <select
                value={filterUE}
                onChange={(e) => setFilterUE(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Toutes les UE</option>
                {ues.filter(ue => ue.niveau?._id === filterNiveau || ue.niveau === filterNiveau).map(ue => (
                  <option key={ue._id} value={ue._id}>{ue.codeUE} - {ue.nom}</option>
                ))}
              </select>
            </div>
          )}
          
          {(filterNiveau || filterUE) && (
            <button
              onClick={() => { setFilterNiveau(''); setFilterUE(''); }}
              className="text-sm text-red-500 hover:text-red-700"
            >
              ✕ Effacer
            </button>
          )}
        </div>
      </div>

      {/* Liste des ECUE */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Code</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">ECUE</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">UE</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Régime</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Heures</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Coeff</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredEcues.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    Aucun ECUE trouvé
                  </td>
                </tr>
              ) : (
                filteredEcues.map(ecue => (
                  <tr key={ecue._id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <span className="font-mono text-sm font-bold text-blue-600">{ecue.codeECUE}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-800">{ecue.nom}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">{getUeInfo(ecue.ue)}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {getRegimeBadge(ecue.regime)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-xs text-slate-500">
                        {ecue.cmHeures > 0 && `CM:${ecue.cmHeures}h `}
                        {ecue.tdHeures > 0 && `TD:${ecue.tdHeures}h `}
                        {ecue.tpHeures > 0 && `TP:${ecue.tpHeures}h`}
                        {ecue.cmHeures === 0 && ecue.tdHeures === 0 && ecue.tpHeures === 0 && '-'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm font-semibold text-orange-600">{ecue.coefficient}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(ecue)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Modifier"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteECUE(ecue)}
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
                {editingECUE ? '✏️ Modifier ECUE' : '➕ Nouveau ECUE'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Code ECUE * <span className="text-xs text-slate-400 font-normal">(ex: ALGO301, PROG302)</span>
                </label>
                <input
                  type="text"
                  value={form.codeECUE}
                  onChange={(e) => setForm({...form, codeECUE: e.target.value.toUpperCase()})}
                  placeholder="ALGO301"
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
                  placeholder="Algorithmique Avancée"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">UE parente *</label>
                <select
                  value={form.ue}
                  onChange={(e) => setForm({...form, ue: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                >
                  <option value="">Sélectionner une UE</option>
                  {ues.map(ue => (
                    <option key={ue._id} value={ue._id}>
                      {ue.codeUE} - {ue.nom}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Régime</label>
                  <select
                    value={form.regime}
                    onChange={(e) => setForm({...form, regime: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="CC">CC - Contrôle Continu</option>
                    <option value="RM">RM - Régime Mixte</option>
                    <option value="SOUT">SOUT - Soutenance</option>
                  </select>
                </div>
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
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">CM (heures)</label>
                  <input
                    type="number"
                    value={form.cmHeures}
                    onChange={(e) => setForm({...form, cmHeures: parseInt(e.target.value) || 0})}
                    min="0"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">TD (heures)</label>
                  <input
                    type="number"
                    value={form.tdHeures}
                    onChange={(e) => setForm({...form, tdHeures: parseInt(e.target.value) || 0})}
                    min="0"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">TP (heures)</label>
                  <input
                    type="number"
                    value={form.tpHeures}
                    onChange={(e) => setForm({...form, tpHeures: parseInt(e.target.value) || 0})}
                    min="0"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Formule de calcul</label>
                <input
                  type="text"
                  value={form.formuleCalcul}
                  onChange={(e) => setForm({...form, formuleCalcul: e.target.value})}
                  placeholder="(3*DS + 7*EXAMEN)/10"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="actif"
                  checked={form.actif}
                  onChange={(e) => setForm({...form, actif: e.target.checked})}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <label htmlFor="actif" className="text-sm text-slate-700">ECUE actif</label>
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
                  {editingECUE ? '💾 Enregistrer' : '➕ Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GererECUE;