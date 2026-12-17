import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, DeviceEventEmitter } from 'react-native';

import {
  fetchClientAppV1CommerceNav,
  type ClientAppV1CommerceNav,
} from '@/api/clientAppV1CommerceNav';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCrm } from '@/contexts/ShopCrmContext';
import { COMMERCE_NAV_REFRESH_EVENT } from '@/utils/commerceNavBadge';
import { shouldStaleRefresh } from '@/utils/staleRefresh';

const STALE_MS = 60_000;

type CommerceNavBadgeContextValue = ClientAppV1CommerceNav & {
  refresh: (options?: { force?: boolean }) => Promise<void>;
};

const defaultValue: CommerceNavBadgeContextValue = {
  hasPurchases: false,
  activeOrdersCount: 0,
  refresh: async () => {},
};

const CommerceNavBadgeContext = createContext<CommerceNavBadgeContextValue>(defaultValue);

async function fallbackHasPurchasesFromOrders(
  listOrders: () => Promise<{ pagination?: { total?: number } }>
): Promise<boolean> {
  try {
    const res = await listOrders();
    const total = res.pagination?.total;
    return typeof total === 'number' && total > 0;
  } catch {
    return false;
  }
}

export function CommerceNavBadgeProvider({ children }: { children: React.ReactNode }) {
  const { apiToken } = useAuth();
  const crm = useShopCrm();
  const [state, setState] = useState<ClientAppV1CommerceNav>({
    hasPurchases: false,
    activeOrdersCount: 0,
  });
  const fetchedAtRef = useRef(0);
  const inflightRef = useRef<Promise<void> | null>(null);

  const clear = useCallback(() => {
    setState({ hasPurchases: false, activeOrdersCount: 0 });
    fetchedAtRef.current = 0;
  }, []);

  const refresh = useCallback(
    async (options?: { force?: boolean }) => {
      if (!apiToken) {
        clear();
        return;
      }

      const isStale = shouldStaleRefresh(fetchedAtRef.current, {
        force: options?.force,
        staleMs: STALE_MS,
      });
      if (!isStale) return;

      if (inflightRef.current) return inflightRef.current;

      inflightRef.current = (async () => {
        try {
          const commerce = await fetchClientAppV1CommerceNav(apiToken);
          if (commerce) {
            setState(commerce);
          } else {
            const hasPurchases = await fallbackHasPurchasesFromOrders(() =>
              crm.clientOrders.listOrders({ limit: 1, offset: 0 })
            );
            setState({ hasPurchases, activeOrdersCount: 0 });
          }
          fetchedAtRef.current = Date.now();
        } catch {
          if (options?.force && fetchedAtRef.current === 0) clear();
        } finally {
          inflightRef.current = null;
        }
      })();

      return inflightRef.current;
    },
    [apiToken, clear, crm.clientOrders]
  );

  useEffect(() => {
    void refresh({ force: true });
  }, [apiToken, refresh]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') void refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(COMMERCE_NAV_REFRESH_EVENT, () => {
      void refresh({ force: true });
    });
    return () => sub.remove();
  }, [refresh]);

  const value = useMemo(
    () => ({
      ...state,
      refresh,
    }),
    [refresh, state]
  );

  return (
    <CommerceNavBadgeContext.Provider value={value}>{children}</CommerceNavBadgeContext.Provider>
  );
}

export function useCommerceNavBadge(): CommerceNavBadgeContextValue {
  return useContext(CommerceNavBadgeContext);
}