import { describe, expect, it, vi, afterEach } from 'vitest';

import { formatStoryRelativeTime } from '@/utils/formatStoryRelativeTime';

describe('formatStoryRelativeTime', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns empty for blank or invalid iso', () => {
    expect(formatStoryRelativeTime('', 'cs')).toBe('');
    expect(formatStoryRelativeTime('   ', 'cs')).toBe('');
    expect(formatStoryRelativeTime('not-a-date', 'cs')).toBe('');
  });

  it('returns empty for future dates', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-21T12:00:00Z'));
    expect(formatStoryRelativeTime('2026-03-22T12:00:00Z', 'cs')).toBe('');
  });

  it('shows just-now label under 5 minutes in all locales', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-21T12:00:00Z'));
    const published = '2026-03-21T11:58:00Z';
    expect(formatStoryRelativeTime(published, 'cs')).toBe('Právě teď');
    expect(formatStoryRelativeTime(published, 'en')).toBe('Just now');
    expect(formatStoryRelativeTime(published, 'uk')).toBe('Щойно');
  });

  it('formats cs with před and without přibližně', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-21T12:00:00Z'));
    const label = formatStoryRelativeTime('2026-03-21T06:00:00Z', 'cs');
    expect(label).toMatch(/^před /);
    expect(label.toLowerCase()).not.toContain('přibližně');
  });

  it('formats en hours ago without about', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-03-21T12:00:00Z'));
    const label = formatStoryRelativeTime('2026-03-20T18:00:00Z', 'en');
    expect(label).toMatch(/hours ago$/);
    expect(label.toLowerCase()).not.toContain('about');
  });
});