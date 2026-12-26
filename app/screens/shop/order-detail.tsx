/**
 * Online shop order detail — parita web `ShopOrderDetailView` (jen přihlášený).
 */
import { resolveShopOrderSituation, shopOrderCanPayOnline } from '@real-barber/domain';
import type { ClientOrderSource } from '@real-barber/crm-client';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import type { ActionSheetRef } from 'react-native-actions-sheet';

import { Button } from '@/components/Button';
import Header from '@/components/Header';
import { OperatorSupportSheet } from '@/components/OperatorSupportSheet';
import SiteLoadingSpinner from '@/components/SiteLoadingSpinner';
import ShopOrderDetailAmountsSection from '@/components/shop/order-detail/ShopOrderDetailAmountsSection';
import ShopOrderDetailBillingBlock from '@/components/shop/order-detail/ShopOrderDetailBillingBlock';
import ShopOrderDetailFulfillmentSection from '@/components/shop/order-detail/ShopOrderDetailFulfillmentSection';
import ShopOrderPickupPinFlipCard from '@/components/shop/order-detail/ShopOrderPickupPinFlipCard';
import ShopOrderDetailLinesSection from '@/components/shop/order-detail/ShopOrderDetailLinesSection';
import ShopOrderDetailMetaSection from '@/components/shop/order-detail/ShopOrderDetailMetaSection';
import ShopOrderDetailSupportSection from '@/components/shop/order-detail/ShopOrderDetailSupportSection';
import ShopOrderDetailStatusSection from '@/components/shop/order-detail/ShopOrderDetailStatusSection';
import ShopOrderQrPaymentSheet from '@/components/shop/order-detail/ShopOrderQrPaymentSheet';
import { useAuth } from '@/contexts/AuthContext';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import { shopCheckoutOrder3Styles } from '@/constants/shopCheckoutLayout';
import { SHOP_MY_ORDERS_HREF } from '@/constants/shopNavigation';
import { SHOP_CATALOG_HREF } from '@/constants/shopOrderPaths';
import { useShopOrderDetail } from '@/hooks/useShopOrderDetail';
import { useTranslation } from '@/hooks/useTranslation';
import { intlLocaleTag } from '@/utils/intlLocaleTag';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import { shopOrderDetailToRules } from '@/utils/shop/shopOrderDetailRules';
import { formatShopOrderNumberDisplay } from '@/utils/shop/shopOrderDetailUi';
import { resolveShopOrderPaymentUi } from '@/utils/shop/resolveShopOrderPaymentUi';
import { shopOrderPaymentMethodDisplay } from '@/utils/shop/shopOrderDetailPaymentLabel';
import { shopOrderPaymentMethodForDisplay } from '@/utils/shop/shopOrderPaymentMethodForDisplay';
import type { ShopOrderCancelProfile } from '@/utils/shop/shopOrderCancelRequest';
import {
  shopOrderHasCrmPaymentQr,
  shopOrderShowPaymentActions,
} from '@/utils/shop/shopOrderPaymentInstructions';

function parseSource(raw: string | string[] | undefined): ClientOrderSource {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return v === 'branch' ? 'branch' : 'online';
}

function formatDeadlineDate(iso: string | null | undefined, locale: string): string | null {
  if (!iso?.trim()) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat(intlLocaleTag(locale), {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
  }).format(d);
}

