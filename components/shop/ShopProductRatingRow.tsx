import type { ShopReviewStats } from '@real-barber/crm-client';
import { shopHasVisibleReviews } from '@real-barber/crm-client';
import React from 'react';
import { Pressable, View } from 'react-native';

import ShowRating from '@/components/ShowRating';
import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';
import { formatShopRatingAverage } from '@/utils/shopRatingFormat';

type Props = {
  reviewStats?: ShopReviewStats | null;
  onPress?: () => void;
  className?: string;
};

/** Katalogová karta — hvězdy + průměr + N× (web `ShopProductRatingRow`). */
export default function ShopProductRatingRow({ reviewStats, onPress, className = '' }: Props) {
  const { t, locale } = useTranslation();

  if (!shopHasVisibleReviews(reviewStats) || !reviewStats) return null;

  const content = (
    <View className={`w-full items-center ${className}`.trim()}>
      <View className="max-w-full flex-row flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
        <ShowRating
          rating={reviewStats.averageRating}
          size="sm"
          displayMode="stars"
          color="#EAB308"
        />
        <ThemedText className="text-center text-xs font-medium text-light-text dark:text-dark-text">
          {formatShopRatingAverage(reviewStats.averageRating, locale)}
        </ThemedText>
        <ThemedText className="text-center text-xs text-light-subtext dark:text-dark-subtext">
          {t('shopReviewsCountShort').replace('{count}', String(reviewStats.totalReviews))}
        </ThemedText>
      </View>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="w-full active:opacity-70">
      {content}
    </Pressable>
  );
}