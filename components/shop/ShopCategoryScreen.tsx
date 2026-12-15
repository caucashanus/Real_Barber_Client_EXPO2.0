import type { ShopProductListItem } from '@real-barber/crm-client';
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import AppButton from '@/components/AppButton';
import Header from '@/components/Header';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ShopHeaderCartButton from '@/components/shop/ShopHeaderCartButton';
import ShopProductCard from '@/components/shop/ShopProductCard';
import SiteBreadcrumbs from '@/components/shared/SiteBreadcrumbs';
import SiteLoadingState from '@/components/SiteLoadingState';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import { useAccentColor } from '@/contexts/AccentColorContext';
import { useAuth } from '@/contexts/AuthContext';
import {
  useDetailScrollContentClassName,
  useDetailTopHeader,
} from '@/contexts/DetailScreenLayoutContext';
import { useShopCrm } from '@/contexts/ShopCrmContext';
import { useHomeTabScrollSync } from '@/hooks/useHomeTabScrollSync';
import { useShopCart } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { BARBER_DETAIL_SECTION_SPACING } from '@/constants/barberDetailLayout';
import { SHOP_CATALOG_HREF } from '@/constants/shopOrderPaths';
import { shopCategoryBreadcrumbItems } from '@/utils/breadcrumbs';
import { formatShopListPriceLabel } from '@/utils/shop/formatShopListPrice';
import { loadShopCategoryPageData, type ShopCategoryPageData } from '@/utils/shop/loadShopCategoryPageData';
import { openGiftStudioWebView } from '@/utils/openGiftStudioWebView';

type Props = {
  slug: string;
  /** Jako tab `/eshop` — HomeTabs, stejný chrome jako detail holiče / účesu. */
  embeddedInHomeTabs?: boolean;
};

function productPriceMinor(product: ShopProductListItem): number {
  if (product.hasVariants) return 0;
  return Math.round(product.price * 100);
}

export default function ShopCategoryScreen({ slug, embeddedInHomeTabs = false }: Props) {
  const { apiToken } = useAuth();
  const crm = useShopCrm();
  const { refresh: refreshCart } = useShopCart();
  const { t, locale } = useTranslation();
  const { accentColor } = useAccentColor();
  const detailTopHeader = useDetailTopHeader();
  const scrollContentClassName = useDetailScrollContentClassName();
  const showTopHeader = embeddedInHomeTabs ? detailTopHeader : true;
  const { scrollRef, onScroll, scrollEventThrottle, animatedScroll, scrollY } =
    useHomeTabScrollSync();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<ShopCategoryPageData | null>(null);

  const load = useCallback(async () => {
    if (!apiToken) return;
    setError(null);
    try {
      const data = await loadShopCategoryPageData(crm.shop, slug, {
        giftsTitle: t('shopGiftsTitle'),
      });
      setPage(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'load_failed');
      setPage(null);
    } finally {
      setLoading(false);
    }
  }, [apiToken, crm.shop, slug, t]);

  useFocusEffect(
    useCallback(() => {
      void load();
      void refreshCart({ force: true });
    }, [load, refreshCart])
  );

  useFocusEffect(
    useCallback(() => {
      if (!embeddedInHomeTabs) return;
      scrollY.setValue(0);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, [embeddedInHomeTabs, scrollRef, scrollY])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([load(), refreshCart({ force: true })]);
    setRefreshing(false);
  }, [load, refreshCart]);

  const title = page?.pageTitle ?? slug;
  const products = page?.products ?? [];
  const fromLabel = t('shopPriceFrom');
  const showGiftsLead = page?.variant === 'gifts';

  const breadcrumbItems = useMemo(
    () => shopCategoryBreadcrumbItems(title, t),
    [title, t]
  );

  const refreshControl = (
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={accentColor} />
  );

  const categoryBody = (
    <>
      <SiteBreadcrumbs items={breadcrumbItems} accessibilityLabel={t('breadcrumbNavLabel')} />

      <View className={BARBER_DETAIL_SECTION_SPACING}>
        <ThemedText className="text-2xl font-semibold" numberOfLines={3}>
          {title}
        </ThemedText>
      </View>

      {showGiftsLead ? (
        <ThemedText className="mb-4 text-sm text-light-subtext dark:text-dark-subtext">
          {t('shopGiftsLead')}
        </ThemedText>
      ) : null}

      {error ? (
        <ThemedText className="mb-4 text-sm text-red-500 dark:text-red-400">{error}</ThemedText>
      ) : null}

      {products.length > 0 ? (
        <View className="flex-row flex-wrap justify-between">
          {products.map((product) => (
            <View key={product.id} className="mb-4 w-[48.7%]">
              <ShopProductCard
                id={product.id}
                name={product.name}
                priceMinor={productPriceMinor(product)}
                priceLabel={
                  product.hasVariants || product.priceFrom != null
                    ? formatShopListPriceLabel(product, fromLabel)
                    : undefined
                }
                imageUrl={product.imageUrl}
                locale={locale}
                hasVariants={product.hasVariants}
                reviewStats={product.reviewStats}
                showAddToCart
              />
            </View>
          ))}
        </View>
      ) : (
        <SurfaceCard rounded="2xl" className="items-center gap-3 p-6">
          <ThemedText className="text-center text-light-subtext dark:text-dark-subtext">
            {t('shopCatalogEmptyCategory')}
          </ThemedText>
          {page?.variant !== 'gifts' ? (
            <AppButton
              title={t('shopNavGifts')}
              variant="secondary"
              size="sm"
              onPress={() => openGiftStudioWebView()}
            />
          ) : null}
        </SurfaceCard>
      )}
    </>
  );

  const goCatalog = () => router.replace(SHOP_CATALOG_HREF as never);

  if (!apiToken) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showTopHeader ? <Header showBackButton onBackPress={goCatalog} /> : null}
        <View className="flex-1 items-center justify-center p-global">
          <ThemedText>{t('shopLoginRequired')}</ThemedText>
        </View>
      </View>
    );
  }

  if (!loading && page?.notFound) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showTopHeader ? <Header showBackButton onBackPress={goCatalog} /> : null}
        <View className="flex-1 items-center justify-center gap-3 p-global">
          <ThemedText className="text-center text-lg font-semibold">{t('shopCategoryNotFound')}</ThemedText>
          <AppButton title={t('shopTitle')} variant="secondary" onPress={goCatalog} />
        </View>
      </View>
    );
  }

  if (embeddedInHomeTabs) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showTopHeader ? <Header showBackButton title="" /> : null}
        <ThemeScroller
          ref={scrollRef}
          animatedScroll={animatedScroll}
          className="px-0"
          refreshControl={refreshControl}
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}>
          <View className={scrollContentClassName}>
            {loading ? <SiteLoadingState layout="section" className="py-16" /> : categoryBody}
          </View>
        </ThemeScroller>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      <Header
        title=""
        showBackButton
        onBackPress={goCatalog}
        rightComponents={[<ShopHeaderCartButton key="cart" />]}
      />
      {loading ? (
        <SiteLoadingState />
      ) : (
        <ThemeScroller refreshControl={refreshControl} className="px-global">
          {categoryBody}
        </ThemeScroller>
      )}
    </View>
  );
}