import { Redirect } from 'expo-router';

import { SHOP_MY_ORDERS_HREF } from '@/constants/shopNavigation';

/** Zpětná kompatibilita staré cesty ve stacku e-shopu. */
export default function ShopMyOrdersLegacyRedirect() {
  return <Redirect href={SHOP_MY_ORDERS_HREF} />;
}