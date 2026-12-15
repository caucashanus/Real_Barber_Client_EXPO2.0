import { formatCzk } from '../giftStudioOptions';

describe('formatCzk', () => {
  it('formats with nbsp and Kč suffix', () => {
    expect(formatCzk(2000)).toContain('Kč');
    expect(formatCzk(2500)).toMatch(/2.\s?500/);
  });
});