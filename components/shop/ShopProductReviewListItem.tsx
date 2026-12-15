import type { ShopProductReview } from '@real-barber/crm-client';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import React from 'react';
import { Pressable, View } from 'react-native';

import Avatar from '@/components/Avatar';
import ShowRating from '@/components/ShowRating';
import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';
import { normalizeReviewDisplayText } from '@/utils/productDetailHelpers';
import { formatShopReviewDateShort } from '@/utils/shopReviewFormat';

type Props = {
  review: ShopProductReview;
  locale: string;
  isLast?: boolean;
};

export default function ShopProductReviewListItem({ review, locale, isLast }: Props) {
  const { t } = useTranslation();
  const text = normalizeReviewDisplayText(review.text);
  const author = review.authorName?.trim() || t('productReviewAuthorAnonymous');
  const dateLabel = formatShopReviewDateShort(review.createdAt, locale);
  const images = review.imageUrls?.filter((url) => url?.trim()) ?? [];

  return (
    <View
      className={`py-5${isLast ? '' : ' border-b border-light-secondary dark:border-dark-secondary'}`}>
      <View className="flex-row items-center gap-2.5">
        <Avatar
          size="xs"
          border
          src={review.authorAvatarUrl ?? undefined}
          name={author}
          fallbackIcon="CircleUserRound"
        />
        <ThemedText className="min-w-0 flex-1 text-xs font-medium text-light-text dark:text-dark-text">
          {author}
        </ThemedText>
      </View>
      <View className="mt-2 flex-row items-center justify-between gap-2">
        <ShowRating rating={review.rating} size="sm" displayMode="stars" color="#EAB308" />
        {dateLabel ? (
          <ThemedText className="shrink-0 text-xs text-light-subtext dark:text-dark-subtext">
            {dateLabel}
          </ThemedText>
        ) : null}
      </View>
      {text ? (
        <ThemedText className="mt-2 text-xs leading-relaxed text-light-text/85 dark:text-dark-text/85">
          {text}
        </ThemedText>
      ) : null}
      {images.length > 0 ? (
        <View className="mt-3 flex-row flex-wrap gap-2">
          {images.map((url) => (
            <Pressable
              key={url}
              accessibilityRole="button"
              onPress={() => void Linking.openURL(url)}
              className="active:opacity-80">
              <Image
                source={{ uri: url }}
                style={{ width: 44, height: 44, borderRadius: 8 }}
                contentFit="cover"
                accessibilityIgnoresInvertColors
              />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}