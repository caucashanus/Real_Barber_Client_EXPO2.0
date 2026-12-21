import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View, useWindowDimensions } from 'react-native';

import BarberProfileSectionTabs from '@/components/barber/BarberProfileSectionTabs';
import Icon from '@/components/Icon';
import InvertedFlowButton from '@/components/shared/InvertedFlowButton';
import LiveIndicator from '@/components/LiveIndicator';
import ThemedText from '@/components/ThemedText';
import { BARBER_DETAIL_SECTION_TABS_STICKY_ROW_HEIGHT } from '@/constants/barberDetailLayout';
import type { TranslationKey } from '@/locales';
import {
  buildBarberBookingHref,
  getShiftLiveIndicatorVariant,
  type TodayShiftStatus,
} from '@/utils/teamMemberPageHelpers';
import type { TeamProfileNavSection } from '@/utils/buildTeamProfileNavSections';
import type { TeamProfileNavSectionId } from '@/utils/buildTeamProfileNavSections';
import { performSmartBack } from '@/utils/smartBack';

/** Výška řádku sticky lišty (bez safe-area inset). */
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
  /** Safe area nahoře — jen standalone `/screens/*` (home stack už má inset v layoutu). */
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
  const isMobile = width < 768;
  const contentOpacity = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const tabsOpacity = useRef(new Animated.Value(sectionTabsStickyVisible ? 1 : 0)).current;
  const liveVariant = getShiftLiveIndicatorVariant(shiftStatus);
  const reserveHref = buildBarberBookingHref({ employeeId });

  useEffect(() => {
    Animated.timing(contentOpacity, {
      toValue: visible ? 1 : 0,
      duration: visible ? 120 : 80,
      useNativeDriver: true,
    }).start();
  }, [visible, contentOpacity]);

  useEffect(() => {
    Animated.timing(tabsOpacity, {
      toValue: sectionTabsStickyVisible ? 1 : 0,
      duration: sectionTabsStickyVisible ? 120 : 80,
      useNativeDriver: true,
    }).start();
  }, [sectionTabsStickyVisible, tabsOpacity]);

  if (!isMobile) return null;

  const showTabsRow = navSections.length > 0;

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

        <Animated.View
          pointerEvents={visible ? 'auto' : 'none'}
          style={{ opacity: contentOpacity, flex: 1, minWidth: 0 }}
          className="ml-1.5 max-w-full flex-row items-center">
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
            href={reserveHref}
          />
        </Animated.View>
      </View>

      {showTabsRow ? (
        <Animated.View
          pointerEvents={sectionTabsStickyVisible ? 'auto' : 'none'}
          style={{
            opacity: tabsOpacity,
            height: sectionTabsStickyVisible ? BARBER_DETAIL_SECTION_TABS_STICKY_ROW_HEIGHT : 0,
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
        </Animated.View>
      ) : null}
    </View>
  );
}