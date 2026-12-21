import React from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';

import BarberProfileSectionTabs from '@/components/barber/BarberProfileSectionTabs';
import Icon from '@/components/Icon';
import InvertedFlowButton from '@/components/shared/InvertedFlowButton';
import LiveIndicator from '@/components/LiveIndicator';
import ThemedText from '@/components/ThemedText';
import { BARBER_DETAIL_SECTION_TABS_STICKY_ROW_HEIGHT } from '@/constants/barberDetailLayout';
import type { TranslationKey } from '@/locales';
import type { TeamProfileNavSection, TeamProfileNavSectionId } from '@/utils/buildTeamProfileNavSections';
import {
  buildBarberBookingHref,
  getShiftLiveIndicatorVariant,
  type TodayShiftStatus,
} from '@/utils/teamMemberPageHelpers';
import { performSmartBack } from '@/utils/smartBack';

export const BARBER_DETAIL_HEADER_HEIGHT = 48;

interface BarberStickyBarProps {
  visible: boolean;
  sectionTabsStickyVisible: boolean;
  navSections: TeamProfileNavSection[];
  activeNavId: TeamProfileNavSectionId | null;
  onSelectNav: (id: TeamProfileNavSectionId) => void;
  displayName: string;
  employeeId: string;
  shiftStatus: TodayShiftStatus;
  topInset: number;
  t: (key: TranslationKey) => string;
  onPhonePress: () => void;
}

export default function BarberStickyBar({
  visible,
  sectionTabsStickyVisible,
  navSections,
  activeNavId,
  onSelectNav,
  displayName,
  employeeId,
  shiftStatus,
  topInset,
  t,
  onPhonePress,
}: BarberStickyBarProps) {
  const { width } = useWindowDimensions();
  const liveVariant = getShiftLiveIndicatorVariant(shiftStatus);

  if (width >= 768) return null;

  const showTabsRow = navSections.length > 0;
  const tabsRowHeight =
    showTabsRow && visible ? BARBER_DETAIL_SECTION_TABS_STICKY_ROW_HEIGHT : 0;

  return (
    <View
      pointerEvents={visible ? 'box-none' : 'none'}
      style={{ paddingTop: topInset, opacity: visible ? 1 : 0 }}
      className="absolute inset-x-0 top-0 z-40 w-full max-w-full overflow-hidden border-b border-light-secondary bg-light-primary dark:border-dark-secondary dark:bg-dark-primary">
      <View
        style={{ height: BARBER_DETAIL_HEADER_HEIGHT }}
        className="w-full max-w-full flex-row items-center px-global">
        <Pressable
          onPress={performSmartBack}
          accessibilityRole="button"
          accessibilityLabel={t('commonBack')}
          className="h-8 w-8 shrink-0 items-center justify-center active:opacity-70">
          <Icon name="ArrowLeft" size={20} strokeWidth={1.5} />
        </Pressable>

        <View
          pointerEvents={visible ? 'auto' : 'none'}
          className="ml-1.5 min-w-0 flex-1 flex-row items-center">
          <View className="min-w-0 flex-1 flex-row items-center">
            <ThemedText className="min-w-0 flex-1 text-sm font-semibold" numberOfLines={1}>
              {displayName}
            </ThemedText>
            {liveVariant ? (
              <View className="shrink-0 justify-center">
                <LiveIndicator variant={liveVariant} size="sm" />
              </View>
            ) : null}
          </View>

          <Pressable
            onPress={onPhonePress}
            accessibilityRole="button"
            accessibilityLabel={t('barberPhoneCall')}
            className="ml-1.5 h-8 w-8 shrink-0 items-center justify-center rounded-full bg-light-secondary active:opacity-70 dark:bg-dark-secondary">
            <Icon name="Phone" size={14} />
          </Pressable>

          <InvertedFlowButton
            title={t('commonReserve')}
            size="small"
            compact
            className="ml-1.5 shrink-0 !px-2"
            textClassName="text-xs"
            style={{ maxWidth: 108 }}
            href={buildBarberBookingHref({ employeeId })}
          />
        </View>
      </View>

      {showTabsRow ? (
        <View
          pointerEvents={sectionTabsStickyVisible ? 'auto' : 'none'}
          style={{
            opacity: sectionTabsStickyVisible ? 1 : 0,
            height: tabsRowHeight,
            overflow: 'hidden',
          }}
          className={
            sectionTabsStickyVisible
              ? 'w-full border-t border-light-secondary dark:border-dark-secondary'
              : 'w-full'
          }>
          <View className="flex-1 justify-center">
            <BarberProfileSectionTabs
              sections={navSections}
              activeId={activeNavId}
              t={t}
              onSelect={onSelectNav}
              appearance="sticky"
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}