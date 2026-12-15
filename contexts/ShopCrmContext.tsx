import { createCrmClient, crmOriginsFromHost, type CrmClient } from '@real-barber/crm-client';
import React, { createContext, useContext, useMemo } from 'react';

import { CRM_BASE } from '@/api/http';
import { notifyUnauthorized } from '@/api/session';
import { useAuth } from '@/contexts/AuthContext';

const ShopCrmContext = createContext<CrmClient | null>(null);

export function ShopCrmProvider({ children }: { children: React.ReactNode }) {
  const { apiToken } = useAuth();

  const crm = useMemo(
    () =>
      createCrmClient({
        ...crmOriginsFromHost(CRM_BASE),
        getAccessToken: () => apiToken,
        onUnauthorized: () => notifyUnauthorized(),
      }),
    [apiToken]
  );

  return <ShopCrmContext.Provider value={crm}>{children}</ShopCrmContext.Provider>;
}

export function useShopCrm(): CrmClient {
  const crm = useContext(ShopCrmContext);
  if (!crm) {
    throw new Error('useShopCrm: missing ShopCrmProvider');
  }
  return crm;
}