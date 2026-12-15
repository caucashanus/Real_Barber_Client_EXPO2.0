import React, { useCallback, useRef, useState, type RefObject } from 'react';
import { Image, Modal, Pressable, useWindowDimensions, View } from 'react-native';

import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';

const APPLE_WALLET_BADGE = require('@/assets/img/shop/voucher/add-to-apple-wallet-cs.png');
const GOOGLE_WALLET_BADGE = require('@/assets/img/shop/voucher/add-to-google-wallet-cs.png');

const POPOVER_MAX_WIDTH = 300;
const POPOVER_GAP = 6;
const SCREEN_EDGE = 12;
const BADGE_HEIGHT = 44;

type AnchorRect = { x: number; y: number; width: number; height: number };

type Props = {
  variant?: 'inline' | 'panel';
  className?: string;
};

export default function GiftStudioWalletBadges({ variant = 'panel', className = '' }: Props) {
  const { t } = useTranslation();
  const { width: windowWidth } = useWindowDimensions();
  const appleRef = useRef<View>(null);
  const googleRef = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const [popoverSize, setPopoverSize] = useState({ width: 0, height: 0 });

  const close = useCallback(() => {
    setOpen(false);
    setPopoverSize({ width: 0, height: 0 });
  }, []);

  const openPopover = useCallback((ref: RefObject<View | null>) => {
    ref.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setOpen(true);
    });
  }, []);

  const popoverWidth = popoverSize.width > 0 ? popoverSize.width : POPOVER_MAX_WIDTH;
  const popoverLeft = (() => {
    if (!anchor) return SCREEN_EDGE;
    const preferred = anchor.x + anchor.width / 2 - popoverWidth / 2;
    const maxLeft = windowWidth - popoverWidth - SCREEN_EDGE;
    return Math.min(Math.max(SCREEN_EDGE, preferred), Math.max(SCREEN_EDGE, maxLeft));
  })();
  const popoverTop = anchor ? anchor.y + anchor.height + POPOVER_GAP : 0;

  const badgeRow = (
    <View className="flex-row items-stretch gap-2">
      <View ref={appleRef} collapsable={false} className="min-w-0 flex-1">
        <Pressable
          onPress={() => openPopover(appleRef)}
          accessibilityRole="button"
          accessibilityLabel={t('shopGiftVoucherWalletAppleAlt')}
          accessibilityState={{ expanded: open }}
          className="items-center justify-center active:opacity-80">
          <Image
            source={APPLE_WALLET_BADGE}
            resizeMode="contain"
            style={{ width: '100%', height: BADGE_HEIGHT }}
          />
        </Pressable>
      </View>
      <View ref={googleRef} collapsable={false} className="min-w-0 flex-1">
        <Pressable
          onPress={() => openPopover(googleRef)}
          accessibilityRole="button"
          accessibilityLabel={t('shopGiftVoucherWalletGoogleAlt')}
          accessibilityState={{ expanded: open }}
          className="items-center justify-center active:opacity-80">
          <Image
            source={GOOGLE_WALLET_BADGE}
            resizeMode="contain"
            style={{ width: '100%', height: BADGE_HEIGHT, opacity: 0.92 }}
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <>
      {variant === 'inline' ? (
        <View className={className} accessibilityLabel={t('shopGiftVoucherWalletLead')}>
          {badgeRow}
        </View>
      ) : (
        <View
          className={`rounded-2xl border border-light-border p-4 dark:border-dark-border ${className}`}>
          <ThemedText className="text-center text-sm text-light-subtext dark:text-dark-subtext">
            {t('shopGiftVoucherWalletLead')}
          </ThemedText>
          <View className="mt-4">{badgeRow}</View>
        </View>
      )}

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable
          className="flex-1"
          onPress={close}
          accessibilityLabel={t('shopGiftVoucherWalletPopoverA11y')}>
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: popoverTop,
              left: popoverLeft,
              maxWidth: POPOVER_MAX_WIDTH,
            }}>
            <Pressable onPress={(event) => event.stopPropagation()}>
              <View
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  setPopoverSize((prev) =>
                    prev.width === width && prev.height === height ? prev : { width, height }
                  );
                }}>
                <SurfaceCard rounded="2xl" className="px-3 py-2.5">
                  <ThemedText className="text-sm leading-5 text-light-text dark:text-dark-text">
                    {t('shopGiftVoucherWalletPopoverBody')}
                  </ThemedText>
                </SurfaceCard>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}