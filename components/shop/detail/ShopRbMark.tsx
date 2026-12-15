import { Image } from 'expo-image';
import React from 'react';
import { View } from 'react-native';

import { useThemeColors } from '@/contexts/ThemeColors';

const RB_MARK_LIGHT = require('@/assets/img/wallet/realbarber-light.png');
const RB_MARK_DARK = require('@/assets/img/wallet/realbarber-dark.png');

type Props = {
  /** Výška zobrazení (~20px na PDP). */
  height?: number;
};

/** Parita web `ShopRbMark` — monochrom na tmavém PDP. */
export default function ShopRbMark({ height = 20 }: Props) {
  const colors = useThemeColors();
  const width = Math.round((22 / 17) * height);

  return (
    <View className="items-center justify-center" style={{ width, height }}>
      <Image
        source={colors.isDark ? RB_MARK_DARK : RB_MARK_LIGHT}
        style={{ width, height }}
        contentFit="contain"
        accessibilityRole="image"
        accessibilityLabel="Real Barber"
      />
    </View>
  );
}