import { APP_DEEP_LINK_ORIGIN } from '@/constants/deepLinkConfig';

/** Nativní Gift Studio (Expo route) — bez importu `expo-router` (deep link resolver). */
export const GIFT_STUDIO_ROUTE = '/screens/gift-studio' as const;

/** Gift Studio start (produkce, web parita). */
export const GIFT_STUDIO_WEB_START_URL = `${APP_DEEP_LINK_ORIGIN}/eshop/darkovy-poukaz`;

export const GIFT_STUDIO_ALLOWED_PATH_PREFIX = '/eshop/darkovy-poukaz';

/** Web URL `/eshop/darkovy-poukaz` (+ podcesty) → nativní Gift Studio. */
export function isGiftStudioWebPath(pathname: string): boolean {
  const base = pathname.split('?')[0]?.replace(/\/+$/, '') || '/';
  return (
    base === GIFT_STUDIO_ALLOWED_PATH_PREFIX ||
    base.startsWith(`${GIFT_STUDIO_ALLOWED_PATH_PREFIX}/`)
  );
}

/** Navigace sem = poukaz přidaný na webu → zavřít WebView. */
export const GIFT_STUDIO_COMPLETE_PATH_SNIPPETS = [
  '/eshop/Order1',
  '/eshop/kosik',
  '/eshop/checkout',
] as const;

/** Přesměrování na web login (session pro POST cart/lines). */
export const GIFT_STUDIO_WEB_LOGIN_PATH_PREFIX = '/login';