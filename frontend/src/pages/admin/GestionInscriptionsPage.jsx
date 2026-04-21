import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const GererInscriptions = () => {
  const [inscriptions, setInscriptions] = useState([]);
  const [etudiants, setEtudiants] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingInscription, setEditingInscription] = useState(null);
  const [filterNiveau, setFilterNiveau] = useState('');
  const [filterGroupe, setFilterGroupe] = useState('');
  const [form, setForm] = useState({
    etudiant: '',
    groupe: '',
    anneeUniversitaire: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
    statut: 'active'
  });

  useEffect(() => {
    fetchInscriptions();
    fetchEtudiants();
    fetchGroupes();
    fetchNiveaux();
    fetchFilieres();
  }, []);

  const fetchInscriptions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/inscriptions');
      setInscriptions(res.data.inscriptions || []);
    } catch (error) {
      console.error('Erreur chargement inscriptions:', error);
      toast.error('Impossible de charger les inscriptions');
    } finally {
      setLoading(false);
    }
  };

  const fetchEtudiants = async () => {
    try {
      const res = await api.get('/users?role=etudiant&limit=500');
      setEtudiants(res.data.users || []);
    } catch (error) {
      console.error('Erreur chargement etudiants:', error);
    }
  };

  const fetchGroupes = async () => {
    try {
      const res = await api.get('/groupes');
      setGroupes(res.data.groupes || []);
    } catch (error) {
      console.error('Erreur chargement groupes:', error);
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

  // Filtrer les groupes par niveau
  const groupesFiltres = filterNiveau
    ? groupes.filter(g => g.niveau?._id === filterNiveau || g.niveau === filterNiveau)
    : groupes;

  // Filtrer les inscriptions
  let filteredInscriptions = inscriptions;
  if (filterNiveau) {
    const groupesDuNiveau = groupes.filter(g => g.niveau?._id === filterNiveau || g.niveau === filterNiveau);
    const groupeIds = groupesDuNiveau.map(g => g._id);
    filteredInscriptions = filteredInscriptions.filter(i => groupeIds.includes(i.groupe?._id || i.groupe));
  }
  if (filterGroupe) {
    filteredInscriptions = filteredInscriptions.filter(i => (i.groupe?._id || i.groupe) === filterGroupe);
  }

  const openCreateModal = () => {
    setEditingInscription(null);
    setForm({
      etudiant: '',
      groupe: '',
      anneeUniversitaire: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
      statut: 'active'
    });
    setShowModal(true);
  };

  const openEditModal = (inscription) => {
    setEditingInscription(inscription);
    setForm({
      etudiant: inscription.etudiant?._id || inscription.etudiant || '',
      groupe: inscription.groupe?._id || inscription.groupe || '',
      anneeUniversitaire: inscription.anneeUniversitaire || '',
      statut: inscription.statut || 'active'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.etudiant || !form.groupe) {
      toast.error("L'étudiant et le groupe sont obligatoires");
      return;
    }

    try {
      if (editingInscription) {
        await api.patch(`/inscriptions/${editingInscription._id}/statut`, { statut: form.statut });
        toast.success('Statut modifié avec succès');
      } else {
        await api.post('/inscriptions', {
          etudiant: form.etudiant,
          groupe: form.groupe,
          anneeUniversitaire: form.anneeUniversitaire
        });
        toast.success('Inscription créée avec succès');
      }
      setShowModal(false);
      fetchInscriptions();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const deleteInscription = async (inscription) => {
    if (!window.confirm(`Supprimer cette inscription ?`)) return;
    
    try {
      await api.delete(`/inscriptions/${inscription._id}`);
      toast.success('Inscription supprimée avec succès');
      fetchInscriptions();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer cette inscription');
    }
  };

  const getStatutBadge = (statut) => {
    const statuts = {
      active: { text: '✅ Active', color: 'bg-green-100 text-green-700' },
      suspendue: { text: '⏸️ Suspendue', color: 'bg-orange-100 text-orange-700' },
      terminee: { text: '🏁 Terminée', color: 'bg-blue-100 text-blue-700' },
      reinscrite: { text: '🔄 Réinscrite', color: 'bg-purple-100 text-purple-700' }
    };
    const s = statuts[statut] || { text: statut, color: 'bg-slate-100 text-slate-700' };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${s.color}`}>{s.text}</span>;
  };

  const getGroupeInfo = (groupe) => {
    if (!groupe) return 'Groupe inconnu';
    const niveau = niveaux.find(n => n._id === (groupe.niveau?._id || groupe.niveau));
    const filiere = filieres.find(f => f._id === niveau?.filiere);
    return `${filiere?.code || '?'} - ${niveau?.nom || '?'} - ${groupe.nom}`;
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
          <h1 className="text-2xl font-bold text-slate-800">📝 Gérer les inscriptions</h1>
          <p className="text-slate-500 text-sm mt-1">Inscrivez les étudiants dans les groupes</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          ➕ Nouvelle inscription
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
                setFilterGroupe('');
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
              <label className="text-sm font-semibold text-slate-600">Groupe :</label>
              <select
                value={filterGroupe}
                onChange={(e) => setFilterGroupe(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Tous les groupes</option>
                {groupesFiltres.map(g => (
                  <option key={g._id} value={g._id}>{g.nom}</option>
                ))}
              </select>
            </div>
          )}
          
          {(filterNiveau || filterGroupe) && (
            <button
              onClick={() => { setFilterNiveau(''); setFilterGroupe(''); }}
              className="text-sm text-red-500 hover:text-red-700"
            >
              ✕ Effacer
            </button>
          )}
        </div>
      </div>

      {/* Liste des inscriptions */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Étudiant</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Groupe</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Niveau</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Année</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Statut</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>

            </thead>
            <tbody className="divide-y">
              {filteredInscriptions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    Aucune inscription trouvée
                  </td>
                </tr>
              ) : (
                filteredInscriptions.map(inscription => (
                  <tr key={inscription._id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
                          {inscription.etudiant?.prenom?.[0]}{inscription.etudiant?.nom?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">
                            {inscription.etudiant?.prenom} {inscription.etudiant?.nom}
                          </p>
                          <p className="text-xs text-slate-400">{inscription.etudiant?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm font-medium text-slate-700">{inscription.groupe?.nom}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">
                        {inscription.groupe?.niveau?.nom || '?'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">{inscription.anneeUniversitaire}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {getStatutBadge(inscription.statut)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-xs text-slate-500">
                        {new Date(inscription.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(inscription)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Modifier le statut"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteInscription(inscription)}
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

      {/* MODAL CRÉATION */}
      {showModal && !editingInscription && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">➕ Nouvelle inscription</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Étudiant *</label>
                <select
                  value={form.etudiant}
                  onChange={(e) => setForm({...form, etudiant: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                >
                  <option value="">Sélectionner un étudiant</option>
                  {etudiants.map(e => (
                    <option key={e._id} value={e._id}>{e.prenom} {e.nom} - {e.email}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Groupe *</label>
                <select
                  value={form.groupe}
                  onChange={(e) => setForm({...form, groupe: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                >
                  <option value="">Sélectionner un groupe</option>
                  {groupes.map(g => (
                    <option key={g._id} value={g._id}>
                      {getGroupeInfo(g)}
                    </option>
                  ))}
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
                  ➕ Inscrire
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MODIFICATION STATUT */}
      {showModal && editingInscription && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">✏️ Modifier le statut</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="mb-4 p-3 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-600">
                <span className="font-semibold">Étudiant:</span> {editingInscription.etudiant?.prenom} {editingInscription.etudiant?.nom}
              </p>
              <p className="text-sm text-slate-600 mt-1">
                <span className="font-semibold">Groupe:</span> {editingInscription.groupe?.nom}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Statut</label>
                <select
                  value={form.statut}
                  onChange={(e) => setForm({...form, statut: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="active">✅ Active</option>
                  <option value="suspendue">⏸️ Suspendue</option>
                  <option value="terminee">🏁 Terminée</option>
                  <option value="reinscrite">🔄 Réinscrite</option>
                </select>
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
                  💾 Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GererInscriptions;