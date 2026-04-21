import React, { useState, useEffect } from 'react';
import {
  FiFileText, FiBook, FiAward, FiTrendingUp, FiDownload,
  FiRefreshCw, FiCheckCircle, FiXCircle, FiBarChart2, FiStar
} from 'react-icons/fi';
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const NOTE_RANGES = [
  { label: '18–20', min: 18, max: 21, color: '#10B981' },
  { label: '16–18', min: 16, max: 18, color: '#3B82F6' },
  { label: '14–16', min: 14, max: 16, color: '#8B5CF6' },
  { label: '12–14', min: 12, max: 14, color: '#F59E0B' },
  { label: '10–12', min: 10, max: 12, color: '#F97316' },
  { label: '< 10',  min: 0,  max: 10, color: '#EF4444' },
];

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const buildRepartition = (notes) =>
  NOTE_RANGES.map(({ label, min, max, color }) => ({
    label,
    color,
    count: notes.filter((n) => n.valeur >= min && n.valeur < max).length,
  })).filter((r) => r.count > 0);

/* ─────────────────────────────────────────────
   SKELETON
───────────────────────────────────────────── */
const SkeletonBlock = ({ h = 'h-24', className = '' }) => (
  <div className={`animate-pulse bg-slate-100 rounded-2xl ${h} ${className}`} />
);

const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => <SkeletonBlock key={i} h="h-24" />)}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <SkeletonBlock h="h-28" />
      <SkeletonBlock h="h-28" />
    </div>
    <SkeletonBlock h="h-64" />
  </div>
);

