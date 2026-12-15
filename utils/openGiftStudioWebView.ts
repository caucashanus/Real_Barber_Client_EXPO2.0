import { router } from 'expo-router';

export const GIFT_STUDIO_ROUTE = '/screens/gift-studio' as const;

/** @deprecated WebView screen — use native Gift Studio. */
export const GIFT_STUDIO_WEB_SCREEN = '/screens/gift-studio-web' as const;

export function openGiftStudioWebView(_options?: { productId?: string }): void {
  router.push(GIFT_STUDIO_ROUTE as never);
}