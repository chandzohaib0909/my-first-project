import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

/** Fetches `path` with `params`; refetches when they change. */
export function useFetch(path, params, { enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const key = JSON.stringify([path, params]);
  const reqId = useRef(0);
  const lastKey = useRef(key);

  const run = useCallback(() => {
    if (!enabled || !path) return Promise.resolve();
    const id = ++reqId.current;
    // A different request (not a plain refetch): drop stale data so old content never shows
    if (lastKey.current !== key) {
      lastKey.current = key;
      setData(null);
    }
    setLoading(true);
    return api
      .get(path, params)
      .then((d) => {
        if (id === reqId.current) {
          setData(d);
          setError(null);
        }
      })
      .catch((e) => {
        if (id === reqId.current) setError(e);
      })
      .finally(() => {
        if (id === reqId.current) setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  useEffect(() => {
    run();
  }, [run]);

  return { data, error, loading, refetch: run, setData };
}

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | AURELIA` : 'AURELIA | Maison de Parfum';
  }, [title]);
}

export function useDebounced(value, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}
