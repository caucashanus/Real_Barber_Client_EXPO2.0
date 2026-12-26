import { formatPriceMinor } from '@real-barber/domain';
import * as Linking from 'expo-linking';
import React from 'react';
import { View } from 'react-native';

import AppButton from '@/components/AppButton';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import {
  shopOrderCancelSmsHrefForOrder,
  shopOrderCanRequestCancel,
  type ShopOrderCancelProfile,
} from '@/utils/shop/shopOrderCancelRequest';
import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';
import { resolveOrderDisplayDueMinor } from '@/utils/shop/resolveShopOrderPaymentUi';

type Props = {
  order: ShopOrderDetailUi;
  locale: string;
  deadlineLabel: string | null;
  showQr: boolean;
  showPayOnline: boolean;
  /** Převod / QR — „Zaplatit online“ otevře stejný sheet jako QR, ne Comgate. */
  payOnlineOpensTransferSheet?: boolean;
  paying: boolean;
  payError: boolean;
  cancelProfile: ShopOrderCancelProfile;
  onOpenQr: () => void;
  onPayOnline: () => void;
  onAskQuestion: () => void;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailPaymentHero({
  order,
  locale,
  deadlineLabel,
  showQr,
  showPayOnline,
  payOnlineOpensTransferSheet = false,
  paying,
  payError,
  cancelProfile,
  onOpenQr,
  onPayOnline,
  onAskQuestion,
  t,
}: Props) {
  const dueMinor = resolveOrderDisplayDueMinor(order);
  const currency = order.paymentInstructions?.currency ?? order.currency;
  const payAmountLabel = formatPriceMinor(dueMinor, currency, locale);
  const canCancel = shopOrderCanRequestCancel(order);

  const onCancel = () => {
    const href = shopOrderCancelSmsHrefForOrder(order, cancelProfile, t);
    void Linking.openURL(href);
  };

  return (
    <View className="w-full gap-2 self-stretch">
      <View className="w-full gap-0.5 self-stretch">
        <ThemedText className="text-base font-semibold text-light-text dark:text-dark-text">
          {fillTranslationParams(t('shopOrderDetailPayPrompt'), { amount: payAmountLabel })}
        </ThemedText>
        {deadlineLabel ? (
          <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
            {deadlineLabel}
          </ThemedText>
        ) : null}
      </View>

      <View className="gap-1.5">
        {showQr ? (
          <AppButton
            title={t('shopOrderDetailPayBankApp')}
            variant="outline"
            size="sm"
            fullWidth
            contentAlign="start"
            iconStart="Smartphone"
            onPress={onOpenQr}
          />
        ) : null}
        {showPayOnline ? (
          <AppButton
            title={paying ? t('shopOrder3Submitting') : t('shopOrderDetailPayOnline')}
            variant="outline"
            size="sm"
            fullWidth
            contentAlign="start"
            iconStart={payOnlineOpensTransferSheet ? 'Smartphone' : 'CreditCard'}
            disabled={paying}
            onPress={payOnlineOpensTransferSheet ? onOpenQr : onPayOnline}
          />
        ) : null}
        <AppButton
          title={t('shopOrderDetailWriteQuestion')}
          variant="outline"
          size="sm"
          fullWidth
          contentAlign="start"
          iconStart="MessageCircle"
          onPress={onAskQuestion}
        />
        {canCancel ? (
          <AppButton
            title={t('shopOrderDetailCancelOrder')}
            variant="outline"
            size="sm"
            fullWidth
            contentAlign="start"
            iconStart="X"
            onPress={onCancel}
          />
        ) : null}
      </View>

      {payError ? (
        <ThemedText className="text-sm text-amber-700 dark:text-amber-200">
          {t('shopErrorPaymentUnavailable')}
        </ThemedText>
      ) : null}
    </View>
  );
}