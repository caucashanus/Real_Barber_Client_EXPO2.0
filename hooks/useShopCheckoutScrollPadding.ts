import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SHOP_CHECKOUT_STICKY_FLOAT_EXTRA } from '@/constants/shopCheckoutMobile';
import { isShopCheckoutFlowPath } from '@/utils/shopCheckoutPath';

/** Scroll padding pod obsahem nad absolutní checkout lištou (bez ThemeScroller footerSpacer). */
export function useShopCheckoutScrollBottomPad(extra = 8): number {
  const insets = useSafeAreaInsets();
  const barBody = 12 + 40 + SHOP_CHECKOUT_STICKY_FLOAT_EXTRA + Math.max(insets.bottom, 12);
  return barBody + extra;
}

export function useShopCheckoutScrollTopPad(extra = 8): number {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  if (isShopCheckoutFlowPath(pathname)) return extra;
  return insets.top + extra;
}