import type { ShopProductReview } from '@real-barber/crm-client';
import React from 'react';
import { View } from 'react-native';

import ShopProductReviewListItem from '@/components/shop/ShopProductReviewListItem';
import ShopProductReviewWritePopover from '@/components/shop/ShopProductReviewWritePopover';
import ThemedText from '@/components/ThemedText';
import { SHOP_PRODUCT_REVIEWS_SECTION_ID } from '@/constants/shopProductReviews';
import { useTranslation } from '@/hooks/useTranslation';

type Props = {
  reviews: ShopProductReview[];
  loadingMoreReviews?: boolean;
};

export default function ShopProductReviewsSection({
  reviews,
  loadingMoreReviews = false,
}: Props) {
  const { t, locale } = useTranslation();

  return (
    <View className="mt-8" nativeID={SHOP_PRODUCT_REVIEWS_SECTION_ID} accessibilityLabel={t('shopReviewsTitle')}>
      <View className="flex-row items-center justify-between gap-3">
        <ThemedText className="shrink text-base font-bold text-light-text dark:text-dark-text">
          {t('shopReviewsTitle')}
        </ThemedText>
        <ShopProductReviewWritePopover />
      </View>

      {reviews.length === 0 ? (
        <ThemedText className="mt-8 text-sm text-light-subtext dark:text-dark-subtext">
          {t('barberNoReviews')}
        </ThemedText>
      ) : (
        <View className="mt-8">
          {reviews.map((review, index) => (
            <ShopProductReviewListItem
              key={review.id}
              review={review}
              locale={locale}
              isLast={index === reviews.length - 1 && !loadingMoreReviews}
            />
          ))}
          {loadingMoreReviews ? (
            <ThemedText className="py-3 text-center text-xs text-light-subtext dark:text-dark-subtext">
              {t('shopReviewsLoadingMore')}
            </ThemedText>
          ) : null}
        </View>
      )}
    </View>
  );
}