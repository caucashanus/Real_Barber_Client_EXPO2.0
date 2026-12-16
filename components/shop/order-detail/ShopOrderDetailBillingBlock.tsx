import React from 'react';
import { View } from 'react-native';

import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import type { ShopOrderDetailBillingUi } from '@/utils/shop/shopOrderDetailUi';

type Props = {
  billing: ShopOrderDetailBillingUi;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailBillingBlock({ billing, t }: Props) {
  return (
    <View className="gap-3 self-stretch">
      <ThemedText className="text-lg font-bold text-light-text dark:text-dark-text">
        {t('shopOrderDetailBillingTitle')}
      </ThemedText>
      <View className="gap-0.5">
        {billing.fullName ? (
          <ThemedText className="text-base font-semibold">{billing.fullName}</ThemedText>
        ) : null}
        {billing.streetLine ? (
          <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
            {billing.streetLine}
          </ThemedText>
        ) : null}
        {billing.cityLine ? (
          <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
            {billing.cityLine}
          </ThemedText>
        ) : null}
        {billing.phone ? (
          <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
            {billing.phone}
          </ThemedText>
        ) : null}
        {billing.email ? (
          <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
            {billing.email}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}