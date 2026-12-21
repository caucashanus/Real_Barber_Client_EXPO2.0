import { formatDistanceToNowStrict } from 'date-fns';
import { cs, enUS, uk } from 'date-fns/locale';

import type { Locale } from '@/contexts/LanguageContext';

const FIVE_MINUTES_MS = 5 * 60 * 1000;

const DATE_FNS_LOCALE: Record<Locale, typeof cs> = {
  cs,
  en: enUS,
  uk,
};

/** Méně než 5 minut od publishedAt — parita web / spec story hlavička. */
const STORY_PUBLISHED_JUST_NOW: Record<Locale, string> = {
  cs: 'Právě teď',
  en: 'Just now',
  uk: 'Щойно',
};

const APPROXIMATE_PREFIX = /^(\s*)(přibližně|about|близько)\s+/i;

function stripApproximatePrefix(label: string): string {
  return label.replace(APPROXIMATE_PREFIX, '$1').trim();
}

/**
 * Relativní čas story v hlavičce vieweru (`publishedAt` → `createdAt`).
 * Highlight režim čas nevolá — řeší `EmployeeStoryViewer`.
 */
export function formatStoryRelativeTime(iso: string, locale: Locale): string {
  const trimmed = iso.trim();
  if (!trimmed) return '';

  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return '';
  if (date.getTime() > Date.now()) return '';

  const ageMs = Date.now() - date.getTime();
  if (ageMs < FIVE_MINUTES_MS) {
    return STORY_PUBLISHED_JUST_NOW[locale];
  }

  const label = formatDistanceToNowStrict(date, {
    addSuffix: true,
    locale: DATE_FNS_LOCALE[locale],
  });

  return stripApproximatePrefix(label);
}