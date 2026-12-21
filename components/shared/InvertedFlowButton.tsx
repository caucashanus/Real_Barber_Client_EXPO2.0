import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { Button } from '@/components/Button';
import useThemeColors from '@/contexts/ThemeColors';

type InvertedFlowButtonSize = 'small' | 'medium' | 'large';

interface InvertedFlowButtonProps {
  title: string;
  onPress?: () => void;
  href?: string;
  size?: InvertedFlowButtonSize;
  /** Sticky lišty — nižší než default small (36px). */
  compact?: boolean;
  className?: string;
  textClassName?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  loading?: boolean;
}

/** Stejný invertovaný CTA jako „Dál“ / web `Button variant="secondary"` u profilu holiče. */
export default function InvertedFlowButton({
  title,
  onPress,
  href,
  size = 'medium',
  compact = false,
  className = '',
  textClassName = '',
  style,
  disabled,
  loading,
}: InvertedFlowButtonProps) {
  const colors = useThemeColors();
  const minHeight = compact ? 32 : size === 'small' ? 36 : 44;
  const paddingClass = size === 'small' || compact ? '!py-1.5' : 'py-4';

  return (
    <Button
      title={title}
      variant="ghost"
      size={size}
      href={href}
      onPress={onPress}
      disabled={disabled}
      loading={loading}
      className={`${paddingClass} ${className}`.trim()}
      style={[{ backgroundColor: colors.text, minHeight }, style]}
      textClassName={`font-semibold ${colors.isDark ? 'text-[#0f0f0f]' : 'text-white'} ${textClassName}`.trim()}
    />
  );
}