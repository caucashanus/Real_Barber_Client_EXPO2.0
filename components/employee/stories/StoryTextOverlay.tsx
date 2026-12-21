import React from 'react';
import { Platform, Text, View } from 'react-native';

import type { StoryTextPosition } from '@/lib/stories/storyTextPosition';

type Props = {
  text: string;
  position: StoryTextPosition;
};

const PILL_BG = 'rgba(0, 0, 0, 0.55)';

/** Stejné kotvy jako API (top / middle / bottom), jen vizuálně kousek níž. */
const TEXT_NUDGE_DOWN_PX = 64;

const PILL_SHADOW =
  Platform.OS === 'ios'
    ? {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.35,
        shadowRadius: 6,
      }
    : { elevation: 6 };

function StoryTextPill({ text }: { text: string }) {
  return (
    <View
      style={[
        {
          maxWidth: '90%',
          alignSelf: 'center',
          borderRadius: 16,
          backgroundColor: PILL_BG,
          paddingHorizontal: 16,
          paddingVertical: 10,
        },
        PILL_SHADOW,
      ]}>
      <Text
        style={{
          color: '#FFFFFF',
          fontSize: 16,
          lineHeight: 22,
          fontWeight: '700',
          textAlign: 'center',
        }}>
        {text}
      </Text>
    </View>
  );
}

/** Parita Staff / web `StoryTextOverlay` — vrstva nad médiem (cover). */
export default function StoryTextOverlay({ text, position }: Props) {
  if (position === 'middle') {
    return (
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          zIndex: 20,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 16,
        }}>
        <View style={{ transform: [{ translateY: TEXT_NUDGE_DOWN_PX }] }}>
          <StoryTextPill text={text} />
        </View>
      </View>
    );
  }

  const positionStyle =
    position === 'top'
      ? { top: '8%' as const, bottom: undefined }
      : { bottom: '8%' as const, top: undefined };

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        zIndex: 20,
        alignItems: 'center',
        paddingHorizontal: 16,
        ...positionStyle,
      }}>
      <View style={{ transform: [{ translateY: TEXT_NUDGE_DOWN_PX }] }}>
        <StoryTextPill text={text} />
      </View>
    </View>
  );
}