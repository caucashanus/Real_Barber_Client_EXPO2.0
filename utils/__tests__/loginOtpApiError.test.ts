import { describe, expect, it } from 'vitest';

import { matchLoginOtpApiErrorKey } from '@/utils/loginOtpApiError';

describe('loginOtpApiError', () => {
  it('maps invalid or expired OTP messages from API', () => {
    expect(matchLoginOtpApiErrorKey('Invalid or expired OTP code')).toBe('loginOtpWrongOrExpired');
    expect(matchLoginOtpApiErrorKey('Invalid OTP code')).toBe('loginOtpWrongOrExpired');
    expect(matchLoginOtpApiErrorKey('OTP expired')).toBe('loginOtpWrongOrExpired');
  });

  it('maps rate limit style messages', () => {
    expect(matchLoginOtpApiErrorKey('Too many attempts')).toBe('loginOtpTooManyAttempts');
  });

  it('returns null for unknown messages', () => {
    expect(matchLoginOtpApiErrorKey('Something else')).toBeNull();
  });
});