import { Redirect } from 'expo-router';

import { SHOP_ORDER_1_HREF } from '@/constants/shopOrderPaths';

/** Legacy stack — checkout je v `(home)/shop-checkout`. */
export default function ShopCartLegacyRedirect() {
  return <Redirect href={SHOP_ORDER_1_HREF} />;
}