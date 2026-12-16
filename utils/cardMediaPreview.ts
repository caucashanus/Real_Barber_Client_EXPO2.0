import type { Locale } from '@/contexts/LanguageContext';
import { pickTeamMemberLocalizedField } from '@/utils/teamMemberPageHelpers';

export type CardMediaPreviewItemKind = 'avatar' | 'portfolio';

export interface CardMediaPreviewItem {
  id: string;
  url: string;
  kind: CardMediaPreviewItemKind;
  type?: string | null;
  imageAlt?: string | null;
  imageAltEn?: string | null;
  imageAltUk?: string | null;
}

export interface CardMediaPreview {
  items: CardMediaPreviewItem[];
  totalPortfolioCount: number;
}

export interface TeamCardMediaSlide {
  id: string;
  url: string;
  kind: CardMediaPreviewItemKind;
  isVideo: boolean;
  alt: string;
}

export interface ResolvedTeamCardMedia {
  slides: TeamCardMediaSlide[];
  moreCount: number;
}

export type TeamCardMediaMemberSource = {
  cardMediaPreview?: unknown;
  avatarUrl?: string | null;
  avatarAlt?: string | null;
  avatarAltEn?: string | null;
  avatarAltUk?: string | null;
};

/** Stejná detekce jako CRM / větve (`.mov`, `type: video`, čistý URL string). */
export function isTeamCardMediaVideoUrl(url: string, type?: string | null): boolean {
  const t = (type ?? '').trim().toLowerCase();
  if (t === 'video') return true;
  return /\.(mp4|webm|mov|m4v|m3u8)(\?.*)?$/i.test(url.trim());
}

function isVideoUrl(url: string, type?: string | null): boolean {
  return isTeamCardMediaVideoUrl(url, type);
}

function pickSlideAlt(item: CardMediaPreviewItem, locale: Locale, fallbackName?: string): string {
  const fromItem = pickTeamMemberLocalizedField(item, 'imageAlt', locale);
  if (fromItem?.trim()) return fromItem.trim();
  if (item.kind === 'avatar' && fallbackName?.trim()) return fallbackName.trim();
  return '';
}

function normalizePreview(raw: unknown): CardMediaPreview | null {
  if (raw == null || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const itemsRaw = o.items;
  if (!Array.isArray(itemsRaw)) return null;
  const total =
    typeof o.totalPortfolioCount === 'number' && Number.isFinite(o.totalPortfolioCount)
      ? Math.max(0, Math.floor(o.totalPortfolioCount))
      : 0;

  const items: CardMediaPreviewItem[] = [];
  for (const row of itemsRaw) {
    if (typeof row === 'string') {
      const url = row.trim();
      if (!url) continue;
      const video = isVideoUrl(url, null);
      items.push({
        id: url,
        url,
        kind: 'portfolio',
        type: video ? 'video' : 'image',
      });
      continue;
    }
    if (row == null || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    let url = typeof r.url === 'string' ? r.url.trim() : '';
    if (!url && typeof r.videoUrl === 'string') {
      url = r.videoUrl.trim();
    }
    if (!url) continue;
    const id = typeof r.id === 'string' && r.id.trim() ? r.id.trim() : url;
    const kindRaw = r.kind;
    const kind: CardMediaPreviewItemKind =
      kindRaw === 'portfolio' ? 'portfolio' : kindRaw === 'avatar' ? 'avatar' : 'portfolio';
    items.push({
      id,
      url,
      kind,
      type: typeof r.type === 'string' ? r.type : null,
      imageAlt: typeof r.imageAlt === 'string' ? r.imageAlt : null,
      imageAltEn: typeof r.imageAltEn === 'string' ? r.imageAltEn : null,
      imageAltUk: typeof r.imageAltUk === 'string' ? r.imageAltUk : null,
    });
  }

  if (items.length === 0) return null;
  return { items: items.slice(0, 3), totalPortfolioCount: total };
}

function avatarFallbackSlide(
  params: TeamCardMediaMemberSource & { locale: Locale; displayName?: string }
): TeamCardMediaSlide[] {
  const url = params.avatarUrl?.trim();
  if (!url) return [];
  return [
    {
      id: 'avatar-fallback',
      url,
      kind: 'avatar',
      isVideo: false,
      alt: pickSlideAlt(
        {
          id: 'avatar',
          url,
          kind: 'avatar',
          imageAlt: params.avatarAlt ?? null,
          imageAltEn: params.avatarAltEn ?? null,
          imageAltUk: params.avatarAltUk ?? null,
        },
        params.locale,
        params.displayName
      ),
    },
  ];
}

/** Homepage todayTeam + roster employee — stejný vstup. */
export function resolveTeamCardMediaForMember(
  member: TeamCardMediaMemberSource,
  locale: Locale,
  displayName?: string
): ResolvedTeamCardMedia {
  return resolveTeamCardMedia({ ...member, locale, displayName });
}

export function teamCardMediaPressTarget(media: ResolvedTeamCardMedia): 'card' | 'title' {
  if (media.slides.some((slide) => slide.isVideo)) {
    return 'title';
  }
  return media.slides.length > 1 ? 'title' : 'card';
}

/** Parita web `cardMediaPreview.ts` — preview z API, fallback na avatarUrl. */
export function resolveTeamCardMedia(
  params: TeamCardMediaMemberSource & { locale: Locale; displayName?: string }
): ResolvedTeamCardMedia {
  const preview = normalizePreview(params.cardMediaPreview);
  if (!preview) {
    return { slides: avatarFallbackSlide(params), moreCount: 0 };
  }

  const slides: TeamCardMediaSlide[] = preview.items.map((item) => ({
    id: item.id,
    url: item.url,
    kind: item.kind,
    isVideo: isVideoUrl(item.url, item.type),
    alt: pickSlideAlt(item, params.locale, params.displayName),
  }));

  if (slides.length === 0) {
    return { slides: avatarFallbackSlide(params), moreCount: 0 };
  }

  const portfolioInPreview = preview.items.filter((i) => i.kind === 'portfolio').length;
  const moreCount = Math.max(0, preview.totalPortfolioCount - portfolioInPreview);
  return { slides, moreCount };
}