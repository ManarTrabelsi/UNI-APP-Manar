import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiBook, FiTrendingUp, FiRefreshCw, FiDownload,
  FiAward, FiStar, FiBarChart2, FiCheckCircle, FiXCircle
} from 'react-icons/fi';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/layout/PageHeader';
import Card from '../../components/ui/Card';
import KpiCard from '../../components/ui/KpiCard';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const MesNotesPage = () => {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [resultats, setResultats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Récupérer les notes détaillées
      const notesRes = await api.get('/notes/mes-notes');
      setNotes(notesRes.data.notes || []);
      
      // Récupérer les résultats (moyennes par ECUE/UE)
      const resultatsRes = await api.get('/resultats/mes-resultats');
      setResultats(resultatsRes.data);
    } catch (err) {
      console.error("Erreur chargement:", err);
      setError("Impossible de charger vos notes");
      toast.error("Erreur lors du chargement des notes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <Spinner text="Chargement de vos notes..." />;

  if (error) return (
    <div className="p-8">
      <div className="p-6 bg-red-50 border border-red-100 rounded-xl">
        <p className="text-red-600 font-medium">{error}</p>
        <Button onClick={fetchData} className="mt-4">Réessayer</Button>
      </div>
    </div>
  );

  // Extraire les données
  const inscription = resultats?.inscription || {};
  const parSemestre = resultats?.parSemestre || {};
  const resultatAnnuel = resultats?.resultatAnnuel || {};
  
  const moyenneGenerale = resultatAnnuel?.moyenne || 0;
  const valide = resultatAnnuel?.valide || false;
  const mention = resultatAnnuel?.mention || "";
  
  // Calculer les statistiques des notes
  const toutesNotes = [];
  for (const semestre of Object.values(parSemestre)) {
    for (const ue of semestre.ues || []) {
      for (const ecue of ue.ecues || []) {
        if (ecue.moyenne && ecue.moyenne > 0) {
          toutesNotes.push({
            nom: ecue.ecue?.nom || 'ECUE',
            code: ecue.ecue?.codeECUE || '',
            moyenne: ecue.moyenne,
            valide: ecue.moyenne >= 10,
            semestre: ue.ue?.semestre || 'S1'
          });
        }
      }
    }
  }
  
  // Compter les crédits validés
  let creditsValides = 0;
  let creditsTotal = 0;
  for (const semestre of Object.values(parSemestre)) {
    for (const ue of semestre.ues || []) {
      creditsTotal += ue.ue?.credits || 0;
      if (ue.valide) creditsValides += ue.ue?.credits || 0;
    }
  }
  
  const tauxReussite = creditsTotal > 0 ? (creditsValides / creditsTotal * 100).toFixed(1) : 0;
  
  // Données pour le graphique de répartition des notes
  const repartitionNotes = [
    { name: "18-20", count: toutesNotes.filter(n => n.moyenne >= 18).length, color: "#10B981" },
    { name: "16-18", count: toutesNotes.filter(n => n.moyenne >= 16 && n.moyenne < 18).length, color: "#3B82F6" },
    { name: "14-16", count: toutesNotes.filter(n => n.moyenne >= 14 && n.moyenne < 16).length, color: "#8B5CF6" },
    { name: "12-14", count: toutesNotes.filter(n => n.moyenne >= 12 && n.moyenne < 14).length, color: "#F59E0B" },
    { name: "10-12", count: toutesNotes.filter(n => n.moyenne >= 10 && n.moyenne < 12).length, color: "#F97316" },
    { name: "<10", count: toutesNotes.filter(n => n.moyenne < 10).length, color: "#EF4444" },
  ].filter(item => item.count > 0);

  // Données pour le graphique de réussite par UE
  const reussiteParUE = [];
  for (const semestre of Object.values(parSemestre)) {
    for (const ue of semestre.ues || []) {
      if (ue.moyenne && ue.moyenne > 0) {
        reussiteParUE.push({
          name: ue.ue?.codeUE || 'UE',
          moyenne: ue.moyenne,
          valide: ue.valide
        });
      }
    }
  }

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-8">
      <PageHeader
        title="Mes Notes"
        subtitle={`${user?.prenom} ${user?.nom} • ${inscription?.niveau || "CP1"} • ${inscription?.filiere || "Informatique"}`}
        action={
          <Button variant="secondary" icon={FiRefreshCw} onClick={fetchData}>
            Actualiser
          </Button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Moyenne générale" value={`${moyenneGenerale}/20`} icon={FiTrendingUp} color="blue" />
        <KpiCard title="Crédits validés" value={`${creditsValides}/${creditsTotal}`} icon={FiAward} color="green" />
        <KpiCard title="Taux de réussite" value={`${tauxReussite}%`} icon={FiBarChart2} color="purple" />
        <KpiCard title="Mention" value={mention || "En cours"} icon={FiStar} color={valide ? "green" : "yellow"} />
      </div>

      {/* Résultats par semestre */}
      {Object.keys(parSemestre).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(parSemestre).map(([semestre, data]) => (
            <Card key={semestre} title={`Semestre ${semestre}`} subtitle={`Moyenne: ${data.moyenneSemestre || 0}/20`}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">UE / ECUE</th>
                      <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Crédits</th>
                      <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Moyenne</th>
                      <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {data.ues?.map((ue, idx) => (
                      <React.Fragment key={idx}>
                        <tr className="bg-slate-50/50">
                          <td className="py-3 px-4 font-semibold text-slate-800">
                            {ue.ue?.codeUE} - {ue.ue?.nom}
                          </td>
                          <td className="py-3 px-4 text-center">{ue.ue?.credits || 0}</td>
                          <td className="py-3 px-4 text-center font-bold">{ue.moyenne || 0}/20</td>
                          <td className="py-3 px-4 text-center">
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                              ue.valide ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {ue.valide ? 'Validé' : 'Non validé'}
                            </span>
                          </td>
                        </tr>
                        {ue.ecues?.map((ecue, ecueIdx) => (
                          <tr key={`${idx}-${ecueIdx}`} className="hover:bg-slate-50">
                            <td className="py-2 pl-8 text-sm text-slate-500">
                              └ {ecue.ecue?.codeECUE} - {ecue.ecue?.nom}
                            </td>
                            <td className="py-2 text-center text-sm text-slate-400">-</td>
                            <td className="py-2 text-center text-sm font-medium">
                              <span className={ecue.moyenne >= 10 ? 'text-green-600' : 'text-red-600'}>
                                {ecue.moyenne || 0}/20
                              </span>
                            </td>
                            <td className="py-2 text-center">
                              {ecue.moyenne >= 10 ? (
                                <FiCheckCircle className="inline text-green-500" size={16} />
                              ) : (
                                <FiXCircle className="inline text-red-500" size={16} />
                              )}
                            </td>
                          </tr>
                        ))}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card title="Mes résultats">
          <div className="py-12 text-center text-slate-400">
            <FiBook className="mx-auto mb-3" size={48} />
            <p>Aucune note disponible pour le moment</p>
            <p className="text-sm mt-2">Les notes seront publiées par vos enseignants</p>
          </div>
        </Card>
      )}

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Répartition de mes notes" subtitle="Distribution par tranche">
          {repartitionNotes.length === 0 ? (
            <div className="h-80 flex items-center justify-center text-slate-400">
              Aucune note disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={repartitionNotes}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {repartitionNotes.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Performance par UE" subtitle="Moyennes par unité d'enseignement">
          {reussiteParUE.length === 0 ? (
            <div className="h-80 flex items-center justify-center text-slate-400">
              Aucune donnée disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reussiteParUE} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[0, 20]} />
                <YAxis type="category" dataKey="name" width={80} />
                <Tooltip />
                <Bar dataKey="moyenne" fill="#3B82F6" radius={[0, 8, 8, 0]}>
                  {reussiteParUE.map((entry, index) => (
                    <Cell key={index} fill={entry.valide ? "#10B981" : "#EF4444"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Button 
          variant="primary" 
          icon={FiDownload}
          onClick={() => window.open('/api/pdf/mon-releve?anneeUniversitaire=2024-2025', '_blank')}
          className="py-4"
        >
          Télécharger mon relevé de notes
        </Button>
        <Button 
          variant="secondary" 
          icon={FiBook}
          onClick={() => window.location.href = '/cours'}
          className="py-4"
        >
          Accéder aux cours en ligne
        </Button>
      </div>
    </div>
  );
};

export default MesNotesPage;