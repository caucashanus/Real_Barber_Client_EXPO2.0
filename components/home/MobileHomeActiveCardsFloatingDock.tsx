import React from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useHomeActiveCardsChrome } from '@/contexts/HomeActiveCardsChromeContext';
import { useTheme } from '@/contexts/ThemeContext';
import { shadowPresets } from '@/utils/useShadow';

/** Mezera nad spodním okrajem — mezi dřívějším vysokým a těsně u tab baru. */
const DOCK_BOTTOM_GAP = 80;

export default function MobileHomeActiveCardsFloatingDock() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const { showFloatingDock, renderRotator } = useHomeActiveCardsChrome();

  const isPhone = width < 768;
  if (!isPhone || !showFloatingDock) return null;

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 px-global"
      style={{
        bottom: DOCK_BOTTOM_GAP + (Platform.OS === 'android' ? insets.bottom : 0),
        ...(isDark ? shadowPresets.large : shadowPresets.medium),
      }}>
      {renderRotator('dock')}
    </View>
  );
}