import { isShopCheckoutFlowPath } from '@/utils/shopCheckoutPath';

function normalizePath(pathname: string): string {
  const base = pathname.split('?')[0]?.replace(/\/$/, '') || '/';
  return base || '/';
}

function pathEquals(pathname: string, target: string): boolean {
  return normalizePath(pathname) === normalizePath(target);
}

function pathStarts(pathname: string, prefix: string): boolean {
  const p = normalizePath(pathname);
  const t = normalizePath(prefix);
  return p === t || p.startsWith(`${t}/`);
}

/** Mobil: e-shop chrome vždy zapnutý (web `NEXT_PUBLIC_SHOP_NAV_ENABLED`). */
export function isShopPublicNavEnabled(): boolean {
  return true;
}

/** PDP — zkratka košíku je ve sticky liště, bez druhého FAB (web `ShopPdpMobileCartShortcut`). */
export function isShopPdpPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return pathStarts(pathname, '/shop-product') || pathStarts(pathname, '/screens/shop/product');
}

const SHOP_CART_FLOATING_HIDDEN_PREFIXES = [
  '/profile',
  '/bookings',
  '/purchases',
  '/profile/my-orders',
  '/favorites',
  '/screens/login',
  '/screens/login-password',
  '/screens/login-otp',
  '/screens/forgot-password',
  '/gift-studio',
  '/screens/gift-studio',
  '/screens/gift-studio-web',
  '/screens/rb-games',
  '/screens/reservation-create',
  '/screens/reservation-create-start',
  '/screens/reschedule',
  '/screens/reschedule-summary',
  '/screens/visit-plan-onboarding-intro',
  '/screens/visit-plan-setup',
  '/screens/visit-plan',
  '/screens/visit-plan-calendar',
] as const;

/**
 * Parita web `shouldHideShopCartFloating` — většina účtu skrytá, peněženka + e-shop ne.
 */
export function shouldHideShopCartFloating(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  if (isShopCheckoutFlowPath(pathname)) return true;
  if (pathStarts(pathname, '/screens/shop/order-detail')) return true;
  if (pathStarts(pathname, '/screens/shop/my-orders')) return true; // legacy redirect
  if (isShopPdpPath(pathname)) return true;
  return SHOP_CART_FLOATING_HIDDEN_PREFIXES.some(
    (prefix) => pathEquals(pathname, prefix) || pathStarts(pathname, prefix)
  );
}

/** Uložit return pro „Zpět k nákupu“ z Order 1 (web `ShopCartReturnTracker`). */
export function shouldTrackShopCartReturnPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  if (isShopCheckoutFlowPath(pathname)) return false;
  if (pathStarts(pathname, '/shop-checkout')) return false;
  if (pathStarts(pathname, '/screens/shop/cart')) return false;
  return (
    pathEquals(pathname, '/eshop') ||
    isShopPdpPath(pathname) ||
    pathStarts(pathname, '/screens/shop/catalog') ||
    pathStarts(pathname, '/wallet') ||
    pathStarts(pathname, '/real-barber') ||
    pathEquals(pathname, '/')
  );
}

/** Odhad výšky spodního tab baru (native tabs / Android TabList). */
export const MOBILE_TAB_BAR_ESTIMATE_PX = 49;