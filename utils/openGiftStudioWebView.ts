import { router } from 'expo-router';

import { GIFT_STUDIO_ROUTE } from '@/constants/giftStudioWebView';
import { SHOP_ESHOP_HOME_HREF } from '@/constants/shopNavigation';

export { GIFT_STUDIO_ROUTE };

/** @deprecated WebView screen — use native Gift Studio. */
export const GIFT_STUDIO_WEB_SCREEN = '/screens/gift-studio-web' as const;

export function openGiftStudioWebView(options?: { productId?: string; replace?: boolean }): void {
  if (options?.replace) {
    router.replace(GIFT_STUDIO_ROUTE as never);
  } else {
    router.push(GIFT_STUDIO_ROUTE as never);
  }
}

/** Křížek nebo šipka zpět z kroku 1 — návrat na e-shop. */
export function navigateGiftStudioCloseToEshop(): void {
  router.replace(SHOP_ESHOP_HOME_HREF as never);
}

/** @deprecated Alias — stejné chování jako {@link navigateGiftStudioCloseToEshop}. */
export function navigateGiftStudioBackFromStep1(): void {
  navigateGiftStudioCloseToEshop();
}