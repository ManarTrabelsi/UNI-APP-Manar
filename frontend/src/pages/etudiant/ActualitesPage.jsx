import React, { useState, useEffect, useCallback } from 'react';
import {
  FiBell, FiCalendar, FiRefreshCw, FiSearch,
  FiAlertCircle, FiAward, FiUsers, FiInfo, FiChevronRight, FiX,
  FiClock, FiTrendingUp
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const CATEGORIE_CONFIG = {
  evenement:   { label: 'Événement',   icon: FiCalendar,     color: 'violet', style: 'bg-violet-50 text-violet-700 border-violet-200', gradient: 'from-violet-600 to-violet-500' },
  examen:      { label: 'Examen',      icon: FiAlertCircle,  color: 'red', style: 'bg-red-50 text-red-700 border-red-200', gradient: 'from-red-600 to-red-500' },
  inscription: { label: 'Inscription', icon: FiUsers,        color: 'blue', style: 'bg-blue-50 text-blue-700 border-blue-200', gradient: 'from-blue-600 to-blue-500' },
  resultat:    { label: 'Résultats',   icon: FiAward,        color: 'emerald', style: 'bg-emerald-50 text-emerald-700 border-emerald-200', gradient: 'from-emerald-600 to-emerald-500' },
  general:     { label: 'Général',     icon: FiInfo,         color: 'slate', style: 'bg-slate-50 text-slate-600 border-slate-200', gradient: 'from-slate-600 to-slate-500' },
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
  const diff = Date.now() - new Date(date);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor(diff / 60_000);
  
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
  if (hours < 24) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return 'Hier';
  if (days < 7)  return `Il y a ${days} jours`;
  if (days < 30) return `Il y a ${Math.floor(days / 7)} semaine${days >= 14 ? 's' : ''}`;
  return formatLong(date);
};

/* ─────────────────────────────────────────────
   SKELETON LOADER amélioré
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="space-y-3 animate-pulse">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 flex gap-4">
        <div className="w-12 h-12 rounded-xl bg-slate-200 shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="flex gap-2">
            <div className="h-5 w-16 bg-slate-200 rounded-full" />
            <div className="h-5 w-16 bg-slate-200 rounded-full" />
          </div>
          <div className="h-4 bg-slate-200 rounded w-3/4" />
          <div className="space-y-1">
            <div className="h-3 bg-slate-100 rounded w-full" />
            <div className="h-3 bg-slate-100 rounded w-2/3" />
          </div>
          <div className="flex gap-4">
            <div className="h-3 bg-slate-100 rounded w-20" />
            <div className="h-3 bg-slate-100 rounded w-24" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   ACTUALITE CARD améliorée
───────────────────────────────────────────── */
const ActualiteCard = ({ actu, onClick }) => {
  const cfg = getCatConfig(actu.categorie);
  const Icon = cfg.icon;
  const fresh = isNew(actu.createdAt);

  return (
    <button
      onClick={() => onClick(actu)}
      className="group w-full text-left bg-white border border-slate-100 rounded-2xl p-5 hover:border-blue-200 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
    >
      <div className="flex items-start gap-4">
        {/* Category icon avec animation */}
        <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-300 group-hover:scale-110 ${cfg.style}`}>
          <Icon size={18} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className={`inline-flex items-center gap-1.5 text-[9px] font-bold px-2.5 py-1 rounded-full border ${cfg.style}`}>
              <Icon size={8} />
              {cfg.label}
            </span>
            {fresh && (
              <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2.5 py-1 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-500/20 animate-pulse">
                <FiTrendingUp size={8} />
                Nouveau
              </span>
            )}
          </div>

          <h3 className="font-bold text-slate-800 text-base group-hover:text-blue-600 transition-colors leading-snug">
            {actu.titre}
          </h3>
          <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
            {actu.contenu}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2.5 text-[10px] text-slate-400">
            <span className="flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded-full">
              <FiCalendar size={9} />
              {timeAgo(actu.createdAt)}
            </span>
            {actu.auteur && (
              <span className="flex items-center gap-1">
                <span className="w-1 h-1 bg-slate-300 rounded-full" />
                Par {actu.auteur.prenom} {actu.auteur.nom}
              </span>
            )}
            {actu.dateExpiration && (
              <span className="flex items-center gap-1 text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-full">
                <FiClock size={8} />
                Expire le {formatShort(actu.dateExpiration)}
              </span>
            )}
          </div>
        </div>

        <FiChevronRight
          size={16}
          className="shrink-0 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-200 mt-2"
        />
      </div>
    </button>
  );
};

/* ─────────────────────────────────────────────
   MODAL améliorée
───────────────────────────────────────────── */
const ActualiteModal = ({ actu, onClose }) => {
  if (!actu) return null;
  const cfg = getCatConfig(actu.categorie);
  const Icon = cfg.icon;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky header avec gradient */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm px-6 pt-6 pb-5 border-b border-slate-100 rounded-t-2xl z-10">
          <div className="flex items-start gap-4">
            <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center border bg-gradient-to-r ${cfg.gradient} text-white shadow-md`}>
              <Icon size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <span className={`inline-flex text-[9px] font-bold px-2.5 py-1 rounded-full border ${cfg.style}`}>
                {cfg.label}
              </span>
              <h2 className="font-black text-slate-900 text-xl mt-2 leading-snug">{actu.titre}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <FiCalendar size={10} />
                  {formatLong(actu.createdAt)}
                </span>
                {actu.auteur && (
                  <>
                    <span className="w-1 h-1 bg-slate-300 rounded-full" />
                    <span>Publié par {actu.auteur.prenom} {actu.auteur.nom}</span>
                  </>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="shrink-0 p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-700 transition-all duration-200"
            >
              <FiX size={16} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-6 space-y-5">
          <div className="prose prose-sm max-w-none">
            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap text-sm">
              {actu.contenu}
            </p>
          </div>

          {actu.dateExpiration && (
            <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl">
              <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
                <FiClock size={14} className="text-amber-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-amber-800">Date d'expiration</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Cette actualité expirera le {formatLong(actu.dateExpiration)}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-slate-100 to-slate-50 hover:from-slate-200 hover:to-slate-100 text-slate-700 rounded-xl font-semibold text-sm transition-all duration-200"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   EMPTY STATE amélioré
───────────────────────────────────────────── */
const EmptyState = ({ searched, onRefresh }) => (
  <div className="bg-white rounded-2xl border border-slate-100 py-16 flex flex-col items-center text-center px-8 shadow-sm">
    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-5">
      <FiBell size={32} className="text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-700 text-lg mb-2">
      {searched ? 'Aucun résultat' : 'Aucune actualité'}
    </h3>
    <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
      {searched
        ? 'Aucune actualité ne correspond à votre recherche'
        : 'Aucune actualité n\'a été publiée pour le moment. Revenez plus tard !'}
    </p>
    {searched && (
      <button
        onClick={() => window.location.reload()}
        className="mt-5 text-sm text-blue-600 font-semibold hover:underline"
      >
        Effacer la recherche
      </button>
    )}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE améliorée
───────────────────────────────────────────── */
const ActualitesPage = () => {
  const [actualites, setActualites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filtreCat, setFiltreCat] = useState('');
  const [selected, setSelected] = useState(null);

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
    const matchCat = !filtreCat || a.categorie === filtreCat;
    const matchSearch = !searchQuery
      || a.titre.toLowerCase().includes(searchQuery.toLowerCase())
      || a.contenu.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const newCount = actualites.filter((a) => isNew(a.createdAt)).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* ── Header amélioré ── */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="w-1 h-7 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Actualités
              </h1>
              {newCount > 0 && (
                <span className="px-2.5 py-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-[10px] font-bold rounded-full shadow-md shadow-blue-500/20 animate-pulse">
                  {newCount} nouvelle{newCount > 1 ? 's' : ''}
                </span>
              )}
            </div>
            {!loading && (
              <p className="text-sm text-slate-500 font-medium ml-3">
                {actualites.length} publication{actualites.length > 1 ? 's' : ''} disponible{actualites.length > 1 ? 's' : ''}
              </p>
            )}
          </div>
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all duration-200 disabled:opacity-50"
          >
            <FiRefreshCw size={13} className={loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'} />
            <span className="hidden sm:inline">Actualiser</span>
          </button>
        </div>

        {/* ── Filtres améliorés ── */}
        <div className="space-y-3">
          {/* Barre de recherche */}
          <div className="relative group">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors duration-200" size={14} />
            <input
              type="text"
              placeholder="Rechercher une actualité..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200"
            />
          </div>

          {/* Filtres par catégorie */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFiltreCat('')}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-bold transition-all duration-200 ${
                !filtreCat 
                  ? 'bg-gradient-to-r from-slate-700 to-slate-600 text-white shadow-md' 
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
              }`}
            >
              Toutes
            </button>
            {Object.entries(CATEGORIE_CONFIG).map(([key, { label, icon: Icon, color }]) => (
              <button
                key={key}
                onClick={() => setFiltreCat(key === filtreCat ? '' : key)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[11px] font-bold transition-all duration-200 ${
                  filtreCat === key
                    ? `bg-gradient-to-r from-${color}-600 to-${color}-500 text-white shadow-md`
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600'
                }`}
              >
                <Icon size={10} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Liste des actualités ── */}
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