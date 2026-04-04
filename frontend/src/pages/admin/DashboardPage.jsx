import React from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  FiFileText, FiClock, FiCheckCircle, FiXCircle,
  FiUsers, FiTrendingUp, FiRefreshCw
} from 'react-icons/fi';
import useStats from '../../hooks/useStats';
import PageHeader from '../../components/layout/PageHeader';
import KpiCard from '../../components/ui/KpiCard';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';
import { labelStatut, labelType } from '../../utils/helpers';

const COLORS_STATUT = {
  en_attente: '#f59e0b',
  en_cours:   '#3b82f6',
  traitee:    '#10b981',
  refusee:    '#ef4444',
};
const COLORS_TYPE = ['#6366f1','#8b5cf6','#06b6d4','#f97316'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-secondary-200 rounded-lg px-3 py-2 shadow-md text-sm">
      <p className="font-medium text-secondary-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="text-xs">{p.name} : <strong>{p.value}</strong></p>
      ))}
    </div>
  );
};

const DashboardPage = () => {
  const { stats, loading, error } = useStats();

  if (loading) return <div className="p-8"><Spinner text="Chargement du dashboard..." /></div>;
  if (error)   return <div className="p-8 text-red-600">{error}</div>;
  if (!stats)  return null;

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

  const dataMois = (parMois || []).map(m => ({
    name:  m.label,
    Demandes: m.count,
  }));

  const dataUsers = (stats.utilisateurs?.parRole || []).map(r => ({
    name:  r.role.replace('_', ' '),
    value: r.count,
  }));

  return (
    <div className="p-8 space-y-6">
      <PageHeader
        title="Dashboard administrateur"
        subtitle="Statistiques en temps réel du système"
        action={
          <Button variant="secondary" size="sm" icon={FiRefreshCw} onClick={() => window.location.reload()}>
            Actualiser
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard title="Total demandes"  value={kpis.totalDemandes}  icon={FiFileText}    color="blue" />
        <KpiCard title="En attente"      value={kpis.enAttente}      icon={FiClock}       color="yellow" />
        <KpiCard title="En cours"        value={kpis.enCours}        icon={FiTrendingUp}  color="blue" />
        <KpiCard title="Traitées"        value={kpis.traitees}       icon={FiCheckCircle} color="green" />
        <KpiCard title="Refusées"        value={kpis.refusees}       icon={FiXCircle}     color="red" />
        <KpiCard title="Utilisateurs"    value={kpis.totalUsers}     icon={FiUsers}       color="purple" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <KpiCard
          title="Taux de traitement"
          value={`${kpis.tauxTraitement}%`}
          subtitle="demandes traitées ou refusées"
          icon={FiTrendingUp}
          color="green"
        />
        <KpiCard
          title="Délai moyen de traitement"
          value={tempsTraitement?.moyenneJours != null ? `${tempsTraitement.moyenneJours} jours` : '—'}
          subtitle={tempsTraitement?.total ? `Sur ${tempsTraitement.total} demandes traitées` : 'Pas encore de données'}
          icon={FiClock}
          color="blue"
        />
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <Card title="Répartition par statut">
          {dataStatut.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={dataStatut}
                  cx="50%" cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {dataStatut.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-secondary-400 py-8 text-center">Pas de données</p>}
        </Card>

        <Card title="Répartition par type de demande">
          {dataType.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={dataType}
                  cx="50%" cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {dataType.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-secondary-400 py-8 text-center">Pas de données</p>}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <Card title="Évolution mensuelle des demandes">
          {dataMois.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={dataMois} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="Demandes"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#3b82f6' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-secondary-400 py-8 text-center">Pas de données</p>}
        </Card>

        <Card title="Utilisateurs par rôle">
          {dataUsers.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={dataUsers} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" name="Utilisateurs" radius={[6, 6, 0, 0]}>
                  {dataUsers.map((_, i) => (
                    <Cell key={i} fill={COLORS_TYPE[i % COLORS_TYPE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-secondary-400 py-8 text-center">Pas de données</p>}
        </Card>
      </div>

      <Card title="Récapitulatif par statut">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary-100">
                <th className="text-left py-2 font-medium text-secondary-600">Statut</th>
                <th className="text-right py-2 font-medium text-secondary-600">Nombre</th>
                <th className="text-right py-2 font-medium text-secondary-600">Pourcentage</th>
              </tr>
            </thead>
            <tbody>
              {dataStatut.map((s, i) => (
                <tr key={i} className="border-b border-secondary-50 hover:bg-secondary-50/50">
                  <td className="py-3 flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.fill }} />
                    {s.name}
                  </td>
                  <td className="py-3 text-right font-medium">{s.value}</td>
                  <td className="py-3 text-right text-secondary-500">
                    {kpis.totalDemandes > 0
                      ? `${((s.value / kpis.totalDemandes) * 100).toFixed(1)}%`
                      : '0%'}
                  </td>
                </tr>
              ))}
              <tr className="bg-secondary-50">
                <td className="py-3 font-semibold">Total</td>
                <td className="py-3 text-right font-semibold">{kpis.totalDemandes}</td>
                <td className="py-3 text-right font-semibold">100%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;