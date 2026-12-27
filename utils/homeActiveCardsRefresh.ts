import { DeviceEventEmitter } from 'react-native';

/** Parita web `rb-bookings-badge-refresh` — home má znovu načíst bookings + pickup. */
export const HOME_ACTIVE_CARDS_REFRESH_EVENT = 'rb-home-active-cards-refresh';

export function notifyHomeActiveCardsRefresh(): void {
  DeviceEventEmitter.emit(HOME_ACTIVE_CARDS_REFRESH_EVENT);
}