/**
 * Checkout **Order 2** — web `/eshop/Order2`.
 */
import { shopOrderSkipsShippingStep } from '@real-barber/domain';
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useEffect } from 'react';
import { Pressable, View } from 'react-native';

import AppButton from '@/components/AppButton';
import Input from '@/components/forms/Input';
import SurfaceCard, { INACTIVE_CONTROL_SURFACE_CLASS } from '@/components/layout/SurfaceCard';
import ShopCheckoutStickyBar from '@/components/shop/checkout/ShopCheckoutStickyBar';
import ShopFulfillmentChoiceRow from '@/components/shop/checkout/ShopFulfillmentChoiceRow';
import ShopOrder2PickupBranchList from '@/components/shop/checkout/ShopOrder2PickupBranchList';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import { ALL_BRANCH_INTERNAL_IDS, getBranchContactMeta } from '@/constants/branchContacts';
import { resolveCrmBranchId } from '@/constants/crmBranchIds';
import { SHOP_ORDER_3_HREF } from '@/constants/shopOrderPaths';
import { useShopCheckout } from '@/contexts/ShopCheckoutContext';
import { useShopCartBranchPickupAvailability } from '@/hooks/useShopCartBranchPickupAvailability';
import { useShopCart } from '@/hooks/useShopCart';
import {
  useShopCheckoutScrollBottomPad,
  useShopCheckoutScrollTopPad,
} from '@/hooks/useShopCheckoutScrollPadding';
import { useTranslation } from '@/hooks/useTranslation';
import type { ShopCheckoutPaymentMethod } from '@/utils/shopCreateCheckoutOrderBody';
import { leaveCheckoutIfCartEmpty, navigateShopCheckoutBack } from '@/utils/shopOrderFlowNav';

