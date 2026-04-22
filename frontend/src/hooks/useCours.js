import { useState, useEffect, useCallback } from 'react';
import { extractError } from '../utils/helpers';
import { coursService } from '../services/cours.service';

const useCours = (isTeacherView = false, params = {}) => {
  const [cours, setCours] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const paramsKey = JSON.stringify(params);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      // Si c'est un enseignant, on appelle mesCours, sinon lister (pour étudiants)
      const fetchFn = isTeacherView ? coursService.mesCours : coursService.lister;
      const { data } = await fetchFn(params);
      setCours(data.cours || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [paramsKey, isTeacherView]);

  useEffect(() => { fetch(); }, [fetch]);

  return { cours, total, loading, error, refetch: fetch };
};

export default useCours;