import { sortShopCategories, type ShopProductListItem } from '@real-barber/crm-client';
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, useWindowDimensions, View } from 'react-native';

import HomeQuickActionTile from '@/components/home/HomeQuickActionTile';
import ShopHeaderCartButton from '@/components/shop/ShopHeaderCartButton';
import ShopGiftVouchersPromoSection from '@/components/shop/ShopGiftVouchersPromoSection';
import ShopHomePromoSection from '@/components/shop/ShopHomePromoSection';
import ShopProductCard from '@/components/shop/ShopProductCard';
import { CardScroller } from '@/components/CardScroller';
import Header from '@/components/Header';
import Section from '@/components/layout/Section';
import SiteLoadingState from '@/components/SiteLoadingState';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import { useAccentColor } from '@/contexts/AccentColorContext';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCrm } from '@/contexts/ShopCrmContext';
import { useHomeTabScrollSync } from '@/hooks/useHomeTabScrollSync';
import { useShopCart } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { shopCategoryHref } from '@/constants/shopCategory';
import { getHomePromoCarouselLayout } from '@/utils/homePromoLayout';
import { readShopRecentProducts, type ShopRecentProduct } from '@/utils/shopRecentlyViewed';

type Props = {
  /** Home tab `/eshop` — bez back, nadpis „E-shop“, bez ikony košíku v headeru. */
  embeddedInHomeTabs?: boolean;
};

export default function ShopCatalogScreen({ embeddedInHomeTabs = false }: Props) {
  const { apiToken } = useAuth();
  const crm = useShopCrm();
  const { refresh: refreshCart } = useShopCart();
  const { t, locale } = useTranslation();
  const { accentColor } = useAccentColor();
  const { scrollRef, onScroll, scrollEventThrottle, animatedScroll } = useHomeTabScrollSync();
  const { width: screenWidth } = useWindowDimensions();
  const homePromoLayout = useMemo(
    () => getHomePromoCarouselLayout(screenWidth),
    [screenWidth]
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<
    Awaited<ReturnType<typeof crm.shop.getHome>>['categories']
  >([]);
  const [posters, setPosters] = useState<
    Awaited<ReturnType<typeof crm.shop.getHome>>['posters']
  >([]);
  const [recentPurchases, setRecentPurchases] = useState<
    Awaited<ReturnType<typeof crm.shop.getHome>>['recentPurchases']
  >([]);
  const [recentViewed, setRecentViewed] = useState<ShopRecentProduct[]>([]);

  const screenTitle = t('shopTitle');

  const load = useCallback(async () => {
    if (!apiToken) return;
    setError(null);
    try {
      const home = await crm.shop.getHome();
      setCategories(sortShopCategories(home.categories.filter((c) => c.productCount > 0)));
      setPosters(home.posters);
      setRecentPurchases(home.recentPurchases);
      setRecentViewed(await readShopRecentProducts());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'load_failed');
    } finally {
      setLoading(false);
    }
  }, [apiToken, crm.shop]);

  useFocusEffect(
    useCallback(() => {
      void load();
      void refreshCart({ force: true });
    }, [load, refreshCart])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([load(), refreshCart({ force: true })]);
    setRefreshing(false);
  }, [load, refreshCart]);

  const refreshControl = (
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={accentColor} />
  );

  const catalogBody = (
    <>
      {error ? (
        <ThemedText className="mb-4 text-sm text-red-500 dark:text-red-400">{error}</ThemedText>
      ) : null}

      <ShopHomePromoSection
        titleKey="shopPostersTitle"
        posters={posters}
        layout={homePromoLayout}
        className="mt-2"
      />

      {categories.length > 0 ? (
        <Section title={t('shopCategoriesTitle')} titleSize="lg" className="mt-6">
          <View className="mt-2 flex-row flex-wrap justify-between">
            {categories.map((cat) => (
              <HomeQuickActionTile
                key={cat.id}
                title={cat.name}
                accentColor={cat.color}
                onPress={() => router.push(shopCategoryHref(cat.slug) as never)}
              />
            ))}
          </View>
        </Section>
      ) : null}

      {recentViewed.length > 0 ? (
        <Section title={t('shopRecentlyViewedTitle')} titleSize="lg" className="mt-6">
          <CardScroller space={12} className="mt-2">
            {recentViewed.map((p) => (
              <ShopProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                priceMinor={0}
                imageUrl={p.imageUrl}
                locale={locale}
                width={148}
                showAddToCart
                reviewStats={p.reviewStats}
              />
            ))}
          </CardScroller>
        </Section>
      ) : null}

      {recentPurchases.length > 0 ? (
        <Section title={t('shopRecentPurchasesTitle')} titleSize="lg" className="mt-6">
          <CardScroller space={12} className="mt-2">
            {recentPurchases.map((p) => (
              <ShopProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                priceMinor={Math.round(p.price * 100)}
                imageUrl={p.imageUrl}
                locale={locale}
                width={148}
                showAddToCart
                hasVariants={p.hasVariants}
                reviewStats={p.reviewStats}
              />
            ))}
          </CardScroller>
        </Section>
      ) : null}

      <ShopGiftVouchersPromoSection />

      {!loading && categories.length === 0 && posters.length === 0 && recentPurchases.length === 0 ? (
        <ThemedText className="mt-8 text-center text-light-subtext dark:text-dark-subtext">
          {t('shopCatalogEmpty')}
        </ThemedText>
      ) : null}
    </>
  );

  if (!apiToken) {
    if (embeddedInHomeTabs) {
      return (
        <ThemeScroller
          ref={scrollRef}
          animatedScroll={animatedScroll}
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}>
          <View className="mt-4 w-full">
            <ThemedText className="mb-6 text-lg font-semibold">{screenTitle}</ThemedText>
            <ThemedText className="text-center text-light-subtext dark:text-dark-subtext">
              {t('shopLoginRequired')}
            </ThemedText>
          </View>
        </ThemeScroller>
      );
    }

    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        <Header title={screenTitle} showBackButton />
        <View className="flex-1 items-center justify-center p-global">
          <ThemedText className="text-center">{t('shopLoginRequired')}</ThemedText>
        </View>
      </View>
    );
  }

  if (embeddedInHomeTabs) {
    return (
      <ThemeScroller
        ref={scrollRef}
        animatedScroll={animatedScroll}
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
        refreshControl={refreshControl}>
        <View className="mt-4 w-full">
          <ThemedText className="mb-6 text-lg font-semibold">{screenTitle}</ThemedText>
          {loading ? (
            <SiteLoadingState layout="section" className="py-16" />
          ) : (
            catalogBody
          )}
        </View>
      </ThemeScroller>
    );
  }

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      <Header
        title={screenTitle}
        showBackButton
        rightComponents={[<ShopHeaderCartButton key="cart" />]}
      />
      {loading ? (
        <SiteLoadingState />
      ) : (
        <ThemeScroller refreshControl={refreshControl}>{catalogBody}</ThemeScroller>
      )}
    </View>
  );
}