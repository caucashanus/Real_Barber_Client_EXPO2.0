import React from 'react';
import { View } from 'react-native';

import LiveIndicator from '@/components/LiveIndicator';
import IsNewBadge from '@/components/shared/IsNewBadge';
import BarberProfileStoryAvatar from '@/components/barber/BarberProfileStoryAvatar';
import BarberProfileHeaderActions from '@/components/barber/BarberProfileHeaderActions';
import BarberProfileMobileStatsRow, {
  barberProfileHasStats,
} from '@/components/barber/BarberProfileMobileStatsRow';
import ThemedText from '@/components/ThemedText';
import EmployeeBirthdayBadge from '@/components/shared/EmployeeBirthdayBadge';
import { getShiftLiveIndicatorVariant, type TodayShiftStatus } from '@/utils/teamMemberPageHelpers';
import type { EmployeeBirthdayBadgeModel } from '@/utils/employeeBirthday';
import type { TranslationKey } from '@/locales';

interface BarberIdentitySectionProps {
  /** `heroCard` — jméno a meta v zaoblené kartě pod hero fotkou (bez bočního avatara). */
  presentation?: 'inline' | 'heroCard';
  employeeId: string;
  displayName: string;
  avatarUrl?: string | null;
  average: number;
  reviewCount?: number;
  locale?: 'cs' | 'en' | 'uk';
  languages?: string[];
  shiftStatus: TodayShiftStatus;
  shareUrl: string;
  shareTitle: string;
  shareEmailSubject: string;
  shareEmailBody: string;
  onScrollToReviews: () => void;
  isNew?: boolean;
  birthdayBadge?: EmployeeBirthdayBadgeModel | null;
  /** Krátký popis pod jménem (hero karta, Propia-style). */
  bioPreview?: string | null;
  storyThumbUrl?: string | null;
  storyPreviewId?: string | null;
  onOpenStories?: () => void;
  t: (key: TranslationKey) => string;
}

export default function BarberIdentitySection({
  presentation = 'inline',
  employeeId,
  displayName,
  avatarUrl,
  average,
  reviewCount,
  locale = 'cs',
  languages,
  shiftStatus,
  shareUrl,
  shareTitle,
  shareEmailSubject,
  shareEmailBody,
  onScrollToReviews,
  isNew = false,
  birthdayBadge,
  bioPreview,
  storyThumbUrl,
  storyPreviewId,
  onOpenStories,
  t,
}: BarberIdentitySectionProps) {
  const languageList = (languages ?? []).filter(Boolean);
  const liveVariant = getShiftLiveIndicatorVariant(shiftStatus);
  const isHeroCard = presentation === 'heroCard';
  const hasStats = barberProfileHasStats(average, reviewCount);

  const nameRow = (
    <View className="min-w-0 flex-1 items-start">
      <View className="max-w-full flex-row items-center">
        <ThemedText
          className={`shrink font-semibold ${isHeroCard ? 'text-3xl' : 'text-2xl'}`}
          numberOfLines={2}>
          {displayName}
        </ThemedText>
        {liveVariant ? (
          <View className="ml-3 justify-center">
            <LiveIndicator variant={liveVariant} size="default" />
          </View>
        ) : null}
        {birthdayBadge ? (
          <View className={liveVariant ? 'ml-2' : 'ml-3'}>
            <EmployeeBirthdayBadge popoverText={birthdayBadge.popoverText} />
          </View>
        ) : null}
      </View>
    </View>
  );

  const actions = (
    <BarberProfileHeaderActions
      employeeId={employeeId}
      displayName={displayName}
      shareUrl={shareUrl}
      shareTitle={shareTitle}
      shareEmailSubject={shareEmailSubject}
      shareEmailBody={shareEmailBody}
      onScrollToReviews={onScrollToReviews}
      showFavorite={false}
      t={t}
    />
  );

  const metaBlock = (
    <View className="mt-3 w-full max-w-full">
      {isNew && hasStats ? <IsNewBadge className="mb-2" /> : null}
      <BarberProfileMobileStatsRow
        average={average}
        reviewCount={reviewCount}
        locale={locale}
        languages={languageList}
        isNew={isNew}
        onPressReviews={onScrollToReviews}
        t={t}
      />
    </View>
  );

  return (
    <View>
      <View
        className="flex-row items-start"
        style={isHeroCard ? undefined : { columnGap: 12 }}>
        <View className={`shrink-0 ${isHeroCard ? 'mr-4' : ''}`}>
          <BarberProfileStoryAvatar
            employeeId={employeeId}
            displayName={displayName}
            avatarUrl={avatarUrl}
            storyThumbUrl={storyThumbUrl}
            storyPreviewId={storyPreviewId}
            onOpenStories={onOpenStories}
          />
        </View>
        <View className="min-w-0 flex-1">
          <View className="flex-row items-start justify-between" style={{ columnGap: 8 }}>
            {nameRow}
            <View className="shrink-0">{actions}</View>
          </View>
          {bioPreview?.trim() ? (
            <ThemedText
              className="mt-2 text-sm leading-7 text-light-subtext dark:text-dark-subtext"
              numberOfLines={5}>
              {bioPreview.trim()}
            </ThemedText>
          ) : null}
        </View>
      </View>
      {metaBlock}
    </View>
  );
}