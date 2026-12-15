/**
 * Checkout **Order 2** — web `/eshop/Order2`.
 */
import { shopOrderSkipsShippingStep } from '@real-barber/domain';
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import SurfaceCard, { INACTIVE_CONTROL_SURFACE_CLASS } from '@/components/layout/SurfaceCard';
import ThemeScroller from '@/components/ThemeScroller';
import ShopCheckoutChoiceRow from '@/components/shop/checkout/ShopCheckoutChoiceRow';
import ShopCheckoutStickyBar from '@/components/shop/checkout/ShopCheckoutStickyBar';
import ShopOrder2ConfirmedFulfillment from '@/components/shop/checkout/ShopOrder2ConfirmedFulfillment';
import ShopOrder2PickupBranchList from '@/components/shop/checkout/ShopOrder2PickupBranchList';
import ShopOrder2ShippingAddressForm from '@/components/shop/checkout/ShopOrder2ShippingAddressForm';
import ThemedText from '@/components/ThemedText';
import { shopCheckoutOrder2Styles } from '@/constants/shopCheckoutLayout';
import {
  shopOrder2PaymentAllowedForFulfillment,
  shopOrder2PaymentOptionsForFulfillment,
} from '@/constants/shopOrder2PaymentOptions';
import { SHOP_ORDER_3_HREF } from '@/constants/shopOrderPaths';
import { useShopCheckout } from '@/contexts/ShopCheckoutContext';
import { useShopCartBranchPickupAvailability } from '@/hooks/useShopCartBranchPickupAvailability';
import { useShopCart } from '@/hooks/useShopCart';
import {
  useShopCheckoutScrollBottomPad,
  useShopCheckoutScrollTopPad,
} from '@/hooks/useShopCheckoutScrollPadding';
import { useTranslation } from '@/hooks/useTranslation';
import { isCompleteShopShippingAddress } from '@/utils/shop/shippingAddress';
import { pickupBranchMetaForCrmId } from '@/utils/shop/pickupBranchMeta';
import {
  leaveCheckoutIfCartEmpty,
  navigateShopCheckoutBack,
  shopCartHasLines,
} from '@/utils/shopOrderFlowNav';

const SILENT_PREVIEW = { showUiLoading: false } as const;

