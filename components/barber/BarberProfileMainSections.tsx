import React from 'react';
import { View, type View as RNView } from 'react-native';

import {
  BARBER_DETAIL_RESERVE_PIN_SENTINEL_HEIGHT,
  BARBER_DETAIL_SECTION_TABS_PIN_SENTINEL_HEIGHT,
  BARBER_PROFILE_SECTION_TABS_CONTENT_GAP_PX,
} from '@/constants/barberDetailLayout';

import type {
  TeamMemberHighlight,
  TeamMemberMediaItem,
  TeamMemberPageBranch,
  TeamMemberPageEmployee,
  TeamMemberPageReview,
  TeamMemberRelatedEmployee,
  TeamMemberShiftDay,
} from '@/api/publicTeamMember';
import type { Locale } from '@/contexts/LanguageContext';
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
import type { TranslationKey } from '@/locales';
import type { BarberNearestSlotDayGroup } from '@/utils/teamMemberPageHelpers';
import {
  buildTeamProfileNavSections,
  type TeamProfileNavSectionId,
} from '@/utils/buildTeamProfileNavSections';
import { BARBER_DETAIL_SECTION_SPACING } from '@/constants/barberDetailLayout';

type Props = {
  employee: TeamMemberPageEmployee;
  employeeId: string;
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
  reservePinSentinelRef: React.RefObject<View | null | undefined>;
  onReservePinSentinelLayout: () => void;
  sectionTabsPinSentinelRef: React.RefObject<View | null | undefined>;
  onSectionTabsPinSentinelLayout: () => void;
  sectionTabsStickyVisible: boolean;
  t: (key: TranslationKey) => string;
};

export default function BarberProfileMainSections(props: Props) {
  const {
    employee,
    employeeId,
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
  } = props;

  const sectionTitle = (id: TeamProfileNavSectionId) => {
    const row = navSections.find((s) => s.id === id);
    return row ? t(row.titleKey) : '';
  };

  return (
  <View className="w-full max-w-full">
      <View className={`w-full ${BARBER_DETAIL_SECTION_SPACING}`}>
        <BarberProfileBookCtaRow employeeId={employeeId} displayName={displayName} t={t} />
        <View
          ref={reservePinSentinelRef}
          collapsable={false}
          onLayout={onReservePinSentinelLayout}
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ height: BARBER_DETAIL_RESERVE_PIN_SENTINEL_HEIGHT, width: '100%' }}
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
      <View
        ref={sectionTabsPinSentinelRef}
        collapsable={false}
        onLayout={onSectionTabsPinSentinelLayout}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ height: BARBER_DETAIL_SECTION_TABS_PIN_SENTINEL_HEIGHT, width: '100%' }}
      />
      <View
        pointerEvents="none"
        style={{ height: BARBER_PROFILE_SECTION_TABS_CONTENT_GAP_PX, width: '100%' }}
      />

      {shiftCalendarConfigured ? (
        <BarberProfileSection
          id="availability"
          title={sectionTitle('availability')}
          scrollContentRef={scrollContentRef}
          remeasureGeneration={sectionRemeasureGeneration}
          onMeasure={onMeasureSection}>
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
        </BarberProfileSection>
      ) : null}

      {showNearestSlotsSection ? (
        <BarberProfileSection
          id="nearestSlots"
          title={sectionTitle('nearestSlots')}
          scrollContentRef={scrollContentRef}
          remeasureGeneration={sectionRemeasureGeneration}
          onMeasure={onMeasureSection}>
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
        </BarberProfileSection>
      ) : null}

      {showSkills ? (
        <BarberProfileSection
          id="skills"
          title={sectionTitle('skills')}
          scrollContentRef={scrollContentRef}
          remeasureGeneration={sectionRemeasureGeneration}
          onMeasure={onMeasureSection}>
          <BarberSkillsSection employee={employee} locale={locale} embedded showHeading={false} t={t} />
        </BarberProfileSection>
      ) : null}

      {showAbout ? (
        <BarberProfileSection
          id="about"
          title={sectionTitle('about')}
          scrollContentRef={scrollContentRef}
          remeasureGeneration={sectionRemeasureGeneration}
          onMeasure={onMeasureSection}>
          <BarberAboutSection description={bio} embedded showHeading={false} t={t} />
        </BarberProfileSection>
      ) : null}

      <BarberProfileSection
        id="reviews"
        title={sectionTitle('reviews')}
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
            embedded
            showHeading={false}
            t={t}
          />
      </BarberProfileSection>

      {!showHeroWorkGallery && showMedia ? (
        <BarberProfileSection
          id="work"
          title={sectionTitle('work')}
          scrollContentRef={scrollContentRef}
          remeasureGeneration={sectionRemeasureGeneration}
          onMeasure={onMeasureSection}>
          <BarberWorkSamplesSection
            media={mediaItems}
            onMediaPress={onMediaPress}
            embedded
            showHeading={false}
            t={t}
          />
        </BarberProfileSection>
      ) : null}

      {shiftBranches.length > 0 ? (
        <BarberProfileSection
          id="branches"
          title={shiftBranches.length === 1 ? t('barberFindMeAtBranch') : t('barberFindMeAtBranches')}>
          <BarberShiftBranchesSection
            branches={shiftBranches}
            locale={locale}
            showHeading={false}
            t={t}
          />
        </BarberProfileSection>
      ) : null}

      <BarberOtherBarbersSection employees={otherEmployees} locale={locale} t={t} />
  </View>
  );
}