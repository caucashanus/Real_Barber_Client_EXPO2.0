import type { ViewStyle } from 'react-native';

import { getShadowStyle } from '@/utils/useShadow';

/** Výška pillu „Do košíku“ i zkratky košíku (~40 px, parita web). */
export const SHOP_PDP_PURCHASE_BAR_HEIGHT = 40;

/** Web `shadow-[0_8px_28px_rgba(0,0,0,0.45)]` — plovoucí pill na PDP. */
export const SHOP_PDP_FLOATING_PILL_SHADOW: ViewStyle = getShadowStyle({
  shadowOpacity: 0.45,
  shadowRadius: 28,
  shadowOffset: { width: 0, height: 8 },
  elevation: 14,
});

const CART_GAP_PX = 8;
/** `px-global` zleva + zprava (24 + 24). */
const ROW_HORIZONTAL_INSET_PX = 48;

export function shopPdpPurchaseRowLayout(screenWidth: number, withCartShortcut: boolean) {
  const rowWidth = screenWidth - ROW_HORIZONTAL_INSET_PX;
  const ctaWidth = withCartShortcut
    ? rowWidth - CART_GAP_PX - SHOP_PDP_PURCHASE_BAR_HEIGHT
    : rowWidth;
  return { rowWidth, ctaWidth, cartGapPx: CART_GAP_PX };
}