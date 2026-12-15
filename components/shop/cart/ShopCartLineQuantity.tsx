import React from 'react';
import { View } from 'react-native';

import AppButton from '@/components/AppButton';
import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';

type Props = {
  quantity: number;
  busy?: boolean;
  isVoucher?: boolean;
  className?: string;
  onIncrement: () => void;
  onDecrement: () => void;
  onMinusAtOne: () => void;
};

/** Parita web `ShopCartLineQuantity` v added-to-cart draweru. */
export default function ShopCartLineQuantity({
  quantity,
  busy = false,
  isVoucher = false,
  className,
  onIncrement,
  onDecrement,
  onMinusAtOne,
}: Props) {
  const { t } = useTranslation();

  if (isVoucher) {
    return (
      <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
        {t('shopCartQtyOne')}
      </ThemedText>
    );
  }

  const onMinus = () => {
    if (quantity <= 1) {
      onMinusAtOne();
      return;
    }
    onDecrement();
  };

  return (
    <View className={className ?? 'mt-2 flex-row items-center gap-2'}>
      <AppButton
        variant="outline"
        size="icon-sm"
        iconStart="Minus"
        iconSize={16}
        disabled={busy}
        onPress={onMinus}
        accessibilityLabel={t('shopCartQtyDecrease')}
      />
      <ThemedText
        className="min-w-[28px] text-center text-sm font-medium text-light-text dark:text-dark-text"
        style={{ fontVariant: ['tabular-nums'] }}>
        {quantity}
      </ThemedText>
      <AppButton
        variant="outline"
        size="icon-sm"
        iconStart="Plus"
        iconSize={16}
        disabled={busy}
        onPress={onIncrement}
        accessibilityLabel={t('shopCartQtyIncrease')}
      />
    </View>
  );
}