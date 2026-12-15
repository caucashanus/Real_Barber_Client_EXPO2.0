import { Redirect } from 'expo-router';

import { SHOP_ORDER_3_HREF } from '@/constants/shopOrderPaths';

export default function ShopOrder3LegacyRedirect() {
  return <Redirect href={SHOP_ORDER_3_HREF} />;
}