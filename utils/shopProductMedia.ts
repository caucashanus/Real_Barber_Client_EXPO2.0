import type { ShopProductDetail } from '@real-barber/crm-client';
import type { ImageSourcePropType } from 'react-native';

import { readShopProductImageUrls } from '@/utils/shopProductDetail';

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t.length > 0 ? t : null;
}

export type ShopProductGallerySlide =
  | { kind: 'image'; url: string }
  | { kind: 'video'; url: string; durationSec?: number };

export function buildShopProductGallerySlides(product: ShopProductDetail): ShopProductGallerySlide[] {
  const slides: ShopProductGallerySlide[] = [];
  for (const url of readShopProductImageUrls(product)) {
    slides.push({ kind: 'image', url });
  }
  const row = asRecord(product);
  const videos = row?.videos;
  if (Array.isArray(videos)) {
    for (const item of videos) {
      if (typeof item === 'string' && item.trim()) {
        slides.push({ kind: 'video', url: item.trim() });
        continue;
      }
      const v = asRecord(item);
      const url = v ? readString(v.url) ?? readString(v.videoUrl) : null;
      if (!url) continue;
      const durationSec =
        typeof v?.durationSec === 'number'
          ? v.durationSec
          : typeof v?.duration === 'number'
            ? v.duration
            : undefined;
      slides.push({ kind: 'video', url, durationSec });
    }
  }
  return slides;
}

const SHOP_GALLERY_PLACEHOLDER = require('@/assets/img/barbers.png') as ImageSourcePropType;

/** Obrázky pro `ImageCarousel` — videa zatím vynechána (placeholder slide). */
export function shopGallerySlidesToCarouselImages(
  slides: ShopProductGallerySlide[]
): (string | ImageSourcePropType)[] {
  const images: (string | ImageSourcePropType)[] = [];
  for (const slide of slides) {
    if (slide.kind === 'image' && slide.url.trim()) {
      images.push(slide.url.trim());
    }
  }
  return images.length > 0 ? images : [SHOP_GALLERY_PLACEHOLDER];
}