import React, { useState, useEffect, useCallback } from 'react';
import {
  FiClock, FiCheckCircle, FiAlertCircle, FiUpload,
  FiFileText, FiDownload, FiSearch, FiFilter,
  FiCalendar, FiStar, FiRefreshCw, FiX
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const AssignmentCard = ({ assignment, onUpload }) => {
  const isLate = assignment.statut === 'late';
  const isSubmitted = assignment.statut === 'submitted' || assignment.statut === 'graded';
  const isGraded = assignment.statut === 'graded';
  
  const deadline = new Date(assignment.dateLimite);
  const now = new Date();
  const hoursLeft = Math.floor((deadline - now) / (1000 * 60 * 60));
  
  let urgencyColor = 'text-slate-400';
  let urgencyText = '';
  let urgencyBg = '';
  
  if (!isSubmitted && hoursLeft < 24 && hoursLeft > 0) {
    urgencyColor = 'text-red-600';
    urgencyBg = 'bg-red-50';
    urgencyText = `${hoursLeft}h restantes`;
  } else if (!isSubmitted && hoursLeft <= 0) {
    urgencyColor = 'text-red-700';
    urgencyBg = 'bg-red-100';
    urgencyText = 'En retard ⚠️';
  }

  return (
    <div className="group bg-white rounded-xl border border-slate-100 p-5 hover:border-blue-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex flex-col sm:flex-row items-start gap-4">
        <div className="flex-1 w-full">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full shadow-sm ${
              assignment.type === 'devoir' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
              assignment.type === 'projet' ? 'bg-purple-100 text-purple-700 border border-purple-200' :
              'bg-slate-100 text-slate-600 border border-slate-200'
            }`}>
              {assignment.type?.toUpperCase()}
            </span>
            <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full shadow-sm ${
              isGraded ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
              isSubmitted ? 'bg-teal-100 text-teal-700 border border-teal-200' :
              isLate ? 'bg-red-100 text-red-700 border border-red-200' :
              'bg-amber-100 text-amber-700 border border-amber-200'
            }`}>
              {isGraded ? '✓ Noté' : isSubmitted ? '✓ Rendu' : isLate ? '⚠️ En retard' : '📋 À rendre'}
            </span>
            {!isSubmitted && hoursLeft < 24 && hoursLeft > 0 && (
              <span className="text-[9px] font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-700 border border-red-200 animate-pulse">
                Urgent !
              </span>
            )}
          </div>
          
          <h3 className="font-bold text-slate-800 text-base group-hover:text-blue-600 transition-colors">
            {assignment.titre}
          </h3>
          {assignment.description && (
            <p className="text-sm text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
              {assignment.description}
            </p>
          )}
          
          {/* Métadonnées */}
          <div className="flex flex-wrap gap-4 mt-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500 bg-slate-50 px-2 py-1 rounded-lg">
              <FiCalendar size={12} className="text-slate-400" />
              {deadline.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
            </span>
            <span className={`flex items-center gap-1.5 px-2 py-1 rounded-lg ${urgencyBg || 'bg-slate-50'} ${urgencyColor}`}>
              <FiClock size={12} />
              {isSubmitted 
                ? `Rendu le ${new Date(assignment.dateRendu).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}`
                : urgencyText || deadline.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
              }
            </span>
            <span className="flex items-center gap-1.5 text-slate-500 bg-slate-50 px-2 py-1 rounded-lg">
              <FiStar size={12} className="text-amber-500" />
              Coefficient {assignment.coefficient}
            </span>
          </div>
          
          {/* Note si noté */}
          {isGraded && (
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold text-emerald-700">
                Note: <span className="text-base">{assignment.note}</span>/20
              </span>
            </div>
          )}
        </div>
        
        {/* Bouton d'action */}
        <div className="shrink-0 self-start sm:self-center">
          {!isSubmitted ? (
            <button
              onClick={() => onUpload(assignment)}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-500/20 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
            >
              <FiUpload size={14} />
              Rendre
            </button>
          ) : (
            <button
              onClick={() => window.open(`${API_BASE}${assignment.fichierRendu}`, '_blank')}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-200 hover:shadow-md transition-all duration-200"
            >
              <FiDownload size={14} />
              Voir mon rendu
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const UploadModal = ({ assignment, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [commentaire, setCommentaire] = useState('');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      toast.error('Veuillez sélectionner un fichier');
      return;
    }
    
    setUploading(true);
    const formData = new FormData();
    formData.append('fichier', file);
    formData.append('commentaire', commentaire);
    
    try {
      await api.post(`/assignments/${assignment._id}/soumettre`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Devoir rendu avec succès !');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors du rendu');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" 
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200 overflow-hidden" 
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">{assignment.titre}</h2>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <FiX size={18} className="text-slate-400" />
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-1">Rendre votre devoir</p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Zone de dépôt de fichier */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Fichier <span className="text-red-500">*</span>
            </label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 cursor-pointer ${
                dragActive 
                  ? 'border-blue-500 bg-blue-50' 
                  : file 
                    ? 'border-emerald-500 bg-emerald-50' 
                    : 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/30'
              }`}
              onClick={() => document.getElementById('file-input').click()}
            >
              <input
                id="file-input"
                type="file"
                onChange={e => setFile(e.target.files[0])}
                className="hidden"
                accept=".pdf,.doc,.docx,.zip,.rar"
              />
              {file ? (
                <div className="flex items-center justify-center gap-2">
                  <FiFileText size={24} className="text-emerald-600" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-emerald-700 truncate max-w-[200px]">
                      {file.name}
                    </p>
                    <p className="text-[10px] text-emerald-600">
                      {(file.size / 1024 / 1024).toFixed(2)} Mo
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <FiUpload size={28} className="mx-auto text-slate-400 mb-2" />
                  <p className="text-sm font-medium text-slate-600">
                    Glissez votre fichier ici ou <span className="text-blue-600">cliquez pour parcourir</span>
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    PDF, DOC, DOCX, ZIP (max 50 Mo)
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Commentaire */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Commentaire <span className="text-slate-400 text-xs font-normal">(optionnel)</span>
            </label>
            <textarea
              value={commentaire}
              onChange={e => setCommentaire(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all resize-none"
              rows={3}
              placeholder="Ajoutez un commentaire à votre rendu..."
            />
          </div>

          {/* Boutons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              disabled={uploading}
              className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl text-sm font-bold hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? (
                <span className="flex items-center justify-center gap-2">
                  <FiRefreshCw size={14} className="animate-spin" />
                  Envoi...
                </span>
              ) : (
                'Rendre le devoir'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AssignmentsPage = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/assignments/mes-devoirs');
      setAssignments(res.data.assignments || []);
    } catch (err) {
      toast.error('Erreur lors du chargement des devoirs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, []);

  const filteredAssignments = assignments.filter(a => {
    if (filter === 'pending') return a.statut === 'pending';
    if (filter === 'submitted') return a.statut === 'submitted' || a.statut === 'late';
    if (filter === 'graded') return a.statut === 'graded';
    return true;
  });

  const urgentCount = assignments.filter(a => a.statut === 'pending' && new Date(a.dateLimite) < new Date(Date.now() + 24 * 60 * 60 * 1000)).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header amélioré */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-7 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Devoirs & Travaux
              </h1>
            </div>
            {urgentCount > 0 && (
              <div className="flex items-center gap-2 ml-3">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <p className="text-sm font-medium text-red-600">
                  {urgentCount} devoir{urgentCount > 1 ? 's' : ''} urgent{urgentCount > 1 ? 's' : ''}
                </p>
              </div>
            )}
          </div>
          <button 
            onClick={fetchData} 
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200"
          >
            <FiRefreshCw size={14} className="group-hover:rotate-180 transition-transform" />
            <span className="text-sm font-semibold hidden sm:inline">Actualiser</span>
          </button>
        </div>

        {/* Filtres améliorés */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'Tous', color: 'blue', count: assignments.length },
            { id: 'pending', label: 'À rendre', color: 'amber', count: assignments.filter(a => a.statut === 'pending').length },
            { id: 'submitted', label: 'Rendus', color: 'emerald', count: assignments.filter(a => a.statut === 'submitted' || a.statut === 'late').length },
            { id: 'graded', label: 'Notés', color: 'green', count: assignments.filter(a => a.statut === 'graded').length },
          ].map(({ id, label, color, count }) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
                filter === id 
                  ? `bg-gradient-to-r from-${color}-600 to-${color}-500 text-white shadow-md shadow-${color}-500/20`
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>

        {/* Liste des devoirs */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl border border-slate-100 p-5 animate-pulse">
                <div className="flex gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex gap-2">
                      <div className="h-5 w-16 bg-slate-200 rounded-full" />
                      <div className="h-5 w-16 bg-slate-200 rounded-full" />
                    </div>
                    <div className="h-5 bg-slate-200 rounded w-3/4" />
                    <div className="h-4 bg-slate-100 rounded w-full" />
                    <div className="flex gap-4">
                      <div className="h-6 w-24 bg-slate-100 rounded-lg" />
                      <div className="h-6 w-24 bg-slate-100 rounded-lg" />
                    </div>
                  </div>
                  <div className="h-10 w-24 bg-slate-200 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 py-20 px-8 flex flex-col items-center text-center shadow-sm">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-5">
              <span className="text-4xl">📭</span>
            </div>
            <h3 className="text-lg font-bold text-slate-700 mb-2">Aucun devoir</h3>
            <p className="text-sm text-slate-400 max-w-xs">
              {filter !== 'all' 
                ? `Aucun devoir dans la catégorie "${filter === 'pending' ? 'À rendre' : filter === 'submitted' ? 'Rendus' : 'Notés'}"`
                : "Aucun devoir n'a été publié pour le moment"}
            </p>
            {filter !== 'all' && (
              <button
                onClick={() => setFilter('all')}
                className="mt-5 text-sm text-blue-600 font-semibold hover:underline"
              >
                Voir tous les devoirs
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAssignments.map(a => (
              <AssignmentCard key={a._id} assignment={a} onUpload={setSelectedAssignment} />
            ))}
          </div>
        )}
      </div>

      {selectedAssignment && (
        <UploadModal
          assignment={selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
          onSuccess={fetchData}
        />
      )}
    </div>
  );
};

export default AssignmentsPage;