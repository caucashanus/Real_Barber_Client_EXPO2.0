import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';

import type { TeamMemberPageBranch } from '@/api/publicTeamMember';
import Icon from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import type { Locale } from '@/contexts/LanguageContext';
import { SURFACE_CARD_BG_CLASS } from '@/components/layout/SurfaceCard';
import type { TranslationKey } from '@/locales';
import { getTeamMemberBranchName, formatBranchAddressShort } from '@/utils/teamMemberPageHelpers';
import { BARBER_DETAIL_SECTION_SPACING } from '@/constants/barberDetailLayout';
import { branchDetailHref } from '@/constants/profileDetailRoutes';

interface BarberShiftBranchesSectionProps {
  branches: TeamMemberPageBranch[];
  locale: Locale;
  showHeading?: boolean;
  t: (key: TranslationKey) => string;
}

export default function BarberShiftBranchesSection({
  branches,
  locale,
  showHeading = true,
  t,
}: BarberShiftBranchesSectionProps) {
  if (branches.length === 0) return null;

  const branchTitle =
    branches.length === 1 ? t('barberFindMeAtBranch') : t('barberFindMeAtBranches');

  return (
    <View
      className={`w-full max-w-full ${showHeading ? BARBER_DETAIL_SECTION_SPACING : ''} rounded-2xl p-4 ${SURFACE_CARD_BG_CLASS}`}>
      {showHeading ? (
        <ThemedText className="mb-3 text-lg font-semibold">{branchTitle}</ThemedText>
      ) : null}
      <View className="gap-4">
        {branches.map((branch) => {
          const addressLabel = formatBranchAddressShort(branch.address);

          return (
          <Pressable
            key={branch.id}
            onPress={() => router.push(branchDetailHref(branch.id) as never)}
            className="flex-row items-center active:opacity-70">
            {branch.imageUrl ? (
              <Image
                source={{ uri: branch.imageUrl }}
                className="h-12 w-12 rounded-lg"
                contentFit="cover"
              />
            ) : (
              <View className="h-12 w-12 rounded-lg bg-light-primary dark:bg-dark-primary" />
            )}
            <View className="ml-3 flex-1">
              <ThemedText className="font-medium">
                {getTeamMemberBranchName(branch, locale)}
              </ThemedText>
              {addressLabel ? (
                <ThemedText
                  className="text-xs text-light-subtext dark:text-dark-subtext"
                  numberOfLines={1}>
                  {addressLabel}
                </ThemedText>
              ) : null}
            </View>
            <Icon name="ChevronRight" size={20} className="opacity-60" />
          </Pressable>
          );
        })}
      </View>
    </View>
  );
}
