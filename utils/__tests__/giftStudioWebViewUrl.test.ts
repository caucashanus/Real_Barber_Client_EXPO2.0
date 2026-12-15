import { describe, expect, it } from 'vitest';

import { classifyGiftStudioWebUrl } from '@/utils/giftStudioWebViewUrl';

describe('classifyGiftStudioWebUrl', () => {
  it('allows gift studio paths', () => {
    expect(
      classifyGiftStudioWebUrl('https://realbarber.cz/eshop/darkovy-poukaz/preview')
    ).toBe('allow');
  });

  it('completes on Order1', () => {
    expect(classifyGiftStudioWebUrl('https://realbarber.cz/eshop/Order1')).toBe('complete');
  });

  it('blocks foreign host', () => {
    expect(classifyGiftStudioWebUrl('https://example.com/eshop/darkovy-poukaz')).toBe('block');
  });

  it('allows web login on same host', () => {
    expect(classifyGiftStudioWebUrl('https://realbarber.cz/login')).toBe('allow');
  });
});