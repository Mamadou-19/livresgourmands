// src/hooks/useOuvrages.js
import { useState, useEffect, useCallback } from 'react';
import { getOuvrages, getOuvrage } from '../services/api';

/**
 * Hook pour récupérer la liste des ouvrages avec filtres
 * @param {Object} filters - { categorie, search, page, limit }
 */
export function useOuvrages(filters = {}) {
  const [ouvrages, setOuvrages] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [total,    setTotal]    = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getOuvrages(filters);
      // L'API peut retourner { ouvrages, total } ou directement un tableau
      if (Array.isArray(data)) {
        setOuvrages(data);
        setTotal(data.length);
      } else {
        setOuvrages(data.ouvrages ?? data.data ?? []);
        setTotal(data.total ?? 0);
      }
    } catch (err) {
      setError(err.friendlyMessage || 'Impossible de charger les livres.');
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchData(); }, [fetchData]);

  return { ouvrages, loading, error, total, refetch: fetchData };
}

/**
 * Hook pour récupérer un ouvrage par ID
 */
export function useOuvrage(id) {
  const [ouvrage, setOuvrage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    getOuvrage(id)
      .then(({ data }) => setOuvrage(data))
      .catch((err) => setError(err.friendlyMessage || 'Livre introuvable.'))
      .finally(() => setLoading(false));
  }, [id]);

  return { ouvrage, loading, error };
}
