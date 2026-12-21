import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Animated, BackHandler, Platform, ImageSourcePropType } from 'react-native';
import { ActionSheetRef } from 'react-native-actions-sheet';

import type { Booking } from '@/api/bookings';
import type { Branch } from '@/api/branches';
import { useLanguage } from '@/contexts/LanguageContext';
import useThemeColors from '@/contexts/ThemeColors';
import { useBookingDetailScreen } from '@/hooks/useBookingDetailScreen';
import { useTranslation } from '@/hooks/useTranslation';
import { BranchNavigateSheet, getBranchNavigateMapsQuery } from '@/components/BranchNavigateSheet';
import { OperatorCallUsSheet } from '@/components/OperatorSupportSheet';
import Header from '@/components/Header';
import ThemedScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import BookingDetailAppointmentSection from '@/components/booking/detail/BookingDetailAppointmentSection';
import BookingDetailCalendarPromoModal from '@/components/booking/detail/BookingDetailCalendarPromoModal';
import BookingDetailEmployeeSection from '@/components/booking/detail/BookingDetailEmployeeSection';
import BookingDetailFooterActions from '@/components/booking/detail/BookingDetailFooterActions';
import ListLink from '@/components/ListLink';
import HomeKidsWatchSheet from '@/components/home/kids/HomeKidsWatchSheet';
import { HOME_FAST_BOOK_SERVICES } from '@/constants/homeFastBookServices';
import { useKidsWatchSheetLauncher } from '@/hooks/useKidsWatchSheetLauncher';
import { isKidsHaircutBooking } from '@/utils/isKidsHaircutBooking';
import { navigateHomeFastBookLater } from '@/utils/homeFastBookBookingNav';
import BookingDetailHeroSection from '@/components/booking/detail/BookingDetailHeroSection';
import BookingDetailLocationSection from '@/components/booking/detail/BookingDetailLocationSection';
import BookingDetailPriceSection from '@/components/booking/detail/BookingDetailPriceSection';
import BookingDetailReservationInfoSection from '@/components/booking/detail/BookingDetailReservationInfoSection';
import BookingDetailScreenshotShareTrigger from '@/components/booking/BookingDetailScreenshotShareTrigger';
import { ReservationShareSheet } from '@/components/booking/ReservationShareSheet';
import { addBookingToCalendar } from '@/utils/bookingCalendar';
import {
  BRANCH_IMAGES,
  branchImages,
  formatAppointment,
  formatCancelSheetWhen,
} from '@/utils/bookingDetailHelpers';
import {
  canShareClientBooking,
  isBookingCancelledLike,
  isBookingCurrent,
  isBookingMarkedCompleted,
  isBookingPast,
  isBookingUpcoming,
} from '@/utils/bookingHelpers';
import { PROFILE_BOOKINGS_ROUTE } from '@/constants/profileContacts';
import { intlLocaleTag } from '@/utils/intlLocaleTag';

