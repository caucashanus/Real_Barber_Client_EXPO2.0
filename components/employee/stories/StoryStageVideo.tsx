import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect } from 'react';
import { Platform, View } from 'react-native';

import {
  STORY_VIEWER_VIDEO_EXTRA_HEIGHT_RATIO,
  STORY_VIEWER_VIDEO_TRANSLATE_Y_PX,
} from '@/lib/stories/storyMediaFraming';

type Props = {
  uri: string;
  width: number;
  height: number;
  playing: boolean;
  muted: boolean;
};

function safePlay(player: ReturnType<typeof useVideoPlayer>, play: boolean) {
  try {
    if (play) player.play();
    else player.pause();
  } catch {
    // Native player už uvolněný.
  }
}

/** Fullscreen story video — explicitní rozměry VideoView (cover, střed). */
export default function StoryStageVideo({ uri, width, height, playing, muted }: Props) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.muted = muted;
    if (playing) {
      p.play();
    }
  });

  useEffect(() => {
    try {
      player.loop = true;
      player.muted = muted;
    } catch {
      // ignore
    }
  }, [muted, player]);

  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status }) => {
      if (status === 'readyToPlay' && playing) {
        safePlay(player, true);
      }
    });
    safePlay(player, playing);
    return () => sub.remove();
  }, [player, playing, uri]);

  const framedHeight = Math.round(height * STORY_VIEWER_VIDEO_EXTRA_HEIGHT_RATIO);

  return (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: '#000' }}>
      <VideoView
        player={player}
        style={{
          width,
          height: framedHeight,
          backgroundColor: '#000',
          transform: [{ translateY: STORY_VIEWER_VIDEO_TRANSLATE_Y_PX }],
        }}
        contentFit="cover"
        nativeControls={false}
        {...(Platform.OS === 'android' ? { surfaceType: 'textureView' as const } : {})}
      />
    </View>
  );
}