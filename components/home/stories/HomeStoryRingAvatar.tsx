import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { View } from 'react-native';

const GRADIENT = ['#9CA3AF', '#6B7280'] as const;

type Props = {
  thumbUri?: string;
  size: number;
  ringWidth?: number;
  children?: React.ReactNode;
};

/** Šedý gradient ring; uvnitř náhled story nebo vlastní obsah (např. klasický avatar). */
export default function HomeStoryRingAvatar({ thumbUri, size, ringWidth = 3, children }: Props) {
  const inner = size - ringWidth * 2;
  return (
    <LinearGradient
      colors={[...GRADIENT]}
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