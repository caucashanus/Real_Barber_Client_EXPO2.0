import React, { useState } from 'react';
import { View } from 'react-native';

import GiftStudioVoucherSvgView from '@/components/gift-studio/GiftStudioVoucherSvgView';
import ThemedText from '@/components/ThemedText';
import {
  giftStudioCardAspect,
  giftStudioDesignSvgXml,
} from '@/constants/giftStudioDesignImages';
import { formatCzk, type DesignId, type VoucherType } from '@/utils/shop/giftStudioOptions';
import { giftStudioDigitalAmountOverlayStyle } from '@/utils/shop/giftStudioCardAmountLayout';

type GiftCardProps = {
  voucherType: VoucherType;
  design: DesignId;
  amount?: number;
  className?: string;
  compact?: boolean;
  frameless?: boolean;
};

export default function GiftCard({
  voucherType,
  design,
  amount,
  className = '',
  compact = false,
  frameless = false,
}: GiftCardProps) {
  const aspect = giftStudioCardAspect(voucherType);
  const svgXml = giftStudioDesignSvgXml(voucherType, design);
  const showAmountOnCard =
    !compact && amount !== undefined && voucherType === 'digital';
  const [layoutWidth, setLayoutWidth] = useState(0);
  const cardHeight = layoutWidth > 0 ? layoutWidth / aspect : 0;
  const amountOverlay =
    showAmountOnCard && cardHeight > 0
      ? giftStudioDigitalAmountOverlayStyle(cardHeight)
      : null;

  return (
    <View className={`w-full ${className}`} accessibilityRole="image">
      <View
        className={`overflow-hidden rounded-2xl ${frameless ? '' : 'border border-white/10'}`}
        onLayout={(event) => {
          const w = event.nativeEvent.layout.width;
          if (w > 0 && w !== layoutWidth) setLayoutWidth(w);
        }}
        style={{
          width: '100%',
          aspectRatio: aspect,
          ...(frameless
            ? {}
            : {
                shadowColor: '#000',
                shadowOpacity: 0.28,
                shadowRadius: 20,
                shadowOffset: { width: 0, height: 10 },
                elevation: 6,
              }),
        }}>
        {layoutWidth > 0 ? (
          <GiftStudioVoucherSvgView
            svgXml={svgXml}
            width={layoutWidth}
            height={cardHeight}
          />
        ) : null}
        {amountOverlay ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: amountOverlay.top,
              alignItems: 'center',
            }}>
            <ThemedText
              style={{
                fontSize: amountOverlay.fontSize,
                fontWeight: '700',
                color: amountOverlay.color,
                textAlign: 'center',
              }}>
              {formatCzk(amount!)}
            </ThemedText>
          </View>
        ) : null}
      </View>
    </View>
  );
}