import { usePathname } from 'expo-router';
import { navigateToShopCartWithReturn } from '@/utils/shopCartReturnHref';
import React, { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';

import Icon from '@/components/Icon';
import {
  SHOP_PDP_FLOATING_PILL_SHADOW,
  SHOP_PDP_PURCHASE_BAR_HEIGHT,
} from '@/constants/shopPdpPurchaseBar';
import useThemeColors from '@/contexts/ThemeColors';
import { useTranslation } from '@/hooks/useTranslation';

type Props = {
  itemCount: number;
  onPress?: () => void;
};

export default function ShopPdpMobileCartShortcut({ itemCount, onPress }: Props) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const colors = useThemeColors();
  const size = SHOP_PDP_PURCHASE_BAR_HEIGHT;

  const openCart = useCallback(() => {
    if (onPress) {
      onPress();
      return;
    }
    navigateToShopCartWithReturn(pathname || '/eshop');
  }, [onPress, pathname]);

  const badgeLabel = itemCount > 99 ? '99+' : String(itemCount);
  const cartFill = colors.isDark ? '#0f0f0f' : '#ffffff';
  const cartIconColor = colors.isDark ? '#ffffff' : '#0f0f0f';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('shopCartTitle')}
      onPress={openCart}
      className="shrink-0 items-center justify-center active:opacity-80"
      style={[
        SHOP_PDP_FLOATING_PILL_SHADOW,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: cartFill,
          borderWidth: 1,
          borderColor: colors.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.1)',
        },
      ]}>
      <Icon name="ShoppingCart" size={22} color={cartIconColor} />
      <View className="absolute right-1 top-1 z-10 min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1">
        <Text className="text-[10px] font-bold text-white">{badgeLabel}</Text>
      </View>
    </Pressable>
  );
}