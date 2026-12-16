import type { ShopOrderSituationId } from '@real-barber/domain';
import React from 'react';
import { View } from 'react-native';

import ShopOrderDetailLineRow from '@/components/shop/order-detail/ShopOrderDetailLineRow';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import type { ShopOrderDetailLineUi } from '@/utils/shop/shopOrderDetailUi';

type Props = {
  lines: ShopOrderDetailLineUi[];
  situationId: ShopOrderSituationId;
  currency: string;
  locale: string;
  apiToken: string | null;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailLinesSection({
  lines,
  situationId,
  currency,
  locale,
  apiToken,
  t,
}: Props) {
  return (
    <View className="gap-3 self-stretch">
      <ThemedText className="text-lg font-bold text-light-text dark:text-dark-text">
        {t('shopOrderDetailLinesTitle')}
      </ThemedText>
      <View className="self-stretch">
        {lines.map((line, index) => (
          <ShopOrderDetailLineRow
            key={line.id}
            line={line}
            situationId={situationId}
            currency={currency}
            locale={locale}
            showDivider={index < lines.length - 1}
            apiToken={apiToken}
            t={t}
          />
        ))}
      </View>
    </View>
  );
}