import { Image } from 'expo-image';
import React, { useCallback, useRef, useState } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';

import { Button } from '@/components/Button';
import Icon from '@/components/Icon';
import { homeFastBookListTriggerBorderColor } from '@/components/home/fast-book/homeFastBookSheetUi';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import { getBranchContactMeta } from '@/constants/branchContacts';
import type { BranchInternalId } from '@/constants/crmBranchIds';
import type { PublicPickupBranchRef } from '@/utils/shopCartBranchPickupAvailability';
import { resolveBranchInternalKey } from '@/utils/shop/resolveBranchInternalKey';
import { useAccentColor } from '@/contexts/AccentColorContext';
import useThemeColors from '@/contexts/ThemeColors';
import type { BranchPickupFulfillment } from '@/utils/shopCartBranchPickupAvailability';
import { useTranslation } from '@/hooks/useTranslation';
import { openBranchMapWithUserLocation } from '@/utils/branchMapNavigation';

const POPOVER_MAX_WIDTH = 280;
const POPOVER_GAP = 6;
const SCREEN_EDGE = 12;

type BranchFulfillmentMap = Record<BranchInternalId, BranchPickupFulfillment>;

type AnchorRect = { x: number; y: number; width: number; height: number };

/** Stejná otevírací doba u všech poboček — popover u „?“. */
function BranchOpeningHoursPopover() {
  const { t } = useTranslation();
  const { width: windowWidth } = useWindowDimensions();
  const anchorRef = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const [popoverSize, setPopoverSize] = useState({ width: 0, height: 0 });

  const close = useCallback(() => {
    setOpen(false);
    setPopoverSize({ width: 0, height: 0 });
  }, []);

  const toggle = useCallback(() => {
    if (open) {
      close();
      return;
    }
    anchorRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setOpen(true);
    });
  }, [close, open]);

  const popoverWidth = popoverSize.width > 0 ? popoverSize.width : POPOVER_MAX_WIDTH;
  const popoverLeft = (() => {
    if (!anchor) return SCREEN_EDGE;
    const preferred = anchor.x + anchor.width - popoverWidth;
    const maxLeft = windowWidth - popoverWidth - SCREEN_EDGE;
    return Math.min(Math.max(SCREEN_EDGE, preferred), Math.max(SCREEN_EDGE, maxLeft));
  })();
  const popoverTop = anchor ? anchor.y + anchor.height + POPOVER_GAP : 0;

  return (
    <>
      <View ref={anchorRef} collapsable={false} className="absolute right-3 top-3 z-10">
        <Pressable
          onPress={toggle}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t('nearestBranchHoursHint')}
          accessibilityState={{ expanded: open }}
          className="h-7 w-7 items-center justify-center active:opacity-70">
          <Icon
            name="CircleHelp"
            size={16}
            className="text-light-subtext dark:text-dark-subtext"
          />
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable className="flex-1" onPress={close} accessibilityLabel={t('nearestBranchHoursHint')}>
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: popoverTop,
              left: popoverLeft,
              maxWidth: POPOVER_MAX_WIDTH,
            }}>
            <Pressable onPress={(event) => event.stopPropagation()}>
              <View
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  setPopoverSize((prev) =>
                    prev.width === width && prev.height === height ? prev : { width, height }
                  );
                }}>
                <SurfaceCard rounded="2xl" className="px-3 py-2.5">
                  <ThemedText className="text-sm font-semibold text-light-text dark:text-dark-text">
                    {t('nearestBranchHoursTooltipTitle')}
                  </ThemedText>
                  <ThemedText className="mt-1 text-sm leading-5 text-light-text dark:text-dark-text">
                    {t('nearestBranchHoursWeekdays')}
                  </ThemedText>
                  <ThemedText className="text-sm leading-5 text-light-text dark:text-dark-text">
                    {t('nearestBranchHoursWeekend')}
                  </ThemedText>
                </SurfaceCard>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

type Props = {
  pickupBranchId: string | null;
  onSelectBranch: (crmBranchId: string) => void;
  availabilityLoading: boolean;
  availabilityError: string | null;
  byInternalId: BranchFulfillmentMap;
  /** Pořadí z CRM `/public/branches` (parita web). */
  pickupBranches: PublicPickupBranchRef[];
};

