import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, View } from 'react-native';

import ThemedText from '@/components/ThemedText';
import { formatRatingValue } from '@/utils/formatRatingValue';

const DETAIL_RATING_STAR_COLOR = '#FACC15';

type Props = {
  rating: number;
  reviewCount?: number;
  locale?: 'cs' | 'en' | 'uk';
  onPress?: () => void;
  className?: string;
};

/** Hodnocení na detailu holiče / pobočky — žlutá hvězda + „4,8 (12)“, ne choice chip. */
export default function DetailProfileRating({
  rating,
  reviewCount,
  locale = 'cs',
  onPress,
  className = '',
}: Props) {
  const formatted = formatRatingValue(rating, locale);
  const showCount = reviewCount != null && reviewCount > 0;

  const content = (
    <View className={`flex-row items-center gap-1.5 ${className}`}>
      <Ionicons name="star" size={20} color={DETAIL_RATING_STAR_COLOR} />
      <ThemedText className="text-base font-semibold">{formatted}</ThemedText>
      {showCount ? (
        <ThemedText className="text-base text-light-subtext dark:text-dark-subtext">
          ({reviewCount})
        </ThemedText>
      ) : null}
    </View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={8}
      className={className ? undefined : 'self-start'}>
      {content}
    </Pressable>
  );
}