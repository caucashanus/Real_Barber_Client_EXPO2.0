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
  likesCount: number;
  likedByMe: boolean;
};

export type StoryLikeUiState = {
  likedByMe: boolean;
  likesCount: number;
};

export function patchStoryLikeOnViewerItems(
  stories: EmployeeStoryViewerItem[],
  storyId: string,
  update: StoryLikeUiState
): EmployeeStoryViewerItem[] {
  return stories.map((s) => (s.id === storyId ? { ...s, ...update } : s));
}

function normalizeLikesCount(value: number | null | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

export function isEmployeeStoryVideo(
  mediaType: string | null | undefined,
  mediaUrl: string
): boolean {
  if (mediaType?.toLowerCase().includes('video')) return true;
  return /\.(mp4|webm)$/i.test(mediaUrl.trim());
}

/** Parita web `mapEmployeeStoriesForViewer`. */
export function sortEmployeeStoriesByOrder(stories: EmployeeStoryItemRaw[]): EmployeeStoryItemRaw[] {
  return [...stories].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function mapEmployeeStoriesForViewer(
  stories: EmployeeStoryItemRaw[]
): EmployeeStoryViewerItem[] {
  return sortEmployeeStoriesByOrder(stories).map((story) => {
    const mediaUrl = story.mediaUrl.trim();
    const textContent = story.textContent?.trim() || null;
    const bg = story.backgroundColor?.trim();
    const storyId = story.storyId?.trim() || story.id?.trim() || '';
    return {
      id: storyId,
      createdAt: story.publishedAt?.trim() || '',
      mediaUrl,
      isVideo: isEmployeeStoryVideo(story.mediaType, mediaUrl),
      textContent,
      textPosition: textContent ? parseStoryTextPosition(story.textPosition) : null,
      caption: story.caption?.trim() || null,
      backgroundColor: bg || null,
      likesCount: normalizeLikesCount(story.likesCount),
      likedByMe: story.likedByMe === true,
    };
  });
}

/** Deep link `?story=uuid` — jiný vstup než tap na ring. */
export function resolveStoryIndexById(
  stories: EmployeeStoryViewerItem[],
  storyId: string
): number {
  const idx = stories.findIndex((s) => s.id === storyId);
  return idx >= 0 ? idx : 0;
}