import React, { useState, useEffect } from 'react';
import { FiFileText ,
  FiBook, FiAward, FiTrendingUp, FiDownload, 
  FiRefreshCw, FiCalendar, FiCheckCircle, FiXCircle,
  FiBarChart2, FiStar, FiClock
} from 'react-icons/fi';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/layout/PageHeader';
import KpiCard from '../../components/ui/KpiCard';
import Card from '../../components/ui/Card';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const EtudiantDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [resultats, setResultats] = useState(null);
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Récupérer les résultats de l'étudiant
      const resultatsRes = await api.get('/resultats/mes-resultats');
      setResultats(resultatsRes.data);
      
      // Récupérer les notes
      const notesRes = await api.get('/notes/mes-notes');
      setNotes(notesRes.data.notes || []);
    } catch (err) {
      console.error("Erreur chargement:", err);
      setError("Impossible de charger vos données");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <Spinner text="Chargement de votre espace..." />;

  // Extraire les données
  const inscription = resultats?.inscription || {};
  const parSemestre = resultats?.parSemestre || {};
  const resultatAnnuel = resultats?.resultatAnnuel || {};
  
  // Moyenne générale
  const moyenneGenerale = resultatAnnuel?.moyenne || 0;
  const valide = resultatAnnuel?.valide || false;
  const mention = resultatAnnuel?.mention || "";
  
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
    { name: "18-20", count: notes.filter(n => n.valeur >= 18).length, color: "#10B981" },
    { name: "16-18", count: notes.filter(n => n.valeur >= 16 && n.valeur < 18).length, color: "#3B82F6" },
    { name: "14-16", count: notes.filter(n => n.valeur >= 14 && n.valeur < 16).length, color: "#8B5CF6" },
    { name: "12-14", count: notes.filter(n => n.valeur >= 12 && n.valeur < 14).length, color: "#F59E0B" },
    { name: "10-12", count: notes.filter(n => n.valeur >= 10 && n.valeur < 12).length, color: "#F97316" },
    { name: "<10", count: notes.filter(n => n.valeur < 10).length, color: "#EF4444" },
  ].filter(item => item.count > 0);

  return (
    <div className="p-8 max-w-[1600px] mx-auto space-y-8">
      <PageHeader
        title="Mon Tableau de Bord"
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
        <KpiCard title="Statut" value={valide ? "Validé" : "Non validé"} icon={valide ? FiCheckCircle : FiXCircle} color={valide ? "green" : "red"} />
      </div>

      {/* Mention et progression */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-white to-blue-50/30">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-blue-100 text-blue-600 rounded-2xl">
              <FiStar size={32} />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Mention</p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">{mention || "En cours"}</h3>
              <p className="text-xs text-blue-600 font-medium mt-1 italic">Année universitaire 2024-2025</p>
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-white to-emerald-50/30">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl">
              <FiCalendar size={32} />
            </div>
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Progression</p>
              <h3 className="text-3xl font-black text-slate-900 mt-1">{tauxReussite}%</h3>
              <p className="text-xs text-emerald-600 font-medium mt-1 italic">Crédits acquis</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Résultats par semestre */}
      <div className="space-y-6">
        {Object.entries(parSemestre).map(([semestre, data]) => (
          <Card key={semestre} title={`Semestre ${semestre}`} subtitle={`Moyenne: ${data.moyenneSemestre || 0}/20`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left py-3 text-xs font-bold text-slate-400">UE / ECUE</th>
                    <th className="text-right py-3 text-xs font-bold text-slate-400">Crédits</th>
                    <th className="text-right py-3 text-xs font-bold text-slate-400">Moyenne</th>
                    <th className="text-left py-3 text-xs font-bold text-slate-400">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.ues?.map((ue, idx) => (
                    <React.Fragment key={idx}>
                      <tr className="bg-slate-50/50">
                        <td className="py-3 font-semibold text-slate-800">{ue.ue?.codeUE} - {ue.ue?.nom}</td>
                        <td className="py-3 text-right">{ue.ue?.credits || 0}</td>
                        <td className="py-3 text-right font-bold">{ue.moyenne || 0}/20</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                            ue.valide ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {ue.valide ? 'Validé' : 'Non validé'}
                          </span>
                        </td>
                      </tr>
                      {ue.ecues?.map((ecue, ecueIdx) => (
                        <tr key={`${idx}-${ecueIdx}`} className="hover:bg-slate-50">
                          <td className="py-2 pl-6 text-sm text-slate-500">
                            └ {ecue.ecue?.codeECUE} - {ecue.ecue?.nom}
                          </td>
                          <td className="py-2 text-right text-sm text-slate-500">-</td>
                          <td className="py-2 text-right text-sm">{ecue.moyenne || 0}/20</td>
                          <td className="py-2"></td>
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

      {/* Graphique de répartition des notes */}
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

      {/* Actions rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          icon={FiFileText}
          onClick={() => window.location.href = '/etudiant/mes-demandes'}
          className="py-4"
        >
          Faire une demande administrative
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

export default EtudiantDashboard;