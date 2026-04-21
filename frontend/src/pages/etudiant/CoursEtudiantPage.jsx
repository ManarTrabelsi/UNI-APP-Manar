import React, { useState, useEffect, useCallback } from 'react';
import {
  FiBook, FiDownload, FiEye, FiChevronDown, FiChevronRight,
  FiFileText, FiVideo, FiPaperclip, FiSearch, FiRefreshCw,
  FiBookOpen, FiLayers, FiFilter, FiX
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const FILE_TYPE_CONFIG = {
  pdf:          { icon: FiFileText, style: 'bg-red-50 text-red-600 border-red-200', hoverStyle: 'group-hover:bg-red-100' },
  video:        { icon: FiVideo,    style: 'bg-violet-50 text-violet-600 border-violet-200', hoverStyle: 'group-hover:bg-violet-100' },
  presentation: { icon: FiLayers,  style: 'bg-amber-50 text-amber-600 border-amber-200', hoverStyle: 'group-hover:bg-amber-100' },
  default:      { icon: FiPaperclip, style: 'bg-slate-50 text-slate-500 border-slate-200', hoverStyle: 'group-hover:bg-slate-100' },
};

const REGIME_STYLE = {
  RM:   'bg-blue-100 text-blue-700',
  CC:   'bg-emerald-100 text-emerald-700',
  SOUT: 'bg-violet-100 text-violet-700',
};

const SEMESTRE_COLORS = [
  'from-blue-500 to-blue-600', 
  'from-violet-500 to-violet-600', 
  'from-emerald-500 to-emerald-600',
  'from-amber-500 to-amber-600', 
  'from-rose-500 to-rose-600',  
  'from-cyan-500 to-cyan-600',
];

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const getFileConfig = (type) => FILE_TYPE_CONFIG[type] ?? FILE_TYPE_CONFIG.default;

const getSemestreGradient = (s) =>
  SEMESTRE_COLORS[(parseInt(s?.substring(1) || '1') - 1) % SEMESTRE_COLORS.length];

const formatShortDate = (d) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });

