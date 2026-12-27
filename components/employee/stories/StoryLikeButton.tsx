import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import Icon from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import {
  createStoryLikeBurstParticles,
  STORY_LIKE_BURST_DURATION_MS,
  STORY_LIKE_BURST_PARTICLE_SIZE_PT,
  STORY_LIKE_HEART_SIZE_PT,
  STORY_LIKE_ICON_COUNT_GAP_PT,
  STORY_LIKE_POP_DURATION_MS,
  STORY_LIKE_POP_PEAK_AT,
  STORY_LIKE_POP_PEAK_SCALE,
  storyLikeBurstClearAfterMs,
  type StoryLikeBurstParticle,
} from '@/lib/stories/storyLikeAnimation';

type Props = {
  likedByMe: boolean;
  likesCount: number;
  disabled?: boolean;
  onPress: () => void;
  accessibilityLabelLike: string;
  accessibilityLabelUnlike: string;
};

function StoryLikeBurstParticleView({ particle }: { particle: StoryLikeBurstParticle }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      particle.delayMs,
      withTiming(1, {
        duration: STORY_LIKE_BURST_DURATION_MS,
        easing: Easing.out(Easing.ease),
      })
    );
  }, [particle.delayMs, progress]);

  const style = useAnimatedStyle(() => {
    const t = progress.value;
    const scale = 0.55 + (particle.endScale - 0.55) * t;
    return {
      opacity: 0.95 * (1 - t),
      transform: [
        { translateX: particle.endX * t },
        { translateY: particle.endY * t },
        { scale },
        { rotate: `${particle.endRotationDeg * t}deg` },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      className="absolute items-center justify-center"
      style={style}>
      <Icon
        name="Heart"
        size={STORY_LIKE_BURST_PARTICLE_SIZE_PT}
        color="#FFFFFF"
        fill="#FFFFFF"
        strokeWidth={2}
      />
    </Animated.View>
  );
}

export default function StoryLikeButton({
  likedByMe,
  likesCount,
  disabled = false,
  onPress,
  accessibilityLabelLike,
  accessibilityLabelUnlike,
}: Props) {
  const reduceMotion = useReduceMotion();
  const burstIdRef = useRef(0);
  const burstClearRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [burstParticles, setBurstParticles] = useState<StoryLikeBurstParticle[] | null>(null);
  const heartScale = useSharedValue(1);

  const showCount = likesCount > 0;

  const clearBurstSoon = useCallback(() => {
    if (burstClearRef.current) clearTimeout(burstClearRef.current);
    burstClearRef.current = setTimeout(() => {
      setBurstParticles(null);
      burstClearRef.current = null;
    }, storyLikeBurstClearAfterMs());
  }, []);

  useEffect(() => {
    return () => {
      if (burstClearRef.current) clearTimeout(burstClearRef.current);
    };
  }, []);

  const playMainHeartPop = useCallback(() => {
    cancelAnimation(heartScale);
    heartScale.value = 1;
    const peakMs = STORY_LIKE_POP_DURATION_MS * STORY_LIKE_POP_PEAK_AT;
    const settleMs = STORY_LIKE_POP_DURATION_MS * (1 - STORY_LIKE_POP_PEAK_AT);
    heartScale.value = withSequence(
      withTiming(STORY_LIKE_POP_PEAK_SCALE, {
        duration: peakMs,
        easing: Easing.out(Easing.ease),
      }),
      withTiming(1, {
        duration: settleMs,
        easing: Easing.out(Easing.ease),
      })
    );
  }, [heartScale]);

  const playBurst = useCallback(() => {
    burstIdRef.current += 1;
    setBurstParticles(createStoryLikeBurstParticles(burstIdRef.current));
    clearBurstSoon();
  }, [clearBurstSoon]);

  const heartPopStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handlePress = useCallback(() => {
    if (disabled) return;
    if (!likedByMe) {
      playMainHeartPop();
      if (!reduceMotion) playBurst();
    }
    onPress();
  }, [disabled, likedByMe, onPress, playBurst, playMainHeartPop, reduceMotion]);

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={likedByMe ? accessibilityLabelUnlike : accessibilityLabelLike}
      accessibilityState={{ disabled, selected: likedByMe }}
      className="flex-row items-center active:opacity-100"
      style={{
        gap: STORY_LIKE_ICON_COUNT_GAP_PT,
        opacity: disabled ? 0.55 : 1,
      }}>
      <View
        className="items-center justify-center"
        style={{
          width: STORY_LIKE_HEART_SIZE_PT,
          height: STORY_LIKE_HEART_SIZE_PT,
        }}>
        <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
          {burstParticles?.map((particle) => (
            <StoryLikeBurstParticleView key={particle.key} particle={particle} />
          ))}
        </View>
        <Animated.View
          style={[
            heartPopStyle,
            {
              shadowColor: '#000000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.35,
              shadowRadius: 2,
              elevation: 2,
            },
          ]}>
          <Icon
            name="Heart"
            size={STORY_LIKE_HEART_SIZE_PT}
            color="#FFFFFF"
            fill={likedByMe ? '#FFFFFF' : 'transparent'}
            strokeWidth={2}
          />
        </Animated.View>
      </View>
      {showCount ? (
        <ThemedText
          className="font-semibold tabular-nums text-white"
          style={{ fontSize: 18, lineHeight: 22 }}>
          {likesCount}
        </ThemedText>
      ) : null}
    </Pressable>
  );
}