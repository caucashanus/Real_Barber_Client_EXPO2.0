import type { TeamMemberMediaItem } from '@/api/publicTeamMember';
import { isTeamCardMediaVideoUrl } from '@/utils/cardMediaPreview';

export function sortBarberWorkMedia(media: readonly TeamMemberMediaItem[]): TeamMemberMediaItem[] {
  return [...media].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** Stejné položky jako sekce „Ukázka práce“ — hero carousel nahoře. */
export function barberWorkMediaForHero(media: readonly TeamMemberMediaItem[]): TeamMemberMediaItem[] {
  return sortBarberWorkMedia(media).filter((item) => item.url?.trim());
}

export function isBarberWorkMediaVideo(item: TeamMemberMediaItem): boolean {
  return isTeamCardMediaVideoUrl(item.url ?? '', item.type);
}