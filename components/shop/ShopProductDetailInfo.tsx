import type { ShopProductDetail } from '@real-barber/crm-client';
import { parseShopProductCashback, shopHasVisibleReviews } from '@real-barber/crm-client';
import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import ShopProductCashbackChip from '@/components/shop/ShopProductCashbackChip';
import ShopProductProfileHeaderActions from '@/components/shop/ShopProductProfileHeaderActions';
import ThemedText from '@/components/ThemedText';
import { APP_DEEP_LINK_ORIGIN } from '@/constants/deepLinkConfig';
import { useAccentColor } from '@/contexts/AccentColorContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from '@/hooks/useTranslation';
import { readShopProductReviewStats } from '@/utils/shopProductDetail';
import {
  primaryShopProductCategory,
  readShopProductCategories,
} from '@/utils/shopProductUi';
import { formatShopFiveStarGlyphs, formatShopRatingAverage } from '@/utils/shopRatingFormat';
import { formatShopDetailPriceLabel } from '@/utils/shopVariants';

type Props = {
  product: ShopProductDetail;
  selectedVariantId: string | null;
  onScrollToReviews: () => void;
  onAddToCart: () => void;
};

export default function ShopProductDetailInfo({
  product,
  selectedVariantId,
  onScrollToReviews,
  onAddToCart,
}: Props) {
  const { t, locale } = useTranslation();
  const { accentColor } = useAccentColor();
  const { apiToken } = useAuth();
  const primary = primaryShopProductCategory(readShopProductCategories(product));
  const reviewStats = readShopProductReviewStats(product);
  const priceLabel = formatShopDetailPriceLabel(
    product,
    selectedVariantId,
    locale,
    t('shopDetailPriceFrom')
  );
  const cashback = parseShopProductCashback((product as Record<string, unknown>).cashback);
  const shareUrl = useMemo(
    () => `${APP_DEEP_LINK_ORIGIN}/eshop/produkt/${encodeURIComponent(product.id)}`,
    [product.id]
  );

  const headerActions = apiToken ? (
    <ShopProductProfileHeaderActions
      productId={product.id}
      productName={product.name}
      shareUrl={shareUrl}
      onScrollToReviews={onScrollToReviews}
      onAddToCart={onAddToCart}
      t={t}
    />
  ) : null;

  return (
    <View className="w-full gap-2">
      <View className="relative w-full">
        {headerActions ? (
          <View className="absolute right-0 top-0 z-10">{headerActions}</View>
        ) : null}
        {primary ? (
          <ThemedText
            className={`w-full text-left text-xs font-semibold uppercase text-light-subtext dark:text-dark-subtext${
              headerActions ? ' pr-[72px]' : ''
            }`}>
            {primary.name}
          </ThemedText>
        ) : headerActions ? (
          <View className="h-8 w-full" />
        ) : null}
      </View>

      <ThemedText className="w-full text-left text-2xl font-semibold leading-tight">
        {product.name}
      </ThemedText>

      {shopHasVisibleReviews(reviewStats) && reviewStats ? (
        <Pressable
          onPress={onScrollToReviews}
          accessibilityRole="button"
          className="w-full active:opacity-70">
          <ThemedText className="w-full text-left text-xs font-medium text-light-text dark:text-dark-text">
            <ThemedText className="text-xs" style={{ color: '#EAB308' }}>
              {formatShopFiveStarGlyphs(reviewStats.averageRating)}{' '}
            </ThemedText>
            {formatShopRatingAverage(reviewStats.averageRating, locale)}{' '}
            <ThemedText className="text-xs text-light-subtext dark:text-dark-subtext">
              {t('shopReviewsCountShort').replace('{count}', String(reviewStats.totalReviews))}
            </ThemedText>
          </ThemedText>
        </Pressable>
      ) : null}

      {priceLabel ? (
        <View className="relative w-full">
          {cashback ? (
            <View className="absolute right-0 top-0 z-10">
              <ShopProductCashbackChip cashback={cashback} />
            </View>
          ) : null}
          <ThemedText
            className={`w-full text-left text-lg font-semibold${cashback ? ' pr-28' : ''}`}
            style={{ color: accentColor }}>
            {priceLabel}
          </ThemedText>
        </View>
      ) : cashback ? (
        <View className="w-full flex-row justify-end">
          <ShopProductCashbackChip cashback={cashback} />
        </View>
      ) : null}
    </View>
  );
}