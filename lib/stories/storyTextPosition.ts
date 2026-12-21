export type StoryTextPosition = 'top' | 'middle' | 'bottom';

export function parseStoryTextPosition(raw: string | null | undefined): StoryTextPosition {
  if (raw === 'top' || raw === 'middle' || raw === 'bottom') return raw;
  return 'bottom';
}