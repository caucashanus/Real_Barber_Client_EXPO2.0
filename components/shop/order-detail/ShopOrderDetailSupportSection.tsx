import React from 'react';
import { View } from 'react-native';

import ListLink from '@/components/ListLink';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';

type Props = {
  onAskQuestion: () => void;
  t: (key: TranslationKey) => string;
};

/** Stejný řádek jako „Poslat RBC“ na detailu rezervace — otevře `OperatorSupportSheet`. */
export default function ShopOrderDetailSupportSection({ onAskQuestion, t }: Props) {
  const label = t('shopOrderDetailNeedAdvice');

  return (
    <View className="gap-2 self-stretch">
      <ThemedText className="text-lg font-bold text-light-text dark:text-dark-text">
        {t('shopOrderDetailSupportTitle')}
      </ThemedText>
      <ListLink
        icon="MessageCircle"
        title={label}
        showChevron
        className="px-0 py-1"
        onPress={onAskQuestion}
        accessibilityLabel={label}
      />
    </View>
  );
}