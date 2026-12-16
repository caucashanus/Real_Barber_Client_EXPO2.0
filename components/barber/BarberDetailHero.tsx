import { Image } from 'expo-image';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  View,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import type { TeamMemberMediaItem } from '@/api/publicTeamMember';
import CarouselAutoplayVideoSlide from '@/components/media/CarouselAutoplayVideoSlide';
import ThemedText from '@/components/ThemedText';
import { getBarberDetailHeroHeight } from '@/constants/barberDetailLayout';
import type { TranslationKey } from '@/locales';
import {
  WORK_GALLERY_MOBILE_COUNTER_BOTTOM_PX,
  WORK_GALLERY_TAP_CANCEL_DRAG_PX,
} from '@/utils/teamProfileWorkGalleryLayout';
import { barberWorkMediaForHero, isBarberWorkMediaVideo } from '@/utils/barberDetailHero';
import { fillTranslationParams } from '@/utils/fillTranslationParams';

/** Web `object-[50%_25%]` — portrét, hlava v horní části záběru. */
const GALLERY_IMAGE_CONTENT_POSITION = { top: '25%', left: '50%' } as const;

type Props = {
  workMedia: TeamMemberMediaItem[];
  screenWidth: number;
  screenHeight: number;
  onMediaPress?: (item: TeamMemberMediaItem, index: number) => void;
  t: (key: TranslationKey) => string;
};

export default function BarberDetailHero({
  workMedia,
  screenWidth,
  screenHeight,
  onMediaPress,
  t,
}: Props) {
  const height = getBarberDetailHeroHeight(screenWidth, screenHeight);
  const slides = useMemo(() => barberWorkMediaForHero(workMedia), [workMedia]);
  const [page, setPage] = useState(0);
  const dragExceededRef = useRef(false);
  const scrollStartXRef = useRef(0);

  const onScrollBeginDrag = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    dragExceededRef.current = false;
    scrollStartXRef.current = e.nativeEvent.contentOffset.x;
  }, []);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const dx = Math.abs(e.nativeEvent.contentOffset.x - scrollStartXRef.current);
    if (dx > WORK_GALLERY_TAP_CANCEL_DRAG_PX) {
      dragExceededRef.current = true;
    }
  }, []);

  const onMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const x = e.nativeEvent.contentOffset.x;
      setPage(Math.round(x / screenWidth));
    },
    [screenWidth]
  );

  const openLightbox = useCallback(
    (item: TeamMemberMediaItem, index: number) => {
      if (dragExceededRef.current) return;
      onMediaPress?.(item, index);
    },
    [onMediaPress]
  );

  const counterLabel = useMemo(() => {
    if (slides.length <= 1) return null;
    return fillTranslationParams(t('barberWorkGalleryCounter'), {
      current: String(page + 1),
      total: String(slides.length),
    });
  }, [page, slides.length, t]);

  if (slides.length === 0) {
    return null;
  }

  const renderSlide = (item: TeamMemberMediaItem, index: number) => {
    const frameStyle = { width: screenWidth, height };
    const isActive = page === index;

    if (isBarberWorkMediaVideo(item)) {
      return (
        <View style={frameStyle} className="bg-black">
          <CarouselAutoplayVideoSlide
            uri={item.url}
            active={isActive}
            width={screenWidth}
            height={height}
          />
          {onMediaPress ? (
            <Pressable
              style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
              onPress={() => openLightbox(item, index)}
              accessibilityRole="button"
            />
          ) : null}
        </View>
      );
    }

    return (
      <Pressable
        style={frameStyle}
        className="bg-black"
        onPress={() => openLightbox(item, index)}
        accessibilityRole="button">
        <Image
          source={{ uri: item.url }}
          style={{ width: screenWidth, height }}
          contentFit="cover"
          contentPosition={GALLERY_IMAGE_CONTENT_POSITION}
          accessibilityLabel={item.title ?? undefined}
        />
      </Pressable>
    );
  };

  if (slides.length === 1) {
    return (
      <View className="relative w-full overflow-hidden bg-black" style={{ height }}>
        {renderSlide(slides[0]!, 0)}
      </View>
    );
  }

  return (
    <View className="relative w-full overflow-hidden bg-black" style={{ height }}>
      <FlatList
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        keyExtractor={(item, index) => item.id ?? `${item.url}-${index}`}
        renderItem={({ item, index }: ListRenderItemInfo<TeamMemberMediaItem>) =>
          renderSlide(item, index)
        }
        onScrollBeginDrag={onScrollBeginDrag}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={onMomentumScrollEnd}
        getItemLayout={(_, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
      />
      {counterLabel ? (
        <View
          pointerEvents="none"
          className="absolute right-4 rounded-full bg-black/60 px-3 py-1.5"
          style={{ bottom: WORK_GALLERY_MOBILE_COUNTER_BOTTOM_PX }}>
          <ThemedText className="text-sm font-semibold text-white">{counterLabel}</ThemedText>
        </View>
      ) : null}
    </View>
  );
}