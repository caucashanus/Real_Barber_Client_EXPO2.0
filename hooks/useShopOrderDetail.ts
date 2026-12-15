import type { ClientOrderSource } from '@real-barber/crm-client';
import { shopOrderCanPayOnline } from '@real-barber/domain';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';

import { useShopCrm } from '@/contexts/ShopCrmContext';
import {
  mapClientOrderToShopOrderDetail,
  type ShopOrderDetailUi,
} from '@/utils/shop/shopOrderDetailUi';
import { shopOrderDetailToRules } from '@/utils/shop/shopOrderDetailRules';

const UNPAID_ORDER_POLL_MS = 45_000;

function isUnpaidActiveOrder(order: ShopOrderDetailUi): boolean {
  return (
    order.paymentState === 'unpaid' &&
    order.fulfillmentStatus !== 'expired' &&
    order.fulfillmentStatus !== 'cancelled' &&
    order.fulfillmentStatus !== 'fulfilled'
  );
}

export function useShopOrderDetail(orderId: string, source: ClientOrderSource) {
  const crm = useShopCrm();
  const [order, setOrder] = useState<ShopOrderDetailUi | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState(false);

  const load = useCallback(
    async (opts?: { silent?: boolean }) => {
      const id = orderId.trim();
      if (!id) {
        setError(true);
        setOrder(null);
        if (!opts?.silent) setLoading(false);
        return;
      }
      if (!opts?.silent) {
        setLoading(true);
        setError(false);
      }
      try {
        const raw = await crm.clientOrders.getOrder(id, source);
        setOrder(mapClientOrderToShopOrderDetail(raw));
      } catch {
        setError(true);
        setOrder(null);
      } finally {
        if (!opts?.silent) setLoading(false);
      }
    },
    [crm.clientOrders, orderId, source]
  );

  useEffect(() => {
    void load();
  }, [load]);

  const orderRef = useRef(order);
  orderRef.current = order;

  useEffect(() => {
    const current = orderRef.current;
    if (!current || !isUnpaidActiveOrder(current)) return;
    const timer = setInterval(() => {
      void load({ silent: true });
    }, UNPAID_ORDER_POLL_MS);
    return () => clearInterval(timer);
  }, [load, order?.id, order?.paymentState, order?.fulfillmentStatus]);

  const canPayOnline = order ? shopOrderCanPayOnline(shopOrderDetailToRules(order)) : false;
  const canPay =
    Boolean(order) &&
    (order!.allowedActions.includes('pay') || canPayOnline);

  const payOnline = useCallback(async () => {
    if (!orderId.trim()) return;
    setPayError(false);
    setPaying(true);
    try {
      const pay = await crm.commerce.payOrder(orderId.trim());
      if (pay.redirectUrl?.trim()) {
        await Linking.openURL(pay.redirectUrl);
      } else {
        setPayError(true);
      }
    } catch {
      setPayError(true);
    } finally {
      setPaying(false);
    }
  }, [crm.commerce, orderId]);

  return {
    order,
    loading,
    error,
    paying,
    payError,
    canPay,
    payOnline,
    reload: load,
  };
}