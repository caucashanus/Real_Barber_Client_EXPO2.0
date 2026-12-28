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

/** Parita web `bg-background` + `p-0.5` / `p-[3px]` mezi gradientem a fotkou. */
export const STORY_RING_INNER_INSET_GAP_PX = 2;

type Props = {
  thumbUri?: string;
  size: number;
  ringWidth?: number;
  /** Druhý vnitřní kruh (mezera + `bg-muted` pod fotkou); chip/home ring = 0. */
  innerInsetGap?: number;
  /** `active` — barevný Instagram ring u nevypršených story; `muted` — šedý (highlights apod.). */
  variant?: HomeStoryRingVariant;
  children?: React.ReactNode;
};

/** Gradient ring kolem avatara / náhledu; uvnitř story thumb nebo vlastní obsah. */
export default function HomeStoryRingAvatar({
  thumbUri,
  size,
  ringWidth = 3,
  innerInsetGap = 0,
  variant = 'muted',
  children,
}: Props) {
  const ringInner = size - ringWidth * 2;
  const inset = Math.max(0, innerInsetGap);
  const faceSize = ringInner - inset * 2;
  const isActive = variant === 'active';

  const face =
    children ??
    (thumbUri ? (
      <Image source={{ uri: thumbUri }} style={{ width: faceSize, height: faceSize }} contentFit="cover" />
    ) : null);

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
      {inset > 0 ? (
        <View
          className="bg-light-primary dark:bg-dark-primary"
          style={{
            width: ringInner,
            height: ringInner,
            borderRadius: ringInner / 2,
            padding: inset,
          }}>
          <View
            className="overflow-hidden bg-light-secondary dark:bg-dark-secondary"
            style={{
              width: faceSize,
              height: faceSize,
              borderRadius: faceSize / 2,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {face}
          </View>
        </View>
      ) : (
        <View
          className="overflow-hidden bg-light-primary dark:bg-dark-primary"
          style={{
            width: ringInner,
            height: ringInner,
            borderRadius: ringInner / 2,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          {face}
        </View>
      )}
    </LinearGradient>
  );
}