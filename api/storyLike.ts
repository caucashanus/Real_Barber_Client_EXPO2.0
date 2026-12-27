import { fetchCrm } from '@/api/http';

export type StoryLikeResponse = {
  liked: boolean;
  action: 'liked' | 'unliked';
  likesCount: number;
};

/** Toggle like — `POST /api/client/stories/{storyId}/like` (jen přihlášený). */
export async function postStoryLike(
  apiToken: string,
  storyId: string
): Promise<StoryLikeResponse> {
  return fetchCrm<StoryLikeResponse>(
    `/api/client/stories/${encodeURIComponent(storyId)}/like`,
    {
      apiToken,
      method: 'POST',
      body: {},
    }
  );
}