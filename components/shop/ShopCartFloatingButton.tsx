import { usePathname } from 'expo-router';
import React, { useCallback } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Icon from '@/components/Icon';
import ShopCartCountPill from '@/components/shop/ShopCartCountPill';
import ThemedText from '@/components/ThemedText';
import useThemeColors from '@/contexts/ThemeColors';
import { useShopCartBadgeCount } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import {
  isShopPublicNavEnabled,
  MOBILE_TAB_BAR_ESTIMATE_PX,
  shouldHideShopCartFloating,
} from '@/utils/shopCartChrome';
import { navigateToShopCartWithReturn } from '@/utils/shopCartReturnHref';
import { shadowPresets } from '@/utils/useShadow';

const FLOAT_RIGHT = 16;
const FLOAT_GAP_ABOVE_TAB = 10;
const ICON_SIZE = 22;
const PILL_MIN_HEIGHT = 44;
const ICON_TEXT_GAP = 8;

export default function ShopCartFloatingButton() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const itemCount = useShopCartBadgeCount();

  const onPress = useCallback(() => {
    navigateToShopCartWithReturn(pathname || '/eshop');
  }, [pathname]);

  if (
    !isShopPublicNavEnabled() ||
    itemCount <= 0 ||
    shouldHideShopCartFloating(pathname)
  ) {
    return null;
  }

  const bottom = insets.bottom + MOBILE_TAB_BAR_ESTIMATE_PX + FLOAT_GAP_ABOVE_TAB;
  const fill = colors.isDark ? colors.secondary : '#ffffff';

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 top-0"
      style={{ bottom: 0, zIndex: 56 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('shopCartTitle')}
        onPress={onPress}
        className="absolute flex-row items-center justify-center rounded-full px-4 active:opacity-90"
        style={{
          right: FLOAT_RIGHT,
          bottom,
          minHeight: PILL_MIN_HEIGHT,
          gap: ICON_TEXT_GAP,
          backgroundColor: fill,
          borderWidth: 1,
          borderColor: colors.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
          ...shadowPresets.large,
        }}>
        <View
          style={{
            width: ICON_SIZE,
            height: ICON_SIZE,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Icon name="ShoppingCart" size={ICON_SIZE} color={colors.text} />
        </View>
        <ThemedText
          className="text-sm font-semibold text-light-text dark:text-dark-text"
          style={{
            lineHeight: ICON_SIZE,
            ...(Platform.OS === 'android' ? { includeFontPadding: false } : null),
          }}>
          {t('shopCartTitle')}
        </ThemedText>
        <ShopCartCountPill count={itemCount} />
      </Pressable>
    </View>
  );
}