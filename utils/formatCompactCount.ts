import type { Locale } from '@/contexts/LanguageContext';

/** Parita web `formatCompactCount` — pod 10k běžné číslo, od 10k zkráceně. */
export function formatCompactCount(value: number, locale: Locale): string {
  const n = Math.max(0, Math.floor(value));
  if (n < 10_000) return String(n);

  const thousands = Math.round(n / 1000);
  if (locale === 'cs') return `${thousands} tis.`;
  if (locale === 'uk') return `${thousands} тис.`;
  if (n >= 1_000_000) {
    const millions = n / 1_000_000;
    return millions >= 10 ? `${Math.round(millions)}M` : `${millions.toFixed(1).replace(/\.0$/, '')}M`;
  }
  return `${thousands}k`;
}