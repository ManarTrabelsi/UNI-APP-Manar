import React, { useState, useEffect } from 'react';
import { 
  FiFileText, FiUsers, FiCalendar, FiStar, FiClock,
  FiChevronRight, FiDownload, FiEdit2, FiSave,
  FiX, FiAlertCircle, FiCheckCircle, FiRefreshCw,
  FiBook, FiAward, FiUser, FiMail, FiMessageSquare
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const STATUT_CONFIG = {
  pending: { label: 'En attente', color: 'amber', icon: FiClock, style: 'bg-amber-50 text-amber-700 border-amber-200' },
  submitted: { label: 'Soumis', color: 'blue', icon: FiFileText, style: 'bg-blue-50 text-blue-700 border-blue-200' },
  late: { label: 'En retard', color: 'red', icon: FiAlertCircle, style: 'bg-red-50 text-red-700 border-red-200' },
  graded: { label: 'Noté', color: 'green', icon: FiCheckCircle, style: 'bg-green-50 text-green-700 border-green-200' }
};

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const getStatutBadge = (statut) => {
  const config = STATUT_CONFIG[statut] || STATUT_CONFIG.pending;
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${config.style}`}>
      <Icon size={9} />
      {config.label}
    </span>
  );
};

const formatDate = (date) => {
  if (!date) return 'Non défini';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatShortDate = (date) => {
  if (!date) return 'Non défini';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short'
  });
};

/* ─────────────────────────────────────────────
   SKELETON LOADER
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="h-8 bg-slate-200 rounded-lg w-48 animate-pulse" />
        <div className="h-4 bg-slate-100 rounded-lg w-64 animate-pulse" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
            <div className="p-4 border-b border-slate-100">
              <div className="h-5 bg-slate-200 rounded w-32" />
            </div>
            <div className="divide-y divide-slate-100">
              {[1, 2, 3].map(i => (
                <div key={i} className="p-4 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                  <div className="h-3 bg-slate-100 rounded w-1/3" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
            <div className="h-28 bg-slate-100" />
            <div className="p-5 space-y-4">
              {[1, 2].map(i => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 bg-slate-200 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                    <div className="h-20 bg-slate-100 rounded-lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   DEVOIR CARD (liste gauche)
───────────────────────────────────────────── */
const DevoirCard = ({ devoir, isSelected, onSelect }) => {
  const soumissionCount = devoir.nbSoumissions || 0;
  const gradedCount = devoir.nbNotes || 0;
  
  return (
    <button
      onClick={() => onSelect(devoir)}
      className={`w-full text-left p-4 hover:bg-slate-50 transition-all duration-200 border-b border-slate-100 last:border-b-0 ${
        isSelected ? 'bg-gradient-to-r from-blue-50/80 to-transparent border-l-4 border-l-blue-500' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-slate-800 text-sm truncate">{devoir.titre}</p>
          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{devoir.ecue?.codeECUE}</p>
        </div>
        {soumissionCount > 0 && (
          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[9px] font-bold rounded-full">
            {soumissionCount}
          </span>
        )}
      </div>
      
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-1 text-[10px] text-slate-400">
          <FiCalendar size={8} />
          {formatShortDate(devoir.dateLimite)}
        </div>
        {gradedCount > 0 && soumissionCount > 0 && (
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-emerald-500 rounded-full" />
            <span className="text-[9px] font-medium text-emerald-600">
              {gradedCount}/{soumissionCount} notés
            </span>
          </div>
        )}
      </div>
    </button>
  );
};

/* ─────────────────────────────────────────────
   SUBMISSION CARD (liste droite)
───────────────────────────────────────────── */
const SubmissionCard = ({ submission, onNoter, submitting, onRefresh }) => {
  const [note, setNote] = useState(submission.note || '');
  const [commentaire, setCommentaire] = useState(submission.commentaireEnseignant || '');
  const [isEditing, setIsEditing] = useState(!submission.note && submission.statut !== 'pending');
  const [showFeedback, setShowFeedback] = useState(false);

  const handleSave = () => {
    const noteValue = parseFloat(note);
    if (isNaN(noteValue) || noteValue < 0 || noteValue > 20) {
      toast.error('La note doit être comprise entre 0 et 20');
      return;
    }
    onNoter(submission._id, noteValue, commentaire);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setNote(submission.note || '');
    setCommentaire(submission.commentaireEnseignant || '');
    setIsEditing(false);
  };

  const student = submission.etudiant || {};
  const isGraded = submission.statut === 'graded';
  const canGrade = submission.statut !== 'pending';

  return (
    <div className="group p-5 hover:bg-slate-50/80 transition-all duration-200 border-b border-slate-100 last:border-b-0">
      <div className="flex flex-col lg:flex-row gap-5">
        
        {/* Colonne gauche - Infos étudiant */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3">
            {/* Avatar */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0">
              {student.prenom?.[0]}{student.nom?.[0]}
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-800">
                {student.prenom} {student.nom}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <FiMail size={10} className="text-slate-400" />
                <p className="text-[10px] text-slate-400 truncate">{student.email}</p>
              </div>
              
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                  <FiCalendar size={8} />
                  Rendu: {formatDate(submission.dateRendu)}
                </span>
                {getStatutBadge(submission.statut)}
              </div>

              {/* Commentaire étudiant */}
              {submission.commentaire && (
                <button
                  onClick={() => setShowFeedback(!showFeedback)}
                  className="flex items-center gap-1.5 mt-2 text-[10px] text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <FiMessageSquare size={10} />
                  {showFeedback ? 'Masquer' : 'Voir'} le commentaire étudiant
                </button>
              )}
              
              {showFeedback && submission.commentaire && (
                <div className="mt-2 p-2.5 bg-slate-100 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-600 italic">
                    "{submission.commentaire}"
                  </p>
                </div>
              )}

              {/* Fichier rendu */}
              {submission.fichierRendu && (
                <a
                  href={`${API_BASE}${submission.fichierRendu}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 mt-2 text-[10px] font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <FiDownload size={10} />
                  Télécharger la copie
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Colonne droite - Notation */}
        <div className="lg:w-64 shrink-0">
          {!canGrade ? (
            <div className="p-3 bg-slate-100 rounded-xl text-center">
              <FiClock size={16} className="mx-auto text-slate-400 mb-1" />
              <p className="text-xs text-slate-500">En attente de rendu</p>
            </div>
          ) : isEditing || !isGraded ? (
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Note / 20
                </label>
                <input
                  type="number"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  step="0.5"
                  min="0"
                  max="20"
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all"
                  placeholder="0 - 20"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Commentaire (optionnel)
                </label>
                <textarea
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  rows="2"
                  className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none resize-none transition-all"
                  placeholder="Feedback pour l'étudiant..."
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  className="flex-1 px-3 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-all"
                >
                  <FiX size={12} className="inline mr-1" />
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  disabled={submitting}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-2 rounded-lg text-xs font-bold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-1"
                >
                  {submitting ? (
                    <FiRefreshCw size={12} className="animate-spin" />
                  ) : (
                    <FiSave size={12} />
                  )}
                  {submitting ? 'Enregistrement...' : 'Noter'}
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200">
              <div className="text-2xl font-black text-emerald-700">{submission.note}/20</div>
              {submission.commentaireEnseignant && (
                <p className="text-[10px] text-slate-600 mt-2 line-clamp-2">
                  {submission.commentaireEnseignant}
                </p>
              )}
              <button
                onClick={() => setIsEditing(true)}
                className="mt-2 flex items-center justify-center gap-1 text-[10px] font-semibold text-blue-600 hover:text-blue-800 transition-colors w-full"
              >
                <FiEdit2 size={10} />
                Modifier la note
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = ({ title, message, icon: Icon, actionLabel, onAction }) => (
  <div className="py-16 flex flex-col items-center text-center px-8">
    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-5">
      <Icon size={32} className="text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-700 text-lg mb-2">{title}</h3>
    <p className="text-sm text-slate-400 max-w-xs mb-6">{message}</p>
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
      >
        <FiFileText size={14} />
        {actionLabel}
      </button>
    )}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const NoterDevoirs = () => {
  const [devoirs, setDevoirs] = useState([]);
  const [selectedDevoir, setSelectedDevoir] = useState(null);
  const [soumissions, setSoumissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSoumissions, setLoadingSoumissions] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDevoirs();
  }, []);

  const fetchDevoirs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/assignments/enseignant/mes-devoirs');
      const assignments = res.data.assignments || [];
      setDevoirs(assignments);
      
      // Sélectionner automatiquement le premier devoir s'il existe
      if (assignments.length > 0 && !selectedDevoir) {
        selectDevoir(assignments[0]);
      }
    } catch (error) {
      console.error('Erreur chargement devoirs:', error);
      toast.error('Impossible de charger les devoirs');
    } finally {
      setLoading(false);
    }
  };

  const fetchSoumissions = async (assignmentId) => {
    setLoadingSoumissions(true);
    try {
      const res = await api.get(`/assignments/${assignmentId}/soumissions`);
      setSoumissions(res.data.soumissions || []);
    } catch (error) {
      console.error('Erreur chargement soumissions:', error);
      toast.error('Impossible de charger les rendus');
    } finally {
      setLoadingSoumissions(false);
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
      
      if (selectedDevoir) {
        await fetchSoumissions(selectedDevoir._id);
        await fetchDevoirs(); // Rafraîchir les compteurs
      }
    } catch (error) {
      console.error('Erreur notation:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la notation');
    } finally {
      setSubmitting(false);
    }
  };

  const selectDevoir = async (devoir) => {
    setSelectedDevoir(devoir);
    await fetchSoumissions(devoir._id);
  };

  if (loading && devoirs.length === 0) {
    return <SkeletonLoader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Noter les devoirs
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Consultez les rendus et attribuez des notes
            </p>
          </div>
          
          <button
            onClick={fetchDevoirs}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200"
          >
            <FiRefreshCw size={13} className="group-hover:rotate-180 transition-transform duration-500" />
            <span className="hidden sm:inline">Actualiser</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Colonne gauche - Liste des devoirs */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center gap-2">
                  <FiFileText size={16} className="text-blue-600" />
                  <h2 className="font-bold text-slate-800">Mes devoirs</h2>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {devoirs.length} devoir{devoirs.length > 1 ? 's' : ''} créé{devoirs.length > 1 ? 's' : ''}
                </p>
              </div>
              
              <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                {devoirs.length === 0 ? (
                  <EmptyState 
                    icon={FiFileText}
                    title="Aucun devoir"
                    message="Vous n'avez pas encore créé de devoir"
                    actionLabel="Créer un devoir"
                    onAction={() => window.location.href = '/enseignant/devoirs/creer'}
                  />
                ) : (
                  devoirs.map(devoir => (
                    <DevoirCard
                      key={devoir._id}
                      devoir={devoir}
                      isSelected={selectedDevoir?._id === devoir._id}
                      onSelect={selectDevoir}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Colonne droite - Liste des soumissions */}
          <div className="lg:col-span-2">
            {!selectedDevoir ? (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 py-16 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-5">
                  <FiUsers size={32} className="text-slate-300" />
                </div>
                <h3 className="font-bold text-slate-700 text-lg mb-2">Sélectionnez un devoir</h3>
                <p className="text-sm text-slate-400 max-w-xs">
                  Choisissez un devoir dans la liste pour voir les rendus des étudiants
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
                {/* En-tête du devoir */}
                <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                  <div className="flex flex-wrap justify-between items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <FiFileText size={14} className="text-white/80" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                          Devoir
                        </span>
                      </div>
                      <h2 className="text-xl font-bold">{selectedDevoir.titre}</h2>
                      <p className="text-blue-100 text-sm mt-1">
                        {selectedDevoir.ecue?.codeECUE} - {selectedDevoir.ecue?.nom}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="flex items-center gap-1 text-[10px] bg-white/20 px-2 py-1 rounded-lg">
                        <FiCalendar size={10} />
                        {formatDate(selectedDevoir.dateLimite)}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] bg-white/20 px-2 py-1 rounded-lg">
                        <FiAward size={10} />
                        Coeff {selectedDevoir.coefficient}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-4 pt-3 border-t border-white/20">
                    <div className="flex items-center gap-1">
                      <FiUsers size={12} />
                      <span className="text-sm font-semibold">{soumissions.length}</span>
                      <span className="text-[10px] text-blue-100">rendu{soumissions.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FiStar size={12} />
                      <span className="text-sm font-semibold">
                        {soumissions.filter(s => s.statut === 'graded').length}
                      </span>
                      <span className="text-[10px] text-blue-100">noté{soumissions.filter(s => s.statut === 'graded').length > 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>

                {/* Liste des soumissions */}
                {loadingSoumissions ? (
                  <div className="p-8 text-center">
                    <FiRefreshCw size={24} className="animate-spin mx-auto text-slate-400 mb-2" />
                    <p className="text-sm text-slate-500">Chargement des rendus...</p>
                  </div>
                ) : soumissions.length === 0 ? (
                  <EmptyState 
                    icon={FiUsers}
                    title="Aucun rendu"
                    message="Aucun étudiant n'a encore rendu ce devoir"
                  />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {soumissions.map(submission => (
                      <SubmissionCard
                        key={submission._id}
                        submission={submission}
                        onNoter={handleNoter}
                        submitting={submitting}
                        onRefresh={() => fetchSoumissions(selectedDevoir._id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoterDevoirs;