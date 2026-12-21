import React from 'react';
import { View } from 'react-native';

import StoryStagePhoto from '@/components/employee/stories/StoryStagePhoto';
import StoryStageVideo from '@/components/employee/stories/StoryStageVideo';
import StoryTextOverlay from '@/components/employee/stories/StoryTextOverlay';
import type { EmployeeStoryViewerItem } from '@/utils/employeeStories';

type Props = {
  story: EmployeeStoryViewerItem;
  active: boolean;
  paused: boolean;
  audioMuted: boolean;
  layoutWidth: number;
  layoutHeight: number;
};

export default function StoryMediaStage({
  story,
  active,
  paused,
  audioMuted,
  layoutWidth,
  layoutHeight,
}: Props) {
  const stageBg = story.backgroundColor ?? '#000000';
  const shouldPlay = active && !paused;

  return (
    <View
      style={{
        backgroundColor: stageBg,
        width: layoutWidth,
        height: layoutHeight,
        zIndex: 1,
      }}>
      {story.isVideo ? (
        <StoryStageVideo
          key={story.id}
          uri={story.mediaUrl}
          width={layoutWidth}
          height={layoutHeight}
          playing={shouldPlay}
          muted={audioMuted}
        />
      ) : (
        <StoryStagePhoto uri={story.mediaUrl} width={layoutWidth} height={layoutHeight} />
      )}

      {story.textContent && story.textPosition ? (
        <StoryTextOverlay text={story.textContent} position={story.textPosition} />
      ) : null}
    </View>
  );
}