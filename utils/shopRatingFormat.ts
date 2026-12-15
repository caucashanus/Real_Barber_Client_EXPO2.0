const STAR_FILLED = '★';
const STAR_EMPTY = '☆';

/** Pět hvězd v textu — stejná logika jako `ShowRating` (displayMode stars, round). */
export function formatShopFiveStarGlyphs(averageRating: number): string {
  const filled = Math.min(5, Math.max(0, Math.round(averageRating)));
  return STAR_FILLED.repeat(filled) + STAR_EMPTY.repeat(5 - filled);
}

/** Parita web `formatShopRatingAverage` — cs „4,7“. */
export function formatShopRatingAverage(averageRating: number, locale: string): string {
  const tag = locale === 'cs' ? 'cs-CZ' : locale === 'uk' ? 'uk-UA' : 'en-US';
  return averageRating.toLocaleString(tag, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}