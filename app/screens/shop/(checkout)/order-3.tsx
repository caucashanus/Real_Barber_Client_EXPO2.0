/**
 * Checkout **Order 3** — web `/eshop/Order3`.
 */
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useEffect } from 'react';
import { View } from 'react-native';

import ShopCheckoutStickyBar from '@/components/shop/checkout/ShopCheckoutStickyBar';
import ShopOrder3BillingForm from '@/components/shop/checkout/ShopOrder3BillingForm';
import ShopOrder3BillingSummary from '@/components/shop/checkout/ShopOrder3BillingSummary';
import ShopOrder3OrderRecap from '@/components/shop/checkout/ShopOrder3OrderRecap';
import SurfaceCard from '@/components/layout/SurfaceCard';
import { shopCheckoutOrder3Styles } from '@/constants/shopCheckoutLayout';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCheckout } from '@/contexts/ShopCheckoutContext';
import { useShopOrder3Billing } from '@/hooks/useShopOrder3Billing';
import {
  useShopCheckoutScrollBottomPad,
  useShopCheckoutScrollTopPad,
} from '@/hooks/useShopCheckoutScrollPadding';
import { useShopCart } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import {
  leaveCheckoutIfCartEmpty,
  navigateShopCheckoutBack,
} from '@/utils/shopOrderFlowNav';

export default function ShopOrder3Screen() {
  const { t, locale } = useTranslation();
  const scrollTop = useShopCheckoutScrollTopPad();
  const scrollBottom = useShopCheckoutScrollBottomPad(36);
  const { client, isLoading: authLoading } = useAuth();
  const { cart } = useShopCart();
  const {
    preview,
    previewLoading,
    paymentMethod,
    setPaymentMethod,
    pickupBranchId,
    shippingAddress,
    contact,
    setContact,
    skipsShippingStep,
    runPreview,
    submitOrder,
    submitting,
    submitError,
    checkoutOrderPlacedRef,
  } = useShopCheckout();

  const authReady = !authLoading && Boolean(client);
  const { billingEditing, billingComplete, openBillingEditor, authPrefillReady } =
    useShopOrder3Billing(client, authReady, contact, setContact);

  useFocusEffect(
    useCallback(() => {
      if (checkoutOrderPlacedRef.current) return;
      leaveCheckoutIfCartEmpty(cart);
    }, [cart, checkoutOrderPlacedRef])
  );

  useEffect(() => {
    if (skipsShippingStep && !paymentMethod) {
      setPaymentMethod('qr_bank_transfer');
    }
  }, [paymentMethod, setPaymentMethod, skipsShippingStep]);

  const needsPaymentMethod =
    Boolean(preview) &&
    !skipsShippingStep &&
    Boolean(preview?.hasMerchandise || preview?.hasPhysicalVoucher);

  useEffect(() => {
    if (checkoutOrderPlacedRef.current) return;
    if (preview || previewLoading) return;
    if (skipsShippingStep) {
      void runPreview('digital_only');
      return;
    }
    navigateShopCheckoutBack(3, cart);
  }, [cart, checkoutOrderPlacedRef, preview, previewLoading, runPreview, skipsShippingStep]);

  useEffect(() => {
    if (checkoutOrderPlacedRef.current) return;
    if (needsPaymentMethod && !paymentMethod) navigateShopCheckoutBack(3, cart);
  }, [cart, checkoutOrderPlacedRef, needsPaymentMethod, paymentMethod]);

  const canSubmit =
    authReady &&
    authPrefillReady &&
    Boolean(preview) &&
    Boolean(paymentMethod) &&
    billingComplete &&
    !previewLoading &&
    !submitting;

  const onSubmit = async () => {
    try {
      await submitOrder();
    } catch (e) {
      // submitError surfaced in UI
      if (__DEV__) console.warn('[shop-order-3] submit failed', e);
    }
  };

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      <ThemeScroller
        footerSpacer={false}
        className="px-global"
        contentContainerStyle={{
          paddingTop: scrollTop,
          paddingBottom: scrollBottom,
          alignItems: 'stretch',
        }}>
        <View style={shopCheckoutOrder3Styles.scrollColumn}>
          <ThemedText className="text-xl font-bold leading-7 text-light-text dark:text-dark-text">
            {t('shopOrder3BillingTitle')}
          </ThemedText>

          {billingEditing && authPrefillReady ? (
            <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
              {t('shopOrder3BillingLead')}
            </ThemedText>
          ) : null}

          {submitError ? (
            <SurfaceCard rounded="2xl" className="border border-amber-500/50 bg-amber-500/10 p-3">
              <ThemedText className="text-sm text-amber-900 dark:text-amber-100">
                {submitError}
              </ThemedText>
            </SurfaceCard>
          ) : null}

          {billingEditing || !billingComplete ? (
            <ShopOrder3BillingForm value={contact} onChange={setContact} t={t} />
          ) : (
            <ShopOrder3BillingSummary contact={contact} onEdit={openBillingEditor} t={t} />
          )}

          {preview ? (
            <ShopOrder3OrderRecap
              preview={preview}
              pickupBranchId={pickupBranchId}
              shippingAddress={shippingAddress}
              paymentMethod={paymentMethod}
              locale={locale}
              t={t}
            />
          ) : null}
        </View>
      </ThemeScroller>

      <ShopCheckoutStickyBar
        backLabel={`← ${t('shopOrder3Back')}`}
        onBack={() => navigateShopCheckoutBack(3, cart)}
        primaryTitle={submitting ? t('shopOrder3Submitting') : t('shopOrder3Submit')}
        onPrimary={() => void onSubmit()}
        primaryDisabled={!canSubmit}
        primaryLoading={submitting || previewLoading || !authReady}
        footerNote={t('shopOrder3Gdpr')}
        onFooterNotePress={() => router.push('/screens/privacy-policy' as never)}
      />
    </View>
  );
}