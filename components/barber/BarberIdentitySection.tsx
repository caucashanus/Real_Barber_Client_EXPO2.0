import React from 'react';
import { View } from 'react-native';

import LiveIndicator from '@/components/LiveIndicator';
import DetailProfileRating from '@/components/DetailProfileRating';
import IsNewBadge from '@/components/shared/IsNewBadge';
import Avatar from '@/components/Avatar';
import BarberProfileHeaderActions from '@/components/barber/BarberProfileHeaderActions';
import ThemedText from '@/components/ThemedText';
import EmployeeBirthdayBadge from '@/components/shared/EmployeeBirthdayBadge';
import { getShiftLiveIndicatorVariant, type TodayShiftStatus } from '@/utils/teamMemberPageHelpers';
import type { EmployeeBirthdayBadgeModel } from '@/utils/employeeBirthday';
import { getLanguageFlagEmoji } from '@/utils/phone';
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
  t,
}: BarberIdentitySectionProps) {
  const languageList = (languages ?? []).filter(Boolean);
  const liveVariant = getShiftLiveIndicatorVariant(shiftStatus);
  const isHeroCard = presentation === 'heroCard';

  const titleBlock = (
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

              {average > 0 ? (
                <View className="mt-2">
                  {isNew ? (
                    <View className="flex-row flex-wrap items-center">
                      <DetailProfileRating
                        rating={average}
                        reviewCount={reviewCount}
                        locale={locale}
                        onPress={onScrollToReviews}
                      />
                      <View className="ml-2">
                        <IsNewBadge />
                      </View>
                    </View>
                  ) : (
                    <DetailProfileRating
                      rating={average}
                      reviewCount={reviewCount}
                      locale={locale}
                      onPress={onScrollToReviews}
                    />
                  )}
                </View>
              ) : isNew ? (
                <View className="mt-2">
                  <IsNewBadge />
                </View>
              ) : null}

              {languageList.length > 0 ? (
                <View className="mt-1 flex-row items-center gap-x-1.5">
                  <ThemedText className="shrink-0 text-xs font-normal text-light-subtext dark:text-dark-subtext">
                    {t('barberLanguages')}
                  </ThemedText>
                  <View className="flex-row items-center gap-x-1">
                    {languageList.map((language, index) => {
                      const flag = getLanguageFlagEmoji(language);
                      if (!flag) return null;
                      return (
                        <ThemedText key={`${language}-${index}`} className="text-base leading-5">
                          {flag}
                        </ThemedText>
                      );
                    })}
                  </View>
                </View>
              ) : null}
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
      showFavorite={!isHeroCard}
      t={t}
    />
  );

  if (isHeroCard) {
    return (
      <View>
        <View className="flex-row items-start gap-3">
          <Avatar size="lg" src={avatarUrl ?? undefined} name={displayName} />
          <View className="min-w-0 flex-1">
            <View className="flex-row items-start justify-between gap-2">
              {titleBlock}
              {actions}
            </View>
          </View>
        </View>
        {bioPreview?.trim() ? (
          <ThemedText
            className="mt-4 text-sm leading-6 text-light-subtext dark:text-dark-subtext"
            numberOfLines={4}>
            {bioPreview.trim()}
          </ThemedText>
        ) : null}
      </View>
    );
  }

  return (
    <View>
      <View className="flex-row items-start gap-3">
        <Avatar size="lg" src={avatarUrl ?? undefined} name={displayName} />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-start justify-between gap-2">
            {titleBlock}
            {actions}
          </View>
        </View>
      </View>
    </View>
  );
}
