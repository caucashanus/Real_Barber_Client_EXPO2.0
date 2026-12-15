import React, { useMemo } from 'react';
import { View } from 'react-native';

import ImageCarousel from '@/components/ImageCarousel';
import { useTranslation } from '@/hooks/useTranslation';
import type { ShopProductGallerySlide } from '@/utils/shopProductMedia';
import { shopGallerySlidesToCarouselImages } from '@/utils/shopProductMedia';

type Props = {
  slides: ShopProductGallerySlide[];
  width: number;
  rounded?: 'none' | '2xl';
};

/** Stejný poměr 4:5 jako karty v katalogu. */
export function shopProductGalleryHeight(carouselWidth: number): number {
  return Math.round(carouselWidth * (5 / 4));
}

export default function ShopProductDetailGallery({
  slides,
  width,
  rounded = '2xl',
}: Props) {
  const { t } = useTranslation();
  const height = shopProductGalleryHeight(width);
  const images = useMemo(() => shopGallerySlidesToCarouselImages(slides), [slides]);

  return (
    <View className="w-full overflow-hidden" style={{ width }}>
      <ImageCarousel
        images={images}
        width={width}
        height={height}
        paginationStyle="dots"
        paginationPlacement="overlay"
        paginationOverlayLightBackground
        imageBackgroundColor="#ffffff"
        imageContentFit="contain"
        rounded={rounded}
        getAccessibilityLabel={() => t('shopDetailGalleryImageAlt')}
      />
    </View>
  );
}