const formatLongDate = (d) =>
  new Date(d).toLocaleDateString('fr-FR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });

/* ─────────────────────────────────────────────
   FILE TYPE ICON
───────────────────────────────────────────── */
const FileTypeIcon = ({ type, size = 'md' }) => {
  const { icon: Icon, style, hoverStyle } = getFileConfig(type);
  const sizeClass = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  return (
    <div className={`shrink-0 flex items-center justify-center ${sizeClass} rounded-xl border transition-all duration-200 ${style} ${hoverStyle}`}>
      <Icon size={size === 'sm' ? 13 : 16} />
    </div>
  );
};

/* ─────────────────────────────────────────────
   COURS CARD
───────────────────────────────────────────── */
const CoursCard = ({ cours, onView }) => {
  const handleDownload = (e) => {
    e.stopPropagation();
    if (!cours.fichierSupport) return;
    window.open(`${API_BASE}${cours.fichierSupport}`, '_blank');
  };

  return (
    <div
      onClick={() => onView(cours)}
      className="group flex items-center gap-3 p-4 bg-white rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
    >
      <FileTypeIcon type={cours.typeFichier} size="sm" />

      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-slate-800 truncate group-hover:text-blue-600 transition-colors">
          {cours.titre}
        </p>
        {cours.description && (
          <p className="text-[11px] text-slate-400 truncate mt-0.5">{cours.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <FiEye size={9} />
            {cours.nombreVues} vue{cours.nombreVues > 1 ? 's' : ''}
          </span>
          {cours.enseignant && (
            <>
              <span className="w-0.5 h-0.5 bg-slate-300 rounded-full" />
              <span className="text-[10px] text-slate-400 truncate">
                {cours.enseignant.prenom} {cours.enseignant.nom}
              </span>
            </>
          )}
          <span className="text-[10px] text-slate-300 shrink-0">
            {formatShortDate(cours.createdAt)}
          </span>
        </div>
      </div>

      {cours.fichierSupport && (
        <button
          onClick={handleDownload}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-600 hover:text-white transition-all duration-200 hover:shadow-md"
        >
          <FiDownload size={11} />
          <span className="hidden sm:inline">Télécharger</span>
        </button>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   ECUE ACCORDION
───────────────────────────────────────────── */
const ECUEAccordion = ({ ecue, searchQuery, onViewCours }) => {
  const [open, setOpen] = useState(false);

  const filteredCours = ecue.cours.filter(
    (c) => !searchQuery || c.titre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (searchQuery && filteredCours.length === 0) return null;

  return (
    <div className="border border-slate-100 rounded-xl overflow-hidden transition-all duration-200">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3.5 bg-slate-50/50 hover:bg-slate-100 transition-all duration-200 text-left group"
      >
        <span className={`shrink-0 text-[9px] font-bold px-2 py-0.5 rounded-full ${REGIME_STYLE[ecue.regime] ?? 'bg-slate-100 text-slate-500'}`}>
          {ecue.regime}
        </span>
        <span className="text-[10px] font-bold text-slate-400 font-mono shrink-0">{ecue.codeECUE}</span>
        <span className="font-semibold text-slate-700 text-sm truncate flex-1 group-hover:text-blue-600 transition-colors">
          {ecue.nom}
        </span>

        <div className="hidden md:flex items-center gap-2 shrink-0 text-[10px] text-slate-400">
          {ecue.cmHeures > 0 && <span className="bg-white/50 px-1.5 py-0.5 rounded">CM {ecue.cmHeures}h</span>}
          {ecue.tdHeures > 0 && <span className="bg-white/50 px-1.5 py-0.5 rounded">TD {ecue.tdHeures}h</span>}
          {ecue.tpHeures > 0 && <span className="bg-white/50 px-1.5 py-0.5 rounded">TP {ecue.tpHeures}h</span>}
          <span className={`px-2 py-0.5 rounded-full font-bold ${
            ecue.totalCours > 0 ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'
          }`}>
            {ecue.totalCours} support{ecue.totalCours > 1 ? 's' : ''}
          </span>
        </div>

        <span className="text-slate-400 ml-1 shrink-0 transition-transform duration-200">
          {open ? <FiChevronDown size={15} /> : <FiChevronRight size={15} />}
        </span>
      </button>

      <div className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-[2000px]' : 'max-h-0'}`}>
        {open && (
          <div className="p-3 space-y-2 bg-white border-t border-slate-100">
            {filteredCours.length === 0 ? (
              <div className="py-12 flex flex-col items-center gap-3 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                  <FiBookOpen size={18} className="text-slate-300" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Aucun support disponible</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">L'enseignant n'a pas encore déposé de cours</p>
                </div>
              </div>
            ) : (
              filteredCours.map((cours) => (
                <CoursCard key={cours.id} cours={cours} onView={onViewCours} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   UE SECTION
───────────────────────────────────────────── */
const UESection = ({ ue, searchQuery, onViewCours }) => {
  const [collapsed, setCollapsed] = useState(false);

  const hasResults = ue.ecues.some(
    (e) => !searchQuery || e.cours.some((c) => c.titre.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  if (searchQuery && !hasResults) return null;

  return (
    <div className="space-y-3">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="w-full flex items-center gap-3 text-left group py-1"
      >
        <div className={`shrink-0 px-2.5 py-1 rounded-lg bg-gradient-to-r text-white text-[10px] font-bold tracking-wide shadow-sm ${getSemestreGradient(ue.semestre)}`}>
          {ue.semestre}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] text-slate-400 font-mono shrink-0">{ue.codeUE}</span>
            <h3 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors truncate">
              {ue.nom}
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-[10px]">
          <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full font-medium">{ue.credits} crédits</span>
          <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-semibold">{ue.totalCours} cours</span>
        </div>
        <span className="text-slate-400 shrink-0 transition-transform duration-200 group-hover:translate-x-1">
          {collapsed ? <FiChevronRight size={15} /> : <FiChevronDown size={15} />}
        </span>
      </button>

      <div className={`ml-4 pl-4 border-l-2 border-slate-100 space-y-2 transition-all duration-300 ${collapsed ? 'hidden' : ''}`}>
        {!collapsed && ue.ecues.map((ecue) => (
          <ECUEAccordion
            key={ecue.id}
            ecue={ecue}
            searchQuery={searchQuery}
            onViewCours={onViewCours}
          />
        ))}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   COURS MODAL
───────────────────────────────────────────── */
const CoursModal = ({ cours, onClose }) => {
  if (!cours) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-start gap-4">
          <FileTypeIcon type={cours.typeFichier} />
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-slate-900 text-base leading-snug">{cours.titre}</h2>
            {cours.description && (
              <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">{cours.description}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="shrink-0 p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-all duration-200"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 bg-slate-50 rounded-xl">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Type</p>
              <p className="text-sm font-semibold text-slate-700 capitalize">{cours.typeFichier}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Vues</p>
              <p className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                <FiEye size={12} className="text-slate-400" />
                {cours.nombreVues}
              </p>
            </div>
            {cours.enseignant && (
              <div className="p-3 bg-slate-50 rounded-xl col-span-2">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Enseignant</p>
                <p className="text-sm font-semibold text-slate-700">
                  {cours.enseignant.prenom} {cours.enseignant.nom}
                </p>
              </div>
            )}
            <div className="p-3 bg-slate-50 rounded-xl col-span-2">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Déposé le</p>
              <p className="text-sm font-semibold text-slate-700">{formatLongDate(cours.createdAt)}</p>
            </div>
          </div>

          {cours.fichierSupport ? (
            <a
              href={`${API_BASE}${cours.fichierSupport}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition-all duration-200 hover:shadow-lg"
            >
              <FiDownload size={16} />
              Télécharger le support
            </a>
          ) : (
            <div className="flex items-center justify-center gap-2 w-full py-3 bg-slate-100 text-slate-400 rounded-xl text-sm">
              <FiPaperclip size={16} />
              Aucun fichier joint
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-2.5 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all duration-200 text-sm font-medium"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   SKELETON
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="space-y-4 animate-pulse">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-5 bg-slate-200 rounded-full" />
          <div className="h-4 bg-slate-200 rounded flex-1" />
          <div className="w-20 h-4 bg-slate-100 rounded" />
        </div>
        <div className="ml-8 space-y-2">
          {[...Array(2)].map((_, j) => (
            <div key={j} className="h-14 bg-slate-50 rounded-xl border border-slate-100" />
          ))}
        </div>
      </div>
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const CoursEtudiantPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filtreSemestre, setFiltreSemestre] = useState('');
  const [selectedCours, setSelectedCours] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/cours/mes-cours');
      setData(res.data);
    } catch {
      toast.error('Erreur lors du chargement des cours');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleViewCours = async (cours) => {
    try { await api.get(`/cours/${cours.id}`); } catch { /* silent */ }
    setSelectedCours(cours);
  };

  const semestres = data ? [...new Set(data.cours.map((u) => u.semestre))].sort() : [];
  const filteredUEs = (data?.cours || []).filter((ue) => !filtreSemestre || ue.semestre === filtreSemestre);
  const hasResults = filteredUEs.some(
    (ue) => !searchQuery || ue.ecues.some((e) => e.cours.some((c) => c.titre.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* ── Header amélioré ── */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-6 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Mes Cours</h1>
            </div>
            {data && (
              <p className="text-sm text-slate-500 font-medium ml-3">
                {data.niveau && <span>{data.niveau}</span>}
                {data.groupe && <span className="text-slate-400"> · {data.groupe}</span>}
                {data.anneeUniversitaire && <span className="text-slate-400"> · {data.anneeUniversitaire}</span>}
              </p>
            )}
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200 disabled:opacity-50"
          >
            <FiRefreshCw size={13} className={loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform'} />
            <span className="hidden sm:inline">Actualiser</span>
          </button>
        </div>

        {/* ── Filters améliorés ── */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-56">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Rechercher un cours..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200"
            />
          </div>

          {semestres.length > 1 && (
            <div className="flex items-center gap-2">
              <FiFilter size={12} className="text-slate-400" />
              <div className="flex gap-1.5">
                <button
                  onClick={() => setFiltreSemestre('')}
                  className={`px-3.5 py-2 rounded-xl text-[11px] font-bold transition-all duration-200 ${
                    !filtreSemestre 
                      ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/20' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
                  }`}
                >
                  Tous
                </button>
                {semestres.map((s) => (
                  <button
                    key={s}
                    onClick={() => setFiltreSemestre(s)}
                    className={`px-3.5 py-2 rounded-xl text-[11px] font-bold transition-all duration-200 ${
                      filtreSemestre === s 
                        ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/20' 
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Content amélioré ── */}
        {loading ? (
          <SkeletonLoader />
        ) : !hasResults ? (
          <div className="bg-white rounded-2xl border border-slate-100 py-20 flex flex-col items-center text-center px-8 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-5">
              <FiBook size={28} className="text-slate-300" />
            </div>
            <h3 className="font-bold text-slate-700 text-base mb-1.5">Aucun cours disponible</h3>
            <p className="text-sm text-slate-400 max-w-xs">
              {searchQuery
                ? 'Aucun résultat ne correspond à votre recherche'
                : "Aucun support n'a encore été déposé par vos enseignants"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredUEs.map((ue) => (
              <div key={ue.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-shadow duration-300">
                <UESection ue={ue} searchQuery={searchQuery} onViewCours={handleViewCours} />
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedCours && (
        <CoursModal cours={selectedCours} onClose={() => setSelectedCours(null)} />
      )}
    </div>
  );
};

export default CoursEtudiantPage;