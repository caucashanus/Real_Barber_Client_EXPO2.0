/** Parita web `shopBranchPickupReady` / `computeShopBranchPickupDisplaySlots` — frontend odhad. */

export type ShopPickupDayKind = 'today' | 'tomorrow' | 'later';

const PREP_MS = 2.5 * 60 * 60 * 1000;
const OPEN_HOUR = 9;
const CLOSE_HOUR = 20;

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function roundDownTo15Min(d: Date): Date {
  const x = new Date(d);
  const m = x.getMinutes();
  x.setMinutes(Math.floor(m / 15) * 15, 0, 0);
  return x;
}

function roundUpTo15Min(d: Date): Date {
  const x = new Date(d);
  const m = x.getMinutes();
  const rounded = Math.ceil(m / 15) * 15;
  if (rounded === 60) {
    x.setHours(x.getHours() + 1, 0, 0, 0);
  } else {
    x.setMinutes(rounded, 0, 0);
  }
  return x;
}

function clampToBranchHours(d: Date): Date {
  const x = new Date(d);
  const open = new Date(x);
  open.setHours(OPEN_HOUR, 0, 0, 0);
  const close = new Date(x);
  close.setHours(CLOSE_HOUR, 0, 0, 0);
  if (x < open) return open;
  if (x > close) {
    const next = new Date(open);
    next.setDate(next.getDate() + 1);
    return next;
  }
  return x;
}

function formatTimeHm(d: Date): string {
  const h = d.getHours();
  const m = d.getMinutes();
  return `${h}:${m.toString().padStart(2, '0')}`;
}

export type ShopBranchPickupDisplaySlots = {
  readyAt: Date;
  orderBy: Date;
  dayKind: ShopPickupDayKind;
  readyTimeLabel: string;
  orderByTimeLabel: string;
};

export function computeShopBranchPickupDisplaySlots(
  now: Date = new Date()
): ShopBranchPickupDisplaySlots {
  let readyAt = clampToBranchHours(roundUpTo15Min(new Date(now.getTime() + PREP_MS)));
  let orderBy = roundDownTo15Min(new Date(readyAt.getTime() - PREP_MS));
  if (orderBy < now) orderBy = roundDownTo15Min(now);

  const tomorrow = new Date(startOfDay(now));
  tomorrow.setDate(tomorrow.getDate() + 1);

  let dayKind: ShopPickupDayKind = 'later';
  if (isSameCalendarDay(readyAt, now)) dayKind = 'today';
  else if (isSameCalendarDay(readyAt, tomorrow)) dayKind = 'tomorrow';

  return {
    readyAt,
    orderBy,
    dayKind,
    readyTimeLabel: formatTimeHm(readyAt),
    orderByTimeLabel: formatTimeHm(orderBy),
  };
}

export function formatShopPickupReadyDayLabel(
  kind: ShopPickupDayKind,
  readyAt: Date,
  locale: string,
  labels: { today: string; tomorrow: string }
): string {
  if (kind === 'today') return labels.today;
  if (kind === 'tomorrow') return labels.tomorrow;
  return readyAt.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'numeric' });
}