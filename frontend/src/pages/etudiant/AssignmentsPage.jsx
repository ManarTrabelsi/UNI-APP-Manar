import React, { useState, useEffect, useCallback } from 'react';
import {
  FiClock, FiCheckCircle, FiAlertCircle, FiUpload,
  FiFileText, FiDownload, FiSearch, FiFilter,
  FiCalendar, FiStar, FiRefreshCw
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
  
  if (!isSubmitted && hoursLeft < 24 && hoursLeft > 0) {
    urgencyColor = 'text-red-500';
    urgencyText = `${hoursLeft}h restantes`;
  } else if (!isSubmitted && hoursLeft <= 0) {
    urgencyColor = 'text-red-700';
    urgencyText = 'En retard';
  }

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5 hover:shadow-md transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
              assignment.type === 'devoir' ? 'bg-blue-100 text-blue-700' :
              assignment.type === 'projet' ? 'bg-purple-100 text-purple-700' :
              'bg-slate-100 text-slate-600'
            }`}>
              {assignment.type?.toUpperCase()}
            </span>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
              isGraded ? 'bg-green-100 text-green-700' :
              isSubmitted ? 'bg-emerald-100 text-emerald-700' :
              isLate ? 'bg-red-100 text-red-700' :
              'bg-amber-100 text-amber-700'
            }`}>
              {isGraded ? 'Noté' : isSubmitted ? 'Rendu' : isLate ? 'En retard' : 'À rendre'}
            </span>
          </div>
          
          <h3 className="font-bold text-slate-800 text-base">{assignment.titre}</h3>
          <p className="text-sm text-slate-500 mt-1 line-clamp-2">{assignment.description}</p>
          
          <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <FiCalendar size={12} />
              {deadline.toLocaleDateString('fr-FR')}
            </span>
            <span className="flex items-center gap-1">
              <FiClock size={12} className={urgencyColor} />
              {isSubmitted ? `Rendu le ${new Date(assignment.dateRendu).toLocaleDateString('fr-FR')}` : urgencyText || deadline.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="flex items-center gap-1">
              <FiStar size={12} />
              Coeff. {assignment.coefficient}
            </span>
          </div>
          
          {isGraded && (
            <div className="mt-3 p-2 bg-blue-50 rounded-lg inline-block">
              <span className="text-sm font-bold text-blue-700">Note: {assignment.note}/20</span>
            </div>
          )}
        </div>
        
        <div className="shrink-0">
          {!isSubmitted ? (
            <button
              onClick={() => onUpload(assignment)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              <FiUpload size={14} />
              Rendre
            </button>
          ) : (
            <button
              onClick={() => window.open(`${API_BASE}${assignment.fichierRendu}`, '_blank')}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-semibold hover:bg-slate-200 transition-colors"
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
      toast.success('Devoir rendu avec succès');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors du rendu');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-4">{assignment.titre}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Fichier *</label>
            <input
              type="file"
              onChange={e => setFile(e.target.files[0])}
              className="w-full p-2 border rounded-lg"
              accept=".pdf,.doc,.docx,.zip"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Commentaire (optionnel)</label>
            <textarea
              value={commentaire}
              onChange={e => setCommentaire(e.target.value)}
              className="w-full p-2 border rounded-lg"
              rows={3}
              placeholder="Ajoutez un commentaire à votre rendu..."
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 py-2 border rounded-lg text-sm font-medium hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              disabled={uploading}
              className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {uploading ? 'Envoi...' : 'Rendre le devoir'}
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
      toast.error('Erreur lors du chargement');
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
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">📝 Devoirs & Travaux</h1>
            <p className="text-sm text-slate-500 mt-1">
              {urgentCount > 0 && `${urgentCount} devoir${urgentCount > 1 ? 's' : ''} urgent${urgentCount > 1 ? 's' : ''}`}
            </p>
          </div>
          <button onClick={fetchData} className="p-2 hover:bg-slate-100 rounded-lg">
            <FiRefreshCw size={18} />
          </button>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>
            Tous ({assignments.length})
          </button>
          <button onClick={() => setFilter('pending')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'pending' ? 'bg-amber-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>
            À rendre ({assignments.filter(a => a.statut === 'pending').length})
          </button>
          <button onClick={() => setFilter('submitted')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'submitted' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>
            Rendus ({assignments.filter(a => a.statut === 'submitted' || a.statut === 'late').length})
          </button>
          <button onClick={() => setFilter('graded')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === 'graded' ? 'bg-green-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>
            Notés ({assignments.filter(a => a.statut === 'graded').length})
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="h-32 bg-white rounded-xl animate-pulse" />)}
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-lg font-semibold mb-2">Aucun devoir</h3>
            <p className="text-slate-500">Aucun devoir n'a été publié pour le moment</p>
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