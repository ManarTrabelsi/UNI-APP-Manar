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
  pdf:          { icon: FiFileText, style: 'bg-red-50 text-red-600 border-red-100' },
  video:        { icon: FiVideo,    style: 'bg-violet-50 text-violet-600 border-violet-100' },
  presentation: { icon: FiLayers,  style: 'bg-amber-50 text-amber-600 border-amber-100' },
  default:      { icon: FiPaperclip, style: 'bg-slate-50 text-slate-500 border-slate-100' },
};

const REGIME_STYLE = {
  RM:   'bg-blue-100 text-blue-700',
  CC:   'bg-emerald-100 text-emerald-700',
  SOUT: 'bg-violet-100 text-violet-700',
};

const SEMESTRE_COLORS = [
  'bg-blue-600', 'bg-violet-600', 'bg-emerald-600',
  'bg-amber-600', 'bg-rose-600',  'bg-cyan-600',
];

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const getFileConfig = (type) => FILE_TYPE_CONFIG[type] ?? FILE_TYPE_CONFIG.default;

const getSemestreColor = (s) =>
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
  const { icon: Icon, style } = getFileConfig(type);
  const sizeClass = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  return (
    <div className={`shrink-0 flex items-center justify-center ${sizeClass} rounded-lg border ${style}`}>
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
      className="group flex items-center gap-3 p-3.5 bg-white rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all duration-200 cursor-pointer"
    >
      <FileTypeIcon type={cours.typeFichier} size="sm" />

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 truncate group-hover:text-blue-700 transition-colors">
          {cours.titre}
        </p>
        {cours.description && (
          <p className="text-[11px] text-slate-400 truncate mt-0.5">{cours.description}</p>
        )}
        <div className="flex items-center gap-3 mt-1">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <FiEye size={9} />
            {cours.nombreVues} vue{cours.nombreVues > 1 ? 's' : ''}
          </span>
          {cours.enseignant && (
            <span className="text-[10px] text-slate-400 truncate">
              {cours.enseignant.prenom} {cours.enseignant.nom}
            </span>
          )}
          <span className="text-[10px] text-slate-300 shrink-0">
            {formatShortDate(cours.createdAt)}
          </span>
        </div>
      </div>

      {cours.fichierSupport && (
        <button
          onClick={handleDownload}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg transition-all duration-200"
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
    <div className="border border-slate-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-slate-50/80 hover:bg-slate-100 transition-colors text-left"
      >
        <span className={`shrink-0 text-[9px] font-bold px-2 py-0.5 rounded-full ${REGIME_STYLE[ecue.regime] ?? 'bg-slate-100 text-slate-500'}`}>
          {ecue.regime}
        </span>
        <span className="text-[10px] font-bold text-slate-400 font-mono shrink-0">{ecue.codeECUE}</span>
        <span className="font-semibold text-slate-700 text-sm truncate flex-1">{ecue.nom}</span>

        <div className="flex items-center gap-2 shrink-0 text-[10px] text-slate-400">
          {ecue.cmHeures > 0 && <span>CM {ecue.cmHeures}h</span>}
          {ecue.tdHeures > 0 && <span>TD {ecue.tdHeures}h</span>}
          {ecue.tpHeures > 0 && <span>TP {ecue.tpHeures}h</span>}
          <span className={`px-2 py-0.5 rounded-full font-bold ${
            ecue.totalCours > 0 ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'
          }`}>
            {ecue.totalCours} support{ecue.totalCours > 1 ? 's' : ''}
          </span>
        </div>

        <span className="text-slate-400 ml-1 shrink-0">
          {open ? <FiChevronDown size={15} /> : <FiChevronRight size={15} />}
        </span>
      </button>

      {open && (
        <div className="p-3 space-y-2 bg-white border-t border-slate-100">
          {filteredCours.length === 0 ? (
            <div className="py-10 flex flex-col items-center gap-2 text-center">
              <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
                <FiBookOpen size={16} className="text-slate-300" />
              </div>
              <p className="text-xs font-medium text-slate-500">Aucun support disponible</p>
              <p className="text-[11px] text-slate-400">L'enseignant n'a pas encore déposé de cours</p>
            </div>
          ) : (
            filteredCours.map((cours) => (
              <CoursCard key={cours.id} cours={cours} onView={onViewCours} />
            ))
          )}
        </div>
      )}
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
        className="w-full flex items-center gap-3 text-left group"
      >
        <div className={`shrink-0 px-2.5 py-1 rounded-lg text-white text-[10px] font-bold tracking-wide ${getSemestreColor(ue.semestre)}`}>
          {ue.semestre}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-mono shrink-0">{ue.codeUE}</span>
            <h3 className="font-bold text-slate-800 text-sm group-hover:text-blue-700 transition-colors truncate">
              {ue.nom}
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-[10px]">
          <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">{ue.credits} crédits</span>
          <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full font-semibold">{ue.totalCours} cours</span>
        </div>
        <span className="text-slate-400 shrink-0">
          {collapsed ? <FiChevronRight size={15} /> : <FiChevronDown size={15} />}
        </span>
      </button>

      {!collapsed && (
        <div className="ml-4 pl-4 border-l-2 border-slate-100 space-y-2">
          {ue.ecues.map((ecue) => (
            <ECUEAccordion
              key={ecue.id}
              ecue={ecue}
              searchQuery={searchQuery}
              onViewCours={onViewCours}
            />
          ))}
        </div>
      )}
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
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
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
            className="shrink-0 p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
          >
            <FiX size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2">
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
              className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition-colors"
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
            className="w-full py-2.5 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium"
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
            <div key={j} className="h-12 bg-slate-50 rounded-xl border border-slate-100" />
          ))}
        </div>
      </div>
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   STAT PILL
───────────────────────────────────────────── */
const StatPill = ({ label, value, icon: Icon, color }) => {
  const colorMap = {
    blue:    'bg-blue-50 text-blue-700',
    violet:  'bg-violet-50 text-violet-700',
    emerald: 'bg-emerald-50 text-emerald-700',
  };
  return (
    <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl ${colorMap[color]}`}>
      <Icon size={14} className="shrink-0" />
      <div>
        <span className="text-lg font-black">{value}</span>
        <span className="text-[11px] font-medium ml-1.5 opacity-70">{label}</span>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const CoursEtudiantPage = () => {
  const [data, setData]               = useState(null);
  const [loading, setLoading]         = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filtreSemestre, setFiltreSemestre] = useState('');
  const [selectedCours, setSelectedCours]  = useState(null);
  const [stats, setStats]             = useState({ totalUEs: 0, totalECUEs: 0, totalCours: 0 });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/cours/mes-cours');
      setData(res.data);
      let ecues = 0, cours = 0;
      for (const ue of res.data.cours || []) {
        ecues += ue.ecues.length;
        cours += ue.totalCours;
      }
      setStats({ totalUEs: res.data.totalUEs, totalECUEs: ecues, totalCours: cours });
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

  const semestres    = data ? [...new Set(data.cours.map((u) => u.semestre))].sort() : [];
  const filteredUEs  = (data?.cours || []).filter((ue) => !filtreSemestre || ue.semestre === filtreSemestre);
  const hasResults   = filteredUEs.some(
    (ue) => !searchQuery || ue.ecues.some((e) => e.cours.some((c) => c.titre.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-5">

        {/* ── Header ── */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Mes Cours</h1>
            {data && (
              <p className="text-sm text-slate-500 mt-1 font-medium">
                {data.niveau && <span>{data.niveau}</span>}
                {data.groupe && <span className="text-slate-400"> · {data.groupe}</span>}
                {data.anneeUniversitaire && <span className="text-slate-400"> · {data.anneeUniversitaire}</span>}
              </p>
            )}
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:bg-slate-50 transition-all disabled:opacity-50"
          >
            <FiRefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Actualiser</span>
          </button>
        </div>

        {/* ── Stats ── */}
        {!loading && data && (
          <div className="flex flex-wrap gap-2">
            <StatPill label="Unités d'Ens." value={stats.totalUEs}   icon={FiLayers}   color="blue"    />
            <StatPill label="Modules ECUE"  value={stats.totalECUEs} icon={FiBookOpen}  color="violet"  />
            <StatPill label="Supports"      value={stats.totalCours} icon={FiFileText}  color="emerald" />
          </div>
        )}

        {/* ── Filters ── */}
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-56">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
            <input
              type="text"
              placeholder="Rechercher un cours..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none"
            />
          </div>

          {/* Semestre filter */}
          {semestres.length > 1 && (
            <div className="flex items-center gap-1.5">
              <FiFilter size={12} className="text-slate-400" />
              <div className="flex gap-1">
                <button
                  onClick={() => setFiltreSemestre('')}
                  className={`px-3 py-2 rounded-xl text-[11px] font-bold transition-all ${
                    !filtreSemestre ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300'
                  }`}
                >
                  Tous
                </button>
                {semestres.map((s) => (
                  <button
                    key={s}
                    onClick={() => setFiltreSemestre(s)}
                    className={`px-3 py-2 rounded-xl text-[11px] font-bold transition-all ${
                      filtreSemestre === s ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Content ── */}
        {loading ? (
          <SkeletonLoader />
        ) : !hasResults ? (
          <div className="bg-white rounded-2xl border border-slate-100 py-24 flex flex-col items-center text-center px-8">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <FiBook size={24} className="text-slate-300" />
            </div>
            <h3 className="font-bold text-slate-700 text-base mb-1">Aucun cours disponible</h3>
            <p className="text-sm text-slate-400 max-w-xs">
              {searchQuery
                ? 'Aucun résultat pour votre recherche'
                : "Aucun support n'a encore été déposé par vos enseignants"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredUEs.map((ue) => (
              <div key={ue.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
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