export default function ShopOrder2PickupBranchList({
  pickupBranchId,
  onSelectBranch,
  availabilityLoading,
  availabilityError,
  byInternalId,
  pickupBranches,
}: Props) {
  const { t } = useTranslation();
  const { accentColor } = useAccentColor();
  const colors = useThemeColors();
  const listTriggerBorderColor = homeFastBookListTriggerBorderColor(colors.isDark);

  const openMap = useCallback(() => {
    openBranchMapWithUserLocation();
  }, []);

  return (
    <View className="mt-6 gap-4">
      <View className="w-full flex-row justify-center">
        <Button
          title={t('shopOrder2NearestBranchMapCta')}
          variant="outline"
          size="small"
          rounded="full"
          iconStart="MapPin"
          iconSize={12}
          onPress={openMap}
          className="max-w-full shrink px-3 py-1.5"
          textClassName="text-xs font-semibold"
          style={{ minHeight: 28, borderColor: listTriggerBorderColor }}
        />
      </View>

      {availabilityLoading ? (
        <ThemedText className="text-center text-sm text-light-subtext dark:text-dark-subtext">
          {t('shopOrder2PickupAvailabilityLoading')}
        </ThemedText>
      ) : null}

      {availabilityError ? (
        <View className="rounded-xl border border-amber-500/50 bg-amber-500/10 px-3 py-2">
          <ThemedText className="text-center text-xs text-amber-800 dark:text-amber-200">
            {t('shopOrder2PickupAvailabilityError')}
          </ThemedText>
        </View>
      ) : null}

      {!availabilityLoading && !availabilityError
        ? pickupBranches.map((branch) => {
        const internalId = resolveBranchInternalKey(branch);
        if (!internalId) return null;
        const meta = getBranchContactMeta(internalId);
        const crmId = branch.id;
        const selected = pickupBranchId === crmId;
        const fulfillment = byInternalId[internalId];
        const fulfillable = fulfillment?.fulfillable ?? false;
        const outOfStock = !fulfillable;
        const disabled = outOfStock;
        const statusLabel = fulfillable
          ? t('shopOrder2BranchAvailable')
          : t('shopOrder2BranchUnavailable');

        return (
          <Pressable
            key={crmId}
            disabled={disabled}
            onPress={() => {
              if (outOfStock) return;
              onSelectBranch(crmId);
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected, disabled }}>
            <SurfaceCard
              rounded="2xl"
              className={`relative p-3 pr-11 ${
                selected && fulfillable ? 'border border-accent' : ''
              } ${outOfStock ? 'border border-neutral-300/90 bg-light-secondary/80 opacity-[0.72] dark:border-neutral-600/90 dark:bg-dark-secondary/60' : ''}`}
              style={selected && fulfillable ? { borderColor: accentColor } : undefined}>
              <BranchOpeningHoursPopover />
              <View className="flex-row items-start gap-3">
                <Image
                  source={meta.carouselImage}
                  style={{ width: 40, height: 40, borderRadius: 8 }}
                  contentFit="cover"
                  accessibilityLabel={meta.shortLabel}
                  accessibilityIgnoresInvertColors
                />
                <View className="min-w-0 flex-1">
                  <View className="flex-row flex-wrap items-center gap-x-2 gap-y-0.5">
                    <ThemedText
                      className={
                        outOfStock
                          ? 'font-medium text-light-subtext dark:text-dark-subtext'
                          : 'font-semibold text-light-text dark:text-dark-text'
                      }>
                      {meta.shortLabel}
                    </ThemedText>
                    <ThemedText
                      className={`text-sm font-medium ${
                        fulfillable
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                      {statusLabel}
                    </ThemedText>
                  </View>
                  <ThemedText
                    className={`mt-1 text-sm ${
                      outOfStock
                        ? 'text-light-subtext dark:text-dark-subtext'
                        : 'text-light-subtext dark:text-dark-subtext'
                    }`}>
                    {meta.address}
                  </ThemedText>
                </View>
              </View>
            </SurfaceCard>
          </Pressable>
        );
      })
        : null}
    </View>
  );
}