import { describe, expect, it } from 'vitest';

import {
  employeeStoryRingHasUnviewed,
  firstUnviewedStoryTrayIndex,
  storyIdsForTrayRange,
  type EmployeeStoryViewsStore,
} from '@/utils/employeeStoryViewState';

const employeeId = 'emp-1';

describe('firstUnviewedStoryTrayIndex', () => {
  it('returns 0 when nothing viewed', () => {
    const store: EmployeeStoryViewsStore = {};
    expect(firstUnviewedStoryTrayIndex(store, employeeId, ['a', 'b'])).toBe(0);
  });

  it('returns 1 when older viewed', () => {
    const store: EmployeeStoryViewsStore = {
      [employeeId]: { viewedStoryIds: ['a'] },
    };
    expect(firstUnviewedStoryTrayIndex(store, employeeId, ['a', 'b'])).toBe(1);
  });

  it('returns 0 when all viewed', () => {
    const store: EmployeeStoryViewsStore = {
      [employeeId]: { viewedStoryIds: ['a', 'b'] },
    };
    expect(firstUnviewedStoryTrayIndex(store, employeeId, ['a', 'b'])).toBe(0);
  });
});

describe('employeeStoryRingHasUnviewed', () => {
  it('uses activeStoryIds when present', () => {
    const store: EmployeeStoryViewsStore = {
      [employeeId]: {
        viewedStoryIds: ['a'],
        activeStoryIds: ['a', 'b'],
      },
    };
    expect(employeeStoryRingHasUnviewed(store, employeeId, 'b')).toBe(true);
  });
});

describe('storyIdsForTrayRange', () => {
  it('collects ids in inclusive range', () => {
    expect(storyIdsForTrayRange(['a', 'b', 'c'], 1, 2)).toEqual(['b', 'c']);
  });
});