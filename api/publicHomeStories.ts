import { CRM_BASE } from '@/api/http';

export type HomeStoryRingEmployeeRaw = {
  id: string;
  displayName: string;
  displayNameEn?: string | null;
  displayNameUk?: string | null;
  webUrl?: string | null;
  webUrlEn?: string | null;
  webUrlUk?: string | null;
  avatarUrl?: string | null;
};

export type HomeStoryRingPreviewRaw = {
  storyId: string;
  publishedAt?: string | null;
  mediaType?: string | null;
  thumbnailUrl?: string | null;
  likesCount?: number | null;
  likedByMe?: boolean | null;
  isViewed?: boolean | null;
};

export type HomeStoryRingItemRaw = {
  employee: HomeStoryRingEmployeeRaw;
  preview: HomeStoryRingPreviewRaw;
};

export type HomeStoryRingsMeta = {
  authenticated?: boolean;
  unviewedRingCount?: number | null;
};

export type HomeStoryRingsResponse = {
  rings: HomeStoryRingItemRaw[];
  meta?: HomeStoryRingsMeta;
};

export type EmployeeStoryItemRaw = {
  id?: string;
  storyId: string;
  order?: number | null;
  publishedAt?: string | null;
  expiresAt?: string | null;
  mediaType?: string | null;
  mediaUrl: string;
  thumbnailUrl?: string | null;
  textContent?: string | null;
  textPosition?: string | null;
  caption?: string | null;
  backgroundColor?: string | null;
  likesCount?: number | null;
  likedByMe?: boolean | null;
  isViewed?: boolean | null;
};

export type EmployeeStoriesResponse = {
  employee: HomeStoryRingEmployeeRaw;
  stories: EmployeeStoryItemRaw[];
  meta?: { authenticated?: boolean };
};

function publicStoryHeaders(apiToken?: string | null): HeadersInit {
  const token = apiToken?.trim();
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseJson<T>(res: Response): Promise<T | null> {
  if (!res.ok) return null;
  const text = await res.text();
  if (!text) return null;
  return JSON.parse(text) as T;
}

export async function fetchHomeStoryRings(
  locale: string,
  apiToken?: string | null
): Promise<HomeStoryRingsResponse> {
  const res = await fetch(
    `${CRM_BASE}/api/public/home-story-rings?locale=${encodeURIComponent(locale)}`,
    {
      headers: publicStoryHeaders(apiToken),
      cache: 'no-store',
    }
  );
  const data = await parseJson<HomeStoryRingsResponse>(res);
  if (!data?.rings) return { rings: [], meta: data?.meta };
  return { rings: data.rings, meta: data.meta };
}

export type PublicHighlightDetailResponse = {
  id: string;
  name: string;
  coverImageUrl: string;
  stories?: EmployeeStoryItemRaw[];
};

export type HighlightStoriesResponse = {
  highlight: { id: string; title: string; coverUrl: string };
  stories: EmployeeStoryItemRaw[];
};

function normalizeHighlightStoryItems(stories: EmployeeStoryItemRaw[]): EmployeeStoryItemRaw[] {
  return stories.map((story) => ({
    ...story,
    storyId: story.storyId?.trim() || story.id?.trim() || '',
  })).filter((story) => story.storyId && story.mediaUrl?.trim());
}

/** GET /api/highlights/{id} — parita web BFF (CRM, ne `/api/public/...`). */
export async function fetchHighlightStories(
  highlightId: string,
  locale: string,
  apiToken?: string | null
): Promise<HighlightStoriesResponse | null> {
  const res = await fetch(
    `${CRM_BASE}/api/highlights/${encodeURIComponent(highlightId)}?locale=${encodeURIComponent(locale)}`,
    { headers: publicStoryHeaders(apiToken), cache: 'no-store' }
  );
  const data = await parseJson<PublicHighlightDetailResponse>(res);
  const stories = normalizeHighlightStoryItems(data?.stories ?? []);
  if (!data?.id || stories.length === 0) return null;
  return {
    highlight: {
      id: data.id,
      title: data.name?.trim() || '',
      coverUrl: data.coverImageUrl?.trim() || '',
    },
    stories,
  };
}

export async function fetchEmployeeStories(
  idOrSlug: string,
  locale: string,
  apiToken?: string | null
): Promise<EmployeeStoriesResponse | null> {
  const res = await fetch(
    `${CRM_BASE}/api/public/employees/${encodeURIComponent(idOrSlug)}/stories?locale=${encodeURIComponent(locale)}`,
    {
      headers: publicStoryHeaders(apiToken),
      cache: 'no-store',
    }
  );
  const data = await parseJson<EmployeeStoriesResponse>(res);
  if (!data?.stories?.length) return null;
  return data;
}