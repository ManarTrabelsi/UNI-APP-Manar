import React, { useState, useEffect, useCallback } from 'react';
import {
  FiCalendar, FiClock, FiMapPin, FiUser, FiRefreshCw,
  FiGrid, FiList, FiBook, FiChevronRight
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

const CRENEAUX = [
  '07:30', '08:30', '09:30', '10:30', '11:30',
  '12:30', '13:30', '14:30', '15:30', '16:30', '17:30',
];

const TYPE_CONFIG = {
  CM:         { pill: 'bg-gradient-to-r from-blue-600 to-blue-500 text-white', card: 'bg-blue-50 border-blue-200', accent: 'bg-blue-600', label: 'text-blue-700' },
  TD:         { pill: 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white', card: 'bg-emerald-50 border-emerald-200', accent: 'bg-emerald-600', label: 'text-emerald-700' },
  TP:         { pill: 'bg-gradient-to-r from-amber-500 to-amber-400 text-white', card: 'bg-amber-50 border-amber-200', accent: 'bg-amber-500', label: 'text-amber-700' },
  Examen:     { pill: 'bg-gradient-to-r from-red-600 to-red-500 text-white', card: 'bg-red-50 border-red-200', accent: 'bg-red-600', label: 'text-red-700' },
  Soutenance: { pill: 'bg-gradient-to-r from-violet-600 to-violet-500 text-white', card: 'bg-violet-50 border-violet-200', accent: 'bg-violet-600', label: 'text-violet-700' },
};

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const toMinutes = (h) => {
  const [hh, mm] = h.split(':').map(Number);
  return hh * 60 + mm;
};

const getTypeConfig = (type) => TYPE_CONFIG[type] ?? TYPE_CONFIG.CM;

const getTodayJour = () => {
  const map = { 1: 'Lundi', 2: 'Mardi', 3: 'Mercredi', 4: 'Jeudi', 5: 'Vendredi', 6: 'Samedi' };
  return map[new Date().getDay()] ?? null;
};

const groupByDay = (seances = []) =>
  seances.reduce((acc, s) => {
    if (!acc[s.jourSemaine]) acc[s.jourSemaine] = [];
    acc[s.jourSemaine].push(s);
    return acc;
  }, {});

/* ─────────────────────────────────────────────
   SKELETON LOADER amélioré
───────────────────────────────────────────── */
const SkeletonGrid = () => (
  <div className="animate-pulse space-y-4">
    <div className="flex gap-2">
      <div className="h-8 bg-slate-200 rounded-xl w-24" />
      <div className="h-8 bg-slate-200 rounded-xl w-24" />
    </div>
    <div className="grid grid-cols-[80px_repeat(6,1fr)] gap-0 rounded-2xl overflow-hidden border border-slate-100">
      {[...Array(7)].map((_, i) => (
        <div key={i} className="h-12 bg-slate-100" />
      ))}
      {[...Array(7 * 6)].map((_, i) => (
        <div key={i} className={`h-24 border-t border-slate-100 ${i % 2 === 0 ? 'bg-slate-50' : 'bg-white'}`} />
      ))}
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   SEANCE CARD améliorée
───────────────────────────────────────────── */
const SeanceCard = ({ seance, compact = false }) => {
  const cfg = getTypeConfig(seance.typeSeance);

  if (compact) {
    return (
      <div className={`group rounded-lg border ${cfg.card} p-2 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer`}>
        <div className="flex items-center justify-between gap-1 mb-1.5">
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-sm ${cfg.pill}`}>
            {seance.typeSeance}
          </span>
          <span className="text-[9px] text-slate-400 font-mono tabular-nums">
            {seance.heureDebut}–{seance.heureFin}
          </span>
        </div>
        <p className={`text-[10px] font-semibold leading-tight ${cfg.label} line-clamp-2 group-hover:text-opacity-80`}>
          {seance.ecue?.codeECUE} · {seance.ecue?.nom}
        </p>
        {seance.salle && (
          <p className="text-[9px] text-slate-400 flex items-center gap-0.5 mt-1">
            <FiMapPin size={8} />
            {seance.salle}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`group rounded-xl border ${cfg.card} p-4 space-y-3 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm tracking-wide ${cfg.pill}`}>
          {seance.typeSeance}
        </span>
        <span className="text-[10px] text-slate-400 font-mono tabular-nums flex items-center gap-1 bg-white/50 px-2 py-0.5 rounded-full">
          <FiClock size={9} />
          {seance.heureDebut} – {seance.heureFin}
        </span>
      </div>

      <div>
        <p className="text-[10px] text-slate-400 font-medium">{seance.ecue?.codeECUE}</p>
        <p className={`text-sm font-bold leading-snug mt-1 ${cfg.label} group-hover:underline decoration-2 underline-offset-2`}>
          {seance.ecue?.nom}
        </p>
      </div>

      <div className="space-y-1.5 pt-1 border-t border-current border-opacity-10">
        {seance.enseignant && (
          <p className="text-[10px] text-slate-500 flex items-center gap-1.5">
            <div className="w-5 h-5 bg-slate-100 rounded-full flex items-center justify-center">
              <FiUser size={9} className="text-slate-400" />
            </div>
            <span className="truncate">{seance.enseignant.prenom} {seance.enseignant.nom}</span>
          </p>
        )}
        {seance.salle && (
          <p className="text-[10px] text-slate-500 flex items-center gap-1.5">
            <div className="w-5 h-5 bg-slate-100 rounded-full flex items-center justify-center">
              <FiMapPin size={9} className="text-slate-400" />
            </div>
            {seance.salle}
          </p>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   VUE GRILLE améliorée
───────────────────────────────────────────── */
const VueGrille = ({ seancesParJour }) => {
  const jourActuel = getTodayJour();

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-lg shadow-slate-100/50">
      <div className="min-w-[860px]">

        {/* Day headers améliorés */}
        <div className="grid grid-cols-[72px_repeat(6,1fr)] border-b border-slate-100 bg-slate-50/80">
          <div className="p-3" />
          {JOURS.map((jour) => {
            const isToday = jour === jourActuel;
            return (
              <div
                key={jour}
                className={`px-2 py-3 text-center border-l border-slate-100 transition-all duration-200 ${
                  isToday ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : ''
                }`}
              >
                <p className={`text-[11px] font-bold tracking-wide uppercase ${isToday ? 'text-white' : 'text-slate-500'}`}>
                  {jour.slice(0, 3)}
                </p>
                <p className={`text-[9px] mt-0.5 font-medium ${isToday ? 'text-blue-100' : 'text-slate-400'}`}>
                  {isToday ? 'Aujourd\'hui' : ''}
                </p>
              </div>
            );
          })}
        </div>

        {/* Time slots améliorés */}
        {CRENEAUX.map((creneau, idx) => {
          const slotStart = toMinutes(creneau);

          return (
            <div
              key={creneau}
              className={`grid grid-cols-[72px_repeat(6,1fr)] border-b border-slate-50 min-h-[88px] transition-all duration-200 ${
                idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'
              } hover:bg-slate-50/50`}
            >
              <div className="px-2 py-2 flex items-start justify-end border-r border-slate-100 bg-white/50">
                <span className="text-[10px] text-slate-400 font-mono tabular-nums pt-1 font-medium">{creneau}</span>
              </div>

              {JOURS.map((jour) => {
                const isToday = jour === jourActuel;
                const seances = (seancesParJour[jour] || []).filter((s) => {
                  const debut = toMinutes(s.heureDebut);
                  return debut >= slotStart && debut < slotStart + 60;
                });

                return (
                  <div
                    key={jour}
                    className={`border-l border-slate-100 p-1.5 space-y-1.5 transition-all duration-200 ${
                      isToday ? 'bg-blue-50/10' : ''
                    }`}
                  >
                    {seances.map((seance, i) => (
                      <SeanceCard key={i} seance={seance} compact />
                    ))}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   VUE LISTE améliorée
───────────────────────────────────────────── */
const VueListe = ({ seancesParJour }) => {
  const jourActuel = getTodayJour();

  return (
    <div className="space-y-5">
      {JOURS.map((jour) => {
        const seances = [...(seancesParJour[jour] || [])].sort(
          (a, b) => toMinutes(a.heureDebut) - toMinutes(b.heureDebut)
        );
        const isToday = jour === jourActuel;

        return (
          <div
            key={jour}
            className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
              isToday
                ? 'border-blue-200 shadow-xl shadow-blue-100/50 ring-1 ring-blue-200/50'
                : 'border-slate-100 shadow-md shadow-slate-100/50 hover:shadow-lg'
            }`}
          >
            <div className={`px-6 py-4 flex items-center gap-3 border-b transition-all duration-200 ${
              isToday
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-500'
                : 'bg-slate-50/80 border-slate-100'
            }`}>
              <h3 className={`text-base font-bold tracking-wide ${isToday ? 'text-white' : 'text-slate-700'}`}>
                {jour}
              </h3>
              {isToday && (
                <span className="text-[10px] font-bold px-2.5 py-1 bg-white/20 text-white rounded-full border border-white/30 tracking-wider uppercase backdrop-blur-sm">
                  Aujourd'hui
                </span>
              )}
              <span className={`ml-auto text-[11px] font-semibold ${isToday ? 'text-blue-100' : 'text-slate-400'}`}>
                {seances.length > 0 ? `${seances.length} séance${seances.length > 1 ? 's' : ''}` : 'Libre'}
              </span>
            </div>

            {seances.length === 0 ? (
              <div className="py-12 flex flex-col items-center gap-3 bg-white">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                  <FiCalendar size={16} className="text-slate-300" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-slate-500">Aucun cours ce jour</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Profitez-en pour réviser !</p>
                </div>
              </div>
            ) : (
              <div className="p-5 bg-white grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {seances.map((seance, i) => (
                  <SeanceCard key={i} seance={seance} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ─────────────────────────────────────────────
   EMPTY STATE amélioré
───────────────────────────────────────────── */
const EmptyState = ({ onRefresh }) => (
  <div className="bg-white rounded-2xl border border-slate-100 py-20 px-8 flex flex-col items-center text-center shadow-lg">
    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-6">
      <FiBook size={32} className="text-slate-300" />
    </div>
    <h3 className="text-lg font-bold text-slate-700 mb-2">Emploi du temps non disponible</h3>
    <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
      L'emploi du temps de votre groupe n'a pas encore été publié.
    </p>
    <button
      onClick={onRefresh}
      className="mt-6 flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:shadow-lg transition-all duration-200"
    >
      <FiRefreshCw size={13} />
      Actualiser
    </button>
  </div>
);

/* ─────────────────────────────────────────────
   TYPE LEGEND amélioré
───────────────────────────────────────────── */
const TypeLegend = () => (
  <div className="flex flex-wrap gap-2">
    {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
      <div 
        key={type} 
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-semibold transition-all duration-200 hover:scale-105 cursor-default ${cfg.card} ${cfg.label}`}
      >
        <span className={`w-2 h-2 rounded-full ${cfg.accent} animate-pulse`} />
        {type}
      </div>
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   VIEW TOGGLE amélioré
───────────────────────────────────────────── */
const ViewToggle = ({ vue, onChange }) => (
  <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 shadow-inner">
    {[
      { id: 'grille', icon: FiGrid, label: 'Grille' },
      { id: 'liste', icon: FiList, label: 'Liste' },
    ].map(({ id, icon: Icon, label }) => (
      <button
        key={id}
        onClick={() => onChange(id)}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
          vue === id
            ? 'bg-white text-slate-800 shadow-md shadow-slate-200'
            : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
        }`}
      >
        <Icon size={14} />
        <span className="hidden sm:inline">{label}</span>
      </button>
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE améliorée
───────────────────────────────────────────── */
const EmploiDuTempsPage = () => {
  const [edt, setEdt] = useState(null);
  const [groupe, setGroupe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vue, setVue] = useState('grille');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/emploi-du-temps/mon-edt');
      setEdt(res.data.edt);
      setGroupe(res.data.groupe);
    } catch (err) {
      if (err?.response?.status !== 404) {
        toast.error("Erreur lors du chargement de l'emploi du temps");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const seancesParJour = groupByDay(edt?.seances);
  const hasSeances = (edt?.seances?.length ?? 0) > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Page Header amélioré ── */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-7 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Emploi du Temps
              </h1>
            </div>
            {groupe && (
              <p className="text-sm text-slate-500 font-medium ml-3">
                {groupe.nom}
                {groupe.niveau && <span className="text-slate-400"> · {groupe.niveau}</span>}
                {groupe.anneeUniversitaire && <span className="text-slate-400"> · {groupe.anneeUniversitaire}</span>}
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

        {/* ── Controls Bar améliorée ── */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <TypeLegend />
          <ViewToggle vue={vue} onChange={setVue} />
        </div>

        {/* ── Main Content ── */}
        {loading ? (
          <SkeletonGrid />
        ) : !hasSeances ? (
          <EmptyState onRefresh={fetchData} />
        ) : vue === 'grille' ? (
          <VueGrille seancesParJour={seancesParJour} />
        ) : (
          <VueListe seancesParJour={seancesParJour} />
        )}
      </div>
    </div>
  );
};

export default EmploiDuTempsPage;