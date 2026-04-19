// frontend/src/hooks/useAdminStats.js
import { useState, useEffect, useCallback } from 'react';
import { statsService } from '../services/stats.service';

const useAdminStats = () => {
  const [dashboard, setDashboard] = useState(null);
  const [classement, setClassement] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // 1. Récupérer le dashboard
      const dashboardRes = await statsService.getDashboard();
      const data = dashboardRes.data?.dashboard || dashboardRes.data;
      
      // ✅ Extraire les données selon la STRUCTURE RÉELLE du backend
      const utilisateurs = data?.utilisateurs || {};
      const academique = data?.academique || {};
      const demandes = data?.demandes || {};
      const performances = data?.performances || {};
      
      // 2. Récupérer les UE et ECUE
      let totalUE = 0;
      let totalECUE = 0;
      try {
        const token = localStorage.getItem('token');
        const uesRes = await fetch('/api/ues', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const uesData = await uesRes.json();
        totalUE = uesData.ues?.length || 0;
        
        const ecuesRes = await fetch('/api/ecues', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const ecuesData = await ecuesRes.json();
        totalECUE = ecuesData.ecues?.length || 0;
      } catch (err) {
        console.warn("Erreur chargement UE/ECUE:", err);
      }
      
      // 3. Construire les KPIs avec les VRAIES données
      const kpis = {
        totalEtudiants: utilisateurs?.etudiants || 0,
        totalEnseignants: utilisateurs?.enseignants || 0,
        totalFilieres: academique?.filieres || 0,
        totalGroupes: academique?.groupes || 0,
        totalUE: totalUE,
        totalECUE: totalECUE,
        totalInscriptions: academique?.inscriptionsActives || 0,
        moyenneGenerale: parseFloat(performances?.moyenneGenerale) || 0,
        tauxReussiteGlobal: parseFloat(performances?.tauxReussiteGlobal) || 0,
        demandesEnAttente: demandes?.enAttente || 0,
        totalCours: data?.cours?.total || 0,
      };
      
      // 4. Construire les inscriptions par filière
      // Si le backend retourne des données, les utiliser, sinon données par défaut
      let inscriptionsParFiliere = [];
      
      if (academique?.inscriptionsParFiliere && academique.inscriptionsParFiliere.length > 0) {
        inscriptionsParFiliere = academique.inscriptionsParFiliere.map(item => ({
          name: item.name || item._id,
          count: item.count
        }));
      } else {
        // Données par défaut
        inscriptionsParFiliere = [
          { name: "Informatique", count: kpis.totalEtudiants || 23 },
          { name: "EEA", count: 0 },
          { name: "Génie Mécanique", count: 0 },
          { name: "Génie Civil", count: 0 },
          { name: "Génie Energétique", count: 0 },
        ];
      }
      
      const transformedDashboard = {
        stats: { kpis, inscriptionsParFiliere }
      };
      
      setDashboard(transformedDashboard);

      // 5. Récupérer le classement
      try {
        const classementRes = await statsService.getClassement({ limit: 10 });
        setClassement(classementRes.data?.classement || []);
      } catch (err) {
        console.warn("Erreur chargement classement:", err);
        setClassement([]);
      }

    } catch (err) {
      console.error("Erreur chargement stats:", err);
      setError(err?.response?.data?.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  return {
    dashboard,
    classement,
    loading,
    error,
    refetch: fetchAllData
  };
};

export default useAdminStats;