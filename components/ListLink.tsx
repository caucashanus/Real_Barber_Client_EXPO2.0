import { router } from 'expo-router';
import React, { type ReactNode } from 'react';
import { View, Pressable, ViewStyle } from 'react-native';

import Icon, { IconName } from './Icon';
import ThemedText from './ThemedText';

interface ListLinkProps {
  /** Ikona vlevo; pokud je `leading`, použije se místo ní. */
  icon?: IconName;
  /** Vlastní obsah vlevo (např. avatar). */
  leading?: ReactNode;
  title: string;
  description?: string;
  href?: string;
  onPress?: () => void;
  showChevron?: boolean;
  className?: string;
  iconSize?: number;
  rightIcon?: IconName;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
  hasBorder?: boolean;
  hasBadge?: boolean;
}

const ListLink: React.FC<ListLinkProps> = ({
  icon,
  leading,
  title,
  description,
  href,
  onPress,
  showChevron = false,
  className = '',
  iconSize = 24,
  rightIcon = 'ChevronRight',
  disabled = false,
  style,
  accessibilityLabel,
  hasBorder = false,
  hasBadge = false,
}) => {
  // Component for the actual content
  const Content = () => (
    <View
      className={`flex-row items-center py-4 ${className} ${disabled ? 'opacity-50' : ''}`}
      style={style}>
      {leading ? <View className="mr-4">{leading}</View> : null}
      {!leading && icon ? (
        <View className="relative mr-4">
          <Icon name={icon} size={iconSize} strokeWidth={1.3} />
          {hasBadge ? (
            <View className="absolute -right-0.5 -top-0.5 z-10 h-2.5 w-2.5 rounded-full border border-light-primary bg-red-500 dark:border-dark-primary" />
          ) : null}
        </View>
      ) : null}
      <View className="flex-1">
        <ThemedText className="text-base font-normal">{title}</ThemedText>
        {description && (
          <ThemedText className="text-xs text-light-subtext dark:text-dark-subtext">
            {description}
          </ThemedText>
        )}
      </View>
      {showChevron && (
        <View className="opacity-20">
          <Icon name={rightIcon} size={24} strokeWidth={2} />
        </View>
      )}
    </View>
  );

  const pressableBorderClass = hasBorder
    ? 'border-b border-light-secondary dark:border-dark-secondary'
    : '';

  const handlePress = () => {
    if (disabled) return;
    if (href) {
      router.push(href as never);
      return;
    }
    onPress?.();
  };

  return (
    <Pressable
      onPress={href || onPress ? handlePress : undefined}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      className={pressableBorderClass || undefined}>
      <Content />
    </Pressable>
  );
};

export default ListLink;
