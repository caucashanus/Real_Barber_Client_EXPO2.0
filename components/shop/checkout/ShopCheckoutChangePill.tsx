import React from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import Icon from '@/components/Icon';
import { homeFastBookListTriggerBorderColor } from '@/components/home/fast-book/homeFastBookSheetUi';
import useThemeColors from '@/contexts/ThemeColors';

type Props = {
  label: string;
  onPress: () => void;
};

/** Stejný obrys pill jako „Později“ v `HomeFastBookListTrigger`. */
export default function ShopCheckoutChangePill({ label, onPress }: Props) {
  const colors = useThemeColors();
  const borderColor = homeFastBookListTriggerBorderColor(colors.isDark);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.pill, { borderColor }, pressed && styles.pressed]}>
      <Icon name="Pencil" size={14} color={colors.text} style={styles.icon} />
      <Text style={[styles.text, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: 999,
  },
  icon: {
    marginRight: 6,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : null),
  },
  pressed: {
    opacity: 0.7,
  },
});