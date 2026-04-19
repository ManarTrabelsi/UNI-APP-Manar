// frontend/src/pages/admin/AdminDashboard.jsx
import React from 'react';
import {
  FiUsers, FiBookOpen, FiGrid, FiTrendingUp,
  FiAward, FiRefreshCw, FiUserCheck, FiFileText, FiClock
} from 'react-icons/fi';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useAdminStats from '../../hooks/useAdminStats';
import PageHeader from '../../components/layout/PageHeader';
import KpiCard from '../../components/ui/KpiCard';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const AdminDashboard = () => {
  const { dashboard, classement, loading, error, refetch } = useAdminStats();

  if (loading) return <Spinner text="Chargement du tableau de bord..." />;
  
  if (error) return (
    <div className="m-8 p-6 bg-red-50 border border-red-100 rounded-xl">
      <p className="text-red-600 font-medium">Erreur: {error}</p>
      <Button onClick={refetch} className="mt-4">Réessayer</Button>
    </div>
  );

  const stats = dashboard?.stats || {};
  const kpis = stats?.kpis || {};
  
  const inscriptionsParFiliere = stats?.inscriptionsParFiliere || [];
  
  // Données pour le graphique de réussite
  const tauxReussite = kpis?.tauxReussiteGlobal || 0;
  const dataReussite = [
    { name: 'Validé', value: tauxReussite },
    { name: 'Non validé', value: 100 - tauxReussite },
  ];

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-8">
      <PageHeader
        title="Tableau de Bord Administrateur"
        subtitle="Vue d'ensemble de l'établissement"
        action={
          <Button variant="secondary" icon={FiRefreshCw} onClick={refetch}>
            Actualiser
          </Button>
        }
      />

      {/* Row 1 - KPIs Principaux */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Étudiants" value={kpis?.totalEtudiants || 0} icon={FiUsers} color="blue" />
        <KpiCard title="Enseignants" value={kpis?.totalEnseignants || 0} icon={FiUserCheck} color="green" />
        <KpiCard title="Filières" value={kpis?.totalFilieres || 0} icon={FiGrid} color="purple" />
        <KpiCard title="Groupes" value={kpis?.totalGroupes || 0} icon={FiGrid} color="yellow" />
      </div>

      {/* Row 2 - KPIs Secondaires */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="UE" value={kpis?.totalUE || 0} icon={FiBookOpen} color="blue" />
        <KpiCard title="ECUE" value={kpis?.totalECUE || 0} icon={FiBookOpen} color="green" />
        <KpiCard title="Inscriptions" value={kpis?.totalInscriptions || 0} icon={FiFileText} color="purple" />
        <KpiCard title="Moyenne générale" value={`${kpis?.moyenneGenerale || 0}/20`} icon={FiTrendingUp} color="yellow" />
      </div>

      {/* Row 3 - Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Inscriptions par filière" subtitle="Répartition des étudiants">
          {inscriptionsParFiliere.length === 0 ? (
            <div className="h-80 flex items-center justify-center text-slate-400">
              Aucune inscription pour le moment
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={inscriptionsParFiliere}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Taux de réussite global" subtitle="Validation annuelle">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie 
                data={dataReussite} 
                dataKey="value" 
                nameKey="name" 
                cx="50%" 
                cy="50%" 
                outerRadius={100} 
                label
              >
                {dataReussite.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Row 4 - Classement */}
      <Card title="Top 10 des étudiants" subtitle="Meilleures moyennes générales">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Rang</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Étudiant</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Filière</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Niveau</th>
                <th className="text-right py-3 px-4 text-xs font-bold text-slate-400">Moyenne</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Mention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {classement.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-400">
                    Aucune donnée disponible
                  </td>
                </tr>
              ) : (
                classement.map((student, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">#{student.rang}</td>
                    <td className="py-3 px-4">{student.etudiant?.prenom} {student.etudiant?.nom}</td>
                    <td className="py-3 px-4">{student.filiere}</td>
                    <td className="py-3 px-4">{student.niveau}</td>
                    <td className="py-3 px-4 text-right font-bold">{student.moyenne}/20</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        student.mention === 'Très Bien' ? 'bg-purple-100 text-purple-700' :
                        student.mention === 'Bien' ? 'bg-blue-100 text-blue-700' :
                        student.mention === 'Assez Bien' ? 'bg-green-100 text-green-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {student.mention || 'Passable'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboard;