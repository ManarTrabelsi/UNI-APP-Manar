import { useState, useEffect, useCallback } from 'react';
import { notesService } from '../services/notes.service';

const useNotes = (params = {}) => {
  const [notes, setNotes] = useState([]);
  const [moyenne, setMoyenne] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await notesService.mesNotes(params);
      setNotes(data.notes || []);
      setMoyenne(data.moyenne);
    } catch (err) {
      setError("Impossible de charger vos notes");
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => { fetch(); }, [fetch]);

  return { notes, moyenne, loading, error, refetch: fetch };
};

export default useNotes;