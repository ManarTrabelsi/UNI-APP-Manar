import React from 'react';
import { FiFileText, FiClock, FiCheckCircle, FiXCircle, FiUsers, FiTrendingUp } from 'react-icons/fi';
import useStats from '../../hooks/useStats';
import PageHeader from '../../components/layout/PageHeader';
import KpiCard from '../../components/ui/KpiCard';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import { labelType, labelStatut } from '../../utils/helpers';

const COLORS_STATUT = { en_attente: '#f59e0b', en_cours: '#3b82f6', traitee: '#10b981', refusee: '#ef4444' };
const COLORS_TYPE   = ['#6366f1','#8b5cf6','#06b6d4','#f59e0b'];

const BarChart = ({ data, colorMap, labelFn }) => {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="space-y-3">
      {data.map((item, i) => (
        <div key={item.statut || item.type || item.label || i}>
          <div className="flex justify-between text-xs text-secondary-500 mb-1">
            <span>{labelFn(item.statut || item.type || item.label)}</span>
            <span className="font-medium text-secondary-700">{item.count}</span>
          </div>
          <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${(item.count / max) * 100}%`, backgroundColor: colorMap ? colorMap[item.statut || item.type] : COLORS_TYPE[i % COLORS_TYPE.length] }} />
          </div>
        </div>
      ))}
    </div>
  );
};

const DashboardPage = () => {
  const { stats, loading, error } = useStats();

  if (loading) return <div className="p-8"><Spinner text="Chargement du dashboard..." /></div>;
  if (error)   return <div className="p-8"><p className="text-red-600">{error}</p></div>;
  if (!stats)  return null;

  const { kpis, parStatut, parType, parMois, tempsTraitement } = stats;

  return (
    <div className="p-8 space-y-6">
      <PageHeader title="Dashboard administrateur" subtitle="Vue d'ensemble du système" />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard title="Total demandes"     value={kpis.totalDemandes}    icon={FiFileText}    color="blue" />
        <KpiCard title="En attente"          value={kpis.enAttente}        icon={FiClock}       color="yellow" />
        <KpiCard title="En cours"            value={kpis.enCours}          icon={FiTrendingUp}  color="blue" />
        <KpiCard title="Traitées"            value={kpis.traitees}         icon={FiCheckCircle} color="green" />
        <KpiCard title="Refusées"            value={kpis.refusees}         icon={FiXCircle}     color="red" />
        <KpiCard title="Utilisateurs"        value={kpis.totalUsers}       icon={FiUsers}       color="purple" />
      </div>

      {/* Taux + temps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <KpiCard title="Taux de traitement" value={`${kpis.tauxTraitement}%`}
          subtitle="demandes traitées ou refusées" icon={FiTrendingUp} color="green" />
        <KpiCard title="Délai moyen de traitement"
          value={tempsTraitement?.moyenneJours != null ? `${tempsTraitement.moyenneJours}j` : '—'}
          subtitle={`Min ${tempsTraitement?.minHeures ?? 0}h — Max ${tempsTraitement?.maxHeures ?? 0}h`}
          icon={FiClock} color="blue" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Répartition par statut">
          {parStatut?.length > 0
            ? <BarChart data={parStatut} colorMap={COLORS_STATUT} labelFn={labelStatut} />
            : <p className="text-sm text-secondary-400">Pas de données</p>}
        </Card>

        <Card title="Répartition par type">
          {parType?.length > 0
            ? <BarChart data={parType} labelFn={labelType} />
            : <p className="text-sm text-secondary-400">Pas de données</p>}
        </Card>
      </div>

      {/* Évolution mensuelle */}
      <Card title="Évolution mensuelle des demandes">
        {parMois?.length > 0 ? (
          <div className="flex items-end gap-2 h-40 mt-4">
            {parMois.map((m, i) => {
              const maxCount = Math.max(...parMois.map((x) => x.count), 1);
              const pct = (m.count / maxCount) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-secondary-500 font-medium">{m.count}</span>
                  <div className="w-full bg-primary-100 rounded-t transition-all duration-500"
                    style={{ height: `${pct}%`, minHeight: '4px', backgroundColor: '#3b82f6', opacity: 0.7 + (i * 0.02) }} />
                  <span className="text-xs text-secondary-400 rotate-45 origin-left truncate w-8">{m.label}</span>
                </div>
              );
            })}
          </div>
        ) : <p className="text-sm text-secondary-400">Pas de données</p>}
      </Card>

      {/* Répartition utilisateurs */}
      <Card title="Utilisateurs par rôle">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2">
          {stats.utilisateurs?.parRole?.map((r) => (
            <div key={r.role} className="text-center p-3 bg-secondary-50 rounded-lg">
              <p className="text-2xl font-bold text-secondary-900">{r.count}</p>
              <p className="text-xs text-secondary-500 capitalize mt-1">{r.role.replace('_', ' ')}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;