import type { Branch } from '@/api/branches';
import type { BranchInternalId } from '@/constants/crmBranchIds';
import { getBranchPageContent } from '@/constants/branchPageContent';

/** API někdy neposílá `type: video`; rozlišíme podle přípony (včetně .mov z CRM). */
export function isBranchDirectionsMediaVideo(url: string, type?: string | null): boolean {
  const t = (type ?? '').trim().toLowerCase();
  if (t === 'video') return true;
  return /\.(mp4|webm|mov|m4v|m3u8)(\?.*)?$/i.test(url.trim());
}

export function getBranchDirectionsVideoUrl(
  branch: Branch,
  staticUrl?: string | null
): string | null {
  if (staticUrl?.trim()) return staticUrl.trim();

  const media = branch.media;
  if (!media) return null;

  const list = (Array.isArray(media) ? [...media] : Object.values(media ?? {})) as {
    url?: string;
    order?: number;
    type?: string;
  }[];

  const videos = list.filter(
    (item): item is { url: string; order?: number; type?: string } =>
      !!item?.url?.trim() && isBranchDirectionsMediaVideo(item.url, item.type)
  );

  if (videos.length === 0) return null;

  videos.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return videos[0]?.url ?? null;
}

export function buildVimeoEmbedUrl(vimeoId: string): string {
  return `https://player.vimeo.com/video/${vimeoId}?title=0&byline=0&portrait=0`;
}

/** URL videa pro obrazovku Kudy k nám — statika z `branchPageContent`, pak CRM media, pak `source.uri`. */
export function resolveKudyKNamVideoUrl(
  internalId: BranchInternalId | undefined,
  branch: Branch | null,
  kudySourceUri: string | null
): string | null {
  const staticUrl = internalId ? getBranchPageContent(internalId)?.directionsVideoUrl : null;
  if (branch) {
    const fromBranch = getBranchDirectionsVideoUrl(branch, staticUrl ?? null);
    if (fromBranch) return fromBranch;
  } else if (staticUrl?.trim()) {
    return staticUrl.trim();
  }
  if (kudySourceUri?.trim()) return kudySourceUri.trim();
  return null;
}
