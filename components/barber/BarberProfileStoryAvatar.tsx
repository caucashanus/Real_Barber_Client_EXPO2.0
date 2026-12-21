import React from 'react';
import { Pressable } from 'react-native';

import HomeStoryRingAvatar from '@/components/home/stories/HomeStoryRingAvatar';
import Avatar from '@/components/Avatar';
import { useEmployeeStoryRingSeen } from '@/hooks/useEmployeeStoryRingSeen';

export const BARBER_PROFILE_AVATAR_OUTER_PX = 100;

const RING_WIDTH = 3;
const INNER_SIZE = BARBER_PROFILE_AVATAR_OUTER_PX - RING_WIDTH * 2;

type Props = {
  employeeId: string;
  displayName: string;
  avatarUrl?: string | null;
  storyThumbUrl?: string | null;
  storyPreviewId?: string | null;
  onOpenStories?: () => void;
};

export default function BarberProfileStoryAvatar({
  employeeId,
  displayName,
  avatarUrl,
  storyThumbUrl,
  storyPreviewId,
  onOpenStories,
}: Props) {
  const { variantFor } = useEmployeeStoryRingSeen();
  const hasStories = Boolean(storyThumbUrl?.trim() && onOpenStories);
  const previewId = storyPreviewId?.trim() ?? '';
  const avatar = (size: number) => (
    <Avatar size="lg" src={avatarUrl ?? undefined} name={displayName} style={{ width: size, height: size }} />
  );

  if (!hasStories) return avatar(BARBER_PROFILE_AVATAR_OUTER_PX);

  return (
    <Pressable
      onPress={onOpenStories}
      accessibilityRole="button"
      accessibilityLabel={displayName}
      className="active:opacity-85">
      <HomeStoryRingAvatar
        size={BARBER_PROFILE_AVATAR_OUTER_PX}
        ringWidth={RING_WIDTH}
        variant={previewId ? variantFor(employeeId, previewId) : 'active'}>
        {avatar(INNER_SIZE)}
      </HomeStoryRingAvatar>
    </Pressable>
  );
}