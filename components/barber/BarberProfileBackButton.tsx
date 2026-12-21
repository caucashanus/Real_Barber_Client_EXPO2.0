import React from 'react';
import { Pressable, View } from 'react-native';

import Icon from '@/components/Icon';
import { performSmartBack } from '@/utils/smartBack';

const HIT_SIZE = 40;
const HERO_ICON_SIZE = 24;
const HERO_EDGE_INSET = 16;

type BaseProps = {
  accessibilityLabel: string;
  onPress?: () => void;
};

/** Overlay na hero galerii — bez pozadí, bílá šipka + stín. */
export function BarberProfileHeroBackButton({
  accessibilityLabel,
  topInset = 0,
  onPress = performSmartBack,
}: BaseProps & { topInset?: number }) {
  return (
    <View pointerEvents="box-none" className="absolute inset-0" style={{ zIndex: 3, elevation: 3 }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        hitSlop={4}
        style={{
          position: 'absolute',
          top: topInset + HERO_EDGE_INSET,
          left: HERO_EDGE_INSET,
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
    </View>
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