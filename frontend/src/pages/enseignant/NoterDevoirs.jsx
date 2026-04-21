import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';

const NoterDevoirs = () => {
  const [devoirs, setDevoirs] = useState([]);
  const [selectedDevoir, setSelectedDevoir] = useState(null);
  const [soumissions, setSoumissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Charger les devoirs de l'enseignant
  useEffect(() => {
    fetchDevoirs();
  }, []);

  const fetchDevoirs = async () => {
    setLoading(true);
    try {
      // Récupérer les devoirs créés par l'enseignant
      const res = await api.get('/assignments/enseignant/mes-devoirs');
      setDevoirs(res.data.assignments || []);
    } catch (error) {
      console.error('Erreur chargement devoirs:', error);
      toast.error('Impossible de charger les devoirs');
    } finally {
      setLoading(false);
    }
  };

  const fetchSoumissions = async (assignmentId) => {
    setLoading(true);
    try {
      const res = await api.get(`/assignments/${assignmentId}/soumissions`);
      setSoumissions(res.data.soumissions || []);
    } catch (error) {
      console.error('Erreur chargement soumissions:', error);
      toast.error('Impossible de charger les rendus');
    } finally {
      setLoading(false);
    }
  };

  const handleNoter = async (submissionId, note, commentaire) => {
    setSubmitting(true);
    try {
      await api.put(`/assignments/soumissions/${submissionId}/noter`, {
        note: parseFloat(note),
        commentaireEnseignant: commentaire
      });
      toast.success('Note attribuée avec succès !');
      
      // Recharger les soumissions
      if (selectedDevoir) {
        await fetchSoumissions(selectedDevoir._id);
      }
    } catch (error) {
      console.error('Erreur notation:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la notation');
    } finally {
      setSubmitting(false);
    }
  };

  const selectDevoir = (devoir) => {
    setSelectedDevoir(devoir);
    fetchSoumissions(devoir._id);
  };

  const getStatutBadge = (statut) => {
    const badges = {
      pending: { text: 'En attente', color: 'bg-amber-100 text-amber-700' },
      submitted: { text: 'Soumis', color: 'bg-blue-100 text-blue-700' },
      late: { text: 'En retard', color: 'bg-red-100 text-red-700' },
      graded: { text: 'Noté', color: 'bg-green-100 text-green-700' }
    };
    const b = badges[statut] || badges.pending;
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${b.color}`}>{b.text}</span>;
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

  if (loading && devoirs.length === 0) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3"></div>
          <div className="h-32 bg-slate-100 rounded-xl"></div>
          <div className="h-64 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">⭐ Noter les devoirs</h1>
        <p className="text-slate-500 text-sm mt-1">Consultez les rendus et attribuez des notes</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des devoirs - Colonne gauche */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b">
              <h2 className="font-semibold text-slate-700">Mes devoirs</h2>
              <p className="text-xs text-slate-400 mt-1">{devoirs.length} devoir(s)</p>
            </div>
            <div className="divide-y max-h-[600px] overflow-y-auto">
              {devoirs.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <div className="text-4xl mb-2">📭</div>
                  <p className="text-sm">Aucun devoir créé</p>
                  <button 
                    onClick={() => window.location.href = '/enseignant/devoirs/creer'}
                    className="mt-3 text-blue-600 text-sm font-semibold"
                  >
                    + Créer un devoir
                  </button>
                </div>
              ) : (
                devoirs.map(devoir => (
                  <button
                    key={devoir._id}
                    onClick={() => selectDevoir(devoir)}
                    className={`w-full text-left p-4 hover:bg-slate-50 transition ${selectedDevoir?._id === devoir._id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''}`}
                  >
                    <p className="font-semibold text-slate-800 text-sm">{devoir.titre}</p>
                    <p className="text-xs text-slate-500 mt-1">{devoir.ecue?.codeECUE}</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-slate-400">📅 {formatDate(devoir.dateLimite)}</span>
                      <span className="text-xs font-medium text-blue-600">{devoir.nbSoumissions || 0} rendu(s)</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Liste des soumissions - Colonne droite */}
        <div className="lg:col-span-2">
          {!selectedDevoir ? (
            <div className="bg-white rounded-xl border shadow-sm p-12 text-center">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-lg font-semibold text-slate-700">Sélectionnez un devoir</h3>
              <p className="text-slate-400 text-sm mt-1">Choisissez un devoir pour voir les rendus des étudiants</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
              {/* En-tête du devoir sélectionné */}
              <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <h2 className="text-xl font-bold">{selectedDevoir.titre}</h2>
                <p className="text-blue-100 text-sm mt-1">{selectedDevoir.ecue?.codeECUE} - {selectedDevoir.ecue?.nom}</p>
                <div className="flex gap-4 mt-3 text-sm text-blue-100">
                  <span>📅 Limite: {formatDate(selectedDevoir.dateLimite)}</span>
                  <span>⭐ Coeff: {selectedDevoir.coefficient}</span>
                  <span>📝 Type: {selectedDevoir.type}</span>
                </div>
              </div>

              {/* Liste des soumissions */}
              <div className="divide-y">
                {loading ? (
                  <div className="p-8 text-center">Chargement des rendus...</div>
                ) : soumissions.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="text-4xl mb-2">📭</div>
                    <p className="text-slate-500">Aucun étudiant n'a encore rendu ce devoir</p>
                  </div>
                ) : (
                  soumissions.map(sub => (
                    <SubmissionCard
                      key={sub._id}
                      submission={sub}
                      onNoter={handleNoter}
                      submitting={submitting}
                      formatDate={formatDate}
                      getStatutBadge={getStatutBadge}
                    />
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Composant pour chaque soumission d'étudiant
const SubmissionCard = ({ submission, onNoter, submitting, formatDate, getStatutBadge }) => {
  const [note, setNote] = useState(submission.note || '');
  const [commentaire, setCommentaire] = useState(submission.commentaireEnseignant || '');
  const [isEditing, setIsEditing] = useState(!submission.note && submission.statut !== 'pending');

  const handleSave = () => {
    if (!note || note < 0 || note > 20) {
      toast.error('La note doit être comprise entre 0 et 20');
      return;
    }
    onNoter(submission._id, note, commentaire);
    setIsEditing(false);
  };

  const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

  return (
    <div className="p-5 hover:bg-slate-50 transition">
      <div className="flex flex-wrap gap-4">
        {/* Avatar + Infos étudiant */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {submission.etudiant?.prenom?.[0]}{submission.etudiant?.nom?.[0]}
            </div>
            <div>
              <p className="font-semibold text-slate-800">
                {submission.etudiant?.prenom} {submission.etudiant?.nom}
              </p>
              <p className="text-xs text-slate-500">{submission.etudiant?.email}</p>
            </div>
          </div>
          
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <span className="text-slate-500">📅 Rendu le: {formatDate(submission.dateRendu)}</span>
            {getStatutBadge(submission.statut)}
          </div>

          {submission.commentaire && (
            <div className="mt-2 p-2 bg-slate-100 rounded-lg">
              <p className="text-xs text-slate-600">
                <span className="font-semibold">📝 Commentaire étudiant:</span> {submission.commentaire}
              </p>
            </div>
          )}

          {/* Fichier rendu */}
          {submission.fichierRendu && (
            <a
              href={`${API_BASE}${submission.fichierRendu}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-xs text-blue-600 hover:text-blue-800"
            >
              📎 Télécharger le fichier rendu
            </a>
          )}
        </div>

        {/* Zone de notation */}
        <div className="w-64">
          {isEditing || !submission.note ? (
            <div className="space-y-2">
              <div>
                <label className="text-xs font-semibold text-slate-600">Note /20</label>
                <input
                  type="number"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  step="0.5"
                  min="0"
                  max="20"
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Note"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Commentaire (optionnel)</label>
                <textarea
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  rows="2"
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                  placeholder="Feedback pour l'étudiant..."
                />
              </div>
              <button
                onClick={handleSave}
                disabled={submitting}
                className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-50"
              >
                {submitting ? 'Enregistrement...' : '✓ Attribuer la note'}
              </button>
            </div>
          ) : (
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-700">{submission.note}/20</div>
              {submission.commentaireEnseignant && (
                <p className="text-xs text-slate-600 mt-2">{submission.commentaireEnseignant}</p>
              )}
              <button
                onClick={() => setIsEditing(true)}
                className="mt-2 text-xs text-blue-600 hover:text-blue-800"
              >
                ✏️ Modifier la note
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NoterDevoirs;