import type { CrmClient, ShopCart, ShopCartResponse } from '@real-barber/crm-client';
import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import ShopCartReturnTracker from '@/components/shop/ShopCartReturnTracker';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCrm } from '@/contexts/ShopCrmContext';
import { shouldStaleRefresh } from '@/utils/staleRefresh';

const CART_STALE_MS = 45_000;

export type ShopCartContextValue = {
  crm: CrmClient;
  cart: ShopCart | null;
  loading: boolean;
  error: string | null;
  refresh: (options?: { force?: boolean }) => Promise<void>;
  setCartFromResponse: (res: ShopCartResponse) => void;
};

export const ShopCartContext = createContext<ShopCartContextValue | null>(null);

export function ShopCartProvider({ children }: { children: React.ReactNode }) {
  const { apiToken } = useAuth();
  const crm = useShopCrm();
  const [cart, setCart] = useState<ShopCart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastFetchedAtRef = useRef(0);
  const inflightRef = useRef<Promise<void> | null>(null);

  const setCartFromResponse = useCallback((res: ShopCartResponse) => {
    setCart(res.cart);
    lastFetchedAtRef.current = Date.now();
    setError(null);
  }, []);

  const refresh = useCallback(
    async (options?: { force?: boolean }) => {
      if (!apiToken) {
        setCart(null);
        lastFetchedAtRef.current = 0;
        setError(null);
        return;
      }

      const isStale = shouldStaleRefresh(lastFetchedAtRef.current, {
        force: options?.force,
        staleMs: CART_STALE_MS,
      });
      if (!isStale) return;

      if (inflightRef.current) return inflightRef.current;

      setLoading(true);
      inflightRef.current = (async () => {
        try {
          const res = await crm.shop.getCart();
          setCartFromResponse(res);
        } catch (e) {
          setError(e instanceof Error ? e.message : 'cart_load_failed');
          if (options?.force && lastFetchedAtRef.current === 0) setCart(null);
        } finally {
          setLoading(false);
          inflightRef.current = null;
        }
      })();

      return inflightRef.current;
    },
    [apiToken, crm.shop, setCartFromResponse]
  );

  useEffect(() => {
    void refresh({ force: true });
  }, [apiToken, refresh]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const value = useMemo(
    () => ({
      crm,
      cart,
      loading,
      error,
      refresh,
      setCartFromResponse,
    }),
    [cart, crm, error, loading, refresh, setCartFromResponse]
  );

  return (
    <ShopCartContext.Provider value={value}>
      <ShopCartReturnTracker />
      {children}
    </ShopCartContext.Provider>
  );
}