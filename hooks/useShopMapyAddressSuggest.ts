import { useEffect, useRef, useState } from 'react';

import { fetchMapySuggest } from '@/api/fetchMapySuggest';
import type { MapySuggestItem } from '@/utils/mapy/mapySuggestTypes';

const DEBOUNCE_MS = 320;

type Options = {
  query: string;
  locale: string;
  enabled: boolean;
};

export function useShopMapyAddressSuggest({ query, locale, enabled }: Options) {
  const [items, setItems] = useState<MapySuggestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (!enabled) {
      setItems([]);
      setLoading(false);
      setError(null);
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setItems([]);
      setLoading(false);
      setError(null);
      return;
    }

    const timer = setTimeout(() => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      setError(null);
      void fetchMapySuggest(trimmed, locale)
        .then((next) => {
          if (requestId !== requestIdRef.current) return;
          setItems(next);
        })
        .catch(() => {
          if (requestId !== requestIdRef.current) return;
          setItems([]);
          setError('mapy_suggest_failed');
        })
        .finally(() => {
          if (requestId !== requestIdRef.current) return;
          setLoading(false);
        });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [enabled, locale, query]);

  return { items, loading, error };
}