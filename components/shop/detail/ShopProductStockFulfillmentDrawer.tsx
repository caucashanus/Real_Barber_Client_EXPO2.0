import type { ActionSheetRef } from 'react-native-actions-sheet';
import { Image } from 'expo-image';
import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ActionSheetThemed from '@/components/ActionSheetThemed';
import Favorite from '@/components/Favorite';
import Icon, { type IconName } from '@/components/Icon';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import { getBranchBrandTitle } from '@/constants/branchContacts';
import { useAccentColor } from '@/contexts/AccentColorContext';
import useThemeColors from '@/contexts/ThemeColors';
import { useTranslation } from '@/hooks/useTranslation';
import type { MerchAvailability } from '@/utils/shopMerchAvailability';
import { resolveShopBranchVisualFromWarehouseName } from '@/utils/shop/resolveShopBranchVisual';
import {
  shopHomeDeliveryDayLabel,
  shopHomeDeliveryEstimateDate,
} from '@/utils/shop/shopHomeDeliveryEstimate';
import {
  computeShopBranchPickupDisplaySlots,
  formatShopPickupReadyDayLabel,
} from '@/utils/shop/shopBranchPickupReady';

export type StockFulfillmentDrawerSection = 'pickup' | 'delivery';

export type ShopProductStockFulfillmentDrawerHandle = {
  open: (initialSection: StockFulfillmentDrawerSection) => void;
};

type Props = {
  availability: MerchAvailability;
};

function DrawerSectionHeading({ title, icon }: { title: string; icon: IconName }) {
  const colors = useThemeColors();
  const iconColor = colors.isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.7)';

  return (
    <View className="flex-row items-center justify-between gap-3">
      <ThemedText className="flex-1 text-base font-bold text-light-text dark:text-dark-text">
        {title}
      </ThemedText>
      <Icon name={icon} size={20} color={iconColor} />
    </View>
  );
}

function ShopPickupDrawerTimePhrase({ quantity }: { quantity: number }) {
  const { t, locale } = useTranslation();
  const { accentColor } = useAccentColor();
  const slots = computeShopBranchPickupDisplaySlots();
  const dayLabel = formatShopPickupReadyDayLabel(slots.dayKind, slots.readyAt, locale, {
    today: t('shopDetailPickupToday'),
    tomorrow: t('shopDetailPickupTomorrow'),
  });
  const until = t('shopDetailStockSectionPickupUntil').replace('{time}', slots.readyTimeLabel);
  const suffix = t('shopDetailStockSectionPickupSuffix');
  const countLabel = t('shopDetailStockSectionPickupBranchQuantityShort').replace(
    '{count}',
    String(quantity)
  );

  return (
    <ThemedText className="text-sm leading-6 text-light-subtext dark:text-dark-subtext">
      <ThemedText
        className={`text-sm font-semibold${
          slots.dayKind === 'today'
            ? ' text-green-400'
            : slots.dayKind === 'tomorrow'
              ? ''
              : ' text-light-text dark:text-dark-text'
        }`}
        style={slots.dayKind === 'tomorrow' ? { color: accentColor } : undefined}>
        {dayLabel}
      </ThemedText>
      <ThemedText className="text-sm">
        {' '}
        {until} {suffix}
      </ThemedText>
      <ThemedText className="text-sm"> · </ThemedText>
      <ThemedText
        className="text-sm font-semibold"
        style={{ color: accentColor, fontVariant: ['tabular-nums'] }}>
        {countLabel}
      </ThemedText>
    </ThemedText>
  );
}

const ShopProductStockFulfillmentDrawer = forwardRef<
  ShopProductStockFulfillmentDrawerHandle,
  Props
