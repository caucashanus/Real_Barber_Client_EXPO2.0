import { Redirect } from 'expo-router';

import { SHOP_ORDER_3_HREF } from '@/constants/shopOrderPaths';

export default function ShopCheckoutOrder3Redirect() {
  return <Redirect href={SHOP_ORDER_3_HREF} />;
}