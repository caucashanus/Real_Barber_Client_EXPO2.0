import { Image } from 'expo-image';
import React from 'react';
import { Pressable, View, type ImageSourcePropType } from 'react-native';

import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';

type Props = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
} & (
  | { image: ImageSourcePropType; accentColor?: undefined }
  | { accentColor: string; image?: undefined }
);

/** Dlaždice rychlé akce — Real Barber home (Objednat se, Pobočky, …). */
export default function HomeQuickActionTile({
  title,
  image,
  accentColor,
  onPress,
  disabled,
}: Props) {
  const inactive = disabled || !onPress;

  return (
    <View className="mb-2 w-[48.7%]">
      <Pressable
        onPress={onPress}
        disabled={inactive}
        className="w-full active:opacity-70"
        accessibilityRole={inactive ? 'text' : 'button'}
        accessibilityState={{ disabled: inactive }}>
        <SurfaceCard rounded="2xl" className="w-full">
          <View className="flex-row items-center gap-3 p-3.5">
            {accentColor ? (
              <View
                className="rounded-full"
                style={{ width: 28, height: 28, backgroundColor: accentColor }}
              />
            ) : (
              <Image source={image!} style={{ width: 28, height: 28 }} contentFit="contain" />
            )}
            <ThemedText
              className="min-w-0 flex-1 text-sm font-semibold leading-tight"
              numberOfLines={2}>
              {title}
            </ThemedText>
          </View>
        </SurfaceCard>
      </Pressable>
    </View>
  );
}