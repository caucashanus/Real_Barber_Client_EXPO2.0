import type { ClientOrderListItem } from '@real-barber/crm-client';
import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';

import { useShopCrm } from '@/contexts/ShopCrmContext';

export type ShopMyOrdersFilter = 'all' | 'unpaid';

const LIST_LIMIT = 50;

export function useShopMyOrders(filter: ShopMyOrdersFilter, enabled: boolean) {
  const crm = useShopCrm();
  const [items, setItems] = useState<ClientOrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState(false);

  const load = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      setItems([]);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const res = await crm.clientOrders.listOrders({
        limit: LIST_LIMIT,
        offset: 0,
        ...(filter === 'unpaid' ? { paymentState: 'unpaid' } : {}),
      });
      setItems(res.items);
    } catch {
      setError(true);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [crm.clientOrders, enabled, filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const payOrder = useCallback(
    async (orderId: string) => {
      const id = orderId.trim();
      if (!id) return;
      setPaymentError(false);
      setPayingOrderId(id);
      try {
        const pay = await crm.commerce.payOrder(id);
        if (pay.redirectUrl?.trim()) {
          await Linking.openURL(pay.redirectUrl);
        } else {
          setPaymentError(true);
        }
      } catch {
        setPaymentError(true);
      } finally {
        setPayingOrderId(null);
      }
    },
    [crm.commerce]
  );

  return {
    items,
    loading,
    error,
    reload: load,
    payingOrderId,
    paymentError,
    clearPaymentError: () => setPaymentError(false),
    payOrder,
  };
}