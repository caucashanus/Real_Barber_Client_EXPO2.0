import { LinearGradient } from 'expo-linear-gradient';
import React, { useId } from 'react';
import { Image, View, useWindowDimensions } from 'react-native';

import Icon from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import { BirthdayArt, ChristmasArt, ClassicArt } from '@/components/gift-studio/GiftCardArt';
import { formatCzk, type DesignId } from '@/utils/shop/giftStudioOptions';

const WORDMARK = require('@/assets/img/wallet/realbarber-light.png');

const CARD_ASPECT = 1.586;

const THEME_GRADIENTS: Record<
  DesignId,
  { colors: string[]; start: { x: number; y: number }; end: { x: number; y: number } }
> = {
  classic: {
    colors: ['#1d1729', '#110e19', '#0b0911'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  christmas: {
    colors: ['#1b3a2e', '#10241d', '#0a1511'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  birthday: {
    colors: ['#2a1236', '#1a0d26', '#100817'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
};

type GiftCardProps = {
  design: DesignId;
  amount?: number;
  className?: string;
  compact?: boolean;
  /** Bez stínu a rámečku (např. náhled v kroku typu). */
  frameless?: boolean;
  showCornerGiftIcon?: boolean;
  /** Pevná šířka karty (vycentrovaná), ne celý sloupec. */
  centeredWidth?: boolean;
};

export default function GiftCard({
  design,
  amount,
  className = '',
  compact = false,
  frameless = false,
  showCornerGiftIcon = true,
  centeredWidth = false,
}: GiftCardProps) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(width - 48, 400);
  const cardHeight = cardWidth / CARD_ASPECT;
  const artId = useId().replace(/:/g, '');
  const theme = THEME_GRADIENTS[design];

  return (
    <View
      className={`${centeredWidth ? '' : 'w-full'} ${className}`}
      style={centeredWidth ? { width: cardWidth, maxWidth: '100%', alignSelf: 'center' } : undefined}
      accessibilityRole="image">
      <View
        className={`overflow-hidden rounded-2xl ${frameless ? '' : 'border border-white/10'}`}
        style={{
          width: '100%',
          aspectRatio: CARD_ASPECT,
          ...(frameless
            ? {}
            : {
                shadowColor: '#a855f7',
                shadowOpacity: 0.35,
                shadowRadius: 24,
                shadowOffset: { width: 0, height: 12 },
                elevation: 8,
              }),
        }}>
        <LinearGradient
          colors={theme.colors as [string, string, ...string[]]}
          start={theme.start}
          end={theme.end}
          style={{ flex: 1 }}>
          {design === 'classic' && <ClassicArt id={artId} />}
          {design === 'christmas' && <ChristmasArt id={artId} />}
          {design === 'birthday' && <BirthdayArt id={artId} />}

          <View
            className="absolute inset-0 rounded-2xl"
            style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
          />

          <View className="absolute inset-0 flex-1 justify-between p-4">
            <View className="flex-row items-start justify-between">
              <Image
                source={WORDMARK}
                accessibilityIgnoresInvertColors
                resizeMode="contain"
                style={{ height: cardHeight * 0.08, width: cardWidth * 0.42, maxHeight: 28 }}
              />
              {showCornerGiftIcon ? (
                <Icon name="Gift" size={Math.round(cardHeight * 0.12)} color="#f5f3ff" />
              ) : null}
            </View>

            <ThemedText className="mt-2 text-lg font-light tracking-[0.35em] text-white/90">
              GIFT{'\n'}CARD
            </ThemedText>

            {!compact && amount !== undefined ? (
              <ThemedText className="mt-auto text-2xl font-semibold text-white">
                {formatCzk(amount)}
              </ThemedText>
            ) : null}
          </View>
        </LinearGradient>
      </View>
    </View>
  );
}