function formatCreatedAt(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(intlLocaleTag(locale), {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export default function ShopOrderDetailScreen() {
  const { t, locale } = useTranslation();
  const params = useLocalSearchParams<{ id?: string; source?: string }>();
  const orderId = typeof params.id === 'string' ? params.id : '';
  const source = parseSource(params.source);
  const supportSheetRef = useRef<ActionSheetRef>(null);
  const qrSheetRef = useRef<ActionSheetRef>(null);
  const [qrShowCodeOnOpen, setQrShowCodeOnOpen] = useState(false);
  const { client, apiToken } = useAuth();

  const { order, loading, error, paying, payError, canPay, payOnline } = useShopOrderDetail(
    orderId,
    source
  );

  const numberLabel = order
    ? formatShopOrderNumberDisplay(order.orderNumber, order.id)
    : '';

  const situationId = order ? resolveShopOrderSituation(shopOrderDetailToRules(order)) : 'work';

  const orderRules = useMemo(
    () => (order ? shopOrderDetailToRules(order) : null),
    [order]
  );
  const paymentTransfer = useMemo(
    () => (order ? resolveShopOrderPaymentUi(order, locale) : null),
    [order, locale]
  );
  const showQrPayment = Boolean(
    order && shopOrderHasCrmPaymentQr(order.paymentInstructions, order.allowedActions)
  );
  const showPayOnline = Boolean(orderRules && shopOrderCanPayOnline(orderRules));
  const showPaymentHero = Boolean(
    order && shopOrderShowPaymentActions(order, canPay, showPayOnline)
  );
  const showQrInPaymentUi = Boolean(showPaymentHero && showQrPayment && paymentTransfer);
  const displayPaymentMethodKey = order
    ? shopOrderPaymentMethodForDisplay(order)?.trim().toLowerCase() ?? null
    : null;
  const isCardGatewayPayment =
    displayPaymentMethodKey === 'card_online' || displayPaymentMethodKey === 'comgate';
  const paymentMethodRow =
    order && situationId !== 'cancelled'
      ? shopOrderPaymentMethodDisplay(shopOrderPaymentMethodForDisplay(order), t)
      : null;
  const paymentMethodLabel = paymentMethodRow?.label ?? null;
  const paymentMethodIcon = paymentMethodRow?.icon ?? 'CreditCard';
  const qrSummaryInteractive =
    showQrPayment &&
    order?.paymentState === 'unpaid' &&
    displayPaymentMethodKey === 'qr_bank_transfer' &&
    Boolean(paymentTransfer);

  const openQrPayment = (showCodeImmediately = false) => {
    if (!paymentTransfer) return;
    setQrShowCodeOnOpen(showCodeImmediately);
    qrSheetRef.current?.show();
  };

  const cancelProfile = useMemo((): ShopOrderCancelProfile => {
    const full = client?.name?.trim();
    if (!full) return null;
    const parts = full.split(/\s+/);
    return {
      firstName: parts[0],
      lastName: parts.length > 1 ? parts.slice(1).join(' ') : null,
    };
  }, [client]);

  const deadlineIso =
    order?.paymentInstructions?.paymentDeadlineAt ?? order?.payment.deadlineAt ?? null;
  const deadlineLabel =
    showPaymentHero && deadlineIso
      ? fillTranslationParams(t('shopOrderDetailPayUntil'), {
          date: formatDeadlineDate(deadlineIso, locale) ?? '',
        })
      : null;

  const shippingLabel =
    order?.fulfillmentMode === 'pickup'
      ? t('shopOrder3PickupServiceFee')
      : t('shopOrder3ShippingFee');

  const onBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(SHOP_MY_ORDERS_HREF as never);
  };

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      <Header
        showBackButton
        onBackPress={onBack}
        title={
          numberLabel
            ? fillTranslationParams(t('shopOrderDetailPageTitle'), { id: numberLabel })
            : t('shopOrderDetailTitle')
        }
      />
      {loading ? (
        <View className="min-h-0 flex-1 items-center justify-center">
          <SiteLoadingSpinner />
        </View>
      ) : error || !order ? (
        <View className="min-h-0 flex-1 items-center justify-center gap-4 px-global">
          <ThemedText className="text-center text-base">{t('shopOrderDetailLoadError')}</ThemedText>
          <Button
            variant="outline"
            title={t('shopOrderDetailBackCatalog')}
            onPress={() => router.replace(SHOP_CATALOG_HREF as never)}
          />
        </View>
      ) : (
        <View className="min-h-0 flex-1">
          <View className="min-h-0 flex-1">
            <ThemeScroller
              footerSpacer={false}
              className="flex-1 px-global"
              contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}>
            <View style={shopCheckoutOrder3Styles.scrollColumn}>
              <ShopOrderDetailStatusSection
                order={order}
                situationId={situationId}
                locale={locale}
                deadlineLabel={deadlineLabel}
                showPaymentHero={showPaymentHero}
                showQrCorner={showQrInPaymentUi}
                showQrInHero={showQrInPaymentUi}
                showPayOnline={showPayOnline}
                payOnlineOpensTransferSheet={Boolean(showQrInPaymentUi && !isCardGatewayPayment)}
                paying={paying}
                payError={payError}
                cancelProfile={cancelProfile}
                onOpenQr={() => openQrPayment(false)}
                onPayOnline={() => void payOnline()}
                onAskQuestion={() => supportSheetRef.current?.show()}
                t={t}
              />

              {order.pickupPin ? (
                <ShopOrderPickupPinFlipCard pin={order.pickupPin} t={t} />
              ) : null}

              {order.fulfillmentDetail ? (
                <ShopOrderDetailFulfillmentSection
                  fulfillment={order.fulfillmentDetail}
                  t={t}
                />
              ) : null}

              <ShopOrderDetailLinesSection
                lines={order.lines}
                situationId={situationId}
                currency={order.currency}
                locale={locale}
                apiToken={apiToken}
                t={t}
              />

              <ShopOrderDetailAmountsSection
                shippingAmountMinor={order.shippingAmountMinor}
                totalAmountMinor={order.totalAmountMinor}
                currency={order.currency}
                locale={locale}
                shippingLabel={shippingLabel}
                paymentMethodLabel={paymentMethodLabel}
                paymentMethodIcon={paymentMethodIcon}
                qrPaymentInteractive={qrSummaryInteractive}
                onQrPaymentPress={() => openQrPayment(true)}
                t={t}
              />

              {order.billing ? <ShopOrderDetailBillingBlock billing={order.billing} t={t} /> : null}

              <ShopOrderDetailMetaSection
                createdAtLabel={formatCreatedAt(order.createdAt, locale)}
                t={t}
              />

              <View className="pb-2">
                <ShopOrderDetailSupportSection
                  t={t}
                  onAskQuestion={() => supportSheetRef.current?.show()}
                />
              </View>
            </View>
            </ThemeScroller>
          </View>
          <OperatorSupportSheet ref={supportSheetRef} variant="support" />
          <ShopOrderQrPaymentSheet
            ref={qrSheetRef}
            orderId={order.id}
            apiToken={apiToken}
            payment={paymentTransfer}
            showQrCodeOnOpen={qrShowCodeOnOpen}
          />
        </View>
      )}
    </View>
  );
}