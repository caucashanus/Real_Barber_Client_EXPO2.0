import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
  type ListRenderItemInfo,
} from 'react-native';

import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import type { ResolvedTeamCardMedia, TeamCardMediaSlide } from '@/utils/cardMediaPreview';
import { fillTranslationParams } from '@/utils/fillTranslationParams';

const ASPECT = 2 / 3;
const FRAME_CLASS = 'relative w-full overflow-hidden rounded-2xl bg-black';

type Props = {
  media: ResolvedTeamCardMedia;
  profileHref: string;
  t: (key: TranslationKey) => string;
  topLeftOverlay?: React.ReactNode;
  topRightOverlay?: React.ReactNode;
};

/** Video jen na aktivním slidu — bez play/pause v efektu (expo-video jinak může smyčkovat re-render). */
function TeamCardVideoSlide({ slide, active, width }: { slide: TeamCardMediaSlide; active: boolean; width: number }) {
  if (!active) {
    return <View style={{ width, aspectRatio: ASPECT, backgroundColor: '#000' }} />;
  }
  return <TeamCardVideoSlideActive slide={slide} width={width} />;
}

function TeamCardVideoSlideActive({ slide, width }: { slide: TeamCardMediaSlide; width: number }) {
  const source = useMemo(() => ({ uri: slide.url }), [slide.url]);
  const player = useVideoPlayer(source, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  return (
    <VideoView player={player} style={{ width, aspectRatio: ASPECT }} contentFit="cover" nativeControls={false} />
  );
}

function TeamCardImageSlide({
  slide,
  layoutWidth,
  onPress,
}: {
  slide: TeamCardMediaSlide;
  layoutWidth?: number;
  onPress?: () => void;
}) {
  const image = (
    <Image
      source={{ uri: slide.url }}
      className="w-full"
      style={{ aspectRatio: ASPECT, width: layoutWidth ?? '100%' }}
      contentFit="cover"
      accessibilityLabel={slide.alt || undefined}
    />
  );
  if (!onPress) return image;
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      {image}
    </Pressable>
  );
}

function TeamCardMediaSlideView({
  slide,
  width,
  active,
  onImagePress,
}: {
  slide: TeamCardMediaSlide;
  width: number;
  active: boolean;
  onImagePress?: () => void;
}) {
  return slide.isVideo ? (
    <TeamCardVideoSlide slide={slide} active={active} width={width} />
  ) : (
    <TeamCardImageSlide slide={slide} layoutWidth={width} onPress={onImagePress} />
  );
}

function TeamCardMediaDots({ count, activeIndex }: { count: number; activeIndex: number }) {
  return (
    <View className="absolute left-0 right-0 top-2 z-10 flex-row items-center justify-center gap-2" pointerEvents="none">
      {Array.from({ length: count }, (_, i) => {
        const active = i === activeIndex;
        return (
          <View
            key={i}
            style={{
              height: 6,
              width: active ? 14 : 6,
              borderRadius: 999,
              backgroundColor: active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.72)',
              borderWidth: active ? 0 : 1,
              borderColor: 'rgba(0, 0, 0, 0.22)',
            }}
          />
        );
      })}
    </View>
  );
}

function TeamCardMediaMoreChip({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <View className="absolute bottom-0 left-0 right-0 z-20 items-center pb-3">
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        className="max-w-[92%] rounded-full bg-black/55 px-3 py-1.5 active:opacity-80">
        <ThemedText className="text-center text-xs font-medium text-white" numberOfLines={1}>
          {label}
        </ThemedText>
      </Pressable>
    </View>
  );
}

function TeamCardMediaOverlays({
  topLeft,
  topRight,
}: {
  topLeft?: React.ReactNode;
  topRight?: React.ReactNode;
}) {
  return (
    <>
      {topLeft ? <View className="absolute left-2 top-2 z-10">{topLeft}</View> : null}
      {topRight ? <View className="absolute right-3 top-3 z-10">{topRight}</View> : null}
    </>
  );
}

export default function TeamCardMediaGallery({
  media,
  profileHref,
  t,
  topLeftOverlay,
  topRightOverlay,
}: Props) {
  const { slides, moreCount } = media;
  const [activeIndex, setActiveIndex] = useState(0);
  const [frameWidth, setFrameWidth] = useState(0);
  const width = Math.max(0, frameWidth);
  const multi = slides.length > 1;

  const openProfile = useCallback(() => {
    router.push(profileHref as never);
  }, [profileHref]);

  const moreLabel =
    moreCount > 0 ? fillTranslationParams(t('teamCardMediaMoreProfile'), { count: String(moreCount) }) : null;
  const showChip = Boolean(moreLabel) && (!multi || activeIndex === slides.length - 1);

  const onFrameLayout = useCallback((e: { nativeEvent: { layout: { width: number } } }) => {
    const next = Math.floor(e.nativeEvent.layout.width);
    if (next > 0) setFrameWidth((prev) => (prev === next ? prev : next));
  }, []);

  if (slides.length === 0) {
    return <View className={FRAME_CLASS} style={{ aspectRatio: ASPECT }} />;
  }

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width < 1) return;
    const x = e.nativeEvent.contentOffset.x;
    setActiveIndex(Math.max(0, Math.min(Math.round(x / width), slides.length - 1)));
  };

  return (
    <View className={FRAME_CLASS} onLayout={onFrameLayout} style={width < 1 ? { aspectRatio: ASPECT } : undefined}>
      {width > 0 && multi ? <TeamCardMediaDots count={slides.length} activeIndex={activeIndex} /> : null}
      {width > 0 && multi ? (
        <FlatList
          data={slides}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={width}
          disableIntervalMomentum
          onMomentumScrollEnd={onScrollEnd}
          getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
          renderItem={({ item, index }: ListRenderItemInfo<TeamCardMediaSlide>) => (
            <View style={{ width }}>
              <TeamCardMediaSlideView slide={item} width={width} active={index === activeIndex} />
            </View>
          )}
        />
      ) : width > 0 ? (
        <TeamCardMediaSlideView slide={slides[0]!} width={width} active onImagePress={openProfile} />
      ) : null}
      <TeamCardMediaOverlays topLeft={topLeftOverlay} topRight={topRightOverlay} />
      {width > 0 && showChip && moreLabel ? (
        <TeamCardMediaMoreChip label={moreLabel} onPress={openProfile} />
      ) : null}
    </View>
  );
}