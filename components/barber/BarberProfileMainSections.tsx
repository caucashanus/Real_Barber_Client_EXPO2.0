import React from 'react';
import { View, type View as RNView } from 'react-native';

import type {
  TeamMemberMediaItem,
  TeamMemberPageBranch,
  TeamMemberPageEmployee,
  TeamMemberPageReview,
  TeamMemberRelatedEmployee,
  TeamMemberShiftDay,
} from '@/api/publicTeamMember';
import BarberAboutSection from '@/components/barber/BarberAboutSection';
import BarberAvailabilitySection from '@/components/barber/BarberAvailabilitySection';
import BarberOtherBarbersSection from '@/components/barber/BarberOtherBarbersSection';
import BarberProfileSection from '@/components/barber/BarberProfileSection';
import BarberProfileSectionTabs from '@/components/barber/BarberProfileSectionTabs';
import BarberReviewsSection from '@/components/barber/BarberReviewsSection';
import BarberShiftBranchesSection from '@/components/barber/BarberShiftBranchesSection';
import BarberSkillsSection from '@/components/barber/BarberSkillsSection';
import BarberTodaySlotsSection from '@/components/barber/BarberTodaySlotsSection';
import BarberWorkSamplesSection from '@/components/barber/BarberWorkSamplesSection';
import BarberProfileBookCtaRow from '@/components/barber/BarberProfileBookCtaRow';
import type { Locale } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/locales';
import {
  BARBER_DETAIL_RESERVE_PIN_SENTINEL_HEIGHT,
  BARBER_DETAIL_SECTION_SPACING,
  BARBER_DETAIL_SECTION_TABS_PIN_SENTINEL_HEIGHT,
  BARBER_PROFILE_SECTION_TABS_CONTENT_GAP_PX,
} from '@/constants/barberDetailLayout';
import type { BarberNearestSlotDayGroup } from '@/utils/teamMemberPageHelpers';
import {
  buildTeamProfileNavSections,
  type TeamProfileNavSectionId,
} from '@/utils/buildTeamProfileNavSections';

type Props = {
  employee: TeamMemberPageEmployee;
  displayName: string;
  bio: string | null;
  locale: Locale;
  today: string;
  shiftCalendarConfigured: boolean;
  shiftCalendar: TeamMemberShiftDay[] | undefined;
  branches: TeamMemberPageBranch[];
  shiftBranches: TeamMemberPageBranch[];
  nearestSlotDayGroups: BarberNearestSlotDayGroup[];
  showNearestSlotsSection: boolean;
  showAbout: boolean;
  showSkills: boolean;
  showMedia: boolean;
  showHeroWorkGallery: boolean;
  mediaItems: TeamMemberMediaItem[];
  otherEmployees: TeamMemberRelatedEmployee[];
  reviews: TeamMemberPageReview[];
  hasReviewed: boolean;
  ownReviewIds: Set<string>;
  reviewParams: string;
  displayTotal: number;
  reviewsPagination: {
    showPagination: boolean;
    loading: boolean;
    error: string | null;
    canGoPrevious: boolean;
    canGoNext: boolean;
    goPrevious: () => void;
    goNext: () => void;
  };
  navSections: ReturnType<typeof buildTeamProfileNavSections>;
  activeNavId: TeamProfileNavSectionId | null;
  onSelectNav: (id: TeamProfileNavSectionId) => void;
  scrollContentRef: React.RefObject<RNView | null>;
  sectionRemeasureGeneration: number;
  onMeasureSection: (id: TeamProfileNavSectionId, y: number) => void;
  onMediaPress: (item: TeamMemberMediaItem) => void;
  reservePinSentinelRef: React.RefObject<View | null>;
  onReservePinSentinelLayout: () => void;
  sectionTabsPinSentinelRef: React.RefObject<View | null>;
  onSectionTabsPinSentinelLayout: () => void;
  sectionTabsStickyVisible: boolean;
  t: (key: TranslationKey) => string;
};

function PinSentinel({
  sentinelRef,
  height,
  onLayout,
}: {
  sentinelRef: React.RefObject<View | null>;
  height: number;
  onLayout: () => void;
}) {
  return (
    <View
      ref={sentinelRef}
      collapsable={false}
      onLayout={onLayout}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height, width: '100%' }}
    />
  );
}

