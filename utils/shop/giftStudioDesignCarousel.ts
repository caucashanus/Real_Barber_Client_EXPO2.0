import { GIFT_STUDIO_DIGITAL_CARD_ASPECT } from '@/constants/giftStudioDesignImages';
import { DESIGNS, GIFT_STUDIO_DESIGN_CAROUSEL_SPACE, type DesignId } from '@/utils/shop/giftStudioOptions';

const SCALE_HEADROOM_PX = 8;

export const GIFT_STUDIO_DESIGN_CAROUSEL_SELECT_SCALE = 1.04;
export const GIFT_STUDIO_DESIGN_CAROUSEL_UNSELECT_SCALE = 0.96;

export function giftStudioDesignCarouselStride(cardWidth: number): number {
  return cardWidth + GIFT_STUDIO_DESIGN_CAROUSEL_SPACE;
}

export function giftStudioDesignCarouselSlotHeight(cardWidth: number): number {
  const cardHeight = cardWidth / GIFT_STUDIO_DIGITAL_CARD_ASPECT;
  return Math.ceil(cardHeight * GIFT_STUDIO_DESIGN_CAROUSEL_SELECT_SCALE + SCALE_HEADROOM_PX);
}

export function giftStudioDesignCarouselSideInset(windowWidth: number, cardWidth: number): number {
  return Math.max(0, (windowWidth - cardWidth) / 2);
}

export function giftStudioDesignCarouselCenterScrollX(
  cardWidth: number,
  designId: DesignId,
): number {
  const index = DESIGNS.findIndex((d) => d.id === designId);
  if (index < 0) return 0;
  return index * giftStudioDesignCarouselStride(cardWidth);
}