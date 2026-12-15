import React from 'react';

import ListLink from '@/components/ListLink';
import type { TranslationKey } from '@/locales';

type Props = {
  onAskQuestion: () => void;
  t: (key: TranslationKey) => string;
};

/** Stejný řádek jako „Poslat RBC“ na detailu rezervace — otevře `OperatorSupportSheet`. */
export default function ShopOrderDetailSupportSection({ onAskQuestion, t }: Props) {
  const label = t('shopOrderDetailNeedAdvice');

  return (
    <ListLink
      icon="MessageCircle"
      title={label}
      showChevron
      className="rounded-xl bg-light-surface px-4 py-3 dark:bg-dark-secondary"
      onPress={onAskQuestion}
      accessibilityLabel={label}
    />
  );
}