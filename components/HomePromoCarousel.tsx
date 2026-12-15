import { Image } from 'expo-image';
import React, { useCallback, useMemo, useRef } from 'react';
import { Pressable, View } from 'react-native';

import { CardScroller } from '@/components/CardScroller';
import HomePromoSlideCaption from '@/components/home/HomePromoSlideCaption';
import SiteLoadingSpinner from '@/components/SiteLoadingSpinner';
import {
  CAROUSEL_BLEED_OUTER_CLASSNAME,
  SITE_CAROUSEL_PAGE_GUTTER_PX,
} from '@/utils/carouselMobileBleed';
import type { HomeReferralPromo } from '@/api/home';
import type { TranslationKey } from '@/locales';
import type { HomePromoFeedItem } from '@/utils/homePromoFeed';
import type { HomePromoCarouselLayout } from '@/utils/homePromoLayout';
import {
  buildHomePromoCarouselSlides,
  homePromoSlideAccessibilityLabel,
  type HomePromoCarouselSlide,
} from '@/utils/homePromoSlides';

interface HomePromoCarouselProps {
  feed: HomePromoFeedItem[];
  layout: HomePromoCarouselLayout;
  loading: boolean;
  t: (key: TranslationKey) => string;
  onReferralPress?: (referral: HomeReferralPromo) => void;
}

export function HomePromoCarousel({
  feed,
  layout,
  loading,
  t,
  onReferralPress,
}: HomePromoCarouselProps) {
  const { slideWidth, imageHeight, slideGap } = layout;
  const isDraggingRef = useRef(false);

  const slides = useMemo(
    () =>
      buildHomePromoCarouselSlides(feed, {
        referralButtonText: t('referralHomeInviteCta'),
        onReferralPress,
      }),
    [feed, onReferralPress, t]
  );

  const slideStride = slideWidth + slideGap;

  const renderSlide = useCallback(
    (slide: HomePromoCarouselSlide) => {
      const imageSource =
        typeof slide.image === 'string' ? { uri: slide.image } : slide.image;

      return (
        <Pressable
          onPress={() => {
            if (isDraggingRef.current) return;
            slide.onPress();
          }}
          accessibilityRole="button"
          accessibilityLabel={homePromoSlideAccessibilityLabel(slide)}
          style={{ width: slideWidth, flexShrink: 0 }}
          className="active:opacity-70">
          <View
            className="overflow-hidden rounded-xl bg-light-secondary dark:bg-dark-secondary"
            style={{ width: slideWidth, height: imageHeight }}>
            <Image
              source={imageSource}
              style={{ width: slideWidth, height: imageHeight }}
              contentFit="cover"
            />
          </View>
          <HomePromoSlideCaption
            title={slide.displayTitle}
            subtitle={slide.displaySubtitle}
            className="mt-3 pr-1"
          />
        </Pressable>
      );
    },
    [imageHeight, slideWidth]
  );

  if (!loading && slides.length === 0) return null;

  if (loading) {
    return (
      <View className={CAROUSEL_BLEED_OUTER_CLASSNAME}>
        <View style={{ paddingLeft: SITE_CAROUSEL_PAGE_GUTTER_PX }}>
          <View
            className="items-center justify-center rounded-xl bg-light-secondary dark:bg-dark-secondary"
            style={{ width: slideWidth, height: imageHeight }}>
            <SiteLoadingSpinner size="compact" />
          </View>
        </View>
      </View>
    );
  }

  return (
    <CardScroller
      space={slideGap}
      enableSnapping={slides.length > 1}
      snapInterval={slideStride}
      snapToAlignment="start"
      nestedScrollEnabled>
      {slides.map((slide) => (
        <React.Fragment key={slide.key}>{renderSlide(slide)}</React.Fragment>
      ))}
    </CardScroller>
  );
}
