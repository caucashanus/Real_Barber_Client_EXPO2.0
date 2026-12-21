import React from 'react';
import { Pressable, View } from 'react-native';

import Icon from '@/components/Icon';
import { performSmartBack } from '@/utils/smartBack';

const HIT_SIZE = 40;
const HERO_ICON_SIZE = 24;
/** Od horního okraje hero stage (galerie už není pod status barem — ne přičítat safe area). */
const HERO_TOP_PX = 8;
const HERO_LEFT_PX = 16;

type BaseProps = {
  accessibilityLabel: string;
  onPress?: () => void;
};

/** Overlay na hero galerii — bez pozadí, bílá šipka + stín. */
export function BarberProfileHeroBackButton({
  accessibilityLabel,
  onPress = performSmartBack,
}: BaseProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      style={{
        position: 'absolute',
        top: HERO_TOP_PX,
        left: HERO_LEFT_PX,
        zIndex: 20,
        elevation: 20,
        width: HIT_SIZE,
        height: HIT_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      className="active:opacity-90">
      <View
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.35,
          shadowRadius: 4,
          elevation: 4,
        }}>
        <Icon name="ArrowLeft" size={HERO_ICON_SIZE} strokeWidth={1.5} color="#FFFFFF" />
      </View>
    </Pressable>
  );
}

/** Nad jménem / avatarem (profil bez hero galerie). */
export function BarberProfileInlineBackButton({
  accessibilityLabel,
  onPress = performSmartBack,
  className = '',
}: BaseProps & { className?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={4}
      className={`h-10 w-10 items-center justify-center self-start active:opacity-70 ${className}`}>
      <Icon name="ArrowLeft" size={24} strokeWidth={1.5} />
    </Pressable>
  );
}