import type { ShopProductDetail } from '@real-barber/crm-client';
import { useCallback, useEffect, useState } from 'react';

import type { BranchInternalId } from '@/constants/crmBranchIds';
import { resolveCrmBranchId } from '@/constants/crmBranchIds';
import { ALL_BRANCH_INTERNAL_IDS } from '@/constants/branchContacts';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCrm } from '@/contexts/ShopCrmContext';
import { useShopCart } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { fetchBranches } from '@/lib/rbicek/crm/client';
import {
  BRANCH_PICKUP_FULFILLMENT_PENDING,
  cartLineNeedsBranchStock,
  computeCartBranchPickupFulfillment,
  type BranchPickupFulfillment,
  type PublicPickupBranchRef,
} from '@/utils/shopCartBranchPickupAvailability';
import { resolveBranchInternalKey } from '@/utils/shop/resolveBranchInternalKey';

type State = {
  loading: boolean;
  error: string | null;
  byInternalId: Record<BranchInternalId, BranchPickupFulfillment>;
  branches: PublicPickupBranchRef[];
};

const INITIAL_STATE: State = {
  loading: false,
  error: null,
  byInternalId: BRANCH_PICKUP_FULFILLMENT_PENDING,
  branches: [],
};

export function useShopCartBranchPickupAvailability(enabled: boolean) {
  const crm = useShopCrm();
  const { cart } = useShopCart();
  const { apiToken } = useAuth();
  const { locale } = useTranslation();
  const [state, setState] = useState<State>(INITIAL_STATE);

  const load = useCallback(async () => {
    if (!enabled || !cart?.lines?.length) {
      setState(INITIAL_STATE);
      return;
    }

    const stockLines = cart.lines.filter(cartLineNeedsBranchStock);
    const productIds = [...new Set(stockLines.map((line) => line.productId))];

    if (productIds.length === 0) {
      setState({
        loading: false,
        error: null,
        byInternalId: computeCartBranchPickupFulfillment(cart, {}, []),
        branches: [],
      });
      return;
    }

    setState((prev) => ({
      ...prev,
      loading: true,
      error: null,
      byInternalId: BRANCH_PICKUP_FULFILLMENT_PENDING,
    }));

    try {
      const publicBranches = (await fetchBranches(locale, apiToken)).map((b) => ({
        id: b.id,
        name: b.name,
      }));

      const productById: Record<string, ShopProductDetail> = {};
      await Promise.all(
        productIds.map(async (productId) => {
          const product = await crm.shop.getProduct(productId, 0);
          if (product) productById[productId] = product;
        })
      );

      const byInternalId = computeCartBranchPickupFulfillment(
        cart,
        productById,
        publicBranches
      );

      setState({
        loading: false,
        error: null,
        byInternalId,
        branches: publicBranches,
      });
    } catch {
      setState({
        loading: false,
        error: 'load_failed',
        byInternalId: BRANCH_PICKUP_FULFILLMENT_PENDING,
        branches: [],
      });
    }
  }, [apiToken, cart, crm.shop, enabled, locale]);

  useEffect(() => {
    void load();
  }, [load]);

  const isCrmBranchFulfillable = useCallback(
    (crmBranchId: string | null | undefined) => {
      if (!crmBranchId || state.error || state.loading) return false;
      const internal = resolveBranchInternalKey({ id: crmBranchId });
      if (!internal) return false;
      return state.byInternalId[internal]?.fulfillable ?? false;
    },
    [state.byInternalId, state.error, state.loading]
  );

  const branchListForUi = useCallback((): PublicPickupBranchRef[] => {
    if (state.branches.length > 0) return state.branches;
    return ALL_BRANCH_INTERNAL_IDS.map((internalId) => ({
      id: resolveCrmBranchId(internalId),
      name: internalId,
    }));
  }, [state.branches]);

  return {
    loading: state.loading,
    error: state.error,
    byInternalId: state.byInternalId,
    pickupBranches: branchListForUi(),
    reload: load,
    isCrmBranchFulfillable,
    getForInternal: (internalId: BranchInternalId) => state.byInternalId[internalId],
  };
}