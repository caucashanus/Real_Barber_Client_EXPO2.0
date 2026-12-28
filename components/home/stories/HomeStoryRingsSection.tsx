import React, { useCallback } from 'react';
import { FlatList, Pressable, View, type ListRenderItem } from 'react-native';

import HomeStoryRingAvatar from '@/components/home/stories/HomeStoryRingAvatar';
import Section from '@/components/layout/Section';
import ThemedText from '@/components/ThemedText';
import { useHomeStoryRings } from '@/contexts/HomeStoryRingsContext';
import { useEmployeeStoryRingSeen } from '@/hooks/useEmployeeStoryRingSeen';
import type { TranslationKey } from '@/locales';
import type { HomeStoryRingTile } from '@/utils/homeStoryRingTiles';
import { homeStoryRingVariantForTile } from '@/utils/homeStoryRingTiles';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import {
  CAROUSEL_BLEED_OUTER_CLASSNAME,
  SITE_CAROUSEL_PAGE_GUTTER_PX,
} from '@/utils/carouselMobileBleed';

const RING_SIZE = 72;
const ITEM_WIDTH = 80;
const ITEM_GAP = 12;

type Props = {
  t: (key: TranslationKey) => string;
  className?: string;
};

export default function HomeStoryRingsSection({ t, className = '' }: Props) {
  const { tiles, unviewedRingCount, loadingEmployeeId, openStoriesFromTile } = useHomeStoryRings();
  const { store } = useEmployeeStoryRingSeen();

  const renderItem = useCallback<ListRenderItem<HomeStoryRingTile>>(
    ({ item, index: ringIndex }) => {
      const disabled = loadingEmployeeId != null;
      const label = fillTranslationParams(t('homeStoryRingLabel'), { name: item.name });
      return (
        <Pressable
          onPress={() => void openStoriesFromTile(item, { chain: true })}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={label}
          className={`items-center active:opacity-80 ${disabled ? 'opacity-60' : ''}`}
          style={{ width: ITEM_WIDTH, marginRight: ITEM_GAP }}>
          <HomeStoryRingAvatar
            thumbUri={item.thumb}
            size={RING_SIZE}
            variant={homeStoryRingVariantForTile(ringIndex, unviewedRingCount, store, item)}
          />
          <ThemedText className="mt-2 w-full text-center text-xs font-semibold leading-tight" numberOfLines={2}>
            {item.name}
          </ThemedText>
        </Pressable>
      );
    },
    [loadingEmployeeId, openStoriesFromTile, store, t, unviewedRingCount]
  );

  if (tiles.length === 0) return null;

  return (
    <Section title={t('homeStoryRingsTitle')} titleSize="lg" className={className}>
      <View className={`${CAROUSEL_BLEED_OUTER_CLASSNAME} mt-3`}>
        <FlatList
          data={tiles}
          keyExtractor={(item) => item.employeeId}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: SITE_CAROUSEL_PAGE_GUTTER_PX }}
          renderItem={renderItem}
          extraData={{ store, unviewedRingCount }}
        />
      </View>
    </Section>
  );
}