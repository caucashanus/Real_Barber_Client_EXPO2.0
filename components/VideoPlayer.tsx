import { useFocusEffect } from 'expo-router/react-navigation';
import { useVideoPlayer, VideoView, type VideoContentFit } from 'expo-video';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, View } from 'react-native';

export type VideoPlayerContentFit = 'contain' | 'cover';

type ExpoVideoPlayer = ReturnType<typeof useVideoPlayer>;

function safePlayerAction(action: (player: ExpoVideoPlayer) => void, player: ExpoVideoPlayer) {
  try {
    action(player);
  } catch {
    // expo-video: native shared object už uvolněný (např. unmount modalu).
  }
}

export interface VideoPlayerProps {
  uri: string;
  style?: StyleProp<ViewStyle>;
  className?: string;
  contentFit?: VideoPlayerContentFit;
  nativeControls?: boolean;
  isLooping?: boolean;
  isMuted?: boolean;
  shouldPlay?: boolean;
  fullscreenEnabled?: boolean;
  videoViewRef?: React.RefObject<VideoView | null>;
  onPlayerBind?: (player: ReturnType<typeof useVideoPlayer>) => void;
  resumeOnFocus?: boolean;
}

/** Základ `495e9ba` (2.3.7) + play/pause při změně `shouldPlay` (karusel jako `BarberHeroCarousel`). */
export default function VideoPlayer(props: VideoPlayerProps) {
  const {
    uri,
    style,
    className,
    contentFit = 'cover',
    nativeControls = false,
    isLooping = false,
    isMuted,
    shouldPlay = false,
    fullscreenEnabled = false,
    videoViewRef: externalVideoViewRef,
    onPlayerBind,
    resumeOnFocus = false,
  } = props;

  /** Náhledy / autoplay (bez native controls) jsou vždy bez zvuku — home, detail holiče. */
  const muted = isMuted ?? !nativeControls;

  const internalViewRef = useRef<VideoView>(null);
  const videoViewRef = externalVideoViewRef ?? internalViewRef;
  const source = useMemo(() => ({ uri }), [uri]);

  const player = useVideoPlayer(source, (p) => {
    safePlayerAction((pl) => {
      pl.loop = isLooping;
      pl.muted = muted;
      if (shouldPlay) {
        pl.play();
      }
    }, p);
  });

  useEffect(() => {
    if (shouldPlay) {
      safePlayerAction((pl) => {
        pl.muted = muted;
        pl.play();
      }, player);
    } else {
      safePlayerAction((pl) => pl.pause(), player);
    }
  }, [player, shouldPlay, muted]);

  useEffect(() => {
    safePlayerAction((pl) => {
      pl.loop = isLooping;
      pl.muted = muted;
    }, player);
  }, [player, isLooping, muted]);

  useEffect(() => {
    onPlayerBind?.(player);
  }, [onPlayerBind, player]);

  useFocusEffect(
    useCallback(() => {
      if (!shouldPlay || !resumeOnFocus) {
        return undefined;
      }
      safePlayerAction((pl) => pl.play(), player);
      return () => {
        safePlayerAction((pl) => pl.pause(), player);
      };
    }, [player, shouldPlay, resumeOnFocus])
  );

  const fit: VideoContentFit = contentFit === 'contain' ? 'contain' : 'cover';

  return (
    <View className={className}>
      <VideoView
        ref={videoViewRef}
        player={player}
        style={style}
        contentFit={fit}
        nativeControls={nativeControls}
        fullscreenOptions={fullscreenEnabled ? { enable: true } : undefined}
        {...(Platform.OS === 'android' ? { surfaceType: 'textureView' as const } : {})}
      />
    </View>
  );
}