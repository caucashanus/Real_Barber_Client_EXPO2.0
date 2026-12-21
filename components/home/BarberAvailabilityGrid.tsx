import { router } from 'expo-router';
import React, { useCallback, useRef } from 'react';
import { useWindowDimensions, View } from 'react-native';

import type { Locale } from '@/contexts/LanguageContext';
import FavoriteMediaCard from '@/components/favorites/FavoriteMediaCard';
import TeamMemberCardMediaSlot from '@/components/team/TeamMemberCardMediaSlot';
import { teamCardMediaPressTarget } from '@/utils/cardMediaPreview';
import HomeTodayTeamWaitlistSheet, {
  type HomeTodayTeamWaitlistSheetHandle} from '@/components/home/HomeTodayTeamWaitlistSheet';
import LiveIndicator from '@/components/LiveIndicator';
import EmployeeBirthdayBadge from '@/components/shared/EmployeeBirthdayBadge';
import Grid from '@/components/layout/Grid';
import IsNewBadge from '@/components/shared/IsNewBadge';
import SlotTimePill from '@/components/SlotTimePill';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { barberDetailHref } from '@/constants/profileDetailRoutes';
import type { HomeTodayTeamCardModel } from '@/utils/homeTodayTeamHelpers';
import { resolveHomeTodaySlotBranch } from '@/utils/homeTodayTeamHelpers';
import { startBarberSlotHandoffBooking } from '@/utils/reservationSlotHandoff';
import SiteLoadingSpinner from '@/components/SiteLoadingSpinner';
import HomeTodayTeamStoryChip from '@/components/home/stories/HomeTodayTeamStoryChip';
import { useOptionalHomeStoryRings } from '@/contexts/HomeStoryRingsContext';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import {
  isTeamMemberWaitlistJoined,
  markTeamMemberWaitlistJoined,
  useTeamMemberWaitlistJoined} from '@/utils/teamMemberWaitlistSession';

const DESKTOP_BREAKPOINT = 768;
const GRID_GAP = 16;
const CARD_META_GAP_CLASS = 'w-full flex-col gap-0.5';
const CARD_SHIFT_STATUS_CLASS =
  'w-full text-xs font-normal leading-4 text-gray-500 dark:text-gray-300';
const CARD_HINT_CLASS =
  'w-full text-[10px] font-normal leading-[14px] text-light-subtext dark:text-dark-subtext';
const CARD_ACTION_ROW_CLASS = 'w-full flex-row flex-wrap items-start';
const CARD_FOOTER_GAP_CLASS = 'mt-2 w-full';
/** Srovnání s web px-5: mřížka lehce „vyleze“ do px-global (24 → efektivně ~20). */
const GRID_BLEED_CLASS = '-mx-1';

function shouldShowShiftStatus(card: HomeTodayTeamCardModel): boolean {
  return Boolean(card.shiftStatusLabel);
}

function getCardHint(
  card: HomeTodayTeamCardModel,
  alreadyOnWaitlist: boolean,
  t: (key: TranslationKey) => string
): string | null {
  switch (card.footer.kind) {
    case 'slots':
      return card.footer.hint;
    case 'waitlist':
      if (alreadyOnWaitlist) {
        return t('homeTodayTeamWaitlistJoined');
      }
      return t('homeTodayTeamWaitlistHint');
    case 'message':
      return card.footer.text;
    case 'noShift':
      return t('teamMemberCardNoShiftHint');
    default:
      return null;
  }
}

function renderActionRow({
  card,
  locale,
  t,
  alreadyOnWaitlist,
  onOpenWaitlist}: {
  card: HomeTodayTeamCardModel;
  locale: Locale;
  t: (key: TranslationKey) => string;
  alreadyOnWaitlist: boolean;
  onOpenWaitlist: (card: HomeTodayTeamCardModel) => void;
}): React.ReactNode {
  if (card.footer.kind === 'waitlist') {
    if (alreadyOnWaitlist) return null;
    return (
      <View className={CARD_ACTION_ROW_CLASS}>
        <SlotTimePill
          compact
          spaced
          title={t('homeTodayTeamWaitlistJoin')}
          onPress={() => onOpenWaitlist(card)}
        />
      </View>
    );
  }

  if (card.footer.kind === 'noShift') {
    return (
      <View className={CARD_ACTION_ROW_CLASS}>
        <SlotTimePill
          compact
          spaced
          title={t('teamMemberCardViewProfile')}
          onPress={() => router.push(barberDetailHref(card.id) as never)}
        />
      </View>
    );
  }

  if (card.footer.kind !== 'slots') return null;

  return (
    <View className={CARD_ACTION_ROW_CLASS}>
      {card.footer.slots.map((slot, index) => {
        const { branchName, branchAddress } = resolveHomeTodaySlotBranch(
          card.branches,
          slot.branchId,
          locale
        );
        return (
          <SlotTimePill
            key={`${slot.date}-${slot.time}-${slot.branchId}-${index}`}
            compact
            spaced
            time={slot.time}
            onPress={() => {
              startBarberSlotHandoffBooking({
                employeeId: card.id,
                employeeName: card.name,
                branchId: slot.branchId,
                branchName,
                branchAddress,
                date: slot.date,
                slotStart: slot.time,
                slotEnd: slot.endTime}).catch(() => {});
            }}
          />
        );
      })}
      <SlotTimePill
        compact
        spaced
        title={t('homeTodayTeamMoreSlots')}
        onPress={() => router.push(barberDetailHref(card.id) as never)}
      />
    </View>
  );
}

