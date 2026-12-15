import { usePathname } from 'expo-router';
import React, { useCallback } from 'react';
import { View } from 'react-native';

import { HeaderIcon } from '@/components/Header';
import ShopCartCountPill from '@/components/shop/ShopCartCountPill';
import { useShopCartBadgeCount } from '@/hooks/useShopCart';
import { isShopCheckoutFlowPath } from '@/utils/shopCheckoutPath';
import { navigateToShopCartWithReturn } from '@/utils/shopCartReturnHref';

export default function ShopHeaderCartButton() {
  const count = useShopCartBadgeCount();
  const pathname = usePathname();

  const onPress = useCallback(() => {
    navigateToShopCartWithReturn(pathname || '/eshop');
  }, [pathname]);

  if (count <= 0 || isShopCheckoutFlowPath(pathname)) return null;

  return (
    <View className="relative">
      <HeaderIcon icon="ShoppingCart" onPress={onPress} />
      <ShopCartCountPill count={count} className="absolute -right-1 -top-1 z-30" />
    </View>
  );
}