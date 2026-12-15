import React from 'react';
import { Pressable, View } from 'react-native';

import Icon, { type IconName } from '@/components/Icon';
import { useThemeColors } from '@/contexts/ThemeColors';

type Props = {
  onPress: () => void;
  muted?: boolean;
  /** Zarovná ikonu a chevron k prvnímu řádku textu (hero vyzvednutí). */
  leadingAlign?: 'center' | 'top';
  leadingIcon?: IconName;
  leading?: React.ReactNode;
  children: React.ReactNode;
};

export default function ShopStockFulfillmentRow({
  onPress,
  muted,
  leadingAlign = 'center',
  leadingIcon,
  leading,
  children,
}: Props) {
  const colors = useThemeColors();
  const rowAlign = leadingAlign === 'top' ? 'items-start' : 'items-center';
  const leadingTopClass = leadingAlign === 'top' ? 'mt-0.5' : '';
  const chevronTopClass = leadingAlign === 'top' ? 'mt-1' : '';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={`flex-row ${rowAlign} gap-2 py-1.5${muted ? ' opacity-90' : ''}`}>
      {leading ? (
        <View
          className={`h-5 w-[22px] shrink-0 items-center justify-center${leadingTopClass}`}>
          {leading}
        </View>
      ) : leadingIcon ? (
        <View className={`shrink-0${leadingTopClass}`}>
          <Icon name={leadingIcon} size={20} color={colors.subtext} />
        </View>
      ) : (
        <View className="w-[22px]" />
      )}
      <View className="min-w-0 flex-1">{children}</View>
      <View className={`shrink-0${chevronTopClass}`}>
        <Icon name="ChevronDown" size={16} color={colors.subtext} />
      </View>
    </Pressable>
  );
}