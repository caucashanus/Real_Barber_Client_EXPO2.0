import { describe, expect, it } from 'vitest';

import {
  buildHomeStoryRingTiles,
  homeStoryRingVariantForIndex,
  homeStoryRingVariantForTile,
  indexHomeStoryRingTilesByEmployeeId,
  normalizeUnviewedRingCount,
  slugFromEmployeeWebUrl,
} from '@/utils/homeStoryRingTiles';
import type { HomeStoryRingItemRaw } from '@/api/publicHomeStories';

const baseRing = (overrides?: Partial<HomeStoryRingItemRaw>): HomeStoryRingItemRaw => ({
  employee: {
    id: 'emp-1',
    displayName: 'Jan Novák',
    displayNameEn: 'Jan Novak EN',
    displayNameUk: null,
    webUrl: 'https://www.realbarber.cz/tym/jan-novak',
    webUrlEn: 'https://www.realbarber.cz/en/team/jan-novak',
    webUrlUk: null,
    avatarUrl: 'https://cdn.example/a.jpg',
  },
  preview: {
    storyId: 'story-1',
    thumbnailUrl: '  https://cdn.example/thumb.jpg ',
  },
  ...overrides,
});

describe('slugFromEmployeeWebUrl', () => {
  it('parses last path segment', () => {
    expect(slugFromEmployeeWebUrl('https://www.realbarber.cz/tym/jan-novak')).toBe('jan-novak');
  });
});

describe('buildHomeStoryRingTiles', () => {
  it('filters rings without thumbnail or slug', () => {
    const rings = [
      baseRing(),
      baseRing({
        employee: {
          id: 'emp-2',
          displayName: 'Bez URL',
          webUrl: '',
        },
        preview: { storyId: 's2', thumbnailUrl: 'https://x/y.jpg' },
      }),
      baseRing({
        preview: { storyId: 's3', thumbnailUrl: '' },
      }),
    ];
    const tiles = buildHomeStoryRingTiles(rings, 'cs');
    expect(tiles).toHaveLength(1);
    expect(tiles[0]).toMatchObject({
      employeeId: 'emp-1',
      slug: 'jan-novak',
      previewStoryId: 'story-1',
      name: 'Jan Novák',
      thumb: 'https://cdn.example/thumb.jpg',
    });
  });

  it('uses localized web url and name for en', () => {
    const tiles = buildHomeStoryRingTiles([baseRing()], 'en');
    expect(tiles[0]?.slug).toBe('jan-novak');
    expect(tiles[0]?.name).toBe('Jan Novak EN');
  });
});

describe('homeStoryRingVariantForIndex', () => {
  it('marks first N rings active from CRM meta', () => {
    expect(homeStoryRingVariantForIndex(0, 2)).toBe('active');
    expect(homeStoryRingVariantForIndex(1, 2)).toBe('active');
    expect(homeStoryRingVariantForIndex(2, 2)).toBe('muted');
  });
});

describe('homeStoryRingVariantForTile', () => {
  it('grays ring when local tray fully viewed even inside CRM unviewed bucket', () => {
    const store = {
      emp: {
        viewedStoryIds: ['a', 'b'],
        activeStoryIds: ['a', 'b'],
      },
    };
    const tile = {
      employeeId: 'emp',
      previewStoryId: 'b',
    };
    expect(homeStoryRingVariantForTile(0, 5, store, tile)).toBe('muted');
  });
});

describe('normalizeUnviewedRingCount', () => {
  it('rejects invalid values', () => {
    expect(normalizeUnviewedRingCount(-1)).toBeUndefined();
    expect(normalizeUnviewedRingCount(2.9)).toBe(2);
  });
});

describe('indexHomeStoryRingTilesByEmployeeId', () => {
  it('indexes by employee id', () => {
    const tiles = buildHomeStoryRingTiles([baseRing()], 'cs');
    const index = indexHomeStoryRingTilesByEmployeeId(tiles);
    expect(index['emp-1']?.previewStoryId).toBe('story-1');
  });
});