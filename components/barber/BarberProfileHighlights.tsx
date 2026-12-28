import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';

import HomeStoryRingAvatar, {
  STORY_RING_INNER_INSET_GAP_PX,
} from '@/components/home/stories/HomeStoryRingAvatar';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import {
  EMPLOYEE_HIGHLIGHT_COVER_SIZE_PX,
  HOME_STORY_RING_TILE_WIDTH_PX,
  type NormalizedEmployeeHighlight,
} from '@/utils/sortedEmployeeHighlights';

type Props = {
  highlights: NormalizedEmployeeHighlight[];
  loadingId: string | null;
  onPressHighlight: (highlight: NormalizedEmployeeHighlight) => void;
  t: (key: TranslationKey) => string;
};

const HIGHLIGHT_RING_WIDTH = 3;

function HighlightCover({ coverUri }: { coverUri: string }) {
  return (
    <HomeStoryRingAvatar
      thumbUri={coverUri}
      size={EMPLOYEE_HIGHLIGHT_COVER_SIZE_PX}
      ringWidth={HIGHLIGHT_RING_WIDTH}
      innerInsetGap={STORY_RING_INNER_INSET_GAP_PX}
    />
  );
}

export default function BarberProfileHighlights({
  highlights,
  loadingId,
  onPressHighlight,
  t,
}: Props) {
  if (highlights.length === 0) return null;

  const anyLoading = loadingId != null;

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
          const busy = loadingId === item.id;
          const disabled = anyLoading && !busy;
          return (
            <Pressable
              key={item.id}
              onPress={() => onPressHighlight(item)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={fillTranslationParams(t('barberProfileHighlightRingLabel'), {
                name: item.name,
              })}
              accessibilityState={{ busy, disabled }}
              style={{ width: HOME_STORY_RING_TILE_WIDTH_PX, opacity: disabled ? 0.45 : 1 }}
              className="items-center active:opacity-80">
              <View
                className="items-center justify-center"
                style={{ width: EMPLOYEE_HIGHLIGHT_COVER_SIZE_PX, height: EMPLOYEE_HIGHLIGHT_COVER_SIZE_PX }}>
                <HighlightCover coverUri={item.coverImageUrl} />
                {busy ? (
                  <View className="absolute inset-0 items-center justify-center rounded-full bg-black/25">
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  </View>
                ) : null}
              </View>
              <ThemedText
                className="mt-2 w-full text-center text-xs font-medium"
                numberOfLines={1}
                accessibilityHint={item.name}>
                {item.name}
              </ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}