const BookingDetailScreen = () => {
  const local = useLocalSearchParams<{
    id: string | string[];
    openReview?: string;
    openNavigate?: string;
    justBooked?: string | string[];
  }>();
  const id = (Array.isArray(local.id) ? local.id[0] : local.id) ?? '';
  const openNavigateRaw = local.openNavigate;
  const openNavigate = Array.isArray(openNavigateRaw) ? openNavigateRaw[0] : openNavigateRaw;
  const { locale } = useLanguage();
  const { t } = useTranslation();
  const colors = useThemeColors();
  const dateLocaleTag = intlLocaleTag(locale);

  const {
    booking,
    branch,
    hasReview,
    loading,
    error,
    calendarPromoVisible,
    setCalendarPromoVisible,
    kidsWatchPromoVisible,
    setKidsWatchPromoVisible,
    kidsWatchFirstVisitPromoActive,
    clearKidsWatchFirstVisitPromo,
    confirmingAttendance,
    confirmAttendanceError,
    onConfirmAttendance,
  } = useBookingDetailScreen({
    id,
    openReview: local.openReview,
    justBooked: local.justBooked,
  });

  const navigation = useNavigation();
  const [isScreenFocused, setIsScreenFocused] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setIsScreenFocused(true);
      return () => setIsScreenFocused(false);
    }, [])
  );
  const cancelSheetRef = useRef<ActionSheetRef>(null);
  const branchNavigateRef = useRef<ActionSheetRef>(null);
  const callUsSheetRef = useRef<ActionSheetRef>(null);
  const shareSheetRef = useRef<ActionSheetRef>(null);
  const heroScrollY = useRef(new Animated.Value(0)).current;
  const isLeavingToBookingsRef = useRef(false);
  const didAutoNavigateRef = useRef(false);
  const {
    open: kidsWatchOpen,
    setOpen: setKidsWatchOpen,
    initialBookingId: kidsWatchBookingId,
    initialBookingEntry: kidsWatchBookingEntry,
    openKidsWatchFromBooking,
    close: closeKidsWatch,
  } = useKidsWatchSheetLauncher();

  const kidsService = useMemo(
    () => HOME_FAST_BOOK_SERVICES.find((s) => s.id === 'kids') ?? null,
    []
  );

  const formatDetailMoney = useCallback(
    (value: unknown) => {
      const n = typeof value === 'number' ? value : Number(value);
      const x = Number.isFinite(n) ? n : 0;
      return x.toLocaleString(dateLocaleTag, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });
    },
    [dateLocaleTag]
  );

  const formatAppliedAt = useCallback(
    (iso: string) => {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toLocaleString(dateLocaleTag, { dateStyle: 'short', timeStyle: 'short' });
    },
    [dateLocaleTag]
  );

  const handleAddToCalendar = useCallback(async () => {
    if (!booking) return;
    await addBookingToCalendar(booking, {
      noteBarberPrefix: t('bookingCalendarNoteBarber'),
      reservationNumberPrefix: t('bookingReservationNumber'),
      errorTitle: t('commonError'),
      errorMessage: t('bookingAddToCalendarFailed'),
    }).catch(() => {});
  }, [booking, t]);

  const handleCalendarPromoAdd = useCallback(() => {
    if (!booking) return;
    setCalendarPromoVisible(false);
    setTimeout(() => {
      addBookingToCalendar(booking, {
        noteBarberPrefix: t('bookingCalendarNoteBarber'),
        reservationNumberPrefix: t('bookingReservationNumber'),
        errorTitle: t('commonError'),
        errorMessage: t('bookingAddToCalendarFailed'),
      });
    }, 320);
  }, [booking, setCalendarPromoVisible, t]);

  const handleShare = useCallback(() => {
    if (!booking?.id) return;
    shareSheetRef.current?.show();
  }, [booking?.id]);

  const goToBookingsFallback = useCallback(() => {
    if (isLeavingToBookingsRef.current) return;
    isLeavingToBookingsRef.current = true;
    router.replace(PROFILE_BOOKINGS_ROUTE);
  }, []);

  const handleNavigateBack = useCallback(() => {
    if (navigation.canGoBack()) {
      router.back();
      return;
    }
    goToBookingsFallback();
  }, [navigation, goToBookingsFallback]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        handleNavigateBack();
        return true;
      });
      return () => subscription.remove();
    }, [handleNavigateBack])
  );

  useFocusEffect(
    useCallback(() => {
      return () => clearKidsWatchFirstVisitPromo();
    }, [clearKidsWatchFirstVisitPromo])
  );

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (event) => {
      if (isLeavingToBookingsRef.current) return;
      const actionType = event.data.action.type;
      if (actionType !== 'GO_BACK' && actionType !== 'POP') return;
      if (navigation.canGoBack()) return;
      event.preventDefault();
      goToBookingsFallback();
    });
    return unsubscribe;
  }, [navigation, goToBookingsFallback]);

  useEffect(() => {
    didAutoNavigateRef.current = false;
  }, [id, openNavigate]);

  useEffect(() => {
    if (!kidsWatchPromoVisible || !booking?.id) return;
    setKidsWatchPromoVisible(false);
    openKidsWatchFromBooking(booking.id, 'promo');
  }, [kidsWatchPromoVisible, booking?.id, setKidsWatchPromoVisible, openKidsWatchFromBooking]);

  useEffect(() => {
    if (loading || !booking) return;
    if (didAutoNavigateRef.current) return;
    if (openNavigate !== '1') return;

    if (isBookingCancelledLike(booking)) return;

    const canNavigate =
      getBranchNavigateMapsQuery(
        booking.branch?.name ?? branch?.name,
        booking.branch?.address ?? branch?.address
      ) !== '';
    if (!canNavigate) return;

    const timer = setTimeout(() => {
      if (didAutoNavigateRef.current) return;
      didAutoNavigateRef.current = true;
      branchNavigateRef.current?.show();
    }, 400);
    return () => clearTimeout(timer);
  }, [booking, branch, loading, openNavigate]);

  if (!loading && (error || !booking)) {
    return (
      <>
        <Header title={t('bookingDetailTitle')} showBackButton onBackPress={handleNavigateBack} />
        <View className="flex-1 items-center justify-center bg-light-primary p-6 dark:bg-dark-primary">
          <ThemedText className="text-center text-red-500 dark:text-red-400">
            {error ?? t('bookingNotFound')}
          </ThemedText>
        </View>
      </>
    );
  }

  if (!booking) {
    return (
      <>
        <Header title={t('bookingDetailTitle')} showBackButton onBackPress={handleNavigateBack} />
        <View className="flex-1 bg-light-primary dark:bg-dark-primary" />
      </>
    );
  }

  const appointment = formatAppointment(booking, dateLocaleTag);
  const location = booking.branch?.address ?? booking.branch?.name ?? '—';
  const isCancelled = isBookingCancelledLike(booking);
  const isCompleted = isBookingMarkedCompleted(booking);
  const isCurrent = !isCancelled && isBookingCurrent(booking);
  const isPast = !isCancelled && !isCurrent && (isCompleted || isBookingPast(booking));
  const canOpenBranchNavigate =
    !isCancelled &&
    getBranchNavigateMapsQuery(
      booking.branch?.name ?? branch?.name,
      booking.branch?.address ?? branch?.address
    ) !== '';
  const isKidsBooking = isKidsHaircutBooking(booking);
  const canAddToCalendar =
    (Platform.OS === 'ios' || Platform.OS === 'android') &&
    !isCancelled &&
    !isPast &&
    !isKidsBooking;
  const canShare = canShareClientBooking(booking);
  const screenshotOpensShare =
    isScreenFocused &&
    Platform.OS !== 'web' &&
    canShare &&
    isBookingUpcoming(booking);
  const showKidsWatchFirstVisitBanner =
    isKidsBooking &&
    canShare &&
    kidsWatchFirstVisitPromoActive &&
    !kidsWatchOpen &&
    !kidsWatchPromoVisible;
  const armKidsWatchSheet =
    kidsWatchOpen || kidsWatchPromoVisible || kidsWatchFirstVisitPromoActive;
  const cancelWhen = formatCancelSheetWhen(booking, locale);
  const cancelMessage = `${t('bookingDetailCancelConfirmIntro')} ${cancelWhen} ${t('bookingDetailCancelConfirmAtBranch')} ${booking.branch?.name ?? '—'}. ${t('bookingDetailCancelConfirmNote')}`;
  const carouselImages = resolveCarouselImages(branch, booking);

  return (
    <>
      <Header title={t('bookingDetailTitle')} showBackButton onBackPress={handleNavigateBack} />
      <ThemedScroller
        className="flex-1 px-0"
        keyboardShouldPersistTaps="handled"
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: heroScrollY } } }], {
          useNativeDriver: false,
        })}
        scrollEventThrottle={16}>
        <View>
          <BookingDetailHeroSection
            carouselImages={carouselImages}
            heroScrollY={heroScrollY}
            booking={booking}
            location={location}
            confirmingAttendance={confirmingAttendance}
            confirmAttendanceError={confirmAttendanceError}
            onConfirmAttendance={onConfirmAttendance}
            onOpenBranchNavigate={() => branchNavigateRef.current?.show()}
            onCallBranch={() => callUsSheetRef.current?.show()}
            t={t}
          />
          <BookingDetailEmployeeSection booking={booking} t={t} />
          <BookingDetailAppointmentSection
            appointment={appointment}
            booking={booking}
            canAddToCalendar={canAddToCalendar}
            canShare={canShare}
            isCurrent={isCurrent}
            onAddToCalendar={handleAddToCalendar}
            onShare={handleShare}
            t={t}
          />
          {showKidsWatchFirstVisitBanner ? (
            <View className="px-global pb-2 pt-1">
              <ListLink
                title={t('kidsWatchBookingDetailCta')}
                description={t('kidsWatchBookingDetailPromoLead')}
                showChevron
                className="rounded-xl bg-light-surface px-4 py-2 dark:bg-dark-secondary"
                onPress={() => openKidsWatchFromBooking(booking.id, 'promo')}
              />
            </View>
          ) : null}
          <BookingDetailReservationInfoSection booking={booking} t={t} />
          <BookingDetailPriceSection
            booking={booking}
            formatDetailMoney={formatDetailMoney}
            formatAppliedAt={formatAppliedAt}
            t={t}
          />
          <BookingDetailLocationSection booking={booking} location={location} t={t} />
        </View>
      </ThemedScroller>

      <BranchNavigateSheet
        ref={branchNavigateRef}
        branchName={booking.branch?.name ?? branch?.name}
        address={booking.branch?.address ?? branch?.address}
      />

      <OperatorCallUsSheet ref={callUsSheetRef} variant="callUs" showBranchOpenStatus />

      {canShare ? <ReservationShareSheet ref={shareSheetRef} bookingId={booking.id} /> : null}
      {screenshotOpensShare ? (
        <BookingDetailScreenshotShareTrigger onOpenShare={handleShare} />
      ) : null}

      <BookingDetailFooterActions
        booking={booking}
        hasReview={hasReview}
        confirmingAttendance={confirmingAttendance}
        cancelMessage={cancelMessage}
        cancelSheetRef={cancelSheetRef}
        onShare={handleShare}
        t={t}
      />

      <BookingDetailCalendarPromoModal
        visible={calendarPromoVisible}
        sheetBackgroundColor={colors.sheet}
        onClose={() => setCalendarPromoVisible(false)}
        onAddToCalendar={handleCalendarPromoAdd}
        t={t}
      />

      {armKidsWatchSheet ? (
        <HomeKidsWatchSheet
          open={kidsWatchOpen}
          onOpenChange={(next) => {
            if (!next) closeKidsWatch();
            else setKidsWatchOpen(true);
          }}
          initialBookingId={kidsWatchBookingId}
          initialBookingEntry={kidsWatchBookingEntry}
          initialBookingFallback={booking}
          onCreateKidsBooking={() => {
            closeKidsWatch();
            navigateHomeFastBookLater(kidsService);
          }}
        />
      ) : null}
    </>
  );
};

function resolveCarouselImages(branch: Branch | null, booking: Booking): ImageSourcePropType[] {
  if (branch != null) return branchImages(branch) as ImageSourcePropType[];
  if (booking.branch?.name && BRANCH_IMAGES[booking.branch.name] != null) {
    return [BRANCH_IMAGES[booking.branch.name]];
  }
  return [require('@/assets/img/branches/Modrany.jpg')];
}

export default BookingDetailScreen;
