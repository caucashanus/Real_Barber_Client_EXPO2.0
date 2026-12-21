import React from 'react';
import { Pressable } from 'react-native';

import HomeStoryRingAvatar from '@/components/home/stories/HomeStoryRingAvatar';
import Avatar from '@/components/Avatar';

/** Vnější průměr avatara na detailu holiče (i se story ringem). */
export const BARBER_PROFILE_AVATAR_OUTER_PX = 100;

const RING_WIDTH = 3;
const INNER_SIZE = BARBER_PROFILE_AVATAR_OUTER_PX - RING_WIDTH * 2;

const avatarStyle = {
  width: BARBER_PROFILE_AVATAR_OUTER_PX,
  height: BARBER_PROFILE_AVATAR_OUTER_PX,
} as const;

const ringInnerAvatarStyle = {
  width: INNER_SIZE,
  height: INNER_SIZE,
} as const;

type Props = {
  displayName: string;
  avatarUrl?: string | null;
  storyThumbUrl?: string | null;
  onOpenStories?: () => void;
};

/** Story ring + klasický avatar uvnitř (ne náhled story). Bez aktivní story jen Avatar. */
export default function BarberProfileStoryAvatar({
  displayName,
  avatarUrl,
  storyThumbUrl,
  onOpenStories,
}: Props) {
  const hasStories = Boolean(storyThumbUrl?.trim() && onOpenStories);

  if (!hasStories) {
    return (
      <Avatar
        size="lg"
        src={avatarUrl ?? undefined}
        name={displayName}
        style={avatarStyle}
      />
    );
  }

  return (
    <Pressable
      onPress={onOpenStories}
      accessibilityRole="button"
      accessibilityLabel={displayName}
      className="active:opacity-85">
      <HomeStoryRingAvatar size={BARBER_PROFILE_AVATAR_OUTER_PX} ringWidth={RING_WIDTH}>
        <Avatar
          size="lg"
          src={avatarUrl ?? undefined}
          name={displayName}
          style={ringInnerAvatarStyle}
        />
      </HomeStoryRingAvatar>
    </Pressable>
  );
}