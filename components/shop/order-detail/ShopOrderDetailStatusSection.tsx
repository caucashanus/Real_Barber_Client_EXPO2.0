import { formatPriceMinor } from '@real-barber/domain';
import type { ShopOrderSituationId } from '@real-barber/domain';
import React from 'react';
import { View } from 'react-native';

import AppButton from '@/components/AppButton';
import ShopOrderDetailStatusHistoryDisclosure from '@/components/shop/order-detail/ShopOrderDetailStatusHistoryDisclosure';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import { useAccentColor } from '@/contexts/AccentColorContext';
import type { TranslationKey } from '@/locales';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import { shopOrderDetailSituationCopy } from '@/utils/shop/shopOrderDetailSituationCopy';
import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';

type Props = {
  order: ShopOrderDetailUi;
  situationId: ShopOrderSituationId;
  locale: string;
  deadlineLabel: string | null;
  canPay: boolean;
  paying: boolean;
  payError: boolean;
  onPay: () => void;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailStatusSection({
  order,
  situationId,
  locale,
  deadlineLabel,
  canPay,
  paying,
  payError,
  onPay,
  t,
}: Props) {
  const { accentColor } = useAccentColor();
  const copy = shopOrderDetailSituationCopy(situationId, t);
  const showPayAccent = situationId === 'pay' && order.remainderDueMinor > 0;
  const showPaymentActions = showPayAccent && canPay;
  const compactPanel =
    situationId === 'cancelled' || situationId === 'expired' || situationId === 'done';
  const dueMinor =
    order.remainderDueMinor > 0 ? order.remainderDueMinor : order.totalAmountMinor;
  const payAmountLabel = formatPriceMinor(dueMinor, order.currency, locale);

  return (
    <SurfaceCard
      rounded="2xl"
      className={compactPanel ? 'gap-2 p-3' : 'gap-4 p-4'}
      style={
        showPayAccent
          ? { borderLeftWidth: 4, borderLeftColor: accentColor }
          : undefined
      }>
      <View className="gap-1">
        <ThemedText className="text-xl font-bold text-light-text dark:text-dark-text">
          {copy.title}
        </ThemedText>
        <ThemedText className="text-base leading-6 text-light-subtext dark:text-dark-subtext">
          {copy.lead}
        </ThemedText>
      </View>

      {showPayAccent ? (
        <View className="gap-4">
          <View className="gap-1">
            <ThemedText className="text-lg font-semibold text-light-text dark:text-dark-text">
              {fillTranslationParams(t('shopOrderDetailPayPrompt'), { amount: payAmountLabel })}
            </ThemedText>
            {deadlineLabel ? (
              <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
                {deadlineLabel}
              </ThemedText>
            ) : null}
          </View>
          {showPaymentActions ? (
            <View className="gap-2">
              <AppButton
                title={t('shopOrderDetailPayOnline')}
                loading={paying}
                onPress={onPay}
              />
              {payError ? (
                <ThemedText className="text-sm text-amber-700 dark:text-amber-200">
                  {t('shopOrderDetailPayError')}
                </ThemedText>
              ) : null}
            </View>
          ) : null}
        </View>
      ) : null}

      <ShopOrderDetailStatusHistoryDisclosure
        order={order}
        locale={locale}
        t={t}
        dense={compactPanel}
      />
    </SurfaceCard>
  );
}