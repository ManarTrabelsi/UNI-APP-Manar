import { useState, useEffect, useCallback } from 'react';
import { extractError } from '../utils/helpers';
import { actualitesService } from '../services/actualites.service';

const useActualites = (params = {}) => {
  const [actualites, setActualites] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const paramsKey = JSON.stringify(params);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await actualitesService.lister(params);
      setActualites(data.actualites || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => { fetch(); }, [fetch]);

  return { actualites, total, totalPages, loading, error, refetch: fetch };
};

export default useActualites;