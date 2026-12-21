import type { EmployeeStoryItemRaw } from '@/api/publicHomeStories';
import { parseStoryTextPosition, type StoryTextPosition } from '@/lib/stories/storyTextPosition';

export type EmployeeStoryViewerItem = {
  id: string;
  mediaUrl: string;
  isVideo: boolean;
  createdAt: string;
  textContent: string | null;
  textPosition: StoryTextPosition | null;
  caption: string | null;
  backgroundColor: string | null;
};

export function isEmployeeStoryVideo(
  mediaType: string | null | undefined,
  mediaUrl: string
): boolean {
  if (mediaType?.toLowerCase().includes('video')) return true;
  return /\.(mp4|webm)$/i.test(mediaUrl.trim());
}

/** Parita web `mapEmployeeStoriesForViewer`. */
export function mapEmployeeStoriesForViewer(
  stories: EmployeeStoryItemRaw[]
): EmployeeStoryViewerItem[] {
  return stories.map((story) => {
    const mediaUrl = story.mediaUrl.trim();
    const textContent = story.textContent?.trim() || null;
    const bg = story.backgroundColor?.trim();
    return {
      id: story.storyId,
      createdAt: story.publishedAt?.trim() || '',
      mediaUrl,
      isVideo: isEmployeeStoryVideo(story.mediaType, mediaUrl),
      textContent,
      textPosition: textContent ? parseStoryTextPosition(story.textPosition) : null,
      caption: story.caption?.trim() || null,
      backgroundColor: bg || null,
    };
  });
}

export function resolveStoryStartIndex(
  stories: EmployeeStoryViewerItem[],
  previewStoryId: string
): number {
  const idx = stories.findIndex((s) => s.id === previewStoryId);
  return idx >= 0 ? idx : 0;
}