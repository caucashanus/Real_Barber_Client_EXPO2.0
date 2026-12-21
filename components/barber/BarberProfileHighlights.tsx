import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import type { TeamMemberHighlight } from '@/api/publicTeamMember';
import HomeStoryRingAvatar from '@/components/home/stories/HomeStoryRingAvatar';
import ThemedText from '@/components/ThemedText';
const RING_SIZE = 72;

type Props = {
  highlights: TeamMemberHighlight[];
  onPressHighlight: (highlight: TeamMemberHighlight) => void;
};

export default function BarberProfileHighlights({ highlights, onPressHighlight }: Props) {
  if (highlights.length === 0) return null;

  return (
    <View className="-mx-global w-full">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          flexDirection: 'row',
          columnGap: 16,
          paddingHorizontal: 24,
          alignItems: 'flex-start',
        }}>
        {highlights.map((item) => {
          const thumb = item.coverThumbnailUrl?.trim() || item.coverUrl?.trim();
          if (!thumb) return null;
          return (
            <Pressable
              key={item.id}
              onPress={() => onPressHighlight(item)}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              className="w-[84px] items-center active:opacity-80">
              <HomeStoryRingAvatar thumbUri={thumb} size={RING_SIZE} ringWidth={2} />
              <ThemedText className="mt-2 text-center text-xs font-medium" numberOfLines={2}>
                {item.title}
              </ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}