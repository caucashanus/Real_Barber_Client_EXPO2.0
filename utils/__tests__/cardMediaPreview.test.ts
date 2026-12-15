import { describe, expect, it } from 'vitest';

import { resolveTeamCardMedia } from '@/utils/cardMediaPreview';

describe('resolveTeamCardMedia', () => {
  it('computes moreCount from portfolio items only', () => {
    const media = resolveTeamCardMedia({
      locale: 'cs',
      cardMediaPreview: {
        items: [
          { id: 'avatar', url: 'https://x/a.webp', kind: 'avatar' },
          { id: 'p1', url: 'https://x/1.mp4', kind: 'portfolio', type: 'video' },
          { id: 'p2', url: 'https://x/2.webp', kind: 'portfolio', type: 'image' },
        ],
        totalPortfolioCount: 9,
      },
    });
    expect(media.slides).toHaveLength(3);
    expect(media.slides[1]!.isVideo).toBe(true);
    expect(media.moreCount).toBe(7);
  });

  it('falls back to avatarUrl without preview', () => {
    const media = resolveTeamCardMedia({
      locale: 'cs',
      avatarUrl: 'https://x/av.webp',
      displayName: 'Jan',
    });
    expect(media.slides).toHaveLength(1);
    expect(media.slides[0]!.kind).toBe('avatar');
    expect(media.moreCount).toBe(0);
  });
});