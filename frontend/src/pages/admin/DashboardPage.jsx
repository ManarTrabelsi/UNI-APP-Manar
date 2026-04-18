import React from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  FiFileText, FiClock, FiCheckCircle, FiXCircle,
  FiUsers, FiTrendingUp, FiRefreshCw,
} from 'react-icons/fi';
import useStats from '../../hooks/useStats';
import PageHeader from '../../components/layout/PageHeader';
import KpiCard from '../../components/ui/KpiCard';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import { labelStatut, labelType } from '../../utils/helpers';

/* ── Palette Moderne ── */
const COLORS_STATUT = {
  en_attente: '#F59E0B', // Amber
  en_cours:   '#3B82F6', // Blue
  traitee:    '#10B981', // Emerald
  refusee:    '#EF4444', // Red
};

const COLORS_TYPE = ['#6366F1', '#1E293B', '#94A3B8', '#38BDF8'];

/* ── Tooltip Graphique Moderne ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white p-3 rounded-lg shadow-xl border border-slate-100 animate-in fade-in zoom-in-95">
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 border-b border-slate-50 pb-1">
        {label}
      </p>
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2 text-xs font-bold py-1" style={{ color: p.color }}>
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          {p.name} : <span className="text-slate-900">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

const DashboardPage = () => {
  const { stats, loading, error } = useStats();

  if (loading) return <Spinner text="Analyse des données en cours..." />;
  
  if (error) return (
    <div className="m-8 p-6 bg-red-50 border border-red-100 rounded-xl flex items-center gap-4">
      <div className="p-3 bg-red-100 rounded-lg text-red-600">
        <FiXCircle size={24} />
      </div>
      <div>
        <h3 className="text-sm font-bold text-red-900">Erreur de chargement</h3>
        <p className="text-xs text-red-600 mt-1">{error}</p>
      </div>
    </div>
  );

  if (!stats) return null;

  const { kpis, parStatut, parType, parMois, tempsTraitement } = stats;

  /* Formattage Data */
  const dataStatut = (parStatut || []).map(s => ({
    name:  labelStatut(s.statut),
    value: s.count,
    fill:  COLORS_STATUT[s.statut] || '#94a3b8',
  }));

  const dataType = (parType || []).map((t, i) => ({
    name:  labelType(t.type),
    value: t.count,
    fill:  COLORS_TYPE[i % COLORS_TYPE.length],
  }));

  const dataMois  = (parMois || []).map(m => ({ name: m.label, Demandes: m.count }));
  const dataUsers = (stats.utilisateurs?.parRole || []).map(r => ({
    name:  r.role.replace('_', ' '),
    value: r.count,
  }));

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
      
      <PageHeader
        title="Tableau de Bord"
        subtitle={`Aperçu analytique — ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`}
        action={
          <Button
            variant="secondary"
            icon={FiRefreshCw}
            onClick={() => window.location.reload()}
          >
            Actualiser
          </Button>
        }
      />

      {/* ── KPI Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard title="Total"       value={kpis.totalDemandes}   icon={FiFileText}    color="blue" />
        <KpiCard title="En attente"  value={kpis.enAttente}       icon={FiClock}       color="yellow" />
        <KpiCard title="En cours"    value={kpis.enCours}         icon={FiTrendingUp}  color="blue" />
        <KpiCard title="Traitées"    value={kpis.traitees}        icon={FiCheckCircle} color="green" />
        <KpiCard title="Refusées"    value={kpis.refusees}        icon={FiXCircle}     color="red" />
        <KpiCard title="Membres"     value={kpis.totalUsers}      icon={FiUsers}       color="purple" />
      </div>

      {/* ── Taux & Délais ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-white to-emerald-50/30">
          <div className="flex items-center gap-6">
             <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl">
                <FiTrendingUp size={32} />
             </div>
             <div>
                <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Taux de réussite</p>
                <h3 className="text-4xl font-black text-slate-900 mt-1">{kpis.tauxTraitement}%</h3>
                <p className="text-xs text-emerald-600 font-medium mt-1 italic">Demandes finalisées</p>
             </div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-white to-blue-50/30">
          <div className="flex items-center gap-6">
             <div className="p-4 bg-blue-100 text-blue-600 rounded-2xl">
                <FiClock size={32} />
             </div>
             <div>
                <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Délai de traitement</p>
                <h3 className="text-4xl font-black text-slate-900 mt-1">
                  {tempsTraitement?.moyenneJours ?? '—'}<span className="text-xl ml-1 text-slate-400">jours</span>
                </h3>
                <p className="text-xs text-blue-600 font-medium mt-1 italic">Moyenne de réponse</p>
             </div>
          </div>
        </Card>
      </div>

      {/* ── Row 1: Donut & Pie ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Volume par Statut" subtitle="Répartition des dossiers actuels">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={dataStatut}
                cx="50%" cy="50%"
                outerRadius={90}
                innerRadius={65}
                dataKey="value"
                paddingAngle={5}
                stroke="none"
              >
                {dataStatut.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} className="hover:opacity-80 transition-opacity cursor-pointer" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '20px' }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Types de demandes" subtitle="Catégories les plus sollicitées">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={dataType}
                cx="50%" cy="50%"
                outerRadius={90}
                dataKey="value"
                stroke="#fff"
                strokeWidth={2}
              >
                {dataType.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '20px' }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── Row 2: Line & Bar ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Tendance Mensuelle" subtitle="Évolution du nombre de demandes">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={dataMois} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="Demandes" 
                stroke="#3B82F6" 
                strokeWidth={4} 
                dot={{ r: 6, fill: '#3B82F6', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 8, strokeWidth: 0 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Équipes & Rôles" subtitle="Répartition des utilisateurs par fonction">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={dataUsers} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748B', fontWeight: 700 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#6366F1" radius={[6, 6, 0, 0]} maxBarSize={45}>
                {dataUsers.map((entry, i) => (
                  <Cell key={i} fill={COLORS_TYPE[i % COLORS_TYPE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── Recap Table ── */}
      <Card title="Récapitulatif Détaillé" subtitle="Bilan chiffré par statut de dossier">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left py-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Statut</th>
                <th className="text-right py-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Nombre</th>
                <th className="text-right py-4 text-[11px] font-black uppercase tracking-widest text-slate-400">Part du total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {dataStatut.map((s, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-4 flex items-center gap-3">
                    <div className="w-1.5 h-6 rounded-full" style={{ background: s.fill }} />
                    <span className="font-bold text-slate-700 group-hover:text-blue-600 transition-colors">{s.name}</span>
                  </td>
                  <td className="py-4 text-right font-black text-slate-900">{s.value}</td>
                  <td className="py-4 text-right">
                    <span className="inline-block px-2 py-1 rounded bg-slate-100 text-[10px] font-bold text-slate-500">
                      {kpis.totalDemandes > 0 ? ((s.value / kpis.totalDemandes) * 100).toFixed(1) : 0}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-900 text-white">
                <td className="py-4 px-4 rounded-l-xl font-bold">Volume Total</td>
                <td className="py-4 text-right font-black text-lg">{kpis.totalDemandes}</td>
                <td className="py-4 pr-4 text-right rounded-r-xl font-bold">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;