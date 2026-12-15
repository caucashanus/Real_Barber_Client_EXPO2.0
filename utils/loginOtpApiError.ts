/** Klíče i18n pro známé texty z CRM u OTP login flow. */
export type LoginOtpApiErrorKey = 'loginOtpWrongOrExpired' | 'loginOtpTooManyAttempts';

/** Mapuje anglickou (nebo obecnou) hlášku z API na locale klíč; jinak null → zobrazit originál / fallback. */
export function matchLoginOtpApiErrorKey(message: string): LoginOtpApiErrorKey | null {
  const n = message.trim().toLowerCase();
  if (!n) return null;

  if (
    /invalid.*otp|otp.*invalid|expired.*otp|otp.*expir|wrong.*otp|incorrect.*otp|invalid.*code.*otp|otp.*code.*invalid/.test(
      n
    )
  ) {
    return 'loginOtpWrongOrExpired';
  }

  if (/too many|rate.?limit|throttl/.test(n)) {
    return 'loginOtpTooManyAttempts';
  }

  return null;
}