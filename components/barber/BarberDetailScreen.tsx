import { useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from "expo-router/react-navigation";
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RefreshControl,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from 'react-native';
import { ActionSheetRef } from 'react-native-actions-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { TeamMemberMediaItem } from '@/api/publicTeamMember';
import { fetchEmployeeStories, fetchHighlightStories } from '@/api/publicHomeStories';
import EmployeeStoryViewer, {
  type EmployeeStoryHighlightHeader,
} from '@/components/employee/stories/EmployeeStoryViewer';
import { useAccentColor } from '@/contexts/AccentColorContext';
import {
  useDetailScreenLayout,
  useDetailScrollContentClassName,
  useDetailTopHeader,
} from '@/contexts/DetailScreenLayoutContext';
import { useAuth } from '@/contexts/AuthContext';
import { useOptionalHomeStoryRings } from '@/contexts/HomeStoryRingsContext';
import { useHomeTabScrollSync } from '@/hooks/useHomeTabScrollSync';
import { useBarberDetailScreen } from '@/hooks/useBarberDetailScreen';
import { useTranslation } from '@/hooks/useTranslation';
import Header from '@/components/Header';
import SiteLoadingState from '@/components/SiteLoadingState';
import { OperatorCallUsSheet } from '@/components/OperatorSupportSheet';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import BarberIdentitySection from '@/components/barber/BarberIdentitySection';
import BarberProfileHighlights from '@/components/barber/BarberProfileHighlights';
import BarberProfileMainSections from '@/components/barber/BarberProfileMainSections';
import {
  BarberProfileHeroBackButton,
  BarberProfileInlineBackButton,
} from '@/components/barber/BarberProfileBackButton';
import BarberStickyBar from '@/components/barber/BarberStickyBar';
import { useBarberReserveStickyPin } from '@/hooks/useBarberReserveStickyPin';
import SiteBreadcrumbs from '@/components/shared/SiteBreadcrumbs';
import { useBarberProfileScrollSpy } from '@/hooks/useBarberProfileScrollSpy';
import MediaFullscreenModal from '@/components/detail/MediaFullscreenModal';
import { buildEmployeeShareCopy } from '@/utils/branchShareHelpers';
import {
  getTeamMemberProfileShareUrl,
  pickTeamMemberLocalizedField,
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
import {
  mapEmployeeStoriesForViewer,
  patchStoryLikeOnViewerItems,
  resolveStoryIndexById,
  type EmployeeStoryViewerItem,
  type StoryLikeUiState,
} from '@/utils/employeeStories';
import { buildTeamProfileNavSections } from '@/utils/buildTeamProfileNavSections';
import { barberDetailHref } from '@/constants/profileDetailRoutes';
import { performSmartBack } from '@/utils/smartBack';
import { slugFromEmployeeWebUrl } from '@/utils/homeStoryRingTiles';
import {
  sortedEmployeeHighlights,
  type NormalizedEmployeeHighlight,
} from '@/utils/sortedEmployeeHighlights';
import {
  firstUnviewedStoryTrayIndex,
  getEmployeeStoryViewsSnapshot,
  hydrateEmployeeStoryViews,
  persistStoryTrayViews,
  storyIdsForTrayRange,
  syncKnownActiveStoryIds,
} from '@/utils/employeeStoryViewState';

export default function BarberDetailScreen() {
  const { id, story: storyDeepLink } = useLocalSearchParams<{ id: string; story?: string }>();
  const { t } = useTranslation();
  const { accentColor } = useAccentColor();
  const insets = useSafeAreaInsets();
  const { standalone: detailStandalone } = useDetailScreenLayout();
  const stickyTopInset = detailStandalone ? insets.top : 0;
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
    aboutDescription,
    nearestSlotDayGroups,
    todayShiftStatus,
    shiftCalendarConfigured,
    today,
    shiftBranches,
    showNearestSlotsSection,
    showAbout,
    showSkills,
    showMedia,
    otherEmployees,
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
  const scrollRef = useRef<ScrollView>(null);
  const {
    scrollContentRef,
    reservePinSentinelRef,
    remeasureReservePin,
    scheduleStickyFromViewport,
    resetStickyPin,
    stickyVisible,
    sectionTabsPinSentinelRef,
    sectionTabsStickyVisible,
  } = useBarberReserveStickyPin(scrollRef);
  const scheduleStickyRef = useRef(scheduleStickyFromViewport);
  scheduleStickyRef.current = scheduleStickyFromViewport;
  const onScrollSpyRef = useRef<
    ((event: NativeSyntheticEvent<NativeScrollEvent>) => void) | null
  >(null);
  const { scrollY, onScroll, scrollEventThrottle, animatedScroll } = useHomeTabScrollSync({
    scrollRef,
    preferNativeOnScroll: true,
    onScrollOffset: () => scheduleStickyRef.current(),
    onScrollEvent: (event) => onScrollSpyRef.current?.(event),
  });
  const [sectionRemeasureGeneration, setSectionRemeasureGeneration] = useState(0);
  const [storyViewerStories, setStoryViewerStories] = useState<EmployeeStoryViewerItem[]>([]);
  const [storyViewerIndex, setStoryViewerIndex] = useState(0);
  const [storyViewerOpen, setStoryViewerOpen] = useState(false);
  const [storyHighlightHeader, setStoryHighlightHeader] =
    useState<EmployeeStoryHighlightHeader | null>(null);
  const [highlightLoadingId, setHighlightLoadingId] = useState<string | null>(null);
  const storyDeepLinkHandledRef = useRef(false);
  const storyMaxViewedIndexRef = useRef(0);
  const storySessionInitialIndexRef = useRef(0);
  const homeStoryRings = useOptionalHomeStoryRings();
  const { apiToken } = useAuth();

  useFocusEffect(
    useCallback(() => {
      scrollY.setValue(0);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      resetStickyPin();
      requestAnimationFrame(() => {
        remeasureReservePin();
      });
    }, [scrollRef, scrollY, resetStickyPin, remeasureReservePin])
  );

  const employeeSlug = useMemo(() => {
    if (!employee) return null;
    const webUrl =
      pickTeamMemberLocalizedField(employee, 'webUrl', locale) ?? employee.webUrl?.trim() ?? '';
    return slugFromEmployeeWebUrl(webUrl);
  }, [employee, locale]);

  const storyThumbUrl = useMemo(() => {
    const story = employee?.stories?.[0];
    return story?.mediaUrl?.trim() || employee?.avatarUrl?.trim() || null;
  }, [employee?.avatarUrl, employee?.stories]);

  const profileStoryPreviewId = useMemo(() => {
    if (!employee) return '';
    const fromTile = homeStoryRings?.tilesByEmployeeId[employee.id]?.previewStoryId;
    if (fromTile?.trim()) return fromTile.trim();
    return employee.stories?.[0]?.id?.trim() ?? '';
  }, [employee, homeStoryRings?.tilesByEmployeeId]);

  const profileHighlights = useMemo(
    () => sortedEmployeeHighlights(employee?.highlights),
    [employee?.highlights]
  );

  const openStoryViewer = useCallback(
    (stories: EmployeeStoryViewerItem[], startIndex: number, highlight?: EmployeeStoryHighlightHeader | null) => {
      storySessionInitialIndexRef.current = startIndex;
      storyMaxViewedIndexRef.current = startIndex;
      setStoryViewerStories(stories);
      setStoryViewerIndex(startIndex);
      setStoryHighlightHeader(highlight ?? null);
      setStoryViewerOpen(true);
    },
    []
  );

  const handleStoryViewerIndexChange = useCallback((index: number) => {
    storyMaxViewedIndexRef.current = Math.max(storyMaxViewedIndexRef.current, index);
    setStoryViewerIndex(index);
  }, []);

  const closeStoryViewer = useCallback(() => {
    const isEmployeeTray = !storyHighlightHeader && storyViewerStories.length > 0;
    if (isEmployeeTray && employee) {
      const orderedIds = storyViewerStories.map((s) => s.id);
      const viewedIds = storyIdsForTrayRange(
        orderedIds,
        storySessionInitialIndexRef.current,
        storyMaxViewedIndexRef.current
      );
      if (viewedIds.length > 0) {
        void persistStoryTrayViews(apiToken, employee.id, viewedIds, orderedIds);
      }
    }
    setStoryViewerOpen(false);
    setStoryHighlightHeader(null);
  }, [employee, storyHighlightHeader, storyViewerStories]);

  const fetchMappedEmployeeStories = useCallback(async () => {
    if (!employeeSlug) return null;
    const payload = await fetchEmployeeStories(employeeSlug, locale, apiToken);
    if (!payload?.stories.length) return null;
    return mapEmployeeStoriesForViewer(payload.stories);
  }, [apiToken, employeeSlug, locale]);

  const handleStoryLikeUpdate = useCallback((storyId: string, update: StoryLikeUiState) => {
    setStoryViewerStories((prev) => patchStoryLikeOnViewerItems(prev, storyId, update));
  }, []);

  const openEmployeeStories = useCallback(async () => {
    const mapped = await fetchMappedEmployeeStories();
    if (!mapped || !employee) return;
    const storyIds = mapped.map((s) => s.id);
    await hydrateEmployeeStoryViews();
    const store = getEmployeeStoryViewsSnapshot();
    syncKnownActiveStoryIds(employee.id, storyIds);
    const startIndex = firstUnviewedStoryTrayIndex(store, employee.id, storyIds);
    openStoryViewer(mapped, startIndex, null);
  }, [employee, fetchMappedEmployeeStories, openStoryViewer]);

  const openHighlightStories = useCallback(
    async (highlight: NormalizedEmployeeHighlight) => {
      setHighlightLoadingId(highlight.id);
      try {
        const payload = await fetchHighlightStories(highlight.id, locale, apiToken);
        if (!payload?.stories.length) return;
        const cover =
          payload.highlight.coverUrl?.trim() || highlight.coverImageUrl;
        const title = payload.highlight.title?.trim() || highlight.name;
        openStoryViewer(mapEmployeeStoriesForViewer(payload.stories), 0, {
          title,
          coverUrl: cover,
        });
      } finally {
        setHighlightLoadingId(null);
      }
    },
    [apiToken, locale, openStoryViewer]
  );

  useEffect(() => {
    const storyId = Array.isArray(storyDeepLink) ? storyDeepLink[0] : storyDeepLink;
    if (!storyId?.trim() || !employeeSlug || storyDeepLinkHandledRef.current) return;
    storyDeepLinkHandledRef.current = true;
    void fetchMappedEmployeeStories().then((mapped) => {
      if (!mapped) return;
      openStoryViewer(mapped, resolveStoryIndexById(mapped, storyId.trim()), null);
    });
  }, [employeeSlug, fetchMappedEmployeeStories, openStoryViewer, storyDeepLink]);

  const mediaItems = employee?.media ?? [];
  const shiftCalendar = employee?.shiftCalendar;
  const branches = employee?.branches ?? [];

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

  const navSections = useMemo(() => {
    if (!employee) return [];
    return buildTeamProfileNavSections({
      locale,
      employee,
      bio: aboutDescription,
      shiftCalendarConfigured,
      showNearestSlots: showNearestSlotsSection,
      displayTotalReviews: displayTotal,
      showHeroWorkGallery: showWorkGallery,
    });
  }, [
    aboutDescription,
    displayTotal,
    employee,
    locale,
    shiftCalendarConfigured,
    showNearestSlotsSection,
    showWorkGallery,
  ]);

  const {
    activeId: activeNavId,
    registerSectionOffset,
    onScrollSpy,
    scrollToSection,
  } = useBarberProfileScrollSpy(navSections.map((s) => s.id));

  onScrollSpyRef.current = onScrollSpy;

  useEffect(() => {
    requestAnimationFrame(() => {
      remeasureReservePin();
      setSectionRemeasureGeneration((n) => n + 1);
    });
  }, [
    employee?.id,
    profileHighlights.length,
    showWorkGallery,
    navSections.length,
    remeasureReservePin,
  ]);

  const scrollToReviews = useCallback(() => {
    scrollToSection('reviews', scrollRef);
  }, [scrollRef, scrollToSection]);

  const isMobileLayout = winWidth < WORK_GALLERY_DESKTOP_BREAKPOINT;
  const isWorkGalleryMobileSheet = showWorkGallery && isMobileLayout;
  const showAppHeader = showTopHeader && !isWorkGalleryMobileSheet;
  const showMobileInlineBack = isMobileLayout && !showWorkGallery && !showAppHeader;
  const mobileInlineBack = showMobileInlineBack ? (
    <BarberProfileInlineBackButton accessibilityLabel={t('commonBack')} className="mb-2" />
  ) : null;
  const workGalleryContentWidth = winWidth - CONTENT_HORIZONTAL_PADDING;

  const handleWorkGalleryPress = useCallback(
    (item: TeamMemberMediaItem) => setFullscreenMedia(item),
    [setFullscreenMedia]
  );

  if (!loading && (error || !employee)) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showTopHeader ? <Header showBackButton onBackPress={performSmartBack} /> : null}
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
        {showTopHeader ? <Header showBackButton onBackPress={performSmartBack} /> : null}
        {loading ? (
          <SiteLoadingState layout="page" className="flex-1" />
        ) : null}
      </View>
    );
  }

  const hasProfileStories = (employee.stories?.length ?? 0) > 0;

  const identityBlock = (
    <BarberIdentitySection
      presentation={showWorkGallery ? 'heroCard' : 'inline'}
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
      bioPreview={showWorkGallery && bio?.trim() ? bio : null}
      storyThumbUrl={hasProfileStories ? storyThumbUrl : null}
      storyPreviewId={hasProfileStories ? profileStoryPreviewId : null}
      onOpenStories={hasProfileStories ? () => void openEmployeeStories() : undefined}
      t={t}
    />
  );

  const profileHighlightsBlock =
    profileHighlights.length > 0 ? (
      <View className="mb-global mt-3 w-full">
        <BarberProfileHighlights
          highlights={profileHighlights}
          loadingId={highlightLoadingId}
          onPressHighlight={(h) => void openHighlightStories(h)}
          t={t}
        />
      </View>
    ) : null;

  const profileMainSections = (
    <BarberProfileMainSections
      employee={employee}
      displayName={displayName}
      bio={aboutDescription}
      locale={locale}
      today={today}
      shiftCalendarConfigured={shiftCalendarConfigured}
      shiftCalendar={shiftCalendar}
      branches={branches}
      shiftBranches={shiftBranches}
      nearestSlotDayGroups={nearestSlotDayGroups}
      showNearestSlotsSection={showNearestSlotsSection}
      showAbout={showAbout}
      showSkills={showSkills}
      showMedia={showMedia}
      showHeroWorkGallery={showWorkGallery}
      mediaItems={mediaItems}
      otherEmployees={otherEmployees}
      reviews={reviews}
      hasReviewed={hasReviewed}
      ownReviewIds={ownReviewIds}
      reviewParams={reviewParams}
      displayTotal={displayTotal}
      reviewsPagination={reviewsPagination}
      navSections={navSections}
      activeNavId={activeNavId}
      onSelectNav={(sectionId) => scrollToSection(sectionId, scrollRef)}
      scrollContentRef={scrollContentRef}
      sectionRemeasureGeneration={sectionRemeasureGeneration}
      onMeasureSection={registerSectionOffset}
      onMediaPress={(item) => setFullscreenMedia(item)}
      reservePinSentinelRef={reservePinSentinelRef}
      onReservePinSentinelLayout={remeasureReservePin}
      sectionTabsPinSentinelRef={sectionTabsPinSentinelRef}
      onSectionTabsPinSentinelLayout={remeasureReservePin}
      sectionTabsStickyVisible={sectionTabsStickyVisible}
      t={t}
    />
  );

  const profileBodyBelowIdentity = (
    <View className="w-full max-w-full">
      {profileHighlightsBlock}
      {profileMainSections}
    </View>
  );

  return (
    <>
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showAppHeader ? (
          <Header showBackButton title="" onBackPress={performSmartBack} />
        ) : null}
        <ThemeScroller
          ref={scrollRef}
          animatedScroll={animatedScroll}
          className="px-0"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={accentColor} />
          }
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}>
          <View ref={scrollContentRef} collapsable={false} className="w-full">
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
              <View className="relative -mt-2">
                <BarberDetailWorkGallery
                  workMedia={workGalleryItems}
                  screenWidth={winWidth}
                  screenHeight={winHeight}
                  onMediaPress={handleWorkGalleryPress}
                  t={t}
                />
                <BarberProfileHeroBackButton accessibilityLabel={t('commonBack')} />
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
                <View className="w-full max-w-full px-global pb-12 pt-12">
                  {identityBlock}
                  <View className="mt-8 w-full max-w-full">{profileBodyBelowIdentity}</View>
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
              <View className={BARBER_DETAIL_SECTION_SPACING}>{identityBlock}</View>
              {profileBodyBelowIdentity}
            </View>
          ) : (
            <View className={scrollContentClassName}>
              {mobileInlineBack}
              <SiteBreadcrumbs
                items={breadcrumbItems}
                accessibilityLabel={t('breadcrumbNavLabel')}
              />
              <View className={BARBER_DETAIL_SECTION_SPACING}>{identityBlock}</View>
              {profileBodyBelowIdentity}
            </View>
          )}
          </View>
        </ThemeScroller>

        <BarberStickyBar
          visible={stickyVisible}
          sectionTabsStickyVisible={sectionTabsStickyVisible}
          navSections={navSections}
          activeNavId={activeNavId}
          onSelectNav={(sectionId) => scrollToSection(sectionId, scrollRef)}
          displayName={displayName}
          employeeId={employee.id}
          shiftStatus={todayShiftStatus}
          topInset={stickyTopInset}
          t={t}
          onPhonePress={() => callUsSheetRef.current?.show()}
        />
      </View>

      <EmployeeStoryViewer
        visible={storyViewerOpen}
        stories={storyViewerStories}
        storyIndex={storyViewerIndex}
        locale={locale}
        author={{
          employeeId: employee.id,
          name: displayName,
          avatarUrl: employee.avatarUrl ?? null,
          profileHref: barberDetailHref(employee.id),
        }}
        highlightHeader={storyHighlightHeader}
        onClose={closeStoryViewer}
        onStoryIndexChange={handleStoryViewerIndexChange}
        onStoryLikeUpdate={handleStoryLikeUpdate}
        t={t}
      />

      <MediaFullscreenModal
        media={
          fullscreenMedia
            ? {
                url: fullscreenMedia.url,
                type: fullscreenMedia.type === 'video' ? 'video' : 'image',
              }
            : null
        }
        winWidth={winWidth}
        winHeight={winHeight}
        topInset={insets.top}
        onClose={() => setFullscreenMedia(null)}
      />

      <OperatorCallUsSheet ref={callUsSheetRef} />
    </>
  );
}