export default function BarberProfileMainSections({
  employee,
  displayName,
  bio,
  locale,
  today,
  shiftCalendarConfigured,
  shiftCalendar,
  branches,
  shiftBranches,
  nearestSlotDayGroups,
  showNearestSlotsSection,
  showAbout,
  showSkills,
  showMedia,
  showHeroWorkGallery,
  mediaItems,
  otherEmployees,
  reviews,
  hasReviewed,
  ownReviewIds,
  reviewParams,
  displayTotal,
  reviewsPagination,
  navSections,
  activeNavId,
  onSelectNav,
  scrollContentRef,
  sectionRemeasureGeneration,
  onMeasureSection,
  onMediaPress,
  reservePinSentinelRef,
  onReservePinSentinelLayout,
  sectionTabsPinSentinelRef,
  onSectionTabsPinSentinelLayout,
  sectionTabsStickyVisible,
  t,
}: Props) {
  const employeeId = employee.id;
  const sectionMeasure = {
    scrollContentRef,
    remeasureGeneration: sectionRemeasureGeneration,
    onMeasure: onMeasureSection,
  };
  const titleFor = (id: TeamProfileNavSectionId) => {
    const row = navSections.find((s) => s.id === id);
    return row ? t(row.titleKey) : '';
  };

  const wrap = (id: TeamProfileNavSectionId, content: React.ReactNode) => (
    <BarberProfileSection id={id} title={titleFor(id)} {...sectionMeasure}>
      {content}
    </BarberProfileSection>
  );

  return (
    <View className="w-full max-w-full">
      <View className={`w-full ${BARBER_DETAIL_SECTION_SPACING}`}>
        <BarberProfileBookCtaRow employeeId={employeeId} displayName={displayName} t={t} />
        <PinSentinel
          sentinelRef={reservePinSentinelRef}
          height={BARBER_DETAIL_RESERVE_PIN_SENTINEL_HEIGHT}
          onLayout={onReservePinSentinelLayout}
        />
      </View>

      <BarberProfileSectionTabs
        sections={navSections}
        activeId={activeNavId}
        t={t}
        onSelect={onSelectNav}
        className="mt-2"
        suppressed={sectionTabsStickyVisible}
      />
      <PinSentinel
        sentinelRef={sectionTabsPinSentinelRef}
        height={BARBER_DETAIL_SECTION_TABS_PIN_SENTINEL_HEIGHT}
        onLayout={onSectionTabsPinSentinelLayout}
      />
      <View
        pointerEvents="none"
        style={{ height: BARBER_PROFILE_SECTION_TABS_CONTENT_GAP_PX, width: '100%' }}
      />

      {shiftCalendarConfigured
        ? wrap(
            'availability',
            <BarberAvailabilitySection
              employeeId={employeeId}
              shiftCalendar={shiftCalendar}
              branches={branches}
              today={today}
              locale={locale}
              calendarConfigured={shiftCalendarConfigured}
              embedded
              showHeading={false}
              t={t}
            />
          )
        : null}

      {showNearestSlotsSection
        ? wrap(
            'nearestSlots',
            <BarberTodaySlotsSection
              employeeId={employeeId}
              employeeName={displayName}
              branches={branches}
              locale={locale}
              dayGroups={nearestSlotDayGroups}
              today={today}
              showHeading={false}
              t={t}
            />
          )
        : null}

      {showSkills
        ? wrap(
            'skills',
            <BarberSkillsSection employee={employee} locale={locale} embedded showHeading={false} t={t} />
          )
        : null}

      {showAbout
        ? wrap('about', <BarberAboutSection description={bio} embedded showHeading={false} t={t} />)
        : null}

      <BarberProfileSection
        id="reviews"
        title={titleFor('reviews')}
        showTitle={false}
        allowHorizontalBleed
        scrollContentRef={scrollContentRef}
        remeasureGeneration={sectionRemeasureGeneration}
        onMeasure={onMeasureSection}>
        <BarberReviewsSection
          reviews={reviews}
          hasReviewed={hasReviewed}
          ownReviewIds={ownReviewIds}
          reviewParams={reviewParams}
          displayTotal={displayTotal}
          locale={locale}
          showPagination={reviewsPagination.showPagination}
          reviewsLoading={reviewsPagination.loading}
          reviewsError={reviewsPagination.error}
          canGoPrevious={reviewsPagination.canGoPrevious}
          canGoNext={reviewsPagination.canGoNext}
          onPrevious={reviewsPagination.goPrevious}
          onNext={reviewsPagination.goNext}
          onLayout={() => {}}
          embedded={false}
          t={t}
        />
      </BarberProfileSection>

      {!showHeroWorkGallery && showMedia
        ? wrap(
            'work',
            <BarberWorkSamplesSection
              media={mediaItems}
              onMediaPress={onMediaPress}
              embedded
              showHeading={false}
              t={t}
            />
          )
        : null}

      {shiftBranches.length > 0 ? (
        <BarberProfileSection
          id="branches"
          title={shiftBranches.length === 1 ? t('barberFindMeAtBranch') : t('barberFindMeAtBranches')}>
          <BarberShiftBranchesSection branches={shiftBranches} locale={locale} showHeading={false} t={t} />
        </BarberProfileSection>
      ) : null}

      <BarberOtherBarbersSection employees={otherEmployees} locale={locale} t={t} />
    </View>
  );
}