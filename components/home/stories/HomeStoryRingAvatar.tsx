import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { View } from 'react-native';

const GRADIENT_MUTED = ['#9CA3AF', '#6B7280'] as const;

/** Parita `bg-gradient-to-tr` — aktivní storíčka (Instagram ring). */
export const HOME_STORY_RING_ACTIVE_GRADIENT = [
  '#FEDA75',
  '#FA7E1E',
  '#D62976',
  '#962FBF',
] as const;
export const HOME_STORY_RING_ACTIVE_GRADIENT_LOCATIONS = [0, 0.33, 0.66, 1] as const;
export const HOME_STORY_RING_GRADIENT_TO_TOP_RIGHT = {
  start: { x: 0, y: 1 },
  end: { x: 1, y: 0 },
} as const;

export type HomeStoryRingVariant = 'muted' | 'active';

type Props = {
  thumbUri?: string;
  size: number;
  ringWidth?: number;
  /** `active` — barevný Instagram ring u nevypršených story; `muted` — šedý (highlights apod.). */
  variant?: HomeStoryRingVariant;
  children?: React.ReactNode;
};

/** Gradient ring kolem avatara / náhledu; uvnitř story thumb nebo vlastní obsah. */
export default function HomeStoryRingAvatar({
  thumbUri,
  size,
  ringWidth = 3,
  variant = 'muted',
  children,
}: Props) {
  const inner = size - ringWidth * 2;
  const isActive = variant === 'active';
  return (
    <LinearGradient
      colors={isActive ? [...HOME_STORY_RING_ACTIVE_GRADIENT] : [...GRADIENT_MUTED]}
      locations={isActive ? [...HOME_STORY_RING_ACTIVE_GRADIENT_LOCATIONS] : undefined}
      start={isActive ? HOME_STORY_RING_GRADIENT_TO_TOP_RIGHT.start : undefined}
      end={isActive ? HOME_STORY_RING_GRADIENT_TO_TOP_RIGHT.end : undefined}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <View
        className="overflow-hidden bg-light-primary dark:bg-dark-primary"
        style={{
          width: inner,
          height: inner,
          borderRadius: inner / 2,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {children ??
          (thumbUri ? (
            <Image source={{ uri: thumbUri }} style={{ width: inner, height: inner }} contentFit="cover" />
          ) : null)}
      </View>
    </LinearGradient>
  );
}