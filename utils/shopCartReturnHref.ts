import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

import { SHOP_CATALOG_HREF, SHOP_ORDER_1_HREF } from '@/constants/shopOrderPaths';
import { isShopCheckoutFlowPath } from '@/utils/shopCheckoutPath';

const STORAGE_KEY = '@shop_cart_return_href';

export async function saveShopCartReturnHref(href: string) {
  const trimmed = href.trim();
  if (!trimmed) return;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, trimmed);
  } catch {
    /* ignore */
  }
}

export async function readShopCartReturnHref(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Zpět z Order 1 — `back()` kvůli opačné slide animaci (jako Order 2/3). */
export async function navigateShopOrder1Back() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  const href = (await readShopCartReturnHref()) ?? SHOP_CATALOG_HREF;
  router.replace(href as never);
}

/** Mimo checkout: uložit return + push Order 1; uvnitř Order 2/3: replace Order 1 (web `navigateToShopOrderCart`). */
export function navigateToShopCartWithReturn(fromHref: string) {
  if (isShopCheckoutFlowPath(fromHref)) {
    router.replace(SHOP_ORDER_1_HREF as never);
    return;
  }
  void saveShopCartReturnHref(fromHref);
  router.push(SHOP_ORDER_1_HREF as never);
}