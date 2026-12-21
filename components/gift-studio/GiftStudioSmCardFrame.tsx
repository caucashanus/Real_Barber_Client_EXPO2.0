import React from 'react';
import { useWindowDimensions, View } from 'react-native';

import GiftCard from '@/components/gift-studio/GiftCard';
import { giftStudioCardAspect } from '@/constants/giftStudioDesignImages';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import { giftStudioDesignCarouselCardWidth, type DesignId } from '@/utils/shop/giftStudioOptions';

type Props = {
  design?: DesignId;
  showAmount?: boolean;
};

const CARD_CORNER_RADIUS = 20;

/** Náhled karty v karuselu / fyzický motiv — šířka kroku 2. */
export default function GiftStudioSmCardFrame({ design, showAmount = false }: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const { draft, displayAmount } = useGiftStudio();
  const cardWidth = giftStudioDesignCarouselCardWidth(windowWidth);
  const aspect = giftStudioCardAspect(draft.type);

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      <View
        style={{
          width: cardWidth,
          aspectRatio: aspect,
          borderRadius: CARD_CORNER_RADIUS,
          overflow: 'hidden',
        }}>
        <GiftCard
          voucherType={draft.type}
          design={design ?? draft.design}
          amount={showAmount ? displayAmount : undefined}
          compact={!showAmount}
          frameless
        />
      </View>
    </View>
  );
}