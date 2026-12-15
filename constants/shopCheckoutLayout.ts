import { StyleSheet } from 'react-native';

/** Vertikální mezery Order 2 — spolehlivější než NativeWind `gap` přímo ve ScrollView. */
export const shopCheckoutOrder2Styles = StyleSheet.create({
  scrollColumn: {
    alignSelf: 'stretch',
    gap: 24,
  },
  section: {
    alignSelf: 'stretch',
    gap: 16,
  },
  /** Radio vlevo = stejná levá hrana jako nadpisy (bez extra insetu). */
  choiceRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
    minHeight: 52,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  paymentOptions: {
    alignSelf: 'stretch',
    gap: 8,
  },
});

/** Vertikální mezery Order 3 — mezery ve ScrollView přes StyleSheet. */
export const shopCheckoutOrder3Styles = StyleSheet.create({
  scrollColumn: {
    alignSelf: 'stretch',
    gap: 24,
  },
  billingSummary: {
    alignSelf: 'stretch',
    gap: 16,
  },
  recapSection: {
    alignSelf: 'stretch',
    gap: 16,
  },
});