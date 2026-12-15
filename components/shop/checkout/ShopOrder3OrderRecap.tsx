import { formatPriceMinor } from '@real-barber/domain';
import type { ShopCheckoutPreview } from '@real-barber/crm-client';
import { parseShopProductCashback } from '@real-barber/crm-client';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, View } from 'react-native';

import Icon from '@/components/Icon';
import { shopCheckoutOrder3Styles } from '@/constants/shopCheckoutLayout';
import ShopProductCashbackChip from '@/components/shop/ShopProductCashbackChip';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import type { ShopCheckoutPaymentMethod } from '@/utils/shopCreateCheckoutOrderBody';
import {
  shopOrder3FulfillmentRecapLine,
  shopOrder3PaymentRecapLabel,
  shopOrder3ShippingFeeLabel,
} from '@/utils/shop/shopOrder3RecapCopy';
import type { ShopShippingAddress } from '@real-barber/crm-client';

type Props = {
  preview: ShopCheckoutPreview;
  pickupBranchId: string | null;
  shippingAddress: ShopShippingAddress;
  paymentMethod: ShopCheckoutPaymentMethod | null;
  locale: string;
  t: (key: TranslationKey) => string;
  onGdprPress: () => void;
};

function RecapDivider() {
  return <View className="h-px bg-light-secondary dark:bg-dark-secondary" />;
}

export default function ShopOrder3OrderRecap({
  preview,
  pickupBranchId,
  shippingAddress,
  paymentMethod,
  locale,
  t,
  onGdprPress,
}: Props) {
  const currency = preview.currency;
  const fulfillment = shopOrder3FulfillmentRecapLine(
    preview,
    pickupBranchId,
    shippingAddress,
    t
  );
  const showFulfillment = true;

  return (
    <View style={shopCheckoutOrder3Styles.recapSection}>
      <ThemedText className="text-base font-bold">{t('shopOrder3RecapBlockTitle')}</ThemedText>
      <View className="self-stretch">
        {preview.lines.map((line, index) => {
          const cashback = line.cashback
            ? parseShopProductCashback(line.cashback as Record<string, unknown>)
            : null;
          return (
            <View key={line.lineId}>
              {index > 0 ? <RecapDivider /> : null}
              <View className="flex-row items-center gap-3 py-3">
                <Image
                  source={
                    line.imageUrl?.trim()
                      ? { uri: line.imageUrl.trim() }
                      : require('@/assets/img/barbers.png')
                  }
                  style={{ width: 56, height: 56, borderRadius: 8 }}
                  contentFit="cover"
                />
                <View className="min-w-0 flex-1 gap-1">
                  <ThemedText className="text-sm font-medium" numberOfLines={2}>
                    {line.label ?? line.productId} × {line.quantity}
                  </ThemedText>
                  {cashback ? <ShopProductCashbackChip cashback={cashback} /> : null}
                </View>
                <ThemedText
                  className="shrink-0 text-sm font-semibold"
                  style={{ fontVariant: ['tabular-nums'] }}>
                  {formatPriceMinor(line.lineAmountMinor, currency, locale)}
                </ThemedText>
              </View>
            </View>
          );
        })}

        {showFulfillment ? (
          <>
            <RecapDivider />
            <View className="flex-row items-start gap-3 py-3">
              <Icon name={fulfillment.icon} size={20} className="mt-0.5 opacity-80" />
              <View className="min-w-0 flex-1 gap-0.5">
                <ThemedText className="text-sm font-semibold">{fulfillment.title}</ThemedText>
                {fulfillment.detail ? (
                  <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
                    {fulfillment.detail}
                  </ThemedText>
                ) : null}
              </View>
            </View>
          </>
        ) : null}

        {paymentMethod ? (
          <>
            <RecapDivider />
            <View className="flex-row items-center gap-3 py-3">
              <Icon name="Wallet" size={20} className="opacity-80" />
              <ThemedText className="text-sm font-semibold">
                {shopOrder3PaymentRecapLabel(paymentMethod, t)}
              </ThemedText>
            </View>
          </>
        ) : null}

        {preview.shippingAmountMinor > 0 ? (
          <>
            <RecapDivider />
            <View className="flex-row items-center justify-between gap-2 py-3">
              <ThemedText className="text-sm">{shopOrder3ShippingFeeLabel(preview, t)}</ThemedText>
              <ThemedText className="text-sm font-semibold" style={{ fontVariant: ['tabular-nums'] }}>
                {formatPriceMinor(preview.shippingAmountMinor, currency, locale)}
              </ThemedText>
            </View>
          </>
        ) : null}

        <RecapDivider />
        <View className="flex-row items-center justify-between gap-2 py-3">
          <ThemedText className="text-base font-bold">{t('shopOrder3Total')}</ThemedText>
          <ThemedText className="text-base font-bold" style={{ fontVariant: ['tabular-nums'] }}>
            {formatPriceMinor(preview.totalAmountMinor, currency, locale)}
          </ThemedText>
        </View>

        <Pressable onPress={onGdprPress} className="pb-1 pt-2 active:opacity-80">
          <ThemedText className="text-xs text-light-subtext underline dark:text-dark-subtext">
            {t('shopOrder3Gdpr')}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}