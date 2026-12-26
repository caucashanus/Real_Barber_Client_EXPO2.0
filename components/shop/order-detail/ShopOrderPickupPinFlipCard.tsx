import React, { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import ThemedText from '@/components/ThemedText';
import { useTheme } from '@/contexts/ThemeContext';
import type { TranslationKey } from '@/locales';

const FLIP_MS = 500;
const CARD_HEIGHT = 168;

type Props = {
  pin: string;
  t: (key: TranslationKey) => string;
};

export default function ShopOrderPickupPinFlipCard({ pin, t }: Props) {
  const { isDark } = useTheme();
  const flipped = useSharedValue(0);

  const cardBg = isDark ? '#fafafa' : '#171717';
  const cardFg = isDark ? '#171717' : '#ffffff';

  const toggle = useCallback(() => {
    flipped.value = withTiming(flipped.value < 0.5 ? 1 : 0, { duration: FLIP_MS });
  }, [flipped]);

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipped.value, [0, 1], [0, 180]);
    return {
      opacity: interpolate(flipped.value, [0, 0.5, 1], [1, 1, 0]),
      zIndex: flipped.value < 0.5 ? 2 : 0,
      transform: [{ rotateY: `${rotateY}deg` }],
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipped.value, [0, 1], [180, 360]);
    return {
      opacity: interpolate(flipped.value, [0, 0.5, 1], [0, 0, 1]),
      zIndex: flipped.value >= 0.5 ? 2 : 0,
      transform: [{ rotateY: `${rotateY}deg` }],
    };
  });

  return (
    <Pressable
      onPress={toggle}
      accessibilityRole="button"
      accessibilityLabel={t('shopMyOrdersPickupShowPin')}
      style={styles.flipContainer}>
      <View style={styles.flipInner}>
        <Animated.View style={[styles.face, frontStyle]} pointerEvents="none">
          <View style={[styles.cardFace, { backgroundColor: cardBg }]}>
            <ThemedText
              className="text-center text-2xl font-bold"
              style={{ color: cardFg }}>
              {t('shopMyOrdersPickupShowPin')}
            </ThemedText>
          </View>
        </Animated.View>

        <Animated.View style={[styles.face, backStyle]}>
          <View style={[styles.cardFace, { backgroundColor: cardBg }]}>
            <ThemedText
              className="text-center text-5xl font-bold"
              style={{
                color: cardFg,
                fontVariant: ['tabular-nums'],
                letterSpacing: 12,
              }}>
              {pin}
            </ThemedText>
          </View>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flipContainer: {
    marginBottom: 16,
    width: '100%',
    height: CARD_HEIGHT,
    alignSelf: 'stretch',
  },
  flipInner: {
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 16,
    transform: [{ perspective: 1000 }],
  },
  face: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    height: CARD_HEIGHT,
    backfaceVisibility: 'hidden',
  },
  cardFace: {
    flex: 1,
    height: CARD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingHorizontal: 16,
  },
});