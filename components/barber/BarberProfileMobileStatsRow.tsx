import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, View } from 'react-native';

import IsNewBadge from '@/components/shared/IsNewBadge';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { formatCompactCount } from '@/utils/formatCompactCount';
import { formatRatingValue } from '@/utils/formatRatingValue';
import { getLanguageFlagEmoji } from '@/utils/phone';

const RATING_STAR_COLOR = '#FACC15';

type Props = {
  average: number;
  reviewCount?: number;
  locale: 'cs' | 'en' | 'uk';
  languages: string[];
  isNew: boolean;
  onPressReviews: () => void;
  t: (key: TranslationKey) => string;
  className?: string;
};

export function barberProfileHasStats(average: number, reviewCount?: number): boolean {
  return average > 0 || (reviewCount != null && reviewCount > 0);
}

function MetaDot() {
  return (
    <ThemedText
      className="text-sm text-light-subtext dark:text-dark-subtext"
      style={{ opacity: 0.45 }}
      accessibilityElementsHidden
      importantForAccessibility="no">
      ·
    </ThemedText>
  );
}

export default function BarberProfileMobileStatsRow({
  average,
  reviewCount,
  locale,
  languages,
  isNew,
  onPressReviews,
  t,
  className = '',
}: Props) {
  const hasStats = barberProfileHasStats(average, reviewCount);
  const showRating = average > 0 || (reviewCount ?? 0) > 0;
  const languageList = languages.filter(Boolean);
  const showLanguages = languageList.length > 0;
  const showNewInRow = isNew && !hasStats;

  if (!showRating && !showLanguages && !showNewInRow) return null;

  const blocks: React.ReactNode[] = [];

  if (showRating) {
    const hasAverage = average > 0;
    const count = reviewCount ?? 0;
    const showCount = count > 0;
    const prefix = t('barberProfileStatRating');

    blocks.push(
      <Pressable
        key="rating"
        onPress={onPressReviews}
        accessibilityRole="link"
        className="max-w-full shrink flex-row flex-wrap items-center">
        <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">{prefix}</ThemedText>
        {hasAverage ? (
          <>
            <ThemedText className="text-sm font-semibold tabular-nums text-black dark:text-white">
              {' '}
              {formatRatingValue(average, locale)}
            </ThemedText>
            <View className="ml-0.5">
              <Ionicons name="star" size={12} color={RATING_STAR_COLOR} />
            </View>
          </>
        ) : null}
        {showCount ? (
          <ThemedText className="text-sm font-normal tabular-nums text-light-subtext dark:text-dark-subtext">
            {hasAverage ? ' ' : ' '}({formatCompactCount(count, locale)})
          </ThemedText>
        ) : null}
      </Pressable>
    );
  }

  if (showLanguages) {
    blocks.push(
      <View key="languages" className="max-w-full shrink flex-row flex-wrap items-center">
        <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
          {t('barberLanguages')}
        </ThemedText>
        <View className="ml-1 flex-row items-center" style={{ gap: 2 }}>
          {languageList.map((language, index) => {
            const flag = getLanguageFlagEmoji(language) ?? '🌐';
            return (
              <ThemedText
                key={`${language}-${index}`}
                className="text-sm leading-5"
                accessibilityLabel={language}>
                {flag}
              </ThemedText>
            );
          })}
        </View>
      </View>
    );
  }

  if (showNewInRow) {
    blocks.push(
      <View key="new" className="shrink">
        <IsNewBadge />
      </View>
    );
  }

  return (
    <View className={`max-w-full flex-row flex-wrap items-center ${className}`} style={{ rowGap: 4 }}>
      {blocks.map((block, index) => (
        <View key={`meta-${index}`} className="mb-1 mr-2 shrink flex-row items-center">
          {index > 0 ? (
            <View className="mr-2">
              <MetaDot />
            </View>
          ) : null}
          {block}
        </View>
      ))}
    </View>
  );
}