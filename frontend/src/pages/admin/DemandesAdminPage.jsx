import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const GererDemandes = () => {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [filterStatut, setFilterStatut] = useState('');
  const [filterType, setFilterType] = useState('');
  const [form, setForm] = useState({
    statut: '',
    commentaireAgent: ''
  });

  useEffect(() => {
    fetchDemandes();
  }, []);

  const fetchDemandes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/demandes');
      setDemandes(res.data.demandes || []);
    } catch (error) {
      console.error('Erreur chargement demandes:', error);
      toast.error('Impossible de charger les demandes');
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les demandes
  let filteredDemandes = demandes;
  if (filterStatut) {
    filteredDemandes = filteredDemandes.filter(d => d.statut === filterStatut);
  }
  if (filterType) {
    filteredDemandes = filteredDemandes.filter(d => d.type === filterType);
  }

  const openTraiterModal = (demande) => {
    setSelectedDemande(demande);
    setForm({
      statut: demande.statut,
      commentaireAgent: demande.commentaireAgent || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.statut) {
      toast.error('Veuillez sélectionner un statut');
      return;
    }

    try {
      await api.patch(`/demandes/${selectedDemande._id}/statut`, {
        statut: form.statut,
        commentaireAgent: form.commentaireAgent
      });
      toast.success('Demande traitée avec succès');
      setShowModal(false);
      fetchDemandes();
    } catch (error) {
      console.error('Erreur traitement:', error);
      toast.error(error.response?.data?.message || 'Erreur lors du traitement');
    }
  };

  const getTypeLabel = (type) => {
    const types = {
      attestation_inscription: '📄 Attestation d\'inscription',
      releve_notes: '📊 Relevé de notes',
      reclamation: '⚠️ Réclamation',
      autre: '📝 Autre'
    };
    return types[type] || type;
  };

  const getStatutBadge = (statut) => {
    const statuts = {
      en_attente: { text: '⏳ En attente', color: 'bg-yellow-100 text-yellow-700' },
      en_cours: { text: '🔄 En cours', color: 'bg-blue-100 text-blue-700' },
      traitee: { text: '✅ Traitée', color: 'bg-green-100 text-green-700' },
      refusee: { text: '❌ Refusée', color: 'bg-red-100 text-red-700' }
    };
    const s = statuts[statut] || { text: statut, color: 'bg-slate-100 text-slate-700' };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${s.color}`}>{s.text}</span>;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Statistiques
  const stats = {
    total: demandes.length,
    enAttente: demandes.filter(d => d.statut === 'en_attente').length,
    enCours: demandes.filter(d => d.statut === 'en_cours').length,
    traitees: demandes.filter(d => d.statut === 'traitee').length,
    refusees: demandes.filter(d => d.statut === 'refusee').length
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-slate-200 rounded w-1/4"></div>
          <div className="grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-100 rounded-xl"></div>)}
          </div>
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
          <h1 className="text-2xl font-bold text-slate-800">📋 Traiter les demandes</h1>
          <p className="text-slate-500 text-sm mt-1">Gérez les demandes des étudiants</p>
        </div>
        <button
          onClick={fetchDemandes}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-semibold hover:bg-slate-200 transition"
        >
          🔄 Actualiser
        </button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-xl border p-4 text-center">
          <div className="text-2xl mb-1">📋</div>
          <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
          <div className="text-xs text-slate-500">Total</div>
        </div>
        <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-4 text-center">
          <div className="text-2xl mb-1">⏳</div>
          <div className="text-2xl font-bold text-yellow-700">{stats.enAttente}</div>
          <div className="text-xs text-yellow-600">En attente</div>
        </div>
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-4 text-center">
          <div className="text-2xl mb-1">🔄</div>
          <div className="text-2xl font-bold text-blue-700">{stats.enCours}</div>
          <div className="text-xs text-blue-600">En cours</div>
        </div>
        <div className="bg-green-50 rounded-xl border border-green-200 p-4 text-center">
          <div className="text-2xl mb-1">✅</div>
          <div className="text-2xl font-bold text-green-700">{stats.traitees}</div>
          <div className="text-xs text-green-600">Traitées</div>
        </div>
        <div className="bg-red-50 rounded-xl border border-red-200 p-4 text-center">
          <div className="text-2xl mb-1">❌</div>
          <div className="text-2xl font-bold text-red-700">{stats.refusees}</div>
          <div className="text-xs text-red-600">Refusées</div>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl border shadow-sm p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-slate-600">Statut :</label>
            <select
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Tous</option>
              <option value="en_attente">⏳ En attente</option>
              <option value="en_cours">🔄 En cours</option>
              <option value="traitee">✅ Traitée</option>
              <option value="refusee">❌ Refusée</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold text-slate-600">Type :</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Tous</option>
              <option value="attestation_inscription">📄 Attestation</option>
              <option value="releve_notes">📊 Relevé de notes</option>
              <option value="reclamation">⚠️ Réclamation</option>
              <option value="autre">📝 Autre</option>
            </select>
          </div>
          
          {(filterStatut || filterType) && (
            <button
              onClick={() => { setFilterStatut(''); setFilterType(''); }}
              className="text-sm text-red-500 hover:text-red-700"
            >
              ✕ Effacer
            </button>
          )}
        </div>
      </div>

      {/* Liste des demandes */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Étudiant</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Type</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Description</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Statut</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>

            </thead>
            <tbody className="divide-y">
              {filteredDemandes.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400">
                    Aucune demande trouvée
                  </td>
                </tr>
              ) : (
                filteredDemandes.map(demande => (
                  <tr key={demande._id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">
                          {demande.etudiant?.prenom} {demande.etudiant?.nom}
                        </p>
                        <p className="text-xs text-slate-400">{demande.etudiant?.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">{getTypeLabel(demande.type)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-slate-600 line-clamp-2 max-w-xs">
                        {demande.description}
                      </p>
                      {demande.fichierJoint && (
                        <a 
                          href={`http://localhost:5000${demande.fichierJoint}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1 mt-1"
                        >
                          📎 Pièce jointe
                        </a>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {getStatutBadge(demande.statut)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-xs text-slate-500">{formatDate(demande.createdAt)}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => openTraiterModal(demande)}
                        className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
                      >
                        {demande.statut === 'en_attente' ? '📝 Traiter' : '✏️ Modifier'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL TRAITEMENT */}
      {showModal && selectedDemande && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">
                {selectedDemande.statut === 'en_attente' ? '📝 Traiter la demande' : '✏️ Modifier le statut'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="mb-4 p-3 bg-slate-50 rounded-lg space-y-2">
              <p>
                <span className="font-semibold">Étudiant:</span> {selectedDemande.etudiant?.prenom} {selectedDemande.etudiant?.nom}
              </p>
              <p>
                <span className="font-semibold">Type:</span> {getTypeLabel(selectedDemande.type)}
              </p>
              <p>
                <span className="font-semibold">Description:</span>
              </p>
              <p className="text-sm text-slate-600 bg-white p-2 rounded border">
                {selectedDemande.description}
              </p>
              {selectedDemande.fichierJoint && (
                <a 
                  href={`http://localhost:5000${selectedDemande.fichierJoint}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-500 hover:text-blue-700 flex items-center gap-1"
                >
                  📎 Télécharger la pièce jointe
                </a>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Statut</label>
                <select
                  value={form.statut}
                  onChange={(e) => setForm({...form, statut: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="en_attente">⏳ En attente</option>
                  <option value="en_cours">🔄 En cours</option>
                  <option value="traitee">✅ Traitée</option>
                  <option value="refusee">❌ Refusée</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Commentaire (optionnel)</label>
                <textarea
                  value={form.commentaireAgent}
                  onChange={(e) => setForm({...form, commentaireAgent: e.target.value})}
                  rows="4"
                  placeholder="Ajoutez un commentaire pour l'étudiant..."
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

export default GererDemandes;