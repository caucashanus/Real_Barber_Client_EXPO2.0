import { formatPriceMinor } from '@real-barber/domain';
import React from 'react';
import { Pressable, View } from 'react-native';

import Icon, { type IconName } from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';

type Props = {
  shippingAmountMinor: number;
  totalAmountMinor: number;
  currency: string;
  locale: string;
  shippingLabel: string;
  paymentMethodLabel?: string | null;
  paymentMethodIcon?: IconName;
  qrPaymentInteractive?: boolean;
  onQrPaymentPress?: () => void;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailAmountsSection({
  shippingAmountMinor,
  totalAmountMinor,
  currency,
  locale,
  shippingLabel,
  paymentMethodLabel,
  paymentMethodIcon = 'CreditCard',
  qrPaymentInteractive = false,
  onQrPaymentPress,
  t,
}: Props) {
  const paymentRow = paymentMethodLabel ? (
    <Pressable
      onPress={qrPaymentInteractive ? onQrPaymentPress : undefined}
      disabled={!qrPaymentInteractive}
      className={`flex-row items-center gap-2 ${
        qrPaymentInteractive
          ? 'rounded-xl border border-sky-500/40 bg-sky-500/10 px-3 py-2.5 active:opacity-90'
          : ''
      }`}
      accessibilityRole={qrPaymentInteractive ? 'button' : 'text'}>
      <Icon name={paymentMethodIcon} size={18} className="opacity-80" />
      <ThemedText className="min-w-0 flex-1 text-sm font-medium">{paymentMethodLabel}</ThemedText>
    </Pressable>
  ) : null;

  return (
    <View className="gap-3 self-stretch">
      {paymentRow}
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