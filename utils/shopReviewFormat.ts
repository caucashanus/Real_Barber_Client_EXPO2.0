import { intlLocaleTag } from '@/utils/intlLocaleTag';

/** Parita web `formatReviewDateShort` — cs např. 14. 12. 2026, Europe/Prague. */
export function formatShopReviewDateShort(iso: string | null | undefined, locale: string): string {
  if (!iso?.trim()) return '';
  try {
    return new Intl.DateTimeFormat(intlLocaleTag(locale), {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'Europe/Prague',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}