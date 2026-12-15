import React, { type ReactNode } from 'react';
import { View } from 'react-native';

import AppButton from '@/components/AppButton';
import ThemedText from '@/components/ThemedText';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryLoading?: boolean;
};

export default function GiftStudioStepLayout({
  eyebrow,
  title,
  subtitle,
  children,
  onBack,
  backLabel,
  primaryLabel,
  onPrimary,
  primaryDisabled,
  primaryLoading,
}: Props) {
  return (
    <View className="gap-6">
      <View className="gap-2">
        {eyebrow ? (
          <ThemedText className="text-sm font-medium text-light-subtext dark:text-dark-subtext">
            {eyebrow}
          </ThemedText>
        ) : null}
        <ThemedText className="text-2xl font-semibold">{title}</ThemedText>
        {subtitle ? (
          <ThemedText className="text-base text-light-subtext dark:text-dark-subtext">
            {subtitle}
          </ThemedText>
        ) : null}
      </View>

      {children}

      <View className="mt-2 flex-row gap-3">
        {onBack ? (
          <AppButton title={backLabel ?? 'Zpět'} variant="secondary" onPress={onBack} className="flex-1" />
        ) : null}
        <AppButton
          title={primaryLabel}
          onPress={onPrimary}
          disabled={primaryDisabled}
          loading={primaryLoading}
          fullWidth={!onBack}
          className={onBack ? 'flex-1' : undefined}
        />
      </View>
    </View>
  );
}