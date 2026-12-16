import { formatPriceMinor } from '@real-barber/domain';
import type { ShopOrderSituationId } from '@real-barber/domain';
import { Image } from 'expo-image';
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';

import ListLink from '@/components/ListLink';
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
import { downloadShopOrderVoucherPdf } from '@/utils/shop/downloadShopOrderVoucherPdf';
import type { ShopOrderDetailLineUi } from '@/utils/shop/shopOrderDetailUi';
import {
  shopOrderLineHasVoucherPdf,
  shopOrderVoucherPdfFileName,
} from '@/utils/shop/shopOrderVoucherPdf';

const THUMB = 80;

type Props = {
  line: ShopOrderDetailLineUi;
  situationId: ShopOrderSituationId;
  currency: string;
  locale: string;
  showDivider?: boolean;
  apiToken: string | null;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailLineRow({
  line,
  situationId,
  currency,
  locale,
  showDivider = false,
  apiToken,
  t,
}: Props) {
  const [pdfBusy, setPdfBusy] = useState(false);
  const showVoucherPdf = shopOrderLineHasVoucherPdf(line);

  const onDownloadVoucherPdf = useCallback(async () => {
    const url = line.voucherPdfUrl?.trim();
    const token = apiToken?.trim();
    if (!url || !token || pdfBusy) return;
    setPdfBusy(true);
    try {
      await downloadShopOrderVoucherPdf(url, token, shopOrderVoucherPdfFileName(line));
    } finally {
      setPdfBusy(false);
    }
  }, [apiToken, line, pdfBusy]);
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

        <View className="relative min-w-0 flex-1 gap-1 self-stretch">
          <View className="absolute right-0 top-0 z-10">
            <ShopCartLineActionsPopover
              variant="order"
              productId={productId}
              productTitle={label}
              reviewHref={reviewHref}
              hasExistingReview={Boolean(line.reviewId?.trim())}
            />
          </View>
          <ThemedText
            className="pr-10 text-left text-sm font-semibold leading-5 text-light-text dark:text-dark-text"
            numberOfLines={2}>
            {label}
          </ThemedText>
          {lineStatus ? (
            <ThemedText
              className={`w-full text-left text-sm font-medium ${orderLineStatusTextClass(lineStatus.tone)}`}
              numberOfLines={1}>
              {t(lineStatus.labelKey)}
            </ThemedText>
          ) : null}
          <ThemedText className="w-full text-left text-sm leading-5">
            <ThemedText className="text-light-subtext dark:text-dark-subtext">{qtyLabel}</ThemedText>
            <ThemedText className="text-light-subtext dark:text-dark-subtext"> · </ThemedText>
            <ThemedText
              className="font-semibold text-light-text dark:text-dark-text"
              style={{ fontVariant: ['tabular-nums'] }}>
              {formatPriceMinor(line.lineAmountMinor, currency, locale)}
            </ThemedText>
          </ThemedText>
          {showVoucherPdf ? (
            <ListLink
              icon="FileText"
              title={t('shopOrderDetailDownloadPdf')}
              showChevron
              className="-ml-1 px-0 py-0"
              iconSize={20}
              disabled={pdfBusy || !apiToken}
              onPress={() => void onDownloadVoucherPdf()}
              accessibilityLabel={t('shopOrderDetailDownloadPdf')}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}