import { Redirect } from 'expo-router';

import { SHOP_ORDER_2_HREF } from '@/constants/shopOrderPaths';

export default function ShopOrder2LegacyRedirect() {
  return <Redirect href={SHOP_ORDER_2_HREF} />;
}