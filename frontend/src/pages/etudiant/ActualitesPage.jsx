import React, { useState, useEffect, useCallback } from 'react';
import {
  FiBell, FiCalendar, FiRefreshCw, FiSearch,
  FiAlertCircle, FiAward, FiUsers, FiInfo, FiChevronRight, FiX
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const CATEGORIE_CONFIG = {
  evenement:   { label: 'Événement',   icon: FiCalendar,     style: 'bg-violet-50 text-violet-700 border-violet-200' },
  examen:      { label: 'Examen',      icon: FiAlertCircle,  style: 'bg-red-50 text-red-700 border-red-200' },
  inscription: { label: 'Inscription', icon: FiUsers,        style: 'bg-blue-50 text-blue-700 border-blue-200' },
  resultat:    { label: 'Résultats',   icon: FiAward,        style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  general:     { label: 'Général',     icon: FiInfo,         style: 'bg-slate-50 text-slate-600 border-slate-200' },
};

const NEW_THRESHOLD_MS = 3 * 86_400_000; // 3 days

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const getCatConfig = (cat) => CATEGORIE_CONFIG[cat] ?? CATEGORIE_CONFIG.general;

const isNew = (date) => Date.now() - new Date(date) < NEW_THRESHOLD_MS;

const formatLong = (date) =>
  new Date(date).toLocaleDateString('fr-FR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });

const formatShort = (date) =>
  new Date(date).toLocaleDateString('fr-FR');

const timeAgo = (date) => {
  const days = Math.floor((Date.now() - new Date(date)) / 86_400_000);
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return 'Hier';
  if (days < 7)  return `Il y a ${days} jours`;
  if (days < 30) return `Il y a ${Math.floor(days / 7)} semaine${days >= 14 ? 's' : ''}`;
  return formatLong(date);
};

/* ─────────────────────────────────────────────
   SKELETON
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="space-y-3 animate-pulse">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 flex gap-4">
        <div className="w-11 h-11 rounded-xl bg-slate-100 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-slate-100 rounded w-1/4" />
          <div className="h-4 bg-slate-200 rounded w-3/4" />
          <div className="h-3 bg-slate-100 rounded w-full" />
          <div className="h-3 bg-slate-100 rounded w-2/3" />
        </div>
      </div>
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   ACTUALITE CARD
───────────────────────────────────────────── */
const ActualiteCard = ({ actu, onClick }) => {
  const cfg  = getCatConfig(actu.categorie);
  const Icon = cfg.icon;
  const fresh = isNew(actu.createdAt);

  return (
    <button
      onClick={() => onClick(actu)}
      className="w-full text-left group bg-white border border-slate-100 rounded-2xl p-5 hover:border-blue-200 hover:shadow-lg transition-all duration-200"
    >
      <div className="flex items-start gap-4">
        {/* Category icon */}
        <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center border ${cfg.style}`}>
          <Icon size={17} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1.5">
            <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full border ${cfg.style}`}>
              {cfg.label}
            </span>
            {fresh && (
              <span className="inline-flex text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                Nouveau
              </span>
            )}
          </div>

          <h3 className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug text-sm">
            {actu.titre}
          </h3>
          <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
            {actu.contenu}
          </p>

          <div className="flex items-center gap-3 mt-2.5 text-[10px] text-slate-400">
            <span className="flex items-center gap-1">
              <FiCalendar size={9} />
              {timeAgo(actu.createdAt)}
            </span>
            {actu.auteur && (
              <span>Par {actu.auteur.prenom} {actu.auteur.nom}</span>
            )}
            {actu.dateExpiration && (
              <span className="text-amber-500 font-semibold">
                Expire le {formatShort(actu.dateExpiration)}
              </span>
            )}
          </div>
        </div>

        <FiChevronRight
          size={15}
          className="shrink-0 text-slate-300 group-hover:text-blue-400 transition-colors mt-1"
        />
      </div>
    </button>
  );
};

/* ─────────────────────────────────────────────
   MODAL
───────────────────────────────────────────── */
const ActualiteModal = ({ actu, onClose }) => {
  if (!actu) return null;
  const cfg  = getCatConfig(actu.categorie);
  const Icon = cfg.icon;

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky header */}
        <div className="sticky top-0 bg-white px-6 pt-6 pb-5 border-b border-slate-100 rounded-t-2xl z-10">
          <div className="flex items-start gap-3">
            <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border ${cfg.style}`}>
              <Icon size={17} />
            </div>
            <div className="flex-1 min-w-0">
              <span className={`inline-flex text-[9px] font-bold px-2 py-0.5 rounded-full border ${cfg.style}`}>
                {cfg.label}
              </span>
              <h2 className="font-black text-slate-900 text-lg mt-2 leading-snug">{actu.titre}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-slate-400">
                <span>{formatLong(actu.createdAt)}</span>
                {actu.auteur && (
                  <span>· Publié par {actu.auteur.prenom} {actu.auteur.nom}</span>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="shrink-0 p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
            >
              <FiX size={15} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap text-sm">
            {actu.contenu}
          </p>

          {actu.dateExpiration && (
            <div className="flex items-center gap-2.5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl">
              <FiCalendar size={14} className="text-amber-600 shrink-0" />
              <p className="text-xs text-amber-700 font-semibold">
                Cette actualité expire le {formatShort(actu.dateExpiration)}
              </p>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-sm transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = ({ searched }) => (
  <div className="bg-white rounded-2xl border border-slate-100 py-24 flex flex-col items-center text-center px-8">
    <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
      <FiBell size={24} className="text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-700 text-base mb-1">Aucune actualité</h3>
    <p className="text-sm text-slate-400 max-w-xs">
      {searched
        ? 'Aucun résultat pour votre recherche'
        : 'Aucune actualité publiée pour le moment'}
    </p>
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const ActualitesPage = () => {
  const [actualites, setActualites] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filtreCat, setFiltreCat]   = useState('');
  const [selected, setSelected]     = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/actualites');
      setActualites(res.data.actualites || []);
    } catch {
      toast.error('Erreur lors du chargement des actualités');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = actualites.filter((a) => {
    const matchCat    = !filtreCat || a.categorie === filtreCat;
    const matchSearch = !searchQuery
      || a.titre.toLowerCase().includes(searchQuery.toLowerCase())
      || a.contenu.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const newCount = actualites.filter((a) => isNew(a.createdAt)).length;

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto space-y-5">

        {/* ── Header ── */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Actualités</h1>
              {newCount > 0 && (
                <span className="px-2.5 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full">
                  {newCount} nouvelle{newCount > 1 ? 's' : ''}
                </span>
              )}
            </div>
            {!loading && (
              <p className="text-sm text-slate-500 mt-1 font-medium">
                {actualites.length} publication{actualites.length > 1 ? 's' : ''} disponible{actualites.length > 1 ? 's' : ''}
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

        {/* ── Filters ── */}
        <div className="space-y-3">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
            <input
              type="text"
              placeholder="Rechercher une actualité..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFiltreCat('')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                !filtreCat ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-400'
              }`}
            >
              Toutes
            </button>
            {Object.entries(CATEGORIE_CONFIG).map(([key, { label, icon: Icon }]) => (
              <button
                key={key}
                onClick={() => setFiltreCat(key === filtreCat ? '' : key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                  filtreCat === key
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-400'
                }`}
              >
                <Icon size={10} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ── List ── */}
        {loading ? (
          <SkeletonLoader />
        ) : filtered.length === 0 ? (
          <EmptyState searched={!!(searchQuery || filtreCat)} />
        ) : (
          <div className="space-y-3">
            {filtered.map((actu) => (
              <ActualiteCard key={actu._id} actu={actu} onClick={setSelected} />
            ))}
          </div>
        )}
      </div>

      {selected && <ActualiteModal actu={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default ActualitesPage;