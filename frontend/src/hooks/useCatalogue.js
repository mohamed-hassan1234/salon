import { useState, useEffect } from 'react';
import { getServices, getCategories } from '../api/client';
import { toUiService, registerDynamicCategories } from '../data/services';

// Fetches the live catalogue (categories + services) once and maps it to the
// flat UI shape. Shared across Home/Services/Shop so each page doesn't repeat
// the same fetch/loading/error boilerplate.
export const useCatalogue = () => {
  const [allServices, setAllServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getCategories()
      .then(cats => { if (!cancelled) registerDynamicCategories(cats); })
      .catch(() => {})
      .then(() => getServices())
      .then(docs => { if (!cancelled) { setAllServices(docs.map(toUiService)); setLoadError(''); } })
      .catch(err => { if (!cancelled) setLoadError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return { allServices, loading, loadError };
};
