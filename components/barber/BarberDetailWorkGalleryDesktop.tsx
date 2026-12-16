import { Image } from 'expo-image';
import React, { useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';

import type { TeamMemberMediaItem } from '@/api/publicTeamMember';
import CarouselAutoplayVideoSlide from '@/components/media/CarouselAutoplayVideoSlide';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { isBarberWorkMediaVideo } from '@/utils/barberDetailHero';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import {
  WORK_GALLERY_DESKTOP_ASPECT_RATIO,
  WORK_GALLERY_DESKTOP_PREVIEW_COUNT,
  WORK_GALLERY_PREVIEW_THUMB_COUNT,
  workGalleryHeroRadiusClass,
  workGalleryThumbSlots,
} from '@/utils/teamProfileWorkGalleryLayout';

const GALLERY_IMAGE_CONTENT_POSITION = { top: '25%', left: '50%' } as const;
const TILE_GAP_PX = 4;

type Props = {
  workMedia: TeamMemberMediaItem[];
  screenWidth: number;
  contentWidth: number;
  onMediaPress?: (item: TeamMemberMediaItem, index: number) => void;
  t: (key: TranslationKey) => string;
};

function GalleryTile({
  item,
  index,
  width,
  height,
  contain,
  onPress,
  videoActive,
  overlayCount,
  showAllLabel,
}: {
  item: TeamMemberMediaItem;
  index: number;
  width: number;
  height: number;
  contain?: boolean;
  onPress: () => void;
  videoActive: boolean;
  overlayCount?: number;
  showAllLabel?: string;
}) {
  const isVideo = isBarberWorkMediaVideo(item);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={showAllLabel ?? item.title ?? undefined}
      className="bg-black"
      style={{ width, height }}>
      {isVideo ? (
        <CarouselAutoplayVideoSlide
          uri={item.url}
          active={videoActive}
          width={width}
          height={height}
        />
      ) : (
        <Image
          source={{ uri: item.url }}
          style={{ width, height }}
          contentFit={contain ? 'contain' : 'cover'}
          contentPosition={contain ? undefined : GALLERY_IMAGE_CONTENT_POSITION}
        />
      )}
      {overlayCount != null && overlayCount > 0 ? (
        <View
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center bg-black/55">
          <ThemedText className="text-xl font-bold text-white lg:text-2xl">
            +{overlayCount}
          </ThemedText>
        </View>
      ) : null}
    </Pressable>
  );
}

