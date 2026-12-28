import { fetchCrm } from '@/api/http';

/** Zápis zhlédnutí — `POST /api/client/stories/{storyId}/view` (CRM → `isViewed` pro ring). */
export async function postStoryView(apiToken: string, storyId: string): Promise<void> {
  await fetchCrm<unknown>(`/api/client/stories/${encodeURIComponent(storyId)}/view`, {
    apiToken,
    method: 'POST',
    body: {},
  });
}