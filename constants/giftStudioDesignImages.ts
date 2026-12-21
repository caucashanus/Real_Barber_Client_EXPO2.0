import type { DesignId, VoucherType } from '@/utils/shop/giftStudioOptions';
import {
  GIFT_STUDIO_SVG_DIGITAL_BIRTHDAY,
  GIFT_STUDIO_SVG_DIGITAL_CHRISTMAS,
  GIFT_STUDIO_SVG_DIGITAL_CLASSIC,
  GIFT_STUDIO_SVG_PHYSICAL_CARD,
} from '@/constants/giftStudioSvgXml';

export const GIFT_STUDIO_DIGITAL_DESIGN_XML: Record<DesignId, string> = {
  classic: GIFT_STUDIO_SVG_DIGITAL_CLASSIC,
  christmas: GIFT_STUDIO_SVG_DIGITAL_CHRISTMAS,
  birthday: GIFT_STUDIO_SVG_DIGITAL_BIRTHDAY,
};

export const GIFT_STUDIO_PHYSICAL_CARD_XML = GIFT_STUDIO_SVG_PHYSICAL_CARD;

/** Rozměry z dodaných SVG (viewBox). */
export const GIFT_STUDIO_DIGITAL_CARD_ASPECT = 595 / 785.56;
export const GIFT_STUDIO_PHYSICAL_CARD_ASPECT = 856 / 540;

export function giftStudioCardAspect(type: VoucherType): number {
  return type === 'digital' ? GIFT_STUDIO_DIGITAL_CARD_ASPECT : GIFT_STUDIO_PHYSICAL_CARD_ASPECT;
}

export function giftStudioDesignSvgXml(type: VoucherType, design: DesignId): string {
  if (type === 'physical') {
    return GIFT_STUDIO_PHYSICAL_CARD_XML;
  }
  return GIFT_STUDIO_DIGITAL_DESIGN_XML[design];
}