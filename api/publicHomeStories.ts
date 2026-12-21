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
};

export type HomeStoryRingItemRaw = {
  employee: HomeStoryRingEmployeeRaw;
  preview: HomeStoryRingPreviewRaw;
};

export type HomeStoryRingsResponse = {
  rings: HomeStoryRingItemRaw[];
};

export type EmployeeStoryItemRaw = {
  storyId: string;
  publishedAt?: string | null;
  expiresAt?: string | null;
  mediaType?: string | null;
  mediaUrl: string;
  thumbnailUrl?: string | null;
  textContent?: string | null;
  textPosition?: string | null;
  caption?: string | null;
  backgroundColor?: string | null;
};

export type EmployeeStoriesResponse = {
  employee: HomeStoryRingEmployeeRaw;
  stories: EmployeeStoryItemRaw[];
};

async function parseJson<T>(res: Response): Promise<T | null> {
  if (!res.ok) return null;
  const text = await res.text();
  if (!text) return null;
  return JSON.parse(text) as T;
}

export async function fetchHomeStoryRings(locale: string): Promise<HomeStoryRingsResponse> {
  const res = await fetch(
    `${CRM_BASE}/api/public/home-story-rings?locale=${encodeURIComponent(locale)}`,
    {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    }
  );
  const data = await parseJson<HomeStoryRingsResponse>(res);
  if (!data?.rings) return { rings: [] };
  return { rings: data.rings };
}

export type HighlightStoriesResponse = {
  highlight: { id: string; title: string; coverUrl: string };
  stories: EmployeeStoryItemRaw[];
};

export async function fetchHighlightStories(
  highlightId: string,
  locale: string
): Promise<HighlightStoriesResponse | null> {
  const res = await fetch(
    `${CRM_BASE}/api/public/highlights/${encodeURIComponent(highlightId)}/stories?locale=${encodeURIComponent(locale)}`,
    { headers: { Accept: 'application/json' }, cache: 'no-store' }
  );
  const data = await parseJson<HighlightStoriesResponse>(res);
  if (!data?.stories?.length) return null;
  return data;
}

export async function fetchEmployeeStories(
  idOrSlug: string,
  locale: string
): Promise<EmployeeStoriesResponse | null> {
  const res = await fetch(
    `${CRM_BASE}/api/public/employees/${encodeURIComponent(idOrSlug)}/stories?locale=${encodeURIComponent(locale)}`,
    {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    }
  );
  const data = await parseJson<EmployeeStoriesResponse>(res);
  if (!data?.stories?.length) return null;
  return data;
}