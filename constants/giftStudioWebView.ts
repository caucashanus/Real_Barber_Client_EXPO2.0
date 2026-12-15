import { APP_DEEP_LINK_ORIGIN } from '@/constants/deepLinkConfig';

/** Gift Studio start (produkce, web parita). */
export const GIFT_STUDIO_WEB_START_URL = `${APP_DEEP_LINK_ORIGIN}/eshop/darkovy-poukaz`;

export const GIFT_STUDIO_ALLOWED_PATH_PREFIX = '/eshop/darkovy-poukaz';

/** Navigace sem = poukaz přidaný na webu → zavřít WebView. */
export const GIFT_STUDIO_COMPLETE_PATH_SNIPPETS = [
  '/eshop/Order1',
  '/eshop/kosik',
  '/eshop/checkout',
] as const;

/** Přesměrování na web login (session pro POST cart/lines). */
export const GIFT_STUDIO_WEB_LOGIN_PATH_PREFIX = '/login';