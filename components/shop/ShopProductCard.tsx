import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useCallback } from 'react';
import { Pressable, View } from 'react-native';

import ShopProductListAddToCartButton from '@/components/shop/ShopProductListAddToCartButton';
import ShopProductRatingRow from '@/components/shop/ShopProductRatingRow';
import ThemedText from '@/components/ThemedText';
import type { ShopReviewStats } from '@real-barber/crm-client';
import { useAccentColor } from '@/contexts/AccentColorContext';
import { formatPriceMinor } from '@real-barber/domain';
import { shopProductPdpHref } from '@/utils/shopCatalogAddToCart';

type Props = {
  id: string;
  name: string;
  priceMinor: number;
  /** Když je nastaveno, zobrazí se místo `formatPriceMinor(priceMinor)` (katalog s variantami). */
  priceLabel?: string;
  currency?: string;
  imageUrl: string | null;
  locale: string;
  width?: number;
  hasVariants?: boolean;
  reviewStats?: ShopReviewStats | null;
  /** Katalogová mřížka — tlačítko pod cenou (ne na PDP). */
  showAddToCart?: boolean;
};

export default function ShopProductCard({
  id,
  name,
  priceMinor,
  priceLabel,
  currency = 'CZK',
  imageUrl,
  locale,
  width,
  hasVariants,
  reviewStats,
  showAddToCart = false,
}: Props) {
  const { accentColor } = useAccentColor();
  const openPdp = useCallback(() => {
    router.push(shopProductPdpHref(id) as never);
  }, [id]);

  return (
    <View style={width ? { width } : undefined}>
      <Pressable onPress={openPdp} accessibilityRole="button" className="active:opacity-70">
        <View className="w-full overflow-hidden rounded-2xl bg-light-secondary dark:bg-dark-secondary">
          <Image
            source={imageUrl ? { uri: imageUrl } : require('@/assets/img/barbers.png')}
            style={{ width: '100%', aspectRatio: 4 / 5 }}
            contentFit="cover"
          />
        </View>
        <View className="w-full items-center pt-1.5">
          <View className="mb-1 min-h-[22px] w-full items-center justify-center">
            <ShopProductRatingRow reviewStats={reviewStats} onPress={openPdp} />
          </View>
          <ThemedText className="w-full text-center text-sm font-semibold" numberOfLines={2}>
            {name}
          </ThemedText>
          {priceLabel || priceMinor > 0 ? (
            <ThemedText
              className="mt-1 w-full text-center text-sm font-semibold"
              style={{ color: accentColor }}>
              {priceLabel ?? formatPriceMinor(priceMinor, currency, locale)}
            </ThemedText>
          ) : null}
        </View>
      </Pressable>
      {showAddToCart ? (
        <View className="mt-2">
          <ShopProductListAddToCartButton productId={id} hasVariants={hasVariants} />
        </View>
      ) : null}
    </View>
  );
}