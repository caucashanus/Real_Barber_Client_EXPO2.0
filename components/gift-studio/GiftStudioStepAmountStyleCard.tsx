import React from 'react';
import { View } from 'react-native';

import GiftStudioStepCardPreview from '@/components/gift-studio/GiftStudioStepCardPreview';
import type { DesignId } from '@/utils/shop/giftStudioOptions';

/** Jedna šablona karty — krok 3 (hodnota) i preview musí použít stejný obal. */
export default function GiftStudioStepAmountStyleCard({ design }: { design?: DesignId }) {
  return (
    <View style={{ width: '100%', paddingHorizontal: 4 }}>
      <GiftStudioStepCardPreview design={design} prominentGiftCardTitle frameless />
    </View>
  );
}