export default function ShopOrder2Screen() {
  const { t } = useTranslation();
  const scrollTop = useShopCheckoutScrollTopPad();
  const scrollBottom = useShopCheckoutScrollBottomPad();
  const { cart } = useShopCart();
  const {
    preview,
    previewLoading,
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
    runPreview,
    resetFulfillmentEdit,
    selectPickupBranch,
    checkoutOrderPlacedRef,
  } = useShopCheckout();

  const digitalOnly = shopOrderSkipsShippingStep(cart);
  const [pickupBranchListEpoch, setPickupBranchListEpoch] = useState(0);

  const bumpPickupBranchList = useCallback(() => {
    setPickupBranchListEpoch((n) => n + 1);
  }, []);
  const pickupAvailabilityEnabled =
    fulfillmentChoice === 'pickup' && !fulfillmentConfirmed && !digitalOnly;
  const branchAvailability = useShopCartBranchPickupAvailability(pickupAvailabilityEnabled);

  useFocusEffect(
    useCallback(() => {
      if (shopCartHasLines(cart)) {
        checkoutOrderPlacedRef.current = false;
      }
      if (checkoutOrderPlacedRef.current) return;
      if (leaveCheckoutIfCartEmpty(cart)) return;
      if (digitalOnly) router.replace(SHOP_ORDER_3_HREF as never);
    }, [cart, checkoutOrderPlacedRef, digitalOnly])
  );

  useEffect(() => {
    if (digitalOnly || !fulfillmentConfirmed) return;
    if (fulfillmentChoice === 'pickup' && pickupBranchId) {
      void runPreview('pickup', { pickupBranchId }, SILENT_PREVIEW);
      return;
    }
    void runPreview();
  }, [
    digitalOnly,
    fulfillmentConfirmed,
    fulfillmentChoice,
    pickupBranchId,
    shippingAddress,
    runPreview,
  ]);

  useEffect(() => {
    if (
      fulfillmentChoice !== 'pickup' ||
      fulfillmentConfirmed ||
      !pickupBranchId ||
      branchAvailability.loading ||
      branchAvailability.error
    ) {
      return;
    }
    if (!branchAvailability.isCrmBranchFulfillable(pickupBranchId)) {
      setPickupBranchId(null);
      void runPreview('pickup', { pickupBranchId: null }, SILENT_PREVIEW);
    }
  }, [
    branchAvailability,
    fulfillmentChoice,
    fulfillmentConfirmed,
    pickupBranchId,
    runPreview,
    setPickupBranchId,
  ]);

  useEffect(() => {
    if (!fulfillmentChoice || !paymentMethod) return;
    if (!shopOrder2PaymentAllowedForFulfillment(paymentMethod, fulfillmentChoice)) {
      setPaymentMethod(null);
    }
  }, [fulfillmentChoice, paymentMethod, setPaymentMethod]);

  useEffect(() => {
    if (fulfillmentChoice !== 'shipping' || fulfillmentConfirmed || digitalOnly) return;
    if (!isCompleteShopShippingAddress(shippingAddress)) return;
    const timer = setTimeout(() => {
      void runPreview('shipping', undefined, SILENT_PREVIEW);
    }, 700);
    return () => clearTimeout(timer);
  }, [digitalOnly, fulfillmentChoice, fulfillmentConfirmed, runPreview, shippingAddress]);

  const addressOk =
    fulfillmentChoice !== 'shipping' || isCompleteShopShippingAddress(shippingAddress);
  const shippingOk =
    fulfillmentChoice !== 'shipping' || (addressOk && Boolean(preview));
  const branchStockLoading = branchAvailability.loading;
  const pickupFulfillmentReady =
    fulfillmentChoice !== 'pickup' ||
    (Boolean(pickupBranchId) && !branchStockLoading);
  const previewBlocksContinue = previewLoading && !preview;

  const paymentOptions =
    fulfillmentChoice === 'pickup' || fulfillmentChoice === 'shipping'
      ? shopOrder2PaymentOptionsForFulfillment(fulfillmentChoice)
      : [];

  const continueDisabled = !fulfillmentConfirmed
    ? fulfillmentChoice === null ||
      !addressOk ||
      !shippingOk ||
      !pickupFulfillmentReady ||
      !preview ||
      previewBlocksContinue
    : !paymentMethod || (previewLoading && !preview) || !preview;

  const onContinue = () => {
    if (!fulfillmentConfirmed) {
      if (!fulfillmentChoice || !pickupFulfillmentReady) return;
      if (fulfillmentChoice === 'shipping' && !addressOk) return;
      if (fulfillmentChoice === 'pickup' && pickupBranchId) {
        void (async () => {
          const res = await runPreview(
            'pickup',
            { pickupBranchId },
            SILENT_PREVIEW
          );
          if (!res) return;
          setFulfillmentConfirmed(true);
        })();
        return;
      }
      setFulfillmentConfirmed(true);
      return;
    }
    router.push(SHOP_ORDER_3_HREF as never);
  };

  const pickFulfillment = (choice: 'pickup' | 'shipping') => {
    if (fulfillmentChoice === choice) return;
    setFulfillmentChoice(choice);
    resetFulfillmentEdit();
    bumpPickupBranchList();
    if (choice === 'pickup') {
      void runPreview('pickup', { pickupBranchId: null }, SILENT_PREVIEW);
    }
  };

  const onChangeFulfillment = () => {
    resetFulfillmentEdit();
    bumpPickupBranchList();
  };

  const confirmedPickupMeta =
    fulfillmentConfirmed && fulfillmentChoice === 'pickup' && pickupBranchId
      ? pickupBranchMetaForCrmId(pickupBranchId)
      : null;

  if (digitalOnly) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        <View className="flex-1 items-center justify-center px-global" style={{ paddingTop: scrollTop }}>
          <SurfaceCard rounded="2xl" className={`w-full gap-2 p-4 ${INACTIVE_CONTROL_SURFACE_CLASS}`}>
            <ThemedText className="text-base font-bold">{t('shopOrder2DigitalPanelTitle')}</ThemedText>
            <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
              {t('shopOrder2DigitalPanelBody')}
            </ThemedText>
          </SurfaceCard>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      <ThemeScroller
        footerSpacer={false}
        contentContainerStyle={{
          paddingTop: scrollTop,
          paddingBottom: scrollBottom,
          alignItems: 'stretch',
        }}>
        <View style={shopCheckoutOrder2Styles.scrollColumn}>
          <ThemedText className="text-xl font-bold leading-7 text-light-text dark:text-dark-text">
            {t('shopOrder2TitleDelivery')}
          </ThemedText>

          {!fulfillmentConfirmed ? (
            <View style={shopCheckoutOrder2Styles.section}>
              <View
                accessibilityRole="radiogroup"
                style={shopCheckoutOrder2Styles.paymentOptions}>
                <ShopCheckoutChoiceRow
                  title={t('shopOrder2PickupRowTitle')}
                  subtitle={t('shopOrder2PickupRowSub')}
                  selected={fulfillmentChoice === 'pickup'}
                  onPress={() => pickFulfillment('pickup')}
                />
                <ShopCheckoutChoiceRow
                  title={t('shopOrder2ShippingRowTitle')}
                  subtitle={t('shopOrder2ShippingRowSub')}
                  selected={fulfillmentChoice === 'shipping'}
                  onPress={() => pickFulfillment('shipping')}
                />
              </View>

              {fulfillmentChoice === 'pickup' ? (
                <ShopOrder2PickupBranchList
                  key={`pickup-branches-${pickupBranchListEpoch}`}
                  pickupBranchId={pickupBranchId}
                  onSelectBranch={selectPickupBranch}
                  availabilityLoading={branchAvailability.loading}
                  availabilityError={branchAvailability.error}
                  byInternalId={branchAvailability.byInternalId}
                  pickupBranches={branchAvailability.pickupBranches}
                />
              ) : null}
              {fulfillmentChoice === 'shipping' ? (
                <ShopOrder2ShippingAddressForm
                  value={shippingAddress}
                  onChange={setShippingAddress}
                />
              ) : null}
            </View>
          ) : (
            <>
              <ShopOrder2ConfirmedFulfillment
                changeLabel={t('shopCheckoutChange')}
                pickupMeta={confirmedPickupMeta}
                shippingSummary={`${shippingAddress.street}, ${shippingAddress.city}`}
                onChange={onChangeFulfillment}
              />

              <View style={shopCheckoutOrder2Styles.section}>
                <ThemedText className="text-base font-bold text-light-text dark:text-dark-text">
                  {t('shopOrder2PaymentTitle')}
                </ThemedText>
                <View
                  accessibilityRole="radiogroup"
                  style={shopCheckoutOrder2Styles.paymentOptions}>
                  {paymentOptions.map((opt) => (
                    <ShopCheckoutChoiceRow
                      key={opt.id}
                      icon={opt.icon}
                      title={t(opt.labelKey)}
                      selected={paymentMethod === opt.id}
                      onPress={() => setPaymentMethod(opt.id)}
                    />
                  ))}
                </View>
              </View>
            </>
          )}
        </View>
      </ThemeScroller>

      <ShopCheckoutStickyBar
        backLabel={`← ${t('shopCheckoutBackCart')}`}
        onBack={() => navigateShopCheckoutBack(2, cart)}
        primaryTitle={t('shopCheckoutContinue')}
        onPrimary={onContinue}
        primaryDisabled={continueDisabled}
        primaryLoading={previewLoading && !preview}
      />
    </View>
  );
}