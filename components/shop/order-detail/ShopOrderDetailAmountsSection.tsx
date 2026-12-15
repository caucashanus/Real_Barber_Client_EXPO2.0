import { formatPriceMinor } from '@real-barber/domain';
import React from 'react';
import { View } from 'react-native';

import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';

type Props = {
  shippingAmountMinor: number;
  totalAmountMinor: number;
  currency: string;
  locale: string;
  shippingLabel: string;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailAmountsSection({
  shippingAmountMinor,
  totalAmountMinor,
  currency,
  locale,
  shippingLabel,
  t,
}: Props) {
  return (
    <View className="gap-2 self-stretch">
      {shippingAmountMinor > 0 ? (
        <View className="flex-row items-center justify-between gap-2">
          <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
            {shippingLabel}
          </ThemedText>
          <ThemedText className="text-sm font-semibold" style={{ fontVariant: ['tabular-nums'] }}>
            {formatPriceMinor(shippingAmountMinor, currency, locale)}
          </ThemedText>
        </View>
      ) : null}
      <View className="flex-row items-center justify-between gap-2 pt-1">
        <ThemedText className="text-base font-bold">{t('shopOrderDetailTotal')}</ThemedText>
        <ThemedText className="text-base font-bold" style={{ fontVariant: ['tabular-nums'] }}>
          {formatPriceMinor(totalAmountMinor, currency, locale)}
        </ThemedText>
      </View>
    </View>
  );
}