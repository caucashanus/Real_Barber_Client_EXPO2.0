import { Redirect } from 'expo-router';

import { SHOP_ORDER_1_HREF } from '@/constants/shopOrderPaths';

/** Zpětná kompatibilita — checkout je v `/screens/shop`. */
export default function ShopCheckoutCartRedirect() {
  return <Redirect href={SHOP_ORDER_1_HREF} />;
}