function BarberAvailabilityGridCard({
  card,
  locale,
  t,
  onOpenWaitlist}: {
  card: HomeTodayTeamCardModel;
  locale: Locale;
  t: (key: TranslationKey) => string;
  onOpenWaitlist: (card: HomeTodayTeamCardModel) => void;
}) {
  const storyRings = useOptionalHomeStoryRings();
  const storyTile = storyRings?.tilesByEmployeeId[card.id];
  const alreadyOnWaitlist = useTeamMemberWaitlistJoined(card.id, card.waitlistDayIso);
  const hint = getCardHint(card, alreadyOnWaitlist, t);
  const showShiftStatus = shouldShowShiftStatus(card);
  const actionRow = renderActionRow({
    card,
    locale,
    t,
    alreadyOnWaitlist,
    onOpenWaitlist});
  const belowTitle =
    showShiftStatus || hint ? (
      <View className={CARD_META_GAP_CLASS}>
        {showShiftStatus ? (
          <ThemedText className={CARD_SHIFT_STATUS_CLASS} numberOfLines={2}>
            {card.shiftStatusLabel}
          </ThemedText>
        ) : null}
        {hint ? (
          <ThemedText className={CARD_HINT_CLASS} numberOfLines={2}>
            {hint}
          </ThemedText>
        ) : null}
      </View>
    ) : null;

  const profileHref = barberDetailHref(card.id);
  const hasGallery = card.cardMedia.slides.length > 0;
  const storyChip =
    storyTile && storyRings ? (
      <HomeTodayTeamStoryChip
        tile={storyTile}
        disabled={storyRings.loadingEmployeeId != null}
        accessibilityLabel={fillTranslationParams(t('homeStoryRingLabel'), { name: storyTile.name })}
        onPress={() => void storyRings.openStoriesFromTile(storyTile)}
      />
    ) : null;
  const primaryImage =
    card.cardMedia.slides[0]?.url ?? card.avatarUrl ?? require('@/assets/img/barbers.png');

  return (
    <FavoriteMediaCard
      href={profileHref}
      title={card.name}
      image={primaryImage}
      pressTarget={teamCardMediaPressTarget(card.cardMedia)}
      imageSlot={
        hasGallery ? (
          <TeamMemberCardMediaSlot
            card={card}
            profileHref={profileHref}
            t={t}
            bottomRightOverlay={storyChip}
          />
        ) : undefined
      }
      entityType="employee"
      entityId={card.id}
      showFavorite={!hasGallery}
      titleTrailing={
        card.liveDotVariant || card.birthdayBadge ? (
          <View className="shrink-0 flex-row items-center">
            {card.liveDotVariant ? (
              <View className="ml-3 justify-center">
                <LiveIndicator variant={card.liveDotVariant} size="sm" animated={false} />
              </View>
            ) : null}
            {card.birthdayBadge ? (
              <View className={card.liveDotVariant ? 'ml-2' : 'ml-3'}>
                <EmployeeBirthdayBadge popoverText={card.birthdayBadge.popoverText} />
              </View>
            ) : null}
          </View>
        ) : null
      }
      belowTitle={belowTitle}
      footer={actionRow ? <View className={CARD_FOOTER_GAP_CLASS}>{actionRow}</View> : null}
      imageTopLeftOverlay={!hasGallery && card.isNew ? <IsNewBadge /> : undefined}
      imageBottomRightOverlay={!hasGallery ? storyChip ?? undefined : undefined}
    />
  );
}

interface BarberAvailabilityGridProps {
  cards: HomeTodayTeamCardModel[];
  locale: Locale;
  t: (key: TranslationKey) => string;
  refreshing?: boolean;
  className?: string;
}

function BarberAvailabilityGrid({
  cards,
  locale,
  t,
  refreshing = false,
  className = ''}: BarberAvailabilityGridProps) {
  const { width: windowWidth } = useWindowDimensions();
  const gridColumns = windowWidth >= DESKTOP_BREAKPOINT ? 4 : 2;
  const waitlistSheetRef = useRef<HomeTodayTeamWaitlistSheetHandle>(null);

  const handleOpenWaitlist = useCallback((card: HomeTodayTeamCardModel) => {
    if (isTeamMemberWaitlistJoined(card.id, card.waitlistDayIso)) return;

    const branchId =
      card.waitlistBranchId ??
      (card.footer.kind === 'waitlist' ? card.footer.branchId : undefined);
    const branchLabel = branchId
      ? resolveHomeTodaySlotBranch(card.branches, branchId, locale).branchName
      : undefined;

    waitlistSheetRef.current?.open({
      employeeId: card.id,
      employeeName: card.name,
      branchLabel: branchLabel && branchLabel !== '—' ? branchLabel : undefined,
      dayIso: card.waitlistDayIso,
      requireActiveNow: card.waitlistRequireActiveNow});
  }, [locale]);

  const handleWaitlistJoined = useCallback((employeeId: string, dayIso?: string) => {
    void markTeamMemberWaitlistJoined(employeeId, dayIso);
  }, []);

  return (
    <View>
      <View className={`relative ${GRID_BLEED_CLASS} ${className}`}>
        {refreshing ? (
          <View className="absolute right-0 top-1 z-10">
            <SiteLoadingSpinner size="compact" />
          </View>
        ) : null}
        <Grid className="mt-2" columns={gridColumns} spacing={GRID_GAP}>
          {cards.map((card) => (
            <BarberAvailabilityGridCard
              key={card.id}
              card={card}
              locale={locale}
              t={t}
              onOpenWaitlist={handleOpenWaitlist}
            />
          ))}
        </Grid>
      </View>

      <HomeTodayTeamWaitlistSheet
        ref={waitlistSheetRef}
        onJoined={handleWaitlistJoined}
        t={t}
      />
    </View>
  );
}

const MemoBarberAvailabilityGrid = React.memo(BarberAvailabilityGrid);
export default MemoBarberAvailabilityGrid;
