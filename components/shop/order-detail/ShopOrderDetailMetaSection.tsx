import React from 'react';
import { View } from 'react-native';

import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';

type Props = {
  createdAtLabel: string;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailMetaSection({ createdAtLabel, t }: Props) {
  return (
    <View className="gap-3 self-stretch">
      <ThemedText className="text-lg font-bold text-light-text dark:text-dark-text">
        {t('shopOrderDetailDetailsTitle')}
      </ThemedText>
      <View className="flex-row items-center justify-between gap-2">
        <ThemedText className="shrink-0 text-sm text-light-subtext dark:text-dark-subtext">
          {t('shopOrderDetailCreatedAt')}
        </ThemedText>
        <ThemedText
          className="min-w-0 flex-1 text-right text-sm font-medium text-light-text dark:text-dark-text"
          style={{ fontVariant: ['tabular-nums'] }}>
          {createdAtLabel}
        </ThemedText>
      </View>
    </View>
  );
}