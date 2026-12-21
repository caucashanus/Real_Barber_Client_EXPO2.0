import React from 'react';
import { Pressable } from 'react-native';

import HomeStoryRingAvatar, {
  type HomeStoryRingVariant,
} from '@/components/home/stories/HomeStoryRingAvatar';
import type { HomeStoryRingTile } from '@/utils/homeStoryRingTiles';

type Props = {
  tile: HomeStoryRingTile;
  disabled?: boolean;
  ringVariant?: HomeStoryRingVariant;
  accessibilityLabel: string;
  onPress: () => void;
};

const CHIP_SIZE = 44;

export default function HomeTodayTeamStoryChip({
  tile,
  disabled,
  ringVariant = 'active',
  accessibilityLabel,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={(e) => {
        e.stopPropagation();
        if (!disabled) onPress();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={disabled ? 'opacity-60' : 'active:opacity-80'}>
      <HomeStoryRingAvatar
        thumbUri={tile.thumb}
        size={CHIP_SIZE}
        ringWidth={2}
        variant={ringVariant}
      />
    </Pressable>
  );
}