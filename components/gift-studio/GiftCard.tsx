import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useId } from 'react';
import { View, useWindowDimensions } from 'react-native';

import Icon from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import { BirthdayArt, ChristmasArt, ClassicArt } from '@/components/gift-studio/GiftCardArt';
import {
  formatCzk,
  giftCardDefaultWidth,
  giftCardSmWidth,
  type DesignId,
} from '@/utils/shop/giftStudioOptions';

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
  size?: 'default' | 'sm';
  /** Skryje velký text GIFT CARD (náhled v kroku typu). */
  hideGiftCardTitle?: boolean;
  /** Větší „GIFT CARD“ (krok 3). */
  prominentGiftCardTitle?: boolean;
};

export default function GiftCard({
  design,
  amount,
  className = '',
  compact = false,
  frameless = false,
  showCornerGiftIcon = true,
  centeredWidth = false,
  size = 'default',
  hideGiftCardTitle = false,
  prominentGiftCardTitle = false,
}: GiftCardProps) {
  const { width } = useWindowDimensions();
  const cardWidth = size === 'sm' ? giftCardSmWidth(width) : giftCardDefaultWidth(width);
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
            pointerEvents="box-none"
            style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, padding: 16 }}
            className="justify-between">
            <View className="flex-row items-start justify-end">
              {showCornerGiftIcon ? (
                <Icon name="Gift" size={Math.round(cardHeight * 0.12)} color="#f5f3ff" />
              ) : null}
            </View>

            {!hideGiftCardTitle ? (
              <ThemedText
                className={`font-light tracking-[0.35em] text-white/90 ${
                  prominentGiftCardTitle
                    ? size === 'sm'
                      ? 'text-xl leading-7'
                      : 'text-2xl leading-8'
                    : 'text-lg'
                }`}>
                GIFT{'\n'}CARD
              </ThemedText>
            ) : null}

            {!compact && amount !== undefined ? (
              <ThemedText className="self-end text-2xl font-semibold text-white">
                {formatCzk(amount)}
              </ThemedText>
            ) : (
              <View />
            )}
          </View>

          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 16,
              bottom: 16,
              width: '46%',
              maxWidth: 168,
              alignItems: 'flex-start',
            }}>
            <Image
              source={WORDMARK}
              contentFit="contain"
              contentPosition="left bottom"
              tintColor="#FFFFFF"
              accessibilityLabel="Real Barber"
              style={{
                width: '100%',
                height: Math.min(38, Math.round(cardHeight * 0.12)),
              }}
            />
          </View>
        </LinearGradient>
      </View>
    </View>
  );
}