/* ─────────────────────────────────────────────
   KPI CARD
───────────────────────────────────────────── */
const KpiCard = ({ title, value, icon: Icon, color, sub }) => {
  const colorMap = {
    blue:   { bg: 'bg-blue-50',    icon: 'text-blue-600',   ring: 'ring-blue-100' },
    green:  { bg: 'bg-emerald-50', icon: 'text-emerald-600', ring: 'ring-emerald-100' },
    violet: { bg: 'bg-violet-50',  icon: 'text-violet-600', ring: 'ring-violet-100' },
    red:    { bg: 'bg-red-50',     icon: 'text-red-500',    ring: 'ring-red-100' },
  };
  const c = colorMap[color] ?? colorMap.blue;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 flex items-center gap-4 shadow-sm">
      <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ring-4 ${c.bg} ${c.ring}`}>
        <Icon size={18} className={c.icon} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">{title}</p>
        <p className="text-xl font-black text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   HIGHLIGHT CARD
───────────────────────────────────────────── */
const HighlightCard = ({ label, value, sub, icon: Icon, colorClass }) => (
  <div className={`bg-white rounded-2xl border border-slate-100 p-5 flex items-center gap-5 shadow-sm`}>
    <div className={`shrink-0 p-3.5 rounded-2xl ${colorClass}`}>
      <Icon size={26} />
    </div>
    <div>
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</p>
      <h3 className="text-3xl font-black text-slate-900 mt-1">{value || '—'}</h3>
      {sub && <p className="text-[11px] text-slate-400 font-medium mt-1">{sub}</p>}
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   RESULTS TABLE
───────────────────────────────────────────── */
const SemestreTable = ({ semestre, data }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
    {/* Header */}
    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
      <div>
        <h3 className="font-bold text-slate-800 text-sm">Semestre {semestre}</h3>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Moyenne : <span className="font-bold text-slate-600">{data.moyenneSemestre ?? 0}/20</span>
        </p>
      </div>
    </div>

    {/* Table */}
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="text-left py-3 px-5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">UE / ECUE</th>
            <th className="text-right py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Crédits</th>
            <th className="text-right py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Moyenne</th>
            <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {data.ues?.map((ue, idx) => (
            <React.Fragment key={idx}>
              {/* UE row */}
              <tr className="bg-slate-50/60">
                <td className="py-3 px-5 font-semibold text-slate-800 text-sm">
                  {ue.ue?.codeUE} — {ue.ue?.nom}
                </td>
                <td className="py-3 px-4 text-right text-sm font-medium text-slate-600">
                  {ue.ue?.credits ?? 0}
                </td>
                <td className="py-3 px-4 text-right font-bold text-slate-800">
                  {ue.moyenne ?? 0}/20
                </td>
                <td className="py-3 px-4">
                  <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    ue.valide
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-red-100 text-red-600'
                  }`}>
                    {ue.valide ? 'Validé' : 'Non validé'}
                  </span>
                </td>
              </tr>

              {/* ECUE rows */}
              {ue.ecues?.map((ecue, ei) => (
                <tr key={ei} className="hover:bg-slate-50/40 transition-colors">
                  <td className="py-2.5 px-5 text-[11px] text-slate-500 pl-10">
                    └ {ecue.ecue?.codeECUE} — {ecue.ecue?.nom}
                  </td>
                  <td className="py-2.5 px-4 text-right text-[11px] text-slate-400">—</td>
                  <td className="py-2.5 px-4 text-right text-[11px] text-slate-600 font-medium">
                    {ecue.moyenne ?? 0}/20
                  </td>
                  <td />
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   CUSTOM CHART TOOLTIP
───────────────────────────────────────────── */
const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-xl shadow-xl">
      <p className="font-bold">{payload[0].payload.label}</p>
      <p className="text-slate-300">{payload[0].value} note{payload[0].value > 1 ? 's' : ''}</p>
    </div>
  );
};

/* ─────────────────────────────────────────────
   ERROR STATE
───────────────────────────────────────────── */
const ErrorState = ({ onRetry }) => (
  <div className="bg-white rounded-2xl border border-red-100 p-16 text-center">
    <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
      <FiXCircle size={22} className="text-red-400" />
    </div>
    <h3 className="font-bold text-slate-700 mb-1">Erreur de chargement</h3>
    <p className="text-sm text-slate-400 mb-5">Impossible de récupérer vos données</p>
    <button
      onClick={onRetry}
      className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors mx-auto"
    >
      <FiRefreshCw size={13} />
      Réessayer
    </button>
  </div>
);

/* ─────────────────────────────────────────────
   QUICK ACTION BUTTON
───────────────────────────────────────────── */
const QuickAction = ({ icon: Icon, label, onClick, primary = false }) => (
  <button
    onClick={onClick}
    className={`flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl font-semibold text-sm transition-all ${
      primary
        ? 'bg-blue-600 text-white hover:bg-blue-700'
        : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
    }`}
  >
    <Icon size={15} />
    {label}
  </button>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const EtudiantDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [resultats, setResultats] = useState(null);
  const [notes, setNotes]         = useState([]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resultatsRes, notesRes] = await Promise.all([
        api.get('/resultats/mes-resultats'),
        api.get('/notes/mes-notes'),
      ]);
      setResultats(resultatsRes.data);
      setNotes(notesRes.data.notes || []);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  /* ── Derived data ── */
  const inscription    = resultats?.inscription    ?? {};
  const parSemestre    = resultats?.parSemestre    ?? {};
  const resultatAnnuel = resultats?.resultatAnnuel ?? {};

  const moyenneGenerale = resultatAnnuel?.moyenne ?? 0;
  const valide          = resultatAnnuel?.valide  ?? false;
  const mention         = resultatAnnuel?.mention ?? '';

  let creditsValides = 0, creditsTotal = 0;
  for (const sem of Object.values(parSemestre)) {
    for (const ue of sem.ues ?? []) {
      creditsTotal  += ue.ue?.credits ?? 0;
      if (ue.valide) creditsValides += ue.ue?.credits ?? 0;
    }
  }

  const tauxReussite   = creditsTotal > 0 ? ((creditsValides / creditsTotal) * 100).toFixed(1) : 0;
  const repartitionNotes = buildRepartition(notes);

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* ── Header ── */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Tableau de Bord
            </h1>
            <p className="text-sm text-slate-500 mt-1 font-medium">
              {user?.prenom} {user?.nom}
              {inscription?.niveau && <span className="text-slate-400"> · {inscription.niveau}</span>}
              {inscription?.filiere && <span className="text-slate-400"> · {inscription.filiere}</span>}
            </p>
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

        {/* ── Content ── */}
        {loading ? (
          <DashboardSkeleton />
        ) : error ? (
          <ErrorState onRetry={fetchData} />
        ) : (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <KpiCard
                title="Moyenne générale"
                value={`${moyenneGenerale}/20`}
                icon={FiTrendingUp}
                color="blue"
              />
              <KpiCard
                title="Crédits validés"
                value={`${creditsValides}/${creditsTotal}`}
                icon={FiAward}
                color="green"
              />
              <KpiCard
                title="Taux de réussite"
                value={`${tauxReussite}%`}
                icon={FiBarChart2}
                color="violet"
              />
              <KpiCard
                title="Statut annuel"
                value={valide ? 'Validé' : 'En cours'}
                icon={valide ? FiCheckCircle : FiXCircle}
                color={valide ? 'green' : 'red'}
              />
            </div>

            {/* Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <HighlightCard
                label="Mention"
                value={mention || 'En cours'}
                sub="Année universitaire 2024–2025"
                icon={FiStar}
                colorClass="bg-blue-100 text-blue-600"
              />
              <HighlightCard
                label="Progression"
                value={`${tauxReussite}%`}
                sub="Crédits acquis sur total"
                icon={FiBarChart2}
                colorClass="bg-emerald-100 text-emerald-600"
              />
            </div>

            {/* Semestre results */}
            {Object.keys(parSemestre).length > 0 && (
              <div className="space-y-4">
                {Object.entries(parSemestre).map(([semestre, data]) => (
                  <SemestreTable key={semestre} semestre={semestre} data={data} />
                ))}
              </div>
            )}

            {/* Chart */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/70">
                <h3 className="font-bold text-slate-800 text-sm">Répartition des notes</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Distribution par tranche</p>
              </div>
              <div className="p-5">
                {repartitionNotes.length === 0 ? (
                  <div className="h-56 flex items-center justify-center text-slate-400 text-sm">
                    Aucune note disponible
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={repartitionNotes} barSize={36}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                      />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {repartitionNotes.map((r, i) => (
                          <Cell key={i} fill={r.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <QuickAction
                primary
                icon={FiDownload}
                label="Télécharger mon relevé"
                onClick={() => window.open('/api/pdf/mon-releve?anneeUniversitaire=2024-2025', '_blank')}
              />
              <QuickAction
                icon={FiFileText}
                label="Demande administrative"
                onClick={() => window.location.href = '/etudiant/mes-demandes'}
              />
              <QuickAction
                icon={FiBook}
                label="Cours en ligne"
                onClick={() => window.location.href = '/cours'}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EtudiantDashboard;