>(function ShopProductStockFulfillmentDrawer({ availability }, ref) {
  const sheetRef = useRef<ActionSheetRef>(null);
  const scrollRef = useRef<ScrollView>(null);
  const { t, locale } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const textWidth = Math.max(0, windowWidth - 32);

  const scrollBottomInset = insets.bottom + 28;

  const homeDeliveryDate = shopHomeDeliveryDayLabel(shopHomeDeliveryEstimateDate(), locale);
  const mainWarehouseStock = availability.shippableQty > 0;
  const branchRows = availability.branchRows.filter((r) => r.quantity > 0);

  useImperativeHandle(ref, () => ({
    open: (_initialSection) => {
      sheetRef.current?.show();
    },
  }));

  const onOpen = useCallback(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    });
  }, []);

  return (
    <ActionSheetThemed
      ref={sheetRef}
      gestureEnabled
      closable
      initialSnapIndex={0}
      snapPoints={[92]}
      overdrawEnabled={false}
      enableGesturesInScrollView={false}
      onOpen={onOpen}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        bounces
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: scrollBottomInset }}>
        <View className="px-global pt-2">
        <ThemedText className="text-xl font-semibold text-light-text dark:text-dark-text">
          {t('shopDetailStockFulfillmentDrawerTitle')}
        </ThemedText>

        <View className="mt-4">
          <DrawerSectionHeading
            title={t('shopDetailStockFulfillmentDrawerPickupTitle')}
            icon="Store"
          />
          <ThemedText className="mt-2 text-sm leading-6 text-light-subtext dark:text-dark-subtext">
            {t('shopDetailStockFulfillmentDrawerPickupLead')}
          </ThemedText>
          {branchRows.length > 0 ? (
            <View className="mt-4 gap-3">
              {branchRows.map((row) => {
                const visual = resolveShopBranchVisualFromWarehouseName(row.name);
                const address = row.address ?? visual?.meta.address;
                const displayName = visual
                  ? getBranchBrandTitle(visual.meta.shortLabel)
                  : row.name;
                return (
                  <SurfaceCard key={row.id} rounded="2xl" className="p-4">
                    <View className="flex-row items-start gap-3">
                      {visual ? (
                        <Image
                          source={visual.meta.carouselImage}
                          style={{ width: 40, height: 40, borderRadius: 8 }}
                          contentFit="cover"
                          accessibilityIgnoresInvertColors
                        />
                      ) : (
                        <View className="h-10 w-10 rounded-lg bg-light-secondary dark:bg-dark-secondary" />
                      )}
                      <View className="min-w-0 flex-1">
                        <View className="flex-row items-start justify-between gap-2">
                          <ThemedText className="min-w-0 flex-1 text-sm font-semibold text-light-text dark:text-dark-text">
                            {displayName}
                          </ThemedText>
                          {visual ? (
                            <Favorite
                              size={22}
                              entityType="branch"
                              entityId={visual.crmBranchId}
                              title={displayName}
                              showToggleSheet
                            />
                          ) : null}
                        </View>
                        {address ? (
                          <ThemedText className="mt-1 text-sm text-light-subtext dark:text-dark-subtext">
                            {address}
                          </ThemedText>
                        ) : null}
                        <View className="mt-2">
                          <ShopPickupDrawerTimePhrase quantity={row.quantity} />
                        </View>
                      </View>
                    </View>
                  </SurfaceCard>
                );
              })}
            </View>
          ) : (
            <ThemedText className="mt-4 text-sm text-light-subtext dark:text-dark-subtext">
              {t('shopDetailStockSectionBranchesOnly')}
            </ThemedText>
          )}
        </View>

        <View className="mt-6 border-t border-light-secondary pt-6 dark:border-dark-secondary">
          <DrawerSectionHeading
            title={t('shopDetailStockFulfillmentDrawerDeliveryTitle')}
            icon="Truck"
          />
          {mainWarehouseStock ? (
            <View className="mt-3 gap-2" style={{ width: textWidth, maxWidth: textWidth }}>
              <ThemedText className="text-sm leading-6">
                <ThemedText
                  className="text-sm font-semibold text-light-text dark:text-dark-text"
                  style={{ fontVariant: ['tabular-nums'] }}>
                  {homeDeliveryDate}
                </ThemedText>
                <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
                  {' '}
                  {t('shopDetailStockSectionDeliveryHomeSubtitle')}
                </ThemedText>
              </ThemedText>
              <ThemedText
                className="text-sm leading-6 text-light-subtext dark:text-dark-subtext"
                style={{ width: textWidth, maxWidth: textWidth }}>
                {t('shopDetailStockFulfillmentDrawerDeliveryLead')}
              </ThemedText>
            </View>
          ) : (
            <ThemedText
              className="mt-3 text-sm leading-6 text-light-subtext dark:text-dark-subtext"
              style={{ width: textWidth, maxWidth: textWidth }}>
              {t('shopDetailStockFulfillmentDrawerDeliveryUnavailable')}
            </ThemedText>
          )}
        </View>
        </View>
      </ScrollView>
    </ActionSheetThemed>
  );
});

export default ShopProductStockFulfillmentDrawer;