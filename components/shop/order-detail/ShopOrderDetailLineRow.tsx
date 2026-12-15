import { formatPriceMinor } from '@real-barber/domain';
import type { ShopOrderSituationId } from '@real-barber/domain';
import { Image } from 'expo-image';
import React from 'react';
import { View } from 'react-native';

import ShopCartLineActionsPopover from '@/components/shop/cart/ShopCartLineActionsPopover';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import {
  orderLineStatusTextClass,
  resolveOrderLineStatus,
} from '@/utils/shop/resolveOrderLineStatus';
import { resolveShopOrderLineProductId } from '@/utils/shop/shopOrderLineProductId';
import {
  shopOrderLineReviewHref,
  shopOrderLineReviewMenuVisible,
} from '@/utils/shop/shopOrderReviewable';
import type { ShopOrderDetailLineUi } from '@/utils/shop/shopOrderDetailUi';

const THUMB = 80;

type Props = {
  line: ShopOrderDetailLineUi;
  situationId: ShopOrderSituationId;
  currency: string;
  locale: string;
  showDivider?: boolean;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailLineRow({
  line,
  situationId,
  currency,
  locale,
  showDivider = false,
  t,
}: Props) {
  const label = line.label?.trim() || '—';
  const productId = resolveShopOrderLineProductId(line);
  const lineStatus = resolveOrderLineStatus(line.fulfillmentStatus);
  const reviewVisible = shopOrderLineReviewMenuVisible(situationId, line);
  const saleLogId = line.saleLogId?.trim() ?? null;
  const reviewHref =
    reviewVisible && saleLogId
      ? shopOrderLineReviewHref(saleLogId, label, line.imageUrl)
      : null;

  const qtyLabel = fillTranslationParams(t('shopOrderDetailLineQty'), {
    count: String(line.quantity),
  });

  return (
    <View
      className={
        showDivider
          ? 'mb-6 border-b border-light-secondary pb-6 dark:border-dark-secondary'
          : 'mb-2'
      }>
      <View className="flex-row items-start gap-4">
        <View style={{ width: THUMB, height: THUMB }} className="shrink-0">
          <Image
            source={
              line.imageUrl?.trim()
                ? { uri: line.imageUrl.trim() }
                : require('@/assets/img/barbers.png')
            }
            style={{ width: THUMB, height: THUMB, borderRadius: 12 }}
            contentFit="cover"
          />
        </View>

        <View className="min-w-0 flex-1 justify-between" style={{ height: THUMB }}>
          <View className="min-h-0 shrink">
            <View className="flex-row items-start justify-between gap-2">
              <ThemedText
                className="min-w-0 flex-1 text-sm font-semibold leading-5 text-light-text dark:text-dark-text"
                numberOfLines={2}>
                {label}
              </ThemedText>
              <ShopCartLineActionsPopover
                variant="order"
                productId={productId}
                productTitle={label}
                reviewHref={reviewHref}
                hasExistingReview={Boolean(line.reviewId?.trim())}
              />
            </View>
            {lineStatus ? (
              <ThemedText
                className={`mt-0.5 text-sm font-medium ${orderLineStatusTextClass(lineStatus.tone)}`}
                numberOfLines={1}>
                {t(lineStatus.labelKey)}
              </ThemedText>
            ) : null}
            {line.voucherCode ? (
              <ThemedText
                className="mt-0.5 text-xs leading-4 text-light-subtext dark:text-dark-subtext"
                numberOfLines={1}>
                {line.voucherCode}
              </ThemedText>
            ) : null}
          </View>

          <ThemedText className="text-sm">
            <ThemedText className="text-light-subtext dark:text-dark-subtext">{qtyLabel}</ThemedText>
            <ThemedText className="text-light-subtext dark:text-dark-subtext"> · </ThemedText>
            <ThemedText
              className="font-semibold text-light-text dark:text-dark-text"
              style={{ fontVariant: ['tabular-nums'] }}>
              {formatPriceMinor(line.lineAmountMinor, currency, locale)}
            </ThemedText>
          </ThemedText>
        </View>
      </View>
    </View>
  );
}