import type { ShopOrderSituationId } from '@real-barber/domain';
import React from 'react';
import { Pressable, View } from 'react-native';

import Icon from '@/components/Icon';
import ShopOrderDetailPaymentHero from '@/components/shop/order-detail/ShopOrderDetailPaymentHero';
import ShopOrderDetailStatusHistoryDisclosure from '@/components/shop/order-detail/ShopOrderDetailStatusHistoryDisclosure';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import type { ShopOrderCancelProfile } from '@/utils/shop/shopOrderCancelRequest';
import { shopOrderDetailSituationCopy } from '@/utils/shop/shopOrderDetailSituationCopy';
import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';

type Props = {
  order: ShopOrderDetailUi;
  situationId: ShopOrderSituationId;
  locale: string;
  deadlineLabel: string | null;
  showPaymentHero: boolean;
  showQrCorner: boolean;
  showQrInHero: boolean;
  showPayOnline: boolean;
  payOnlineOpensTransferSheet?: boolean;
  paying: boolean;
  payError: boolean;
  cancelProfile: ShopOrderCancelProfile;
  onOpenQr: () => void;
  onPayOnline: () => void;
  onAskQuestion: () => void;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailStatusSection({
  order,
  situationId,
  locale,
  deadlineLabel,
  showPaymentHero,
  showQrCorner,
  showQrInHero,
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
  const copy = shopOrderDetailSituationCopy(situationId, t);
  const compactPanel =
    situationId === 'cancelled' || situationId === 'expired' || situationId === 'done';

  const history = (
    <ShopOrderDetailStatusHistoryDisclosure
      order={order}
      locale={locale}
      t={t}
      dense={compactPanel || showPaymentHero}
      centered={false}
    />
  );

  const paymentHero = showPaymentHero ? (
    <ShopOrderDetailPaymentHero
      order={order}
      locale={locale}
      deadlineLabel={deadlineLabel}
      showQr={showQrInHero}
      showPayOnline={showPayOnline}
      payOnlineOpensTransferSheet={payOnlineOpensTransferSheet}
      paying={paying}
      payError={payError}
      cancelProfile={cancelProfile}
      onOpenQr={onOpenQr}
      onPayOnline={onPayOnline}
      onAskQuestion={onAskQuestion}
      t={t}
    />
  ) : null;

  return (
    <View className="w-full gap-2 self-stretch">
      <View className="w-full gap-1 self-stretch">
        <View className="relative w-full self-stretch">
          {showQrCorner ? (
            <Pressable
              onPress={onOpenQr}
              accessibilityRole="button"
              accessibilityLabel={t('shopOrderDetailShowQr')}
              className="absolute right-0 top-0 z-10 h-9 w-9 items-center justify-center rounded-full active:bg-light-secondary/80 dark:active:bg-dark-secondary/80">
              <Icon name="QrCode" size={22} className="opacity-80" />
            </Pressable>
          ) : null}

          {showPaymentHero && showQrCorner ? (
            <ThemedText className="w-full pr-11 text-base font-semibold text-light-text dark:text-dark-text">
              {copy.title}
            </ThemedText>
          ) : null}
          {showPaymentHero && !showQrCorner ? (
            <ThemedText className="text-base font-semibold text-light-text dark:text-dark-text">
              {copy.title}
            </ThemedText>
          ) : null}
          {!showPaymentHero && showQrCorner ? (
            <ThemedText className="w-full pr-11 text-lg font-bold text-light-text dark:text-dark-text">
              {copy.title}
            </ThemedText>
          ) : null}
          {!showPaymentHero && !showQrCorner ? (
            <ThemedText className="text-lg font-bold text-light-text dark:text-dark-text">
              {copy.title}
            </ThemedText>
          ) : null}
        </View>

        <ThemedText className="text-sm leading-5 text-light-subtext dark:text-dark-subtext">
          {copy.lead}
        </ThemedText>
      </View>

      {paymentHero}

      {history}
    </View>
  );
}