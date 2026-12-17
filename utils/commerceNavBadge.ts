import { DeviceEventEmitter } from 'react-native';

export const COMMERCE_NAV_REFRESH_EVENT = 'rb-commerce-nav-refresh';

export function bumpCommerceNav(): void {
  DeviceEventEmitter.emit(COMMERCE_NAV_REFRESH_EVENT);
}

export function commerceNavTabBadgeLabel(activeOrdersCount: number): string | null {
  if (activeOrdersCount <= 0) return null;
  return activeOrdersCount > 9 ? '9+' : String(activeOrdersCount);
}