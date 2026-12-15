/**
 * Online shop order detail — parita web `ShopOrderDetailView` (jen přihlášený).
 */
import { resolveShopOrderSituation } from '@real-barber/domain';
import type { ClientOrderSource } from '@real-barber/crm-client';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef } from 'react';
import { View } from 'react-native';
import type { ActionSheetRef } from 'react-native-actions-sheet';

import { Button } from '@/components/Button';
import Header from '@/components/Header';
import { OperatorSupportSheet } from '@/components/OperatorSupportSheet';
import SiteLoadingSpinner from '@/components/SiteLoadingSpinner';
import ShopOrderDetailAmountsSection from '@/components/shop/order-detail/ShopOrderDetailAmountsSection';
import ShopOrderDetailBillingBlock from '@/components/shop/order-detail/ShopOrderDetailBillingBlock';
import ShopOrderDetailLinesSection from '@/components/shop/order-detail/ShopOrderDetailLinesSection';
import ShopOrderDetailMetaSection from '@/components/shop/order-detail/ShopOrderDetailMetaSection';
import ShopOrderDetailSupportSection from '@/components/shop/order-detail/ShopOrderDetailSupportSection';
import ShopOrderDetailStatusSection from '@/components/shop/order-detail/ShopOrderDetailStatusSection';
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

  const { order, loading, error, paying, payError, canPay, payOnline } = useShopOrderDetail(
    orderId,
    source
  );

  const numberLabel = order
    ? formatShopOrderNumberDisplay(order.orderNumber, order.id)
    : '';

  const situationId = order ? resolveShopOrderSituation(shopOrderDetailToRules(order)) : 'work';

  const deadlineLabel =
    order?.payment.deadlineAt && situationId === 'pay'
      ? fillTranslationParams(t('shopOrderDetailPayUntil'), {
          date: formatDeadlineDate(order.payment.deadlineAt, locale) ?? '',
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
        <>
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
                canPay={canPay}
                paying={paying}
                payError={payError}
                onPay={() => void payOnline()}
                t={t}
              />

              <ShopOrderDetailLinesSection
                lines={order.lines}
                situationId={situationId}
                currency={order.currency}
                locale={locale}
                t={t}
              />

              <ShopOrderDetailAmountsSection
                shippingAmountMinor={order.shippingAmountMinor}
                totalAmountMinor={order.totalAmountMinor}
                currency={order.currency}
                locale={locale}
                shippingLabel={shippingLabel}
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
        </>
      )}
    </View>
  );
}