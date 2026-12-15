import React from 'react';
import { useWindowDimensions, View } from 'react-native';

import GiftStudioStepCardPreview from '@/components/gift-studio/GiftStudioStepCardPreview';
import { giftStudioDesignCarouselCardWidth, type DesignId } from '@/utils/shop/giftStudioOptions';

type Props = {
  design?: DesignId;
  /** Krok 2 carousel — bez částky; preview — s částkou z draftu. */
  showAmount?: boolean;
};

const CARD_CORNER_RADIUS = 20;
/** Stejný poměr jako `GiftCard`. */
const CARD_ASPECT = 1.586;

/** Jednotný náhled jako karty v kroku 2 (šířka, `sm`). */
export default function GiftStudioSmCardFrame({ design, showAmount = false }: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const cardWidth = giftStudioDesignCarouselCardWidth(windowWidth);

  const card = (
    <GiftStudioStepCardPreview
      design={design}
      compact={!showAmount}
      size="sm"
      frameless
      prominentGiftCardTitle
    />
  );

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      <View
        style={{
          width: cardWidth,
          aspectRatio: CARD_ASPECT,
          borderRadius: CARD_CORNER_RADIUS,
          overflow: 'hidden',
        }}>
        {card}
      </View>
    </View>
  );
}