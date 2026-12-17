import type {
  ShopCheckoutOrderResponse,
  ShopCheckoutPreview,
  ShopFulfillmentMode,
  ShopShippingAddress,
} from '@real-barber/crm-client';
import { shopOrderSkipsShippingStep } from '@real-barber/domain';
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';

import { useShopCrm } from '@/contexts/ShopCrmContext';
import { useShopCart } from '@/hooks/useShopCart';
import {
  buildShopCreateCheckoutOrderBody,
  type ShopCheckoutContact,
  type ShopCheckoutPaymentMethod,
} from '@/utils/shopCreateCheckoutOrderBody';
import { bumpCommerceNav } from '@/utils/commerceNavBadge';
import { finishShopCheckoutOrder } from '@/utils/finishShopCheckoutOrder';

const EMPTY_ADDRESS: ShopShippingAddress = {
  street: '',
  city: '',
  postalCode: '',
  country: 'CZ',
};

type FulfillmentChoice = 'pickup' | 'shipping';

type ShopCheckoutContextValue = {
  preview: ShopCheckoutPreview | null;
  previewLoading: boolean;
  previewError: string | null;
  fulfillmentChoice: FulfillmentChoice | null;
  setFulfillmentChoice: (choice: FulfillmentChoice | null) => void;
  fulfillmentConfirmed: boolean;
  setFulfillmentConfirmed: (v: boolean) => void;
  pickupBranchId: string | null;
  setPickupBranchId: (id: string | null) => void;
  shippingAddress: ShopShippingAddress;
  setShippingAddress: (next: ShopShippingAddress) => void;
  paymentMethod: ShopCheckoutPaymentMethod | null;
  setPaymentMethod: (m: ShopCheckoutPaymentMethod | null) => void;
  contact: ShopCheckoutContact;
  setContact: (next: ShopCheckoutContact) => void;
  skipsShippingStep: boolean;
  runPreview: (
    modeOverride?: ShopFulfillmentMode,
    overrides?: { pickupBranchId?: string | null },
    options?: { showUiLoading?: boolean }
  ) => Promise<ShopCheckoutPreview | null>;
  selectPickupBranch: (crmBranchId: string) => void;
  submitOrder: () => Promise<ShopCheckoutOrderResponse>;
  submitting: boolean;
  submitError: string | null;
  /** Zpět z potvrzené expedice / nový výběr — zruší pobočku, platbu a starý preview. */
  resetFulfillmentEdit: () => void;
  resetCheckoutSession: () => void;
  /** Po úspěšném create order — blokuje checkout guardy (`router.back` při prázdném preview). */
  checkoutOrderPlacedRef: MutableRefObject<boolean>;
};

const ShopCheckoutContext = createContext<ShopCheckoutContextValue | null>(null);

