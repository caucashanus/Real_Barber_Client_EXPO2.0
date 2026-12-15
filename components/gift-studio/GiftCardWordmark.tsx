import { Image } from 'expo-image';
import React from 'react';

const WORDMARK = require('@/assets/img/wallet/realbarber-light.png');

/** Bílé wordmark — spodní levý roh karty. */
export default function GiftCardWordmark() {
  return (
    <Image
      source={WORDMARK}
      contentFit="contain"
      tintColor="#FFFFFF"
      accessibilityLabel="Real Barber"
      style={{ height: 34, width: 130, maxWidth: '100%' }}
    />
  );
}