import React from 'react';
import { View } from 'react-native';

import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';

type Props = {
  createdAtLabel: string;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailMetaSection({ createdAtLabel, t }: Props) {
  return (
    <SurfaceCard rounded="2xl" className="gap-2 p-3">
      <View className="gap-1">
        <ThemedText className="text-lg font-bold leading-6 text-light-text dark:text-dark-text">
          {t('shopOrderDetailDetailsTitle')}
        </ThemedText>
        <View className="flex-row items-center justify-between gap-2">
          <ThemedText className="shrink-0 text-sm leading-5 text-light-subtext dark:text-dark-subtext">
            {t('shopOrderDetailCreatedAt')}
          </ThemedText>
          <ThemedText
            className="min-w-0 flex-1 text-right text-sm font-medium leading-5 text-light-text dark:text-dark-text"
            style={{ fontVariant: ['tabular-nums'] }}>
            {createdAtLabel}
          </ThemedText>
        </View>
      </View>
    </SurfaceCard>
  );
}