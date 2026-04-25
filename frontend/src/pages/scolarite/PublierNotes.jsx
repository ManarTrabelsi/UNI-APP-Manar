import React, { useState, useEffect } from 'react';
import { 
  FiBook, FiGrid, FiLayers, FiFileText, FiUsers, 
  FiStar, FiCheckCircle, FiAlertCircle, FiRefreshCw,
  FiSave, FiEdit2, FiSend, FiFilter, FiChevronDown,
  FiChevronRight, FiInfo, FiDownload, FiAward
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const TYPE_EVALUATION = {
  devoir: { label: 'Devoir', color: 'blue' },
  examen: { label: 'Examen', color: 'red' },
  projet: { label: 'Projet', color: 'violet' },
  quiz: { label: 'Quiz', color: 'amber' }
};

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const getNoteColor = (note) => {
  if (!note) return 'text-slate-400';
  if (note >= 16) return 'text-emerald-600';
  if (note >= 14) return 'text-blue-600';
  if (note >= 12) return 'text-cyan-600';
  if (note >= 10) return 'text-amber-600';
  return 'text-red-600';
};

const getEvaluationTypeConfig = (type) => {
  return TYPE_EVALUATION[type] || { label: type || 'Évaluation', color: 'slate' };
};

/* ─────────────────────────────────────────────
   SKELETON LOADER
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="h-8 bg-slate-200 rounded-lg w-48 animate-pulse" />
        <div className="h-4 bg-slate-100 rounded-lg w-64 animate-pulse" />
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="space-y-2">
              <div className="h-4 bg-slate-200 rounded w-20" />
              <div className="h-10 bg-slate-100 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
        <div className="h-20 bg-slate-100" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-slate-50 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   FILTER SELECT COMPONENT
───────────────────────────────────────────── */
const FilterSelect = ({ label, value, options, onChange, disabled, placeholder, icon: Icon }) => (
  <div className="space-y-1.5">
    <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
      {Icon && <Icon size={11} />}
      {label}
    </label>
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200 disabled:bg-slate-50 disabled:text-slate-400 bg-white"
    >
      <option value="">{placeholder}</option>
      {options.map(opt => (
        <option key={opt._id} value={opt._id}>
          {opt.code || opt.codeECUE || opt.codeUE} - {opt.nom}
        </option>
      ))}
    </select>
  </div>
);

/* ─────────────────────────────────────────────
   STUDENT ROW COMPONENT
───────────────────────────────────────────── */
const StudentRow = ({ student, noteData, onNoteChange, onPublish, loading }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localNote, setLocalNote] = useState(noteData?.valeur || '');
  const [localComment, setLocalComment] = useState(noteData?.commentaire || '');
  
  const handleSave = () => {
    if (localNote && (localNote < 0 || localNote > 20)) {
      toast.error('La note doit être comprise entre 0 et 20');
      return;
    }
    onNoteChange(student._id, 'valeur', localNote);
    onNoteChange(student._id, 'commentaire', localComment);
    onPublish(student._id);
    setIsEditing(false);
  };
  
  const noteValue = isEditing ? localNote : (noteData?.valeur || '');
  const displayNote = noteValue ? parseFloat(noteValue).toFixed(1) : '—';
  
  return (
    <tr className="group hover:bg-slate-50/80 transition-all duration-200 border-b border-slate-100">
      {/* Étudiant */}
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md shrink-0">
            {student.prenom?.[0]}{student.nom?.[0]}
          </div>
          <div>
            <p className="font-semibold text-slate-800 text-sm">
              {student.prenom} {student.nom}
            </p>
            <p className="text-[10px] text-slate-400">{student.email}</p>
          </div>
        </div>
      </td>
      
      {/* Note */}
      <td className="py-3 px-4 text-center">
        {isEditing ? (
          <input
            type="number"
            step="0.5"
            min="0"
            max="20"
            value={localNote}
            onChange={(e) => setLocalNote(e.target.value)}
            className="w-24 px-2 py-1 text-center border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none text-sm font-semibold"
            placeholder="–"
            autoFocus
          />
        ) : (
          <div className="flex flex-col items-center">
            <span className={`text-lg font-black ${getNoteColor(noteValue)}`}>
              {displayNote}
            </span>
            {noteData?.publie && (
              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-600 mt-0.5">
                <FiCheckCircle size={8} />
                Publiée
              </span>
            )}
          </div>
        )}
      </td>
      
      {/* Commentaire */}
      <td className="py-3 px-4">
        {isEditing ? (
          <input
            type="text"
            value={localComment}
            onChange={(e) => setLocalComment(e.target.value)}
            placeholder="Commentaire..."
            className="w-full px-2 py-1 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none text-xs"
          />
        ) : (
          <p className="text-xs text-slate-500 truncate max-w-[200px]">
            {noteData?.commentaire || '—'}
          </p>
        )}
      </td>
      
      {/* Action */}
      <td className="py-3 px-4 text-center">
        {isEditing ? (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-3 py-1.5 border border-slate-200 text-slate-600 rounded-lg text-[11px] font-semibold hover:bg-slate-100 transition-all"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded-lg text-[11px] font-bold hover:shadow-md transition-all flex items-center gap-1"
            >
              {loading ? <FiRefreshCw size={10} className="animate-spin" /> : <FiSave size={10} />}
              Publier
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-[11px] font-semibold hover:bg-blue-100 hover:text-blue-700 transition-all flex items-center gap-1 mx-auto"
          >
            <FiEdit2 size={10} />
            {noteData?.publie ? 'Modifier' : 'Noter'}
          </button>
        )}
      </td>
    </tr>
  );
};

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = ({ title, message, icon: Icon }) => (
  <div className="py-16 flex flex-col items-center text-center px-8">
    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-5">
      <Icon size={32} className="text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-700 text-lg mb-2">{title}</h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed">{message}</p>
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const PublierNotes = () => {
  const [filieres, setFilieres] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [ues, setUes] = useState([]);
  const [ecues, setEcues] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [etudiants, setEtudiants] = useState([]);
  const [notesExistantes, setNotesExistantes] = useState({});
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [selectedFiliere, setSelectedFiliere] = useState('');
  const [selectedNiveau, setSelectedNiveau] = useState('');
  const [selectedUE, setSelectedUE] = useState('');
  const [selectedECUE, setSelectedECUE] = useState('');
  const [selectedEvaluation, setSelectedEvaluation] = useState('');
  const [notes, setNotes] = useState({});

  useEffect(() => {
    fetchFilieres();
  }, []);

  const fetchFilieres = async () => {
    try {
      const res = await api.get('/filieres');
      setFilieres(res.data.filieres || []);
    } catch (error) {
      console.error('Erreur chargement filières:', error);
      toast.error('Impossible de charger les filières');
    }
  };

  const fetchNiveaux = async (filiereId) => {
    try {
      const res = await api.get(`/niveaux?filiere=${filiereId}`);
      setNiveaux(res.data.niveaux || []);
    } catch (error) {
      console.error('Erreur chargement niveaux:', error);
      toast.error('Impossible de charger les niveaux');
    }
  };

  const fetchUEs = async (niveauId) => {
    try {
      const res = await api.get(`/ues?niveau=${niveauId}`);
      setUes(res.data.ues || []);
    } catch (error) {
      console.error('Erreur chargement UE:', error);
      toast.error('Impossible de charger les UE');
    }
  };

  const fetchECUEs = async (ueId) => {
    try {
      const res = await api.get(`/ecues?ue=${ueId}`);
      setEcues(res.data.ecues || []);
    } catch (error) {
      console.error('Erreur chargement ECUE:', error);
      toast.error('Impossible de charger les ECUE');
    }
  };

  const fetchEvaluations = async (ecueId) => {
    try {
      const res = await api.get(`/evaluations?ecue=${ecueId}`);
      const evals = res.data.evaluations || [];
      setEvaluations(evals);
      if (evals.length > 0) {
        setSelectedEvaluation(evals[0]._id);
      } else {
        setSelectedEvaluation('');
        toast.warning('Aucune évaluation trouvée pour ce module');
      }
    } catch (error) {
      console.error('Erreur chargement évaluations:', error);
      setEvaluations([]);
      setSelectedEvaluation('');
    }
  };

  const fetchNotesExistantes = async (evaluationId, etudiantsList) => {
    try {
      const res = await api.get(`/notes?evaluation=${evaluationId}`);
      const notesData = res.data.notes || [];
      
      const notesMap = {};
      notesData.forEach(note => {
        const etudiantId = note.etudiant?._id;
        if (etudiantId) {
          notesMap[etudiantId] = {
            valeur: note.valeur,
            commentaire: note.commentaire || '',
            noteId: note._id,
            publie: true
          };
        }
      });
      setNotesExistantes(notesMap);
      
      const initialNotes = {};
      etudiantsList.forEach(etd => {
        const existing = notesMap[etd._id];
        initialNotes[etd._id] = {
          valeur: existing?.valeur || '',
          commentaire: existing?.commentaire || '',
          publie: !!existing,
          noteId: existing?.noteId
        };
      });
      setNotes(initialNotes);
      
    } catch (error) {
      console.error('Erreur chargement notes existantes:', error);
    }
  };

  const fetchEtudiants = async (ecueId, evaluationId) => {
    setLoading(true);
    try {
      const ecueRes = await api.get(`/ecues/${ecueId}`);
      const ecue = ecueRes.data.ecue;
      
      let niveauId = selectedNiveau;
      if (ecue.ue?.niveau) {
        niveauId = ecue.ue.niveau;
      }
      
      const inscriptionsRes = await api.get(`/inscriptions?niveau=${niveauId}&statut=active&limit=500`);
      const inscriptions = inscriptionsRes.data.inscriptions || [];
      
      const etudiantsList = inscriptions.map(ins => ({
        _id: ins.etudiant?._id,
        nom: ins.etudiant?.nom,
        prenom: ins.etudiant?.prenom,
        email: ins.etudiant?.email,
        inscriptionId: ins._id
      }));
      
      setEtudiants(etudiantsList);
      
      if (evaluationId) {
        await fetchNotesExistantes(evaluationId, etudiantsList);
      } else {
        const initialNotes = {};
        etudiantsList.forEach(etd => {
          initialNotes[etd._id] = { valeur: '', commentaire: '', publie: false };
        });
        setNotes(initialNotes);
      }
      
    } catch (error) {
      console.error('Erreur chargement étudiants:', error);
      toast.error('Impossible de charger les étudiants');
    } finally {
      setLoading(false);
    }
  };

  const handleFiliereChange = (e) => {
    const filiereId = e.target.value;
    setSelectedFiliere(filiereId);
    setSelectedNiveau('');
    setSelectedUE('');
    setSelectedECUE('');
    setSelectedEvaluation('');
    setNiveaux([]);
    setUes([]);
    setEcues([]);
    setEvaluations([]);
    setEtudiants([]);
    setNotes({});
    if (filiereId) fetchNiveaux(filiereId);
  };

  const handleNiveauChange = (e) => {
    const niveauId = e.target.value;
    setSelectedNiveau(niveauId);
    setSelectedUE('');
    setSelectedECUE('');
    setSelectedEvaluation('');
    setUes([]);
    setEcues([]);
    setEvaluations([]);
    setEtudiants([]);
    setNotes({});
    if (niveauId) fetchUEs(niveauId);
  };

  const handleUEChange = (e) => {
    const ueId = e.target.value;
    setSelectedUE(ueId);
    setSelectedECUE('');
    setSelectedEvaluation('');
    setEcues([]);
    setEvaluations([]);
    setEtudiants([]);
    setNotes({});
    if (ueId) fetchECUEs(ueId);
  };

  const handleECUEChange = async (e) => {
    const ecueId = e.target.value;
    setSelectedECUE(ecueId);
    setSelectedEvaluation('');
    setEvaluations([]);
    setEtudiants([]);
    setNotes({});
    if (ecueId) {
      await fetchEvaluations(ecueId);
    }
  };

  const handleEvaluationChange = async (e) => {
    const evaluationId = e.target.value;
    setSelectedEvaluation(evaluationId);
    if (selectedECUE && evaluationId) {
      await fetchEtudiants(selectedECUE, evaluationId);
    }
  };

  const handleNoteChange = (etudiantId, field, value) => {
    setNotes(prev => ({
      ...prev,
      [etudiantId]: { ...prev[etudiantId], [field]: value }
    }));
  };

  const handlePublishNote = async (etudiantId) => {
    const note = notes[etudiantId];
    if (!note.valeur || note.valeur === '') {
      toast.error('Veuillez saisir une note');
      return;
    }
    
    const noteValue = parseFloat(note.valeur);
    if (noteValue < 0 || noteValue > 20) {
      toast.error('La note doit être comprise entre 0 et 20');
      return;
    }
    
    if (!selectedEvaluation) {
      toast.error('Aucune évaluation sélectionnée');
      return;
    }
    
    setPublishing(true);
    try {
      const etudiant = etudiants.find(e => e._id === etudiantId);
      
      if (note.noteId) {
        await api.put(`/notes/${note.noteId}`, {
          valeur: noteValue,
          commentaire: note.commentaire || ''
        });
        toast.success(`Note modifiée pour ${etudiant?.prenom} ${etudiant?.nom}`);
      } else {
        await api.post('/notes', {
          etudiant: etudiantId,
          evaluation: selectedEvaluation,
          valeur: noteValue,
          commentaire: note.commentaire || ''
        });
        toast.success(`Note publiée pour ${etudiant?.prenom} ${etudiant?.nom}`);
      }
      
      setNotes(prev => ({
        ...prev,
        [etudiantId]: { ...prev[etudiantId], publie: true }
      }));
      
      await fetchNotesExistantes(selectedEvaluation, etudiants);
      
    } catch (error) {
      console.error('Erreur publication:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la publication');
    } finally {
      setPublishing(false);
    }
  };

  const handlePublishAll = async () => {
    if (!selectedEvaluation) {
      toast.error('Aucune évaluation sélectionnée');
      return;
    }
    
    let createdCount = 0;
    let modifiedCount = 0;
    let errorCount = 0;
    
    setPublishing(true);
    for (const etudiant of etudiants) {
      const note = notes[etudiant._id];
      if (note.valeur && note.valeur !== '') {
        try {
          const noteValue = parseFloat(note.valeur);
          
          if (note.noteId) {
            await api.put(`/notes/${note.noteId}`, {
              valeur: noteValue,
              commentaire: note.commentaire || ''
            });
            modifiedCount++;
          } else {
            await api.post('/notes', {
              etudiant: etudiant._id,
              evaluation: selectedEvaluation,
              valeur: noteValue,
              commentaire: note.commentaire || ''
            });
            createdCount++;
          }
          
          setNotes(prev => ({
            ...prev,
            [etudiant._id]: { ...prev[etudiant._id], publie: true }
          }));
        } catch (error) {
          errorCount++;
          console.error(`Erreur pour ${etudiant.prenom} ${etudiant.nom}:`, error);
        }
      }
    }
    
    toast.success(`${createdCount} créée(s), ${modifiedCount} modifiée(s), ${errorCount} erreur(s)`);
    await fetchNotesExistantes(selectedEvaluation, etudiants);
    setPublishing(false);
  };

  const selectedECUEData = ecues.find(e => e._id === selectedECUE);
  const selectedEvalData = evaluations.find(e => e._id === selectedEvaluation);
  const evalTypeConfig = getEvaluationTypeConfig(selectedEvalData?.type);

  if (loading && etudiants.length === 0 && selectedECUE) {
    return <SkeletonLoader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Publier les notes
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Saisissez, publiez et modifiez les notes des étudiants
            </p>
          </div>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 p-5">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
            <FiFilter size={14} className="text-slate-400" />
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filtres de sélection</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <FilterSelect
              label="Filière"
              value={selectedFiliere}
              options={filieres}
              onChange={handleFiliereChange}
              placeholder="Sélectionner une filière"
              icon={FiGrid}
            />
            <FilterSelect
              label="Niveau"
              value={selectedNiveau}
              options={niveaux}
              onChange={handleNiveauChange}
              disabled={!selectedFiliere}
              placeholder="Sélectionner un niveau"
              icon={FiLayers}
            />
            <FilterSelect
              label="UE"
              value={selectedUE}
              options={ues}
              onChange={handleUEChange}
              disabled={!selectedNiveau}
              placeholder="Sélectionner une UE"
              icon={FiBook}
            />
            <FilterSelect
              label="Module ECUE"
              value={selectedECUE}
              options={ecues}
              onChange={handleECUEChange}
              disabled={!selectedUE}
              placeholder="Sélectionner un module"
              icon={FiFileText}
            />
            <FilterSelect
              label="Évaluation"
              value={selectedEvaluation}
              options={evaluations}
              onChange={handleEvaluationChange}
              disabled={!selectedECUE || evaluations.length === 0}
              placeholder="Sélectionner une évaluation"
              icon={FiAward}
            />
          </div>
          {selectedECUE && evaluations.length === 0 && (
            <div className="mt-3 flex items-center gap-2 text-amber-600 bg-amber-50 p-2 rounded-lg">
              <FiAlertCircle size={12} />
              <p className="text-[11px] font-medium">
                Aucune évaluation trouvée. Veuillez d'abord créer une évaluation pour ce module.
              </p>
            </div>
          )}
        </div>

        {/* Liste des étudiants */}
        {selectedECUE && selectedEvaluation && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
            {/* En-tête */}
            <div className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <FiFileText size={14} className="text-white/80" />
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">Module & Évaluation</p>
                  </div>
                  <h2 className="text-lg font-bold">{selectedECUEData?.codeECUE} - {selectedECUEData?.nom}</h2>
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <span className="flex items-center gap-1 text-sm">
                      <FiStar size={12} className="text-white/80" />
                      {selectedEvalData?.titre}
                    </span>
                    <span className="w-1 h-1 bg-white/40 rounded-full" />
                    <span className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-${evalTypeConfig.color}-500/20 text-white`}>
                      {evalTypeConfig.label}
                    </span>
                    <span className="w-1 h-1 bg-white/40 rounded-full" />
                    <span className="flex items-center gap-1 text-[11px]">
                      <FiAward size={10} />
                      Coeff {selectedEvalData?.coefficient}
                    </span>
                  </div>
                </div>
                <div className="shrink-0">
                  <button
                    onClick={handlePublishAll}
                    disabled={publishing || etudiants.length === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-50"
                  >
                    {publishing ? <FiRefreshCw size={14} className="animate-spin" /> : <FiSend size={14} />}
                    Publier/Modifier toutes
                  </button>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/20">
                <div className="flex items-center gap-2 text-sm">
                  <FiUsers size={14} className="text-white/80" />
                  <span>{etudiants.length} étudiant{etudiants.length > 1 ? 's' : ''}</span>
                </div>
              </div>
            </div>
            
            {/* Tableau des notes */}
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              {etudiants.length === 0 ? (
                <EmptyState 
                  icon={FiUsers}
                  title="Aucun étudiant"
                  message="Aucun étudiant n'est inscrit dans ce module"
                />
              ) : (
                <table className="w-full">
                  <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-sm z-10">
                    <tr className="border-b border-slate-200">
                      <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Étudiant
                      </th>
                      <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-32">
                        Note /20
                      </th>
                      <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Commentaire
                      </th>
                      <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider w-36">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {etudiants.map(etudiant => (
                      <StudentRow
                        key={etudiant._id}
                        student={etudiant}
                        noteData={notes[etudiant._id]}
                        onNoteChange={handleNoteChange}
                        onPublish={handlePublishNote}
                        loading={publishing}
                      />
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublierNotes;