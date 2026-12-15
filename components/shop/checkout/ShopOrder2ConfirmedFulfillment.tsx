import { Image } from 'expo-image';
import React from 'react';
import { View } from 'react-native';

import SurfaceCard from '@/components/layout/SurfaceCard';
import ShopCheckoutChangePill from '@/components/shop/checkout/ShopCheckoutChangePill';
import ThemedText from '@/components/ThemedText';
import type { BranchContactMeta } from '@/constants/branchContacts';

type Props = {
  changeLabel: string;
  pickupMeta: BranchContactMeta | null;
  shippingSummary: string;
  onChange: () => void;
};

/** Potvrzená expedice — parita web `ShopOrder2FulfillmentSummary` (karta + Změnit). */
export default function ShopOrder2ConfirmedFulfillment({
  changeLabel,
  pickupMeta,
  shippingSummary,
  onChange,
}: Props) {
  return (
    <View style={{ alignSelf: 'stretch', gap: 12 }}>
      <SurfaceCard rounded="2xl" className="self-stretch p-3">
        {pickupMeta ? (
          <View className="flex-row items-start gap-3">
            <Image
              source={pickupMeta.carouselImage}
              style={{ width: 40, height: 40, borderRadius: 8 }}
              contentFit="cover"
              accessibilityLabel={pickupMeta.shortLabel}
              accessibilityIgnoresInvertColors
            />
            <View className="min-w-0 flex-1">
              <ThemedText className="font-semibold text-light-text dark:text-dark-text">
                {pickupMeta.shortLabel}
              </ThemedText>
              <ThemedText className="mt-1 text-sm text-light-subtext dark:text-dark-subtext">
                {pickupMeta.address}
              </ThemedText>
            </View>
          </View>
        ) : (
          <ThemedText className="text-sm text-light-text dark:text-dark-text">
            {shippingSummary}
          </ThemedText>
        )}
      </SurfaceCard>
      <ShopCheckoutChangePill label={changeLabel} onPress={onChange} />
    </View>
  );
}