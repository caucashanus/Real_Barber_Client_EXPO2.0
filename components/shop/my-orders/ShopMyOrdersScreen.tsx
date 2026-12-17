import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import AnimatedView from '@/components/AnimatedView';
import AppButton from '@/components/AppButton';
import { CardScroller } from '@/components/CardScroller';
import Header from '@/components/Header';
import ShopMyOrderCard from '@/components/shop/my-orders/ShopMyOrderCard';
import SiteLoadingSpinner from '@/components/SiteLoadingSpinner';
import SlotTimePill from '@/components/SlotTimePill';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import { SHOP_ESHOP_HOME_HREF } from '@/constants/shopNavigation';
import { useAuth } from '@/contexts/AuthContext';
import { useAccentColor } from '@/contexts/AccentColorContext';
import { useCollapsibleTitle } from '@/hooks/useCollapsibleTitle';
import { type ShopMyOrdersFilter, useShopMyOrders } from '@/hooks/useShopMyOrders';
import { useTranslation } from '@/hooks/useTranslation';
import { intlLocaleTag } from '@/utils/intlLocaleTag';

function formatOrderListDate(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(intlLocaleTag(locale), {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export default function ShopMyOrdersScreen() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { accentColor } = useAccentColor();
  const { scrollY, scrollHandler, scrollEventThrottle } = useCollapsibleTitle();
  const { apiToken, isLoading: authLoading } = useAuth();
  const [filter, setFilter] = useState<ShopMyOrdersFilter>('all');
  const [refreshing, setRefreshing] = useState(false);

  const enabled = Boolean(apiToken);
  const { items, loading, error, reload } = useShopMyOrders(filter, enabled);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      void reload();
    }, [enabled, reload])
  );

  const onRefresh = useCallback(async () => {
    if (!enabled) return;
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }, [enabled, reload]);

  const authReady = !authLoading;
  const showInitialLoading = !authReady || (enabled && loading && items.length === 0 && !error);

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      <Header
        title={t('shopMyOrdersTitle')}
        variant="collapsibleTitle"
        scrollY={scrollY}
        collapsibleTitleExpandedFontSize={36}
        collapsibleTitleCollapsedFontSize={20}
        rightComponents={[
          <AppButton
            key="shop-catalog"
            variant="outline"
            size="sm"
            rounded="lg"
            title={t('shopTitle')}
            accessibilityLabel={t('shopTitle')}
            onPress={() => router.push(SHOP_ESHOP_HOME_HREF as never)}
          />,
        ]}
      />
      <AnimatedView animation="scaleIn" playOnlyOnce className="flex-1">
        {showInitialLoading ? (
          <View className="flex-1 items-center justify-center py-12">
            <SiteLoadingSpinner />
            <ThemedText className="mt-2 text-light-subtext dark:text-dark-subtext">
              {t('tripsLoading')}
            </ThemedText>
          </View>
        ) : !apiToken ? (
          <View className="flex-1 items-center justify-center p-6">
            <ThemedText className="text-center text-light-subtext dark:text-dark-subtext">
              {t('shopLoginRequired')}
            </ThemedText>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center p-6">
            <ThemedText className="text-center text-red-500 dark:text-red-400">
              {t('shopMyOrdersLoadError')}
            </ThemedText>
          </View>
        ) : (
          <ThemeScroller
            className="px-global pt-4"
            onScroll={scrollHandler}
            scrollEventThrottle={scrollEventThrottle}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={accentColor}
              />
            }>
            <CardScroller className="mb-4" space={8}>
              <SlotTimePill
                selected={filter === 'all'}
                title={t('tripsFilterAll')}
                onPress={() => setFilter('all')}
              />
              <SlotTimePill
                selected={filter === 'unpaid'}
                title={t('shopMyOrdersFilterUnpaid')}
                onPress={() => setFilter('unpaid')}
              />
            </CardScroller>

            {items.length === 0 ? (
              <ThemedText className="py-8 text-center text-light-subtext dark:text-dark-subtext">
                {t('shopMyOrdersEmpty')}
              </ThemedText>
            ) : (
              items.map((item) => (
                <ShopMyOrderCard
                  key={`${item.source}:${item.id}`}
                  item={item}
                  locale={locale}
                  dateText={formatOrderListDate(item.createdAt, locale)}
                  t={t}
                />
              ))
            )}
          </ThemeScroller>
        )}
      </AnimatedView>
    </View>
  );
}