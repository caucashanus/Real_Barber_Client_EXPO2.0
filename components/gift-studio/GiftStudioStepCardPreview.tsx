import React from 'react';

import GiftCard from '@/components/gift-studio/GiftCard';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import type { DesignId } from '@/utils/shop/giftStudioOptions';

type Props = {
  /** Výchozí: `draft.design` (krok 3). Krok 1 předává náhled typu (fyzický → classic). */
  design?: DesignId;
  prominentGiftCardTitle?: boolean;
  compact?: boolean;
  size?: 'default' | 'sm';
  frameless?: boolean;
  centeredWidth?: boolean;
};

/**
 * Jednotná šablona náhledu karty — stejná jako poslední blok v `GiftStudioAmountStep` (`gap-6`).
 */
export default function GiftStudioStepCardPreview({
  design,
  prominentGiftCardTitle,
  compact,
  size,
  frameless,
  centeredWidth,
}: Props) {
  const { draft, displayAmount } = useGiftStudio();
  return (
    <GiftCard
      design={design ?? draft.design}
      amount={displayAmount}
      showCornerGiftIcon={false}
      prominentGiftCardTitle={prominentGiftCardTitle}
      compact={compact}
      size={size}
      frameless={frameless}
      centeredWidth={centeredWidth}
    />
  );
}