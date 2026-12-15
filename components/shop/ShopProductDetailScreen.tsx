import type {
  ShopProductDetail,
  ShopProductReview,
  ShopProductReviewsPagination,
  ShopReviewStats,
} from '@real-barber/crm-client';
import { useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, View, useWindowDimensions } from 'react-native';
import { ScrollContext } from '@/app/(tabs)/(home)/_layout';
import Header from '@/components/Header';
import ShopProductDetailGallery from '@/components/shop/detail/ShopProductDetailGallery';
import ShopProductDetailPurchaseFields from '@/components/shop/detail/ShopProductDetailPurchaseFields';
import ShopProductDetailStockSection from '@/components/shop/detail/ShopProductDetailStockSection';
import ShopProductDetailStickyBar from '@/components/shop/detail/ShopProductDetailStickyBar';
import ShopProductDetailInfo from '@/components/shop/ShopProductDetailInfo';
import ShopProductReviewsSection from '@/components/shop/ShopProductReviewsSection';
import SiteBreadcrumbs from '@/components/shared/SiteBreadcrumbs';
import SiteLoadingState from '@/components/SiteLoadingState';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import Section from '@/components/layout/Section';
import { BARBER_DETAIL_SECTION_SPACING } from '@/constants/barberDetailLayout';
import { useAuth } from '@/contexts/AuthContext';
import {
  useDetailScrollContentClassName,
  useDetailTopHeader,
} from '@/contexts/DetailScreenLayoutContext';
import { useShopCrm } from '@/contexts/ShopCrmContext';
import { ShopProductDetailCartProvider, useShopProductDetailCart } from '@/contexts/ShopProductDetailCartContext';
import { useShopCart, useShopCartBadgeCount } from '@/hooks/useShopCart';
import { useShopProductDetailState } from '@/hooks/useShopProductDetailState';
import { useTranslation } from '@/hooks/useTranslation';
import { shopProductBreadcrumbItems } from '@/utils/breadcrumbs';
import { CONTENT_HORIZONTAL_PADDING } from '@/utils/contentCarouselLayout';
import { openGiftStudioWebView } from '@/utils/openGiftStudioWebView';
import {
  pushShopRecentProduct,
  type ShopRecentProduct,
} from '@/utils/shopRecentlyViewed';
import { shopApiErrorTranslationKey } from '@/utils/shopApiError';
import { buildShopProductGallerySlides } from '@/utils/shopProductMedia';
import {
  readShopProductDescription,
  readShopProductReviewStats,
} from '@/utils/shopProductDetail';
import { SHOP_PRODUCT_REVIEWS_PAGE_SIZE } from '@/constants/shopProductReviews';
import {
  mergeUniqueShopProductReviews,
  shopProductReviewsHasMore,
} from '@/utils/shopProductReviews';
import {
  hasShopVoucherPresentation,
  isShopMerchProduct,
  primaryShopProductCategory,
  readShopProductCategories,
} from '@/utils/shopProductUi';

const STICKY_CLEARANCE_PX = 132;

export default function ShopProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const productId = typeof id === 'string' ? id.trim() : '';
  const { apiToken } = useAuth();

  if (!apiToken) {
    return <ShopProductDetailScreenGuest />;
  }

  return (
    <ShopProductDetailCartProvider>
      <ShopProductDetailScreenLoaded productId={productId} />
    </ShopProductDetailCartProvider>
  );
}

function ShopProductDetailScreenGuest() {
  const showTopHeader = useDetailTopHeader();
  const { t } = useTranslation();

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      {showTopHeader ? <Header title={t('shopProductTitle')} showBackButton /> : null}
      <View className="flex-1 items-center justify-center p-global">
        <ThemedText>{t('shopLoginRequired')}</ThemedText>
      </View>
    </View>
  );
}

