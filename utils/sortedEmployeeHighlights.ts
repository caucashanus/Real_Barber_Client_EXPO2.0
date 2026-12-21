import type { TeamMemberHighlight } from '@/api/publicTeamMember';

export const HOME_STORY_RING_TILE_WIDTH_PX = 80;
export const EMPLOYEE_HIGHLIGHT_COVER_SIZE_PX = 80;

export type NormalizedEmployeeHighlight = {
  id: string;
  name: string;
  coverImageUrl: string;
  order: number;
};

/** Parita web `sortedEmployeeHighlights`. */
export function sortedEmployeeHighlights(
  raw: TeamMemberHighlight[] | undefined | null
): NormalizedEmployeeHighlight[] {
  if (!raw?.length) return [];

  const items: NormalizedEmployeeHighlight[] = [];
  for (const row of raw) {
    const id = row.id?.trim();
    const name = (row.name ?? row.title)?.trim();
    const coverImageUrl = (row.coverImageUrl ?? row.coverUrl ?? row.coverThumbnailUrl)?.trim();
    if (!id || !name || !coverImageUrl) continue;
    items.push({ id, name, coverImageUrl, order: row.order ?? 0 });
  }

  return items.sort((a, b) => a.order - b.order);
}