import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import type { HomeReadyPickupOrder } from '@/api/home';
import type { HomeActiveCardSurface } from '@/constants/homeActiveCards';
import LiveIndicator from '@/components/LiveIndicator';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import { shopOrderDetailHref } from '@/constants/shopOrderPaths';
import type { TranslationKey } from '@/locales';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import { formatShopOrderNumberDisplay } from '@/utils/shop/shopOrderDetailUi';

const THUMB = 48;
const IMAGE_ROTATE_MS = 4000;

type Props = {
  order: HomeReadyPickupOrder;
  t: (key: TranslationKey) => string;
  surface?: HomeActiveCardSurface;
};

export default function HomeReadyPickupOrderCard({ order, t, surface = 'inline' }: Props) {
  const urls = order.productImageUrls;
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    if (urls.length <= 1) return;
    const id = setInterval(
      () => setImageIndex((i) => (i + 1) % urls.length),
      IMAGE_ROTATE_MS
    );
    return () => clearInterval(id);
  }, [urls.length]);

  const numberLabel = formatShopOrderNumberDisplay(order.orderNumber, order.id);
  const rowClass =
    surface === 'dock'
      ? 'flex-row items-start gap-3 px-3 py-3'
      : 'flex-row items-start gap-3 px-4 py-4';

  return (
    <Pressable
      onPress={() => router.push(shopOrderDetailHref(order.id, 'online') as never)}
      accessibilityRole="button"
      className="active:opacity-70">
      <SurfaceCard rounded="2xl" className="overflow-hidden">
        <View className={rowClass}>
          <View className="min-w-0 flex-1">
            <View className="flex-row items-center gap-2">
              <ThemedText className="min-w-0 shrink text-sm font-semibold" numberOfLines={1}>
                {t('shopOrderDetailSituationReadyTitle')}
              </ThemedText>
              <View className="shrink-0 justify-center">
                <LiveIndicator variant="green" size="sm" />
              </View>
            </View>
            <ThemedText
              className="mt-0.5 text-xs text-light-subtext dark:text-dark-subtext"
              numberOfLines={1}>
              {fillTranslationParams(t('shopOrderDetailPageTitle'), { id: numberLabel })}
            </ThemedText>
          </View>
          <View className="shrink-0">
            <Image
              source={{ uri: urls[imageIndex] ?? urls[0] }}
              style={{ width: THUMB, height: THUMB, borderRadius: 12 }}
              contentFit="cover"
            />
          </View>
        </View>
      </SurfaceCard>
    </Pressable>
  );
}