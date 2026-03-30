import { useState, useEffect, useCallback } from 'react';
import { demandesService } from '../services/demandes.service';
import { extractError } from '../utils/helpers';

const useDemandes = (fetchFn, params = {}) => {
  const [demandes,    setDemandes]    = useState([]);
  const [total,       setTotal]       = useState(0);
  const [totalPages,  setTotalPages]  = useState(1);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await fetchFn(params);
      setDemandes(data.demandes || []);
      setTotal(data.total || data.count || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [fetchFn, JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { demandes, total, totalPages, loading, error, refetch: fetch };
};

export default useDemandes;