function ShopProductDetailScreenLoaded({ productId }: { productId: string }) {
  const { apiToken } = useAuth();
  const crm = useShopCrm();
  const { addToCart } = useShopProductDetailCart();
  const { refresh: refreshCart } = useShopCart();
  const cartItemCount = useShopCartBadgeCount();
  const { t, locale } = useTranslation();
  const scrollY = useContext(ScrollContext);
  const { width: winWidth } = useWindowDimensions();
  const showTopHeader = useDetailTopHeader();
  const scrollContentClassName = useDetailScrollContentClassName();
  const carouselWidth = winWidth - CONTENT_HORIZONTAL_PADDING;

  const scrollRef = useRef<ScrollView>(null);
  const reviewsSectionYRef = useRef(0);
  const reviewsFetchGenRef = useRef(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);
  const addedFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addErrorMessage, setAddErrorMessage] = useState<string | null>(null);
  const [product, setProduct] = useState<ShopProductDetail | null>(null);
  const [reviews, setReviews] = useState<ShopProductReview[]>([]);
  const [reviewsPagination, setReviewsPagination] =
    useState<ShopProductReviewsPagination | null>(null);
  const [reviewsLoadingMore, setReviewsLoadingMore] = useState(false);
  /** Poukaz → Gift Studio: nepřepínat na „produkt se nepodařilo načíst“. */
  const [giftStudioHandoff, setGiftStudioHandoff] = useState(false);
  const purchase = useShopProductDetailState(product);

  const fetchAllProductReviews = useCallback(
    async (
      id: string,
      seed: ShopProductReview[],
      pagination: ShopProductReviewsPagination | null,
      stats: ShopReviewStats | null,
      generation: number
    ) => {
      let list = seed;
      let page = pagination;
      const hasMoreInitially = shopProductReviewsHasMore({
        reviewStats: stats,
        pagination: page,
        reviewsLength: list.length,
      });
      if (!hasMoreInitially) return;

      setReviewsLoadingMore(true);
      try {
        while (
          shopProductReviewsHasMore({
            reviewStats: stats,
            pagination: page,
            reviewsLength: list.length,
          })
        ) {
          if (generation !== reviewsFetchGenRef.current) return;

          const res = await crm.shop.listProductReviews(id, {
            limit: SHOP_PRODUCT_REVIEWS_PAGE_SIZE,
            offset: list.length,
          });
          if (res.reviews.length === 0) break;

          list = mergeUniqueShopProductReviews(list, res.reviews);
          if (res.reviewsPagination) page = res.reviewsPagination;

          if (generation !== reviewsFetchGenRef.current) return;
          setReviews(list);
          setReviewsPagination(page);
        }
      } finally {
        if (generation === reviewsFetchGenRef.current) {
          setReviewsLoadingMore(false);
        }
      }
    },
    [crm.shop]
  );

  const breadcrumbItems = useMemo(() => {
    if (!product) return [];
    const primary = primaryShopProductCategory(readShopProductCategories(product));
    return shopProductBreadcrumbItems(
      product.name,
      primary?.name ?? null,
      primary?.slug ?? null,
      t
    );
  }, [product, t]);

  const load = useCallback(async () => {
    if (!apiToken || !productId) return;
    setLoading(true);
    setError(null);
    setGiftStudioHandoff(false);
    let handoffToGiftStudio = false;
    try {
      const detail = await crm.shop.getProductDetail(productId, 4);
      if (!detail?.product) {
        setError('not_found');
        setProduct(null);
        return;
      }

      if (hasShopVoucherPresentation(detail.product) || !isShopMerchProduct(detail.product)) {
        handoffToGiftStudio = true;
        setGiftStudioHandoff(true);
        openGiftStudioWebView({ productId: detail.product.id, replace: true });
        return;
      }

      setProduct(detail.product);
      const stats = readShopProductReviewStats(detail.product);
      const generation = reviewsFetchGenRef.current + 1;
      reviewsFetchGenRef.current = generation;
      setReviewsLoadingMore(false);
      setReviews(detail.reviews);
      setReviewsPagination(detail.reviewsPagination);
      void fetchAllProductReviews(
        detail.product.id,
        detail.reviews,
        detail.reviewsPagination,
        stats,
        generation
      );

      const recent: ShopRecentProduct = {
        id: detail.product.id,
        name: detail.product.name,
        imageUrl: buildShopProductGallerySlides(detail.product).find((s) => s.kind === 'image')
          ?.url ?? null,
        reviewStats: stats,
      };
      void pushShopRecentProduct(recent);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'load_failed');
    } finally {
      if (!handoffToGiftStudio) {
        setLoading(false);
      }
    }
  }, [apiToken, crm.shop, fetchAllProductReviews, productId]);

  useFocusEffect(
    useCallback(() => {
      scrollY.setValue(0);
      scrollRef.current?.scrollTo({ y: 0, animated: false });
      void refreshCart({ force: true });
      void load();
    }, [load, refreshCart, scrollY])
  );

  const scrollToReviews = useCallback(() => {
    scrollRef.current?.scrollTo({
      y: Math.max(0, reviewsSectionYRef.current - 16),
      animated: true,
    });
  }, []);

  const onAddToCart = useCallback(async () => {
    if (!product || purchase.needsVariant) {
      setAddErrorMessage(t('shopErrorVariantRequired'));
      return;
    }
    if (!purchase.canPurchase) return;

    setSubmitting(true);
    setAddErrorMessage(null);
    try {
      await addToCart({
        product,
        variantId: purchase.selectedVariantId,
      });
      if (addedFlashTimerRef.current) clearTimeout(addedFlashTimerRef.current);
      setAddedFlash(true);
      addedFlashTimerRef.current = setTimeout(() => {
        setAddedFlash(false);
        addedFlashTimerRef.current = null;
      }, 700);
    } catch (e) {
      setAddErrorMessage(t(shopApiErrorTranslationKey(e)));
    } finally {
      setSubmitting(false);
    }
  }, [
    addToCart,
    product,
    purchase.canPurchase,
    purchase.needsVariant,
    purchase.selectedVariantId,
    t,
  ]);

  useEffect(
    () => () => {
      if (addedFlashTimerRef.current) clearTimeout(addedFlashTimerRef.current);
    },
    []
  );

  if (giftStudioHandoff || (loading && !product)) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showTopHeader ? <Header showBackButton title="" /> : null}
        <SiteLoadingState layout="page" className="flex-1" />
      </View>
    );
  }

  if (error || !product) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {showTopHeader ? <Header showBackButton /> : null}
        <View className="flex-1 items-center justify-center p-6">
          <ThemedText className="text-center text-amber-700 dark:text-amber-300">
            {t('shopProductNotFound')}
          </ThemedText>
        </View>
      </View>
    );
  }

  const description = readShopProductDescription(product);
  const gallerySlides = buildShopProductGallerySlides(product);

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      {showTopHeader ? <Header showBackButton title="" /> : null}
      <ThemeScroller
        ref={scrollRef}
        className="px-0"
        contentContainerStyle={{ paddingBottom: STICKY_CLEARANCE_PX }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: false,
        })}
        scrollEventThrottle={16}>
        <View className={scrollContentClassName}>
          <SiteBreadcrumbs items={breadcrumbItems} accessibilityLabel={t('breadcrumbNavLabel')} />

          <View className={BARBER_DETAIL_SECTION_SPACING}>
            <ShopProductDetailGallery slides={gallerySlides} width={carouselWidth} />
          </View>

          <View className={BARBER_DETAIL_SECTION_SPACING}>
            <ShopProductDetailInfo
              product={product}
              selectedVariantId={purchase.selectedVariantId}
              onScrollToReviews={scrollToReviews}
              onAddToCart={() => void onAddToCart()}
            />
          </View>

          <ShopProductDetailPurchaseFields
            product={product}
            variants={purchase.variants}
            hasVariants={purchase.hasVariants}
            selectedVariantId={purchase.selectedVariantId}
            onSelectVariant={purchase.selectVariant}
            canPurchase={purchase.canPurchase}
          />
          <ShopProductDetailStockSection
            product={product}
            selectedVariantId={purchase.selectedVariantId}
          />
          {description ? (
            <Section title={t('shopDetailDescriptionHeading')} titleSize="md" className="mt-8">
              <ThemedText className="mt-2 text-sm leading-6 text-light-subtext dark:text-dark-subtext">
                {description}
              </ThemedText>
            </Section>
          ) : null}
          <View
            onLayout={(e) => {
              reviewsSectionYRef.current = e.nativeEvent.layout.y;
            }}>
            <ShopProductReviewsSection
              reviews={reviews}
              loadingMoreReviews={reviewsLoadingMore}
            />
          </View>
        </View>
      </ThemeScroller>
      <ShopProductDetailStickyBar
        disabled={!purchase.canPurchase || purchase.needsVariant}
        loading={submitting}
        addedFlash={addedFlash}
        itemCount={cartItemCount}
        errorMessage={addErrorMessage}
        onAddToCart={() => void onAddToCart()}
      />
    </View>
  );
}