export default function BarberDetailWorkGalleryDesktop({
  workMedia,
  contentWidth,
  onMediaPress,
  t,
}: Props) {
  const items = workMedia;
  const frameHeight = Math.round(contentWidth / WORK_GALLERY_DESKTOP_ASPECT_RATIO);
  const hero = items[0];
  const thumbs = items.slice(1, 1 + WORK_GALLERY_PREVIEW_THUMB_COUNT);
  const total = items.length;
  const hasThumbs = thumbs.length > 0;
  const showOverlayOnLastThumb = total > WORK_GALLERY_DESKTOP_PREVIEW_COUNT;
  const overlayCount = showOverlayOnLastThumb
    ? total - WORK_GALLERY_DESKTOP_PREVIEW_COUNT
    : 0;
  const thumbSlots = workGalleryThumbSlots(thumbs.length);

  const columnWidths = useMemo(() => {
    if (!hasThumbs) {
      return { hero: contentWidth, thumbCol: 0 };
    }
    const inner = contentWidth - TILE_GAP_PX;
    const heroW = (inner * 1.4) / 2.4;
    const thumbW = inner - heroW;
    return { hero: heroW, thumbCol: thumbW };
  }, [contentWidth, hasThumbs]);

  const openAt = useCallback(
    (index: number) => {
      const item = items[index];
      if (item) onMediaPress?.(item, index);
    },
    [items, onMediaPress]
  );

  const showAll = useCallback(() => {
    const index = Math.min(WORK_GALLERY_DESKTOP_PREVIEW_COUNT, total - 1);
    openAt(index);
  }, [openAt, total]);

  if (!hero) {
    return null;
  }

  const heroHeight = frameHeight;
  const thumbGridHeight = frameHeight;

  const renderThumbGrid = () => {
    if (!hasThumbs) return null;

    const colW = columnWidths.thumbCol;
    const halfH = (thumbGridHeight - TILE_GAP_PX) / 2;

    if (thumbs.length === 1) {
      const slot = thumbSlots[0]!;
      return (
        <View className={slot.radiusClass} style={{ width: colW, height: thumbGridHeight }}>
          <GalleryTile
            item={thumbs[0]!}
            index={1}
            width={colW}
            height={thumbGridHeight}
            onPress={() => openAt(1)}
            videoActive={false}
          />
        </View>
      );
    }

    if (thumbs.length === 2) {
      return (
        <View className="h-full min-h-0 w-full flex-col" style={{ width: colW, gap: TILE_GAP_PX }}>
          {thumbs.map((item, thumbIndex) => {
            const slot = thumbSlots[thumbIndex]!;
            const itemIndex = thumbIndex + 1;
            return (
              <View key={item.id ?? item.url} className={slot.radiusClass} style={{ flex: 1 }}>
                <GalleryTile
                  item={item}
                  index={itemIndex}
                  width={colW}
                  height={halfH}
                  onPress={() => openAt(itemIndex)}
                  videoActive={false}
                />
              </View>
            );
          })}
        </View>
      );
    }

    if (thumbs.length === 3) {
      const cellW = (colW - TILE_GAP_PX) / 2;
      return (
        <View className="h-full min-h-0 flex-col" style={{ width: colW, gap: TILE_GAP_PX }}>
          <View className="min-h-0 flex-1 flex-row" style={{ gap: TILE_GAP_PX }}>
            <View className={thumbSlots[0]!.radiusClass} style={{ flex: 1 }}>
              <GalleryTile
                item={thumbs[0]!}
                index={1}
                width={cellW}
                height={halfH}
                onPress={() => openAt(1)}
                videoActive={false}
              />
            </View>
            <View className={thumbSlots[1]!.radiusClass} style={{ flex: 1 }}>
              <GalleryTile
                item={thumbs[1]!}
                index={2}
                width={cellW}
                height={halfH}
                onPress={() => openAt(2)}
                videoActive={false}
              />
            </View>
          </View>
          <View className={`min-h-0 flex-1 ${thumbSlots[2]!.radiusClass}`}>
            <GalleryTile
              item={thumbs[2]!}
              index={3}
              width={colW}
              height={halfH}
              onPress={() => openAt(3)}
              videoActive={false}
            />
          </View>
        </View>
      );
    }

    const cellW = (colW - TILE_GAP_PX) / 2;
    return (
      <View className="h-full min-h-0 flex-col" style={{ width: colW, gap: TILE_GAP_PX }}>
        <View className="min-h-0 flex-1 flex-row" style={{ gap: TILE_GAP_PX }}>
          {[0, 1].map((thumbIndex) => {
            const item = thumbs[thumbIndex]!;
            const itemIndex = thumbIndex + 1;
            const slot = thumbSlots[thumbIndex]!;
            const isLast = thumbIndex === thumbs.length - 1;
            const showOverlay = showOverlayOnLastThumb && isLast;
            return (
              <View key={item.id ?? item.url} className={slot.radiusClass} style={{ flex: 1 }}>
                <GalleryTile
                  item={item}
                  index={itemIndex}
                  width={cellW}
                  height={halfH}
                  onPress={showOverlay ? showAll : () => openAt(itemIndex)}
                  videoActive={false}
                  overlayCount={showOverlay ? overlayCount : undefined}
                  showAllLabel={
                    showOverlay
                      ? fillTranslationParams(t('barberWorkGalleryShowAll'), {
                          more: String(overlayCount),
                          total: String(total),
                        })
                      : undefined
                  }
                />
              </View>
            );
          })}
        </View>
        <View className="min-h-0 flex-1 flex-row" style={{ gap: TILE_GAP_PX }}>
          {[2, 3].map((thumbIndex) => {
            const item = thumbs[thumbIndex];
            if (!item) return null;
            const itemIndex = thumbIndex + 1;
            const slot = thumbSlots[thumbIndex]!;
            const isLast = thumbIndex === thumbs.length - 1;
            const showOverlay = showOverlayOnLastThumb && isLast;
            return (
              <View key={item.id ?? item.url} className={slot.radiusClass} style={{ flex: 1 }}>
                <GalleryTile
                  item={item}
                  index={itemIndex}
                  width={cellW}
                  height={halfH}
                  onPress={showOverlay ? showAll : () => openAt(itemIndex)}
                  videoActive={false}
                  overlayCount={showOverlay ? overlayCount : undefined}
                  showAllLabel={
                    showOverlay
                      ? fillTranslationParams(t('barberWorkGalleryShowAll'), {
                          more: String(overlayCount),
                          total: String(total),
                        })
                      : undefined
                  }
                />
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View className="w-full flex-row" style={{ height: frameHeight, gap: TILE_GAP_PX }}>
      <View
        className={workGalleryHeroRadiusClass(hasThumbs)}
        style={{ width: columnWidths.hero, height: heroHeight }}>
        <GalleryTile
          item={hero}
          index={0}
          width={columnWidths.hero}
          height={heroHeight}
          contain={!hasThumbs}
          onPress={() => openAt(0)}
          videoActive
        />
      </View>
      {renderThumbGrid()}
    </View>
  );
}