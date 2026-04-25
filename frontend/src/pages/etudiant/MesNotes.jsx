import React, { useState, useEffect } from 'react';
import { 
  FiStar, FiTrendingUp, FiAward, FiRefreshCw, FiBookOpen,
  FiCheckCircle, FiXCircle, FiAlertCircle, FiCalendar,
  FiBarChart2, FiPercent, FiInfo, FiChevronRight
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const NOTE_CONFIG = {
  excellent: { min: 16, label: 'Excellent', color: 'emerald', icon: FiAward },
  tresBien: { min: 14, label: 'Très bien', color: 'blue', icon: FiStar },
  bien: { min: 12, label: 'Bien', color: 'cyan', icon: FiCheckCircle },
  passable: { min: 10, label: 'Passable', color: 'amber', icon: FiTrendingUp },
  insuffisant: { min: 0, label: 'Insuffisant', color: 'red', icon: FiXCircle }
};

const MENTION_CONFIG = [
  { min: 18, label: 'Excellent', color: 'emerald', icon: FiAward, description: 'Félicitations pour ce parcours exceptionnel !' },
  { min: 16, label: 'Très bien', color: 'blue', icon: FiStar, description: 'Très bon travail, continuez ainsi !' },
  { min: 14, label: 'Bien', color: 'cyan', icon: FiCheckCircle, description: 'Bon travail, vous êtes sur la bonne voie' },
  { min: 12, label: 'Assez bien', color: 'amber', icon: FiTrendingUp, description: 'Satisfaisant, quelques efforts encore nécessaires' },
  { min: 10, label: 'Passable', color: 'orange', icon: FiAlertCircle, description: 'Vous passez, mais des progrès sont attendus' },
  { min: 0, label: 'Non validé', color: 'red', icon: FiXCircle, description: 'Des efforts supplémentaires sont nécessaires' }
];

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const getNoteConfig = (note) => {
  const config = Object.values(NOTE_CONFIG).find(c => note >= c.min);
  return config || NOTE_CONFIG.insuffisant;
};

const getNoteColor = (note) => {
  if (note >= 16) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
  if (note >= 14) return 'text-blue-700 bg-blue-50 border-blue-200';
  if (note >= 12) return 'text-cyan-700 bg-cyan-50 border-cyan-200';
  if (note >= 10) return 'text-amber-700 bg-amber-50 border-amber-200';
  return 'text-red-700 bg-red-50 border-red-200';
};

const getMention = (moyenne) => {
  return MENTION_CONFIG.find(m => moyenne >= m.min) || MENTION_CONFIG[MENTION_CONFIG.length - 1];
};

const formatDate = (date) => {
  if (!date) return null;
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-slate-100 animate-pulse">
            <div className="flex justify-between">
              <div className="space-y-2">
                <div className="h-3 bg-slate-200 rounded w-20" />
                <div className="h-7 bg-slate-200 rounded w-16" />
              </div>
              <div className="w-10 h-10 bg-slate-100 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-4">
        {[1, 2].map(i => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
            <div className="h-24 bg-slate-100" />
            <div className="p-4 space-y-3">
              <div className="h-12 bg-slate-50 rounded-lg" />
              <div className="h-12 bg-slate-50 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   STATS CARD
───────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, suffix, color, trend }) => {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
    violet: 'from-violet-500 to-violet-600'
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-black text-slate-800 mt-1">
            {value}{suffix && <span className="text-sm font-medium text-slate-400 ml-0.5">{suffix}</span>}
          </p>
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <FiTrendingUp size={10} className="text-emerald-500" />
              <span className="text-[10px] font-semibold text-emerald-600">+8%</span>
              <span className="text-[10px] text-slate-400 ml-1">vs semestre dernier</span>
            </div>
          )}
        </div>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${colors[color]} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={16} className="text-white" />
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   MENTION CARD
───────────────────────────────────────────── */
const MentionCard = ({ mention, moyenne }) => {
  const Icon = mention.icon;
  
  return (
    <div className="bg-gradient-to-r from-slate-50 to-white rounded-2xl border border-slate-100 p-5">
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-xl bg-${mention.color}-100 flex items-center justify-center shrink-0`}>
          <Icon size={20} className={`text-${mention.color}-600`} />
        </div>
        <div className="flex-1">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mention obtenue</p>
          <p className={`text-lg font-black text-${mention.color}-700`}>{mention.label}</p>
          <p className="text-xs text-slate-500 mt-1">{mention.description}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-slate-400">Moyenne</p>
          <p className={`text-2xl font-black text-${mention.color}-700`}>{moyenne}</p>
          <p className="text-[10px] text-slate-400">/20</p>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   PROGRESS BAR
───────────────────────────────────────────── */
const ProgressBar = ({ value, max, label }) => {
  const percentage = (value / max) * 100;
  
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[10px] font-medium">
        <span className="text-slate-500">{label}</span>
        <span className="text-slate-700 font-bold">{Math.round(percentage)}%</span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   NOTE CARD (par module)
───────────────────────────────────────────── */
const ModuleNotesCard = ({ ecue, notes, moyenne }) => {
  const [expanded, setExpanded] = useState(false);
  const noteConfig = getNoteConfig(moyenne);
  const NoteIcon = noteConfig.icon;
  
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
      {/* En-tête du module */}
      <div 
        className="p-5 bg-gradient-to-r from-slate-800 to-slate-700 text-white cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <FiBookOpen size={12} className="text-white/60" />
              <p className="text-[10px] font-bold text-white/60 uppercase tracking-wider">{ecue?.codeECUE}</p>
            </div>
            <h3 className="font-bold text-base sm:text-lg truncate">{ecue?.nom}</h3>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[10px] text-white/60">Moyenne du module</p>
            <p className={`text-2xl font-black ${moyenne >= 10 ? 'text-green-400' : 'text-red-400'}`}>
              {moyenne}/20
            </p>
          </div>
          <div className="shrink-0">
            <FiChevronRight size={20} className={`text-white/60 transition-transform duration-300 ${expanded ? 'rotate-90' : ''}`} />
          </div>
        </div>
      </div>
      
      {/* Détails des notes */}
      {expanded && (
        <div className="divide-y divide-slate-100 animate-in fade-in slide-in-from-top-2 duration-200">
          {notes.map((note, idx) => {
            const noteValue = note.valeur;
            const noteColor = getNoteColor(noteValue);
            
            return (
              <div key={idx} className="p-4 hover:bg-slate-50/80 transition-all duration-200">
                <div className="flex flex-wrap justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-slate-800">{note.evaluation?.titre}</p>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                        Coeff {note.evaluation?.coefficient}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <FiCalendar size={8} />
                        {formatDate(note.createdAt) || 'Date inconnue'}
                      </span>
                      <span className="flex items-center gap-1">
                        <FiBarChart2 size={8} />
                        {note.evaluation?.type || 'Évaluation'}
                      </span>
                    </div>
                    {note.commentaire && (
                      <div className="mt-2 p-2 bg-slate-50 rounded-lg border border-slate-100">
                        <p className="text-[10px] text-slate-500 italic">
                          "{note.commentaire}"
                        </p>
                      </div>
                    )}
                  </div>
                  <div className={`px-3 py-1.5 rounded-xl font-bold text-sm ${noteColor} border shadow-sm shrink-0`}>
                    {noteValue}/20
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = () => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-lg py-20 px-8 flex flex-col items-center text-center">
    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-6">
      <FiStar size={36} className="text-slate-300" />
    </div>
    <h3 className="text-xl font-bold text-slate-700 mb-2">Aucune note disponible</h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed">
      Vos notes apparaîtront ici une fois publiées par les enseignants.
      Vérifiez régulièrement pour suivre vos résultats.
    </p>
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const MesNotes = () => {
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState([]);
  const [moyenneGenerale, setMoyenneGenerale] = useState(0);
  const [creditsValides, setCreditsValides] = useState(0);
  const [creditsTotal, setCreditsTotal] = useState(0);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notes/mes-notes');
      const notesData = res.data.notes || [];
      setNotes(notesData);
      
      // Calcul de la moyenne générale pondérée par coefficient
      let sommePonderee = 0;
      let totalCoeff = 0;
      notesData.forEach(note => {
        if (note.valeur && note.evaluation?.coefficient) {
          sommePonderee += note.valeur * note.evaluation.coefficient;
          totalCoeff += note.evaluation.coefficient;
        }
      });
      setMoyenneGenerale(totalCoeff > 0 ? parseFloat((sommePonderee / totalCoeff).toFixed(2)) : 0);
      
      // Calcul des crédits validés (moyenne par ECUE >= 10)
      const notesParECUE = {};
      notesData.forEach(note => {
        const ecueId = note.evaluation?.ecue?._id;
        if (ecueId && note.valeur) {
          if (!notesParECUE[ecueId]) {
            notesParECUE[ecueId] = {
              credits: note.evaluation?.ecue?.credits || 0,
              notes: [],
              totalCoeff: 0,
              sommePonderee: 0
            };
          }
          notesParECUE[ecueId].notes.push(note.valeur);
          if (note.evaluation?.coefficient) {
            notesParECUE[ecueId].sommePonderee += note.valeur * note.evaluation.coefficient;
            notesParECUE[ecueId].totalCoeff += note.evaluation.coefficient;
          }
        }
      });
      
      let creditsValidesCount = 0;
      let creditsTotalCount = 0;
      Object.values(notesParECUE).forEach(ecueData => {
        creditsTotalCount += ecueData.credits;
        const moyenneECUE = ecueData.totalCoeff > 0 ? ecueData.sommePonderee / ecueData.totalCoeff : 0;
        if (moyenneECUE >= 10) {
          creditsValidesCount += ecueData.credits;
        }
      });
      
      setCreditsValides(creditsValidesCount);
      setCreditsTotal(creditsTotalCount);
      
    } catch (error) {
      console.error('Erreur chargement notes:', error);
      toast.error('Impossible de charger vos notes');
    } finally {
      setLoading(false);
    }
  };

  // Grouper les notes par ECUE
  const notesParECUE = notes.reduce((acc, note) => {
    const ecueId = note.evaluation?.ecue?._id;
    if (!ecueId) return acc;
    
    if (!acc[ecueId]) {
      acc[ecueId] = {
        ecue: note.evaluation?.ecue,
        notes: [],
        sommePonderee: 0,
        totalCoeff: 0
      };
    }
    acc[ecueId].notes.push(note);
    if (note.valeur && note.evaluation?.coefficient) {
      acc[ecueId].sommePonderee += note.valeur * note.evaluation.coefficient;
      acc[ecueId].totalCoeff += note.evaluation.coefficient;
    }
    return acc;
  }, {});

  // Calculer la moyenne par ECUE
  const modulesWithMoyenne = Object.values(notesParECUE).map(item => ({
    ...item,
    moyenne: item.totalCoeff > 0 ? parseFloat((item.sommePonderee / item.totalCoeff).toFixed(2)) : 0
  }));

  const mention = getMention(moyenneGenerale);
  const progressionPercent = creditsTotal > 0 ? (creditsValides / creditsTotal) * 100 : 0;

  if (loading) {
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
                Mes notes
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Consultez vos résultats académiques
            </p>
          </div>
          
          <button
            onClick={fetchNotes}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200"
          >
            <FiRefreshCw size={13} className="group-hover:rotate-180 transition-transform duration-500" />
            <span className="hidden sm:inline">Actualiser</span>
          </button>
        </div>

        {/* Cartes statistiques */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard 
            icon={FiStar} 
            label="Moyenne générale" 
            value={moyenneGenerale} 
            suffix="/20"
            color="blue"
            trend
          />
          <StatCard 
            icon={FiAward} 
            label="Mention" 
            value={mention.label} 
            color="emerald"
          />
          <StatCard 
            icon={FiCheckCircle} 
            label="Crédits validés" 
            value={`${creditsValides}/${creditsTotal}`}
            color="amber"
          />
          <StatCard 
            icon={FiPercent} 
            label="Progression" 
            value={Math.round(progressionPercent)} 
            suffix="%"
            color="violet"
          />
        </div>

        {/* Mention détaillée */}
        <MentionCard mention={mention} moyenne={moyenneGenerale} />

        {/* Barre de progression crédits */}
        {creditsTotal > 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <ProgressBar value={creditsValides} max={creditsTotal} label="Crédits validés" />
          </div>
        )}

        {/* Liste des notes par module */}
        {modulesWithMoyenne.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            {modulesWithMoyenne.map((item, idx) => (
              <ModuleNotesCard 
                key={idx}
                ecue={item.ecue}
                notes={item.notes}
                moyenne={item.moyenne}
              />
            ))}
          </div>
        )}

        {/* Bouton refresh flottant */}
       
      </div>
    </div>
  );
};

export default MesNotes;