const PAYMENT_OPTIONS: {
  id: ShopCheckoutPaymentMethod;
  labelKey: 'shopPaymentQrInstant' | 'shopPaymentCash' | 'shopPaymentCard';
}[] = [
  { id: 'qr_bank_transfer', labelKey: 'shopPaymentQrInstant' },
  { id: 'cash', labelKey: 'shopPaymentCash' },
  { id: 'card', labelKey: 'shopPaymentCard' },
];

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
  } = useShopCheckout();

  const digitalOnly = shopOrderSkipsShippingStep(cart);
  const pickupAvailabilityEnabled =
    fulfillmentChoice === 'pickup' && !fulfillmentConfirmed && !digitalOnly;
  const branchAvailability = useShopCartBranchPickupAvailability(pickupAvailabilityEnabled);

  useFocusEffect(
    useCallback(() => {
      if (leaveCheckoutIfCartEmpty(cart)) return;
      if (digitalOnly) {
        router.replace(SHOP_ORDER_3_HREF as never);
      }
    }, [cart, digitalOnly])
  );

  useEffect(() => {
    if (digitalOnly || !fulfillmentConfirmed) return;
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
    if (fulfillmentChoice !== 'pickup' || !pickupBranchId || branchAvailability.loading) return;
    if (!branchAvailability.isCrmBranchFulfillable(pickupBranchId)) {
      setPickupBranchId(null);
      void runPreview('pickup', { pickupBranchId: null });
    }
  }, [
    branchAvailability,
    branchAvailability.loading,
    fulfillmentChoice,
    pickupBranchId,
    runPreview,
    setPickupBranchId,
  ]);

  const hasFulfillmentChoice = fulfillmentChoice !== null;
  const addressOk =
    fulfillmentChoice !== 'shipping' ||
    (shippingAddress.street.trim() &&
      shippingAddress.city.trim() &&
      shippingAddress.postalCode.trim());
  const pickupBranchFulfillable =
    !pickupBranchId || branchAvailability.isCrmBranchFulfillable(pickupBranchId);
  const pickupOk =
    fulfillmentChoice !== 'pickup' ||
    (Boolean(pickupBranchId) && pickupBranchFulfillable && Boolean(preview));

  const paymentOptions =
    fulfillmentChoice === 'shipping'
      ? PAYMENT_OPTIONS.filter((p) => p.id === 'qr_bank_transfer')
      : PAYMENT_OPTIONS;

  const continueDisabled = !fulfillmentConfirmed
    ? !hasFulfillmentChoice || !addressOk || !pickupOk || previewLoading
    : !paymentMethod || previewLoading || !preview;

  const continueHint = !fulfillmentConfirmed
    ? !hasFulfillmentChoice
      ? t('shopCheckoutHintFulfillment')
      : fulfillmentChoice === 'pickup' && !pickupOk
        ? t('shopCheckoutHintPickupBranch')
        : fulfillmentChoice === 'shipping' && !addressOk
          ? t('shopCheckoutHintAddress')
          : undefined
    : !paymentMethod
      ? t('shopCheckoutHintPayment')
      : undefined;

  const onContinue = () => {
    if (!fulfillmentConfirmed) {
      if (!fulfillmentChoice || !pickupOk) return;
      if (fulfillmentChoice === 'shipping' && !addressOk) return;
      setFulfillmentConfirmed(true);
      return;
    }
    router.push(SHOP_ORDER_3_HREF as never);
  };

  const pickPickup = () => {
    setFulfillmentChoice('pickup');
    setPickupBranchId(null);
    setFulfillmentConfirmed(false);
    setPaymentMethod(null);
    void runPreview('pickup', { pickupBranchId: null });
  };

  const pickShipping = () => {
    setFulfillmentChoice('shipping');
    setPickupBranchId(null);
    setFulfillmentConfirmed(false);
    setPaymentMethod(null);
    void runPreview('shipping');
  };

  const onSelectPickupBranch = (crmBranchId: string) => {
    setPickupBranchId(crmBranchId);
    void runPreview('pickup', { pickupBranchId: crmBranchId });
  };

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
        className="px-global"
        contentContainerStyle={{ paddingTop: scrollTop, paddingBottom: scrollBottom }}>
        <ThemedText className="mb-3 text-xl font-bold leading-7 text-light-text dark:text-dark-text">
          {t('shopOrder2TitleDelivery')}
        </ThemedText>

        {!fulfillmentConfirmed ? (
          <View>
            <SurfaceCard rounded="2xl" className="overflow-hidden p-0">
              <ShopFulfillmentChoiceRow
                embedded
                title={t('shopOrder2PickupRowTitle')}
                subtitle={t('shopOrder2PickupRowSub')}
                selected={fulfillmentChoice === 'pickup'}
                onPress={pickPickup}
              />
              <View className="h-px bg-light-secondary dark:bg-dark-secondary" />
              <ShopFulfillmentChoiceRow
                embedded
                title={t('shopOrder2ShippingRowTitle')}
                subtitle={t('shopOrder2ShippingRowSub')}
                selected={fulfillmentChoice === 'shipping'}
                onPress={pickShipping}
              />
            </SurfaceCard>

            {fulfillmentChoice === 'pickup' ? (
              <ShopOrder2PickupBranchList
                pickupBranchId={pickupBranchId}
                onSelectBranch={onSelectPickupBranch}
                availabilityLoading={branchAvailability.loading}
                availabilityError={branchAvailability.error}
                byInternalId={branchAvailability.byInternalId}
                previewLoading={previewLoading}
              />
            ) : null}
            {fulfillmentChoice === 'shipping' ? (
              <View className="mt-4 gap-3">
                <Input
                  label={t('shopOrder3Street')}
                  value={shippingAddress.street}
                  onChangeText={(street) => setShippingAddress({ ...shippingAddress, street })}
                />
                <Input
                  label={t('shopOrder3City')}
                  value={shippingAddress.city}
                  onChangeText={(city) => setShippingAddress({ ...shippingAddress, city })}
                />
                <Input
                  label={t('shopOrder3PostalCode')}
                  value={shippingAddress.postalCode}
                  onChangeText={(postalCode) => setShippingAddress({ ...shippingAddress, postalCode })}
                  keyboardType="number-pad"
                />
              </View>
            ) : null}
          </View>
        ) : (
          <View className="gap-4">
            <SurfaceCard rounded="2xl" className="flex-row items-center justify-between gap-2 p-3">
              <ThemedText className="min-w-0 flex-1 text-sm text-light-text dark:text-dark-text">
                {fulfillmentChoice === 'pickup'
                  ? getBranchContactMeta(
                      ALL_BRANCH_INTERNAL_IDS.find(
                        (id) => resolveCrmBranchId(id) === pickupBranchId
                      ) ?? ALL_BRANCH_INTERNAL_IDS[0]
                    ).shortLabel
                  : `${shippingAddress.street}, ${shippingAddress.city}`}
              </ThemedText>
              <AppButton
                title={t('shopCheckoutChange')}
                variant="outline"
                size="sm"
                onPress={() => setFulfillmentConfirmed(false)}
              />
            </SurfaceCard>

            <ThemedText className="text-base font-bold">{t('shopOrder2PaymentTitle')}</ThemedText>
            <View className="gap-2">
              {paymentOptions.map((opt) => (
                <Pressable key={opt.id} onPress={() => setPaymentMethod(opt.id)}>
                  <SurfaceCard
                    rounded="2xl"
                    className={`p-3 ${paymentMethod === opt.id ? 'border border-accent' : ''}`}>
                    <ThemedText className="font-semibold">{t(opt.labelKey)}</ThemedText>
                  </SurfaceCard>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {continueHint && continueDisabled ? (
          <ThemedText className="mt-3 text-center text-xs text-amber-700 dark:text-amber-300">
            {continueHint}
          </ThemedText>
        ) : null}
      </ThemeScroller>

      <ShopCheckoutStickyBar
        backLabel={`← ${t('shopCheckoutBackCart')}`}
        onBack={() => navigateShopCheckoutBack(2, cart)}
        primaryTitle={t('shopCheckoutContinue')}
        onPrimary={onContinue}
        primaryDisabled={continueDisabled}
        primaryLoading={previewLoading}
      />
    </View>
  );
}