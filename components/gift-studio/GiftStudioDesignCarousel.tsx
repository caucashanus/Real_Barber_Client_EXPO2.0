import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { CardScroller } from '@/components/CardScroller';
import GiftStudioSmCardFrame from '@/components/gift-studio/GiftStudioSmCardFrame';
import { triggerImpact } from '@/utils/appHaptics';
import {
  GIFT_STUDIO_DESIGN_CAROUSEL_SELECT_SCALE,
  GIFT_STUDIO_DESIGN_CAROUSEL_UNSELECT_SCALE,
  giftStudioDesignCarouselCenterScrollX,
  giftStudioDesignCarouselSideInset,
  giftStudioDesignCarouselSlotHeight,
  giftStudioDesignCarouselStride,
} from '@/utils/shop/giftStudioDesignCarousel';
import {
  DESIGNS,
  GIFT_STUDIO_DESIGN_CAROUSEL_SPACE,
  giftStudioDesignCarouselCardWidth,
  isDigitalOnlyDesign,
  type DesignId,
} from '@/utils/shop/giftStudioOptions';

type Props = {
  highlightDesign: DesignId;
  isDigital: boolean;
  onDesignPress: (id: DesignId) => void;
};

type CarouselItemProps = {
  designId: DesignId;
  selected: boolean;
  digitalOnly: boolean;
  cardWidth: number;
  slotHeight: number;
  onPress: () => void;
};

function DesignCarouselItem({
  designId,
  selected,
  digitalOnly,
  cardWidth,
  slotHeight,
  onPress,
}: CarouselItemProps) {
  const scale = useSharedValue(selected ? GIFT_STUDIO_DESIGN_CAROUSEL_SELECT_SCALE : GIFT_STUDIO_DESIGN_CAROUSEL_UNSELECT_SCALE);

  useEffect(() => {
    const target = selected ? GIFT_STUDIO_DESIGN_CAROUSEL_SELECT_SCALE : GIFT_STUDIO_DESIGN_CAROUSEL_UNSELECT_SCALE;
    scale.value = withSpring(target, { damping: 18, stiffness: 220 });
  }, [scale, selected]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const opacity = digitalOnly ? 0.45 : selected ? 1 : 0.72;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{
        width: cardWidth,
        height: slotHeight,
        flexShrink: 0,
        justifyContent: 'center',
        alignItems: 'center',
        opacity,
      }}
      className="active:opacity-90">
      <Animated.View style={animatedStyle}>
        <GiftStudioSmCardFrame design={designId} />
      </Animated.View>
    </Pressable>
  );
}

export default function GiftStudioDesignCarousel({
  highlightDesign,
  isDigital,
  onDesignPress,
}: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const cardWidth = giftStudioDesignCarouselCardWidth(windowWidth);
  const slotHeight = giftStudioDesignCarouselSlotHeight(cardWidth);
  const stride = giftStudioDesignCarouselStride(cardWidth);
  const sideInset = giftStudioDesignCarouselSideInset(windowWidth, cardWidth);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        x: giftStudioDesignCarouselCenterScrollX(cardWidth, highlightDesign),
        animated: true,
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [cardWidth, highlightDesign]);

  const handlePress = (id: DesignId) => {
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
    onDesignPress(id);
  };

  return (
    <CardScroller
      scrollRef={scrollRef}
      className="pt-0"
      scrollClassName="-mx-global"
      showTrailingSpacer={false}
      space={GIFT_STUDIO_DESIGN_CAROUSEL_SPACE}
      enableSnapping
      snapInterval={stride}
      snapToAlignment="center"
      nestedScrollEnabled
      contentContainerStyle={{
        minHeight: slotHeight,
        paddingHorizontal: sideInset,
        alignItems: 'center',
      }}>
      {DESIGNS.map((item) => {
        const selected = item.id === highlightDesign;
        const digitalOnly = !isDigital && isDigitalOnlyDesign(item.id);

        return (
          <DesignCarouselItem
            key={item.id}
            designId={item.id}
            selected={selected}
            digitalOnly={digitalOnly}
            cardWidth={cardWidth}
            slotHeight={slotHeight}
            onPress={() => handlePress(item.id)}
          />
        );
      })}
    </CardScroller>
  );
}