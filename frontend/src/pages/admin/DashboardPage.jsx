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

/* ── Brand palette for charts ── */
const COLORS_STATUT = {
  en_attente: '#D97706',
  en_cours:   '#5B8DB8',
  traitee:    '#16A34A',
  refusee:    '#DC2626',
};
const COLORS_TYPE = ['#5B8DB8', '#1B2D42', '#8BB4D4', '#3D607F'];

/* ── Custom tooltip ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="bg-white px-4 py-3 text-xs"
      style={{ border: '1px solid #EDE9E4', boxShadow: '0 4px 16px rgba(27,45,66,0.1)' }}
    >
      <p className="font-semibold text-issatso-navy mb-2 uppercase tracking-wide text-[10px]">
        {label}
      </p>
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2" style={{ color: p.color }}>
          <span
            style={{ display: 'inline-block', width: 8, height: 8, background: p.color }}
          />
          {p.name} : <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

const DashboardPage = () => {
  const { stats, loading, error } = useStats();

  if (loading) return <div className="p-8"><Spinner text="Chargement du dashboard..." /></div>;
  if (error)   return (
    <div
      className="m-8 px-5 py-4 text-xs text-red-700"
      style={{ background: '#FEF2F2', borderLeft: '3px solid #DC2626' }}
    >
      {error}
    </div>
  );
  if (!stats) return null;

  const { kpis, parStatut, parType, parMois, tempsTraitement } = stats;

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

  const axisStyle = { fontSize: 10, fill: '#B0A898', fontFamily: 'IBM Plex Sans' };
  const gridStyle = { stroke: '#F0EDE8', strokeDasharray: '0' };

  return (
    <div className="p-8" style={{ background: '#F0EDE8', minHeight: '100vh' }}>

      <PageHeader
        title="Dashboard"
        subtitle={`Statistiques en temps réel — ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`}
        action={
          <Button
            variant="secondary"
            size="sm"
            icon={FiRefreshCw}
            onClick={() => window.location.reload()}
          >
            Actualiser
          </Button>
        }
      />

      {/* ── 6 KPI cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-3">
        <KpiCard title="Total"      value={kpis.totalDemandes}  icon={FiFileText}    color="blue" />
        <KpiCard title="En attente" value={kpis.enAttente}      icon={FiClock}       color="yellow" />
        <KpiCard title="En cours"   value={kpis.enCours}        icon={FiTrendingUp}  color="blue" />
        <KpiCard title="Traitées"   value={kpis.traitees}       icon={FiCheckCircle} color="green" />
        <KpiCard title="Refusées"   value={kpis.refusees}       icon={FiXCircle}     color="red" />
        <KpiCard title="Utilisateurs" value={kpis.totalUsers}   icon={FiUsers}       color="purple" />
      </div>

      {/* ── 2 summary KPIs ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        <KpiCard
          title="Taux de traitement"
          value={`${kpis.tauxTraitement}%`}
          subtitle="Demandes traitées ou refusées"
          icon={FiTrendingUp}
          color="green"
        />
        <KpiCard
          title="Délai moyen"
          value={tempsTraitement?.moyenneJours != null
            ? `${tempsTraitement.moyenneJours}j`
            : '—'}
          subtitle={tempsTraitement?.total
            ? `Sur ${tempsTraitement.total} demandes traitées`
            : 'Pas encore de données'}
          icon={FiClock}
          color="blue"
        />
      </div>

      {/* ── Charts row 1 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">

        <Card title="Répartition par statut">
          {dataStatut.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={dataStatut}
                  cx="50%" cy="50%"
                  outerRadius={82}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {dataStatut.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="square"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 10, fontFamily: 'IBM Plex Sans' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[10px] uppercase tracking-widest text-issatso-muted py-10 text-center">
              Pas de données
            </p>
          )}
        </Card>

        <Card title="Répartition par type de demande">
          {dataType.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={dataType}
                  cx="50%" cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {dataType.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="square"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 10, fontFamily: 'IBM Plex Sans' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[10px] uppercase tracking-widest text-issatso-muted py-10 text-center">
              Pas de données
            </p>
          )}
        </Card>
      </div>

      {/* ── Charts row 2 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">

        <Card title="Évolution mensuelle">
          {dataMois.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={dataMois} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
                <CartesianGrid {...gridStyle} />
                <XAxis dataKey="name" tick={axisStyle} />
                <YAxis tick={axisStyle} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="Demandes"
                  stroke="#5B8DB8"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#5B8DB8', strokeWidth: 0 }}
                  activeDot={{ r: 5, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[10px] uppercase tracking-widest text-issatso-muted py-10 text-center">
              Pas de données
            </p>
          )}
        </Card>

        <Card title="Utilisateurs par rôle">
          {dataUsers.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={dataUsers} margin={{ top: 8, right: 16, left: -8, bottom: 0 }}>
                <CartesianGrid {...gridStyle} />
                <XAxis dataKey="name" tick={axisStyle} />
                <YAxis tick={axisStyle} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Utilisateurs" radius={[0, 0, 0, 0]} maxBarSize={40}>
                  {dataUsers.map((_, i) => (
                    <Cell key={i} fill={COLORS_TYPE[i % COLORS_TYPE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[10px] uppercase tracking-widest text-issatso-muted py-10 text-center">
              Pas de données
            </p>
          )}
        </Card>
      </div>

      {/* ── Summary table ── */}
      <Card title="Récapitulatif par statut">
        <table className="w-full text-xs">
          <thead>
            <tr style={{ borderBottom: '2px solid #EDE9E4' }}>
              <th className="text-left pb-3 text-[10px] font-semibold uppercase tracking-[1px] text-issatso-muted">
                Statut
              </th>
              <th className="text-right pb-3 text-[10px] font-semibold uppercase tracking-[1px] text-issatso-muted">
                Nombre
              </th>
              <th className="text-right pb-3 text-[10px] font-semibold uppercase tracking-[1px] text-issatso-muted">
                Pourcentage
              </th>
            </tr>
          </thead>
          <tbody>
            {dataStatut.map((s, i) => (
              <tr
                key={i}
                className="transition-colors"
                style={{ borderBottom: '1px solid #F5F2EF' }}
                onMouseEnter={e  => e.currentTarget.style.background = '#FAFAF8'}
                onMouseLeave={e  => e.currentTarget.style.background = 'transparent'}
              >
                <td className="py-3 flex items-center gap-3">
                  <span style={{ display: 'block', width: 2, height: 14, background: s.fill }} />
                  <span className="text-issatso-navy">{s.name}</span>
                </td>
                <td className="py-3 text-right font-medium text-issatso-navy">{s.value}</td>
                <td className="py-3 text-right text-issatso-muted">
                  {kpis.totalDemandes > 0
                    ? `${((s.value / kpis.totalDemandes) * 100).toFixed(1)}%`
                    : '0%'}
                </td>
              </tr>
            ))}
            <tr style={{ borderTop: '2px solid #EDE9E4' }}>
              <td className="pt-3 text-[10px] font-semibold uppercase tracking-[1px] text-issatso-navy">
                Total
              </td>
              <td className="pt-3 text-right font-semibold text-issatso-navy">
                {kpis.totalDemandes}
              </td>
              <td className="pt-3 text-right font-semibold text-issatso-navy">100%</td>
            </tr>
          </tbody>
        </table>
      </Card>

    </div>
  );
};

export default DashboardPage;