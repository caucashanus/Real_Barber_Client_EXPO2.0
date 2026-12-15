export type OrderLineStatusKey =
  | 'shopOrderDetailLineStatusInProgress'
  | 'shopOrderDetailLineStatusReserved'
  | 'shopOrderDetailLineStatusFulfilled';

export function resolveOrderLineStatus(
  raw: string
): { labelKey: OrderLineStatusKey; tone: 'progress' | 'fulfilled' | 'reserved' } | null {
  const status = raw.trim().toLowerCase();
  if (!status) return null;
  if (status === 'pending' || status.startsWith('pending')) {
    return { labelKey: 'shopOrderDetailLineStatusInProgress', tone: 'progress' };
  }
  if (status.includes('reserv')) {
    return { labelKey: 'shopOrderDetailLineStatusReserved', tone: 'reserved' };
  }
  if (status === 'fulfilled' || status === 'completed' || status === 'vyrizeno') {
    return { labelKey: 'shopOrderDetailLineStatusFulfilled', tone: 'fulfilled' };
  }
  return { labelKey: 'shopOrderDetailLineStatusInProgress', tone: 'progress' };
}

export function orderLineStatusTextClass(
  tone: 'progress' | 'fulfilled' | 'reserved'
): string {
  if (tone === 'progress') return 'text-orange-400';
  return 'text-emerald-400';
}