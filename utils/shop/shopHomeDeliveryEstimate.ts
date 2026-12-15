/** Parita web `shopHomeDeliveryEstimate` — orientační doručení domů (Praha, +2 pracovní dny). */

function isWeekend(date: Date): boolean {
  const d = date.getDay();
  return d === 0 || d === 6;
}

export function addShopBusinessDays(from: Date, businessDays: number): Date {
  const result = new Date(from);
  let added = 0;
  while (added < businessDays) {
    result.setDate(result.getDate() + 1);
    if (!isWeekend(result)) added += 1;
  }
  return result;
}

export function shopHomeDeliveryEstimateDate(now: Date = new Date()): Date {
  return addShopBusinessDays(now, 2);
}

/** např. „14.12.“ */
export function shopHomeDeliveryDayLabel(date: Date, locale: string): string {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  if (locale.startsWith('en')) {
    return `${month}/${day}`;
  }
  return `${day}.${month}.`;
}