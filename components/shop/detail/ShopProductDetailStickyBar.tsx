import React from 'react';
import { Animated, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import ShopPdpMobileCartShortcut from '@/components/shop/detail/ShopPdpMobileCartShortcut';
import ThemedText from '@/components/ThemedText';
import {
  SHOP_PDP_FLOATING_PILL_SHADOW,
  SHOP_PDP_PURCHASE_BAR_HEIGHT,
  shopPdpPurchaseRowLayout,
} from '@/constants/shopPdpPurchaseBar';
import useThemeColors from '@/contexts/ThemeColors';
import { useShopPdpCartShortcutFade } from '@/hooks/useShopPdpCartShortcutFade';
import { useTranslation } from '@/hooks/useTranslation';
const FLOAT_BOTTOM_EXTRA = 12;
const BAR_HEIGHT = SHOP_PDP_PURCHASE_BAR_HEIGHT;
const PILL_RADIUS = BAR_HEIGHT / 2;

type Props = {
  disabled: boolean;
  loading: boolean;
  addedFlash: boolean;
  itemCount: number;
  errorMessage: string | null;
  onAddToCart: () => void;
};

export default function ShopProductDetailStickyBar({
  disabled,
  loading,
  addedFlash,
  itemCount,
  errorMessage,
  onAddToCart,
}: Props) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const showCartShortcut = itemCount > 0;
  const { rowWidth, ctaWidth, cartGapPx } = shopPdpPurchaseRowLayout(screenWidth, showCartShortcut);
  const cartFade = useShopPdpCartShortcutFade(itemCount);

  const ctaTitle = addedFlash ? t('shopCartAddedToCart') : t('shopDetailAddToCartSticky');
  const pillStyle = { width: ctaWidth, height: BAR_HEIGHT, borderRadius: PILL_RADIUS };

  return (
    <View
      className="absolute bottom-0 left-0 right-0 bg-transparent px-global"
      style={{ paddingBottom: Math.max(insets.bottom, 12) + FLOAT_BOTTOM_EXTRA }}
      pointerEvents="box-none">
      {errorMessage ? (
        <ThemedText className="mb-2 text-center text-xs text-red-500 dark:text-red-400">
          {errorMessage}
        </ThemedText>
      ) : null}
      <View
        pointerEvents="box-none"
        className="flex-row items-center"
        style={{ width: rowWidth, minHeight: BAR_HEIGHT }}>
        <View style={[SHOP_PDP_FLOATING_PILL_SHADOW, pillStyle, { overflow: 'hidden' }]}>
          <Button
            title={ctaTitle}
            onPress={onAddToCart}
            loading={loading}
            disabled={disabled || loading}
            variant="ghost"
            rounded="full"
            className="justify-center"
            iconStart={addedFlash ? 'Check' : undefined}
            style={{
              ...pillStyle,
              backgroundColor: colors.text,
              paddingVertical: 0,
            }}
            textClassName={`font-medium ${colors.isDark ? 'text-[#0f0f0f]' : 'text-white'}`}
          />
        </View>
        {showCartShortcut ? (
          <Animated.View style={{ opacity: cartFade, marginLeft: cartGapPx, height: BAR_HEIGHT }}>
            <ShopPdpMobileCartShortcut itemCount={itemCount} />
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}