import { useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from "expo-router/react-navigation";
import React, { useCallback, useMemo, useRef } from 'react';
import {
  RefreshControl,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import { ActionSheetRef } from 'react-native-actions-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { TeamMemberMediaItem } from '@/api/publicTeamMember';
import { useAccentColor } from '@/contexts/AccentColorContext';
import { useDetailScrollContentClassName, useDetailTopHeader } from '@/contexts/DetailScreenLayoutContext';
import { useHomeTabScrollSync } from '@/hooks/useHomeTabScrollSync';
import { useBarberDetailScreen } from '@/hooks/useBarberDetailScreen';
import { useTranslation } from '@/hooks/useTranslation';
import Header from '@/components/Header';
import SiteLoadingState from '@/components/SiteLoadingState';
import { OperatorCallUsSheet } from '@/components/OperatorSupportSheet';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import BranchContactActions from '@/components/branch/BranchContactActions';
import BarberCombinedProfileCard from '@/components/barber/BarberCombinedProfileCard';
import BarberIdentitySection from '@/components/barber/BarberIdentitySection';
import BarberTodaySlotsSection from '@/components/barber/BarberTodaySlotsSection';
import BarberReviewsSection from '@/components/barber/BarberReviewsSection';
import BarberShiftBranchesSection from '@/components/barber/BarberShiftBranchesSection';
import SiteBreadcrumbs from '@/components/shared/SiteBreadcrumbs';
import BarberStoriesSection from '@/components/barber/BarberStoriesSection';
import MediaFullscreenModal from '@/components/detail/MediaFullscreenModal';
import { buildEmployeeShareCopy } from '@/utils/branchShareHelpers';
import {
  getTeamMemberProfileShareUrl,
} from '@/utils/teamMemberPageHelpers';
import BarberDetailWorkGallery from '@/components/barber/BarberDetailWorkGallery';
import {
  BARBER_DETAIL_HERO_MEDIA_ENABLED,
  BARBER_DETAIL_SECTION_SPACING,
  BARBER_DETAIL_SHEET_OVERLAP_PX,
  BARBER_DETAIL_SHEET_TOP_RADIUS_PX,
} from '@/constants/barberDetailLayout';
import { barberWorkMediaForHero } from '@/utils/barberDetailHero';
import { CONTENT_HORIZONTAL_PADDING } from '@/utils/contentCarouselLayout';
import { WORK_GALLERY_DESKTOP_BREAKPOINT } from '@/utils/teamProfileWorkGalleryLayout';
import { teamMemberBreadcrumbItems } from '@/utils/breadcrumbs';
import { showIsNew } from '@/utils/crmIsNew';
import { resolveEmployeeBirthdayBadgeForProfile } from '@/utils/employeeBirthday';

export default function BarberDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { accentColor } = useAccentColor();
  const { scrollRef, scrollY, onScroll, scrollEventThrottle, animatedScroll } =
    useHomeTabScrollSync();
  const insets = useSafeAreaInsets();
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const showTopHeader = useDetailTopHeader();
  const scrollContentClassName = useDetailScrollContentClassName();
  const useHeroMediaLayout = BARBER_DETAIL_HERO_MEDIA_ENABLED;

  const {
    employee,
    loading,
    refreshing,
    refresh,
    error,
    displayName,
    bio,
    nearestSlotDayGroups,
    todayShiftStatus,
    shiftCalendarConfigured,
    today,
    shiftBranches,
    showNearestSlotsSection,
    showAbout,
    showSkills,
    showMedia,
    showStoriesGallery,
    reviews,
    reviewsPagination,
    hasReviewed,
    ownReviewIds,
    reviewParams,
    average,
    displayTotal,
    locale,
    fullscreenMedia,
    setFullscreenMedia,
  } = useBarberDetailScreen(id ?? '');

  const callUsSheetRef = useRef<ActionSheetRef>(null);
  const reviewsSectionYRef = useRef(0);
  const profileCardYRef = useRef(0);
  const availabilityInCardYRef = useRef(0);

  useFocusEffect(
    useCallback(() => {
      scrollY.setValue(0);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, [scrollRef, scrollY])
  );

  const handleProfileCardLayout = useCallback((event: LayoutChangeEvent) => {
    profileCardYRef.current = event.nativeEvent.layout.y;
  }, []);

  const scrollToReviews = useCallback(() => {
    scrollRef.current?.scrollTo({ y: Math.max(0, reviewsSectionYRef.current - 16), animated: true });
  }, []);

  const scrollToAvailability = useCallback(() => {
    scrollRef.current?.scrollTo({
      y: Math.max(0, profileCardYRef.current + availabilityInCardYRef.current - 16),
      animated: true,
    });
  }, []);

  const handleAvailabilityLayout = useCallback((event: LayoutChangeEvent) => {
    availabilityInCardYRef.current = event.nativeEvent.layout.y;
  }, []);

  const mediaItems = useMemo(() => employee?.media ?? [], [employee?.media]);
  const shiftCalendar = useMemo(() => employee?.shiftCalendar, [employee?.shiftCalendar]);
  const stories = useMemo(() => employee?.stories ?? [], [employee?.stories]);
  const branches = useMemo(() => employee?.branches ?? [], [employee?.branches]);

  const fullscreenEmployeeMedia = useMemo(() => {
    if (!fullscreenMedia) return null;
    return {
      url: fullscreenMedia.url,
      type: (fullscreenMedia.type === 'video' ? 'video' : 'image') as 'image' | 'video',
    };
  }, [fullscreenMedia]);

  const profileShareUrl = useMemo(
    () => (employee ? getTeamMemberProfileShareUrl(employee, locale) : ''),
    [employee, locale]
  );

  const employeeShareCopy = useMemo(
    () =>
      employee
        ? buildEmployeeShareCopy(displayName, profileShareUrl, locale)
        : { title: '', emailSubject: '', emailBody: '' },
    [displayName, employee, locale, profileShareUrl]
  );
  const breadcrumbItems = useMemo(
    () => teamMemberBreadcrumbItems(displayName, t),
    [displayName, t]
  );

  const birthdayBadge = useMemo(() => {
    if (!employee) return null;
    return resolveEmployeeBirthdayBadgeForProfile(employee, displayName, t);
  }, [displayName, employee, t]);

  const workGalleryItems = useMemo(
    () => barberWorkMediaForHero(showMedia ? mediaItems : []),
    [mediaItems, showMedia]
  );
  const showWorkGallery = useHeroMediaLayout && workGalleryItems.length > 0;
  const isWorkGalleryMobileSheet =
    showWorkGallery && winWidth < WORK_GALLERY_DESKTOP_BREAKPOINT;
  const workGalleryContentWidth = winWidth - CONTENT_HORIZONTAL_PADDING;

  const handleWorkGalleryPress = useCallback(
    (item: TeamMemberMediaItem) => setFullscreenMedia(item),
    [setFullscreenMedia]
  );

  if (!loading && (error || !employee)) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showTopHeader ? <Header showBackButton /> : null}
        <View className="flex-1 items-center justify-center p-6">
          <ThemedText className="text-center text-amber-700 dark:text-amber-300">
            {error ?? t('barberNotFound')}
          </ThemedText>
        </View>
      </View>
    );
  }

  if (!employee) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showTopHeader ? <Header showBackButton /> : null}
        {loading ? (
          <SiteLoadingState layout="page" className="flex-1" />
        ) : null}
      </View>
    );
  }

  const detailMainSections = (
    <>
      {showNearestSlotsSection ? (
        <BarberTodaySlotsSection
          employeeId={employee.id}
          employeeName={displayName}
          branches={branches}
          locale={locale}
          dayGroups={nearestSlotDayGroups}
          today={today}
          t={t}
        />
      ) : null}

      <BranchContactActions
        contactName={displayName}
        bookingHref={`/screens/reservation-create?employeeId=${encodeURIComponent(employee.id)}`}
        availabilityMessageKey="barberAvailabilityMessage"
        t={t}
      />

      <BarberShiftBranchesSection branches={shiftBranches} locale={locale} t={t} />

      {showStoriesGallery ? <BarberStoriesSection stories={stories} t={t} /> : null}

      <BarberCombinedProfileCard
        employee={employee}
        employeeId={employee.id}
        bio={bio}
        showAbout={showAbout}
        showSkills={showSkills}
        showMedia={showWorkGallery ? false : showMedia}
        mediaItems={mediaItems}
        shiftCalendar={shiftCalendar}
        branches={branches}
        today={today}
        locale={locale}
        calendarConfigured={shiftCalendarConfigured}
        onMediaPress={(item: TeamMemberMediaItem) => setFullscreenMedia(item)}
        onLayout={handleProfileCardLayout}
        onAvailabilityLayout={handleAvailabilityLayout}
        onCollapseScroll={scrollToAvailability}
        t={t}
      />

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
        onLayout={(event: LayoutChangeEvent) => {
          reviewsSectionYRef.current = event.nativeEvent.layout.y;
        }}
        t={t}
      />
    </>
  );

  return (
    <>
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showTopHeader ? <Header showBackButton title="" /> : null}
        <ThemeScroller
          ref={scrollRef}
          animatedScroll={animatedScroll}
          className="px-0"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={accentColor} />
          }
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}>
          {isWorkGalleryMobileSheet ? (
            <>
              <View
                className={`${scrollContentClassName.replace(/\bpb-\S+\b/, '').trim()} -mb-1`}>
                <SiteBreadcrumbs
                  items={breadcrumbItems}
                  accessibilityLabel={t('breadcrumbNavLabel')}
                  className="mb-0 pb-0"
                />
              </View>
              <View className="-mt-2">
                <BarberDetailWorkGallery
                  workMedia={workGalleryItems}
                  screenWidth={winWidth}
                  screenHeight={winHeight}
                  onMediaPress={handleWorkGalleryPress}
                  t={t}
                />
              </View>
              <View
                className="bg-light-primary dark:bg-dark-primary"
                style={{
                  marginTop: -BARBER_DETAIL_SHEET_OVERLAP_PX,
                  borderTopLeftRadius: BARBER_DETAIL_SHEET_TOP_RADIUS_PX,
                  borderTopRightRadius: BARBER_DETAIL_SHEET_TOP_RADIUS_PX,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: -8 },
                  shadowOpacity: 0.35,
                  shadowRadius: 30,
                  elevation: 24,
                }}>
                <View className="px-5 pb-8 pt-8">
                  <View className={BARBER_DETAIL_SECTION_SPACING}>
                    <BarberIdentitySection
                      presentation="heroCard"
                      employeeId={employee.id}
                      displayName={displayName}
                      avatarUrl={employee.avatarUrl}
                      average={average}
                      reviewCount={displayTotal}
                      locale={locale}
                      languages={employee.languages}
                      shiftStatus={todayShiftStatus}
                      shareUrl={profileShareUrl}
                      shareTitle={employeeShareCopy.title}
                      shareEmailSubject={employeeShareCopy.emailSubject}
                      shareEmailBody={employeeShareCopy.emailBody}
                      onScrollToReviews={scrollToReviews}
                      isNew={showIsNew(employee)}
                      birthdayBadge={birthdayBadge}
                      bioPreview={showAbout ? bio : null}
                      t={t}
                    />
                  </View>
                  {detailMainSections}
                </View>
              </View>
            </>
          ) : showWorkGallery ? (
            <View className={scrollContentClassName}>
              <SiteBreadcrumbs
                items={breadcrumbItems}
                accessibilityLabel={t('breadcrumbNavLabel')}
              />
              <View className={BARBER_DETAIL_SECTION_SPACING}>
                <BarberDetailWorkGallery
                  workMedia={workGalleryItems}
                  screenWidth={winWidth}
                  screenHeight={winHeight}
                  contentWidth={workGalleryContentWidth}
                  onMediaPress={handleWorkGalleryPress}
                  t={t}
                />
              </View>
              <View className={BARBER_DETAIL_SECTION_SPACING}>
                <BarberIdentitySection
                  employeeId={employee.id}
                  displayName={displayName}
                  avatarUrl={employee.avatarUrl}
                  average={average}
                  reviewCount={displayTotal}
                  locale={locale}
                  languages={employee.languages}
                  shiftStatus={todayShiftStatus}
                  shareUrl={profileShareUrl}
                  shareTitle={employeeShareCopy.title}
                  shareEmailSubject={employeeShareCopy.emailSubject}
                  shareEmailBody={employeeShareCopy.emailBody}
                  onScrollToReviews={scrollToReviews}
                  isNew={showIsNew(employee)}
                  birthdayBadge={birthdayBadge}
                  bioPreview={showAbout ? bio : null}
                  t={t}
                />
              </View>
              {detailMainSections}
            </View>
          ) : (
            <View className={scrollContentClassName}>
              <SiteBreadcrumbs
                items={breadcrumbItems}
                accessibilityLabel={t('breadcrumbNavLabel')}
              />
              <View className={BARBER_DETAIL_SECTION_SPACING}>
                <BarberIdentitySection
                  employeeId={employee.id}
                  displayName={displayName}
                  avatarUrl={employee.avatarUrl}
                  average={average}
                  reviewCount={displayTotal}
                  locale={locale}
                  languages={employee.languages}
                  shiftStatus={todayShiftStatus}
                  shareUrl={profileShareUrl}
                  shareTitle={employeeShareCopy.title}
                  shareEmailSubject={employeeShareCopy.emailSubject}
                  shareEmailBody={employeeShareCopy.emailBody}
                  onScrollToReviews={scrollToReviews}
                  isNew={showIsNew(employee)}
                  birthdayBadge={birthdayBadge}
                  t={t}
                />
              </View>
              {detailMainSections}
            </View>
          )}
        </ThemeScroller>
      </View>

      <MediaFullscreenModal
        media={fullscreenEmployeeMedia}
        winWidth={winWidth}
        winHeight={winHeight}
        topInset={insets.top}
        onClose={() => setFullscreenMedia(null)}
      />

      <OperatorCallUsSheet ref={callUsSheetRef} />
    </>
  );
}
