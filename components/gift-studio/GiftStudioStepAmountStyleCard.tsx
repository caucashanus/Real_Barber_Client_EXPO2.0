import React from 'react';

import GiftCard from '@/components/gift-studio/GiftCard';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import type { DesignId } from '@/utils/shop/giftStudioOptions';

export default function GiftStudioStepAmountStyleCard({ design }: { design?: DesignId }) {
  const { draft, displayAmount } = useGiftStudio();
  return (
    <GiftCard
      voucherType={draft.type}
      design={design ?? draft.design}
      amount={displayAmount}
      frameless
    />
  );
}