import { useState, useEffect } from 'react';
import { statsService } from '../services/stats.service';

const useStats = () => {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [resume, parStatut, parType, parMois, utilisateurs, tempsTraitement] = await Promise.all([
          statsService.resume(),
          statsService.parStatut(),
          statsService.parType(),
          statsService.parMois(),
          statsService.utilisateurs(),
          statsService.tempsTraitement(),
        ]);
        setStats({
          kpis:            resume.data.kpis,
          parStatut:       parStatut.data.stats,
          parType:         parType.data.stats,
          parMois:         parMois.data.stats,
          utilisateurs:    utilisateurs.data,
          tempsTraitement: tempsTraitement.data.data,
        });
      } catch (err) {
        setError('Erreur lors du chargement des statistiques');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return { stats, loading, error };
};

export default useStats;