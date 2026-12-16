export function formatRatingValue(rating: number, locale: 'cs' | 'en' | 'uk'): string {
  const value = rating.toFixed(1);
  return locale === 'en' ? value : value.replace('.', ',');
}