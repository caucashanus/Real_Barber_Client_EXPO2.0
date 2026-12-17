import { describe, expect, it } from 'vitest';

import { isGiftStudioWebPath } from '@/constants/giftStudioWebView';

describe('isGiftStudioWebPath', () => {
  it('matches voucher landing and subpaths', () => {
    expect(isGiftStudioWebPath('/eshop/darkovy-poukaz')).toBe(true);
    expect(isGiftStudioWebPath('/eshop/darkovy-poukaz/')).toBe(true);
    expect(isGiftStudioWebPath('/eshop/darkovy-poukaz/preview')).toBe(true);
  });

  it('rejects other eshop paths', () => {
    expect(isGiftStudioWebPath('/eshop')).toBe(false);
    expect(isGiftStudioWebPath('/eshop/Order1')).toBe(false);
  });
});