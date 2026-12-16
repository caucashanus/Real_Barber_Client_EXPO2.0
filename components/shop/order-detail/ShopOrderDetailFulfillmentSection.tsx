import React, { useRef } from 'react';
import { View } from 'react-native';
import type { ActionSheetRef } from 'react-native-actions-sheet';

import { BranchNavigateSheet, getBranchNavigateMapsQuery } from '@/components/BranchNavigateSheet';
import ListLink from '@/components/ListLink';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import {
  buildShopPickupMapScreenHref,
  shopOrderShippingDisplay,
  type ShopOrderFulfillmentDetailUi,
} from '@/utils/shop/shopOrderFulfillmentDetail';

type Props = {
  fulfillment: ShopOrderFulfillmentDetailUi;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderDetailFulfillmentSection({ fulfillment, t }: Props) {
  const navigateRef = useRef<ActionSheetRef>(null);
  const pickup = fulfillment.pickup;
  const shipping = fulfillment.shipping;

  if (!pickup && !shipping) return null;

  const navigateQuery =
    pickup &&
    getBranchNavigateMapsQuery(pickup.branchName, pickup.formattedAddress);
  const mapScreenHref = pickup ? buildShopPickupMapScreenHref(pickup) : null;
  const mapScreenLabel = t('shopMyOrdersPickupShowOnMap');

  return (
    <View className="gap-3 self-stretch">
      <ThemedText className="text-lg font-bold text-light-text dark:text-dark-text">
        {t('shopMyOrdersFulfillmentTitle')}
      </ThemedText>

      {pickup ? (
        <View className="gap-2">
          <ThemedText className="text-base font-semibold">
            {fillTranslationParams(t('shopMyOrdersPickupBranch'), { name: pickup.branchName })}
          </ThemedText>
          {pickup.formattedAddress ? (
            <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
              {pickup.formattedAddress}
            </ThemedText>
          ) : null}
          <View className="self-stretch">
            {mapScreenHref ? (
              <ListLink
                icon="Map"
                title={mapScreenLabel}
                href={mapScreenHref}
                showChevron
                className="px-0 py-1"
                accessibilityLabel={mapScreenLabel}
              />
            ) : null}
            {navigateQuery ? (
              <ListLink
                icon="Navigation"
                title={t('shopMyOrdersPickupNavigateToStore')}
                showChevron
                className="px-0 py-1"
                onPress={() => navigateRef.current?.show()}
                accessibilityLabel={t('shopMyOrdersPickupNavigateToStore')}
              />
            ) : null}
          </View>
        </View>
      ) : null}

      {shipping ? (() => {
        const display = shopOrderShippingDisplay(shipping);
        const labelClass = 'text-sm text-light-subtext dark:text-dark-subtext';
        const valueClass = 'text-sm text-light-text dark:text-dark-text';
        return (
          <View className="gap-2">
            <ThemedText className="text-base font-semibold">
              {t('shopMyOrdersShippingDeliveryDetailsTitle')}
            </ThemedText>
            {display.recipientName ? (
              <ThemedText className={valueClass}>
                <ThemedText className={labelClass}>{t('shopMyOrdersShippingDeliveryName')}: </ThemedText>
                {display.recipientName}
              </ThemedText>
            ) : null}
            {display.addressLine ? (
              <ThemedText className={valueClass}>
                <ThemedText className={labelClass}>{t('shopMyOrdersShippingDeliveryAddress')}: </ThemedText>
                {display.addressLine}
              </ThemedText>
            ) : null}
            {display.phone ? (
              <ThemedText className={valueClass}>
                <ThemedText className={labelClass}>{t('shopMyOrdersShippingDeliveryContact')}: </ThemedText>
                {display.phone}
              </ThemedText>
            ) : null}
            {display.carrierLine ? (
              <ThemedText className={labelClass}>{display.carrierLine}</ThemedText>
            ) : null}
          </View>
        );
      })() : null}

      {pickup && navigateQuery ? (
        <BranchNavigateSheet
          ref={navigateRef}
          branchName={pickup.branchName}
          address={pickup.formattedAddress}
        />
      ) : null}
    </View>
  );
}