export function ShopCheckoutProvider({ children }: { children: React.ReactNode }) {
  const crm = useShopCrm();
  const { cart, setCartFromResponse } = useShopCart();

  const [preview, setPreview] = useState<ShopCheckoutPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [fulfillmentChoice, setFulfillmentChoice] = useState<FulfillmentChoice | null>(null);
  const [fulfillmentConfirmed, setFulfillmentConfirmed] = useState(false);
  const [pickupBranchId, setPickupBranchId] = useState<string | null>(null);
  const [shippingAddress, setShippingAddress] = useState<ShopShippingAddress>(EMPTY_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState<ShopCheckoutPaymentMethod | null>(null);
  const [contact, setContact] = useState<ShopCheckoutContact>({
    firstName: '',
    lastName: '',
    email: '',
    countryCode: '+420',
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const previewRequestSeq = useRef(0);
  const checkoutOrderPlacedRef = useRef(false);

  const skipsShippingStep = useMemo(() => shopOrderSkipsShippingStep(cart), [cart]);

  const resetFulfillmentEdit = useCallback(() => {
    previewRequestSeq.current += 1;
    setFulfillmentConfirmed(false);
    setPaymentMethod(null);
    setPickupBranchId(null);
    setPreview(null);
    setPreviewError(null);
  }, []);

  const resetCheckoutSession = useCallback(() => {
    setPreview(null);
    setPreviewError(null);
    setFulfillmentChoice(null);
    setFulfillmentConfirmed(false);
    setPickupBranchId(null);
    setPaymentMethod(null);
    setSubmitError(null);
  }, []);

  const resolveMode = useCallback(
    (override?: ShopFulfillmentMode): ShopFulfillmentMode => {
      if (override) return override;
      if (skipsShippingStep) return 'digital_only';
      if (!fulfillmentChoice) return 'pickup';
      return fulfillmentChoice === 'shipping' ? 'shipping' : 'pickup';
    },
    [fulfillmentChoice, skipsShippingStep]
  );

  const runPreview = useCallback(
    async (
      modeOverride?: ShopFulfillmentMode,
      overrides?: { pickupBranchId?: string | null },
      options?: { showUiLoading?: boolean }
    ) => {
      if (!cart?.id) return null;
      const showUiLoading = options?.showUiLoading !== false;
      const mode = resolveMode(modeOverride);
      const branchForPreview =
        mode === 'pickup'
          ? overrides && 'pickupBranchId' in overrides
            ? overrides.pickupBranchId ?? null
            : pickupBranchId
          : null;
      const requestId = ++previewRequestSeq.current;
      if (showUiLoading) {
        setPreviewLoading(true);
      }
      setPreviewError(null);
      try {
        const res = await crm.shop.checkoutPreview({
          cartId: cart.id,
          fulfillmentMode: mode,
          shippingAddress: mode === 'shipping' ? shippingAddress : null,
          pickupBranchId: branchForPreview,
        });
        if (requestId === previewRequestSeq.current) {
          setPreview(res);
        }
        return res;
      } catch (e) {
        if (requestId === previewRequestSeq.current) {
          setPreviewError(e instanceof Error ? e.message : 'preview_failed');
        }
        return null;
      } finally {
        if (showUiLoading) {
          setPreviewLoading(false);
        }
      }
    },
    [cart?.id, crm.shop, pickupBranchId, resolveMode, shippingAddress]
  );

  const selectPickupBranch = useCallback(
    (crmBranchId: string) => {
      const trimmed = crmBranchId.trim();
      if (!trimmed) return;
      setPickupBranchId(trimmed);
      void runPreview('pickup', { pickupBranchId: trimmed }, { showUiLoading: false });
    },
    [runPreview]
  );

  const submitOrder = useCallback(async () => {
    if (!cart?.id || !preview) {
      throw new Error('checkout_incomplete');
    }
    const needsPayment =
      Boolean(preview.hasMerchandise || preview.hasPhysicalVoucher) && !skipsShippingStep;
    if (needsPayment && !paymentMethod) {
      throw new Error('checkout_incomplete');
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const mode =
        fulfillmentChoice === 'shipping'
          ? 'shipping'
          : fulfillmentChoice === 'pickup'
            ? 'pickup'
            : preview.fulfillmentMode;
      const freshPreview = await runPreview(
        mode,
        mode === 'pickup' ? { pickupBranchId } : undefined,
        { showUiLoading: false }
      );
      if (!freshPreview) {
        throw new Error('preview_failed');
      }
      const body = buildShopCreateCheckoutOrderBody({
        cartId: cart.id,
        preview: freshPreview,
        paymentMethod: needsPayment ? paymentMethod : paymentMethod ?? null,
        pickupBranchId,
        shippingAddress,
        contact,
      });
      const order = await crm.shop.createCheckoutOrder(body);
      checkoutOrderPlacedRef.current = true;
      finishShopCheckoutOrder(order);
      void (async () => {
        try {
          const cartRes = await crm.shop.getCart();
          setCartFromResponse(cartRes);
          bumpCommerceNav();
        } finally {
          resetCheckoutSession();
        }
      })();
      return order;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'order_failed';
      setSubmitError(msg);
      throw e;
    } finally {
      setSubmitting(false);
    }
  }, [
    cart?.id,
    contact,
    crm.shop,
    fulfillmentChoice,
    paymentMethod,
    pickupBranchId,
    preview,
    resetCheckoutSession,
    runPreview,
    setCartFromResponse,
    shippingAddress,
    skipsShippingStep,
  ]);

  const value = useMemo(
    () => ({
      preview,
      previewLoading,
      previewError,
      fulfillmentChoice,
      setFulfillmentChoice,
      fulfillmentConfirmed,
      setFulfillmentConfirmed,
      pickupBranchId,
      setPickupBranchId,
      shippingAddress,
      setShippingAddress,
      paymentMethod,
      setPaymentMethod,
      contact,
      setContact,
      skipsShippingStep,
      runPreview,
      selectPickupBranch,
      submitOrder,
      submitting,
      submitError,
      resetFulfillmentEdit,
      resetCheckoutSession,
      checkoutOrderPlacedRef,
    }),
    [
      contact,
      fulfillmentChoice,
      fulfillmentConfirmed,
      paymentMethod,
      pickupBranchId,
      preview,
      previewError,
      previewLoading,
      resetFulfillmentEdit,
      resetCheckoutSession,
      runPreview,
      selectPickupBranch,
      shippingAddress,
      skipsShippingStep,
      submitError,
      submitOrder,
      submitting,
    ]
  );

  return (
    <ShopCheckoutContext.Provider value={value}>{children}</ShopCheckoutContext.Provider>
  );
}

export function useShopCheckout(): ShopCheckoutContextValue {
  const ctx = useContext(ShopCheckoutContext);
  if (!ctx) {
    throw new Error('useShopCheckout: missing ShopCheckoutProvider');
  }
  return ctx;
}