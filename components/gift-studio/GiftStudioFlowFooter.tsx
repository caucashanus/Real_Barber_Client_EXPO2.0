import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import type { GiftStudioFooterConfig } from '@/contexts/GiftStudioStepFooterContext';
import useThemeColors from '@/contexts/ThemeColors';

type Props = GiftStudioFooterConfig;

/** Patička kroků 1–3 — stejný invertovaný CTA jako „Dál“ u nejbližšího termínu. */
export default function GiftStudioFlowFooter({ label, onPress, disabled, loading }: Props) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="bg-light-primary px-global pt-3 dark:bg-dark-primary"
      style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
      <Button
        title={label}
        variant="ghost"
        size="medium"
        className="w-full py-4"
        onPress={onPress}
        disabled={disabled}
        loading={loading}
        style={{ backgroundColor: colors.text, minHeight: 44 }}
        textClassName={`font-medium ${colors.isDark ? 'text-[#0f0f0f]' : 'text-white'}`}
      />
    </View>
  );
}