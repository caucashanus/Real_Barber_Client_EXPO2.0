import React, { useCallback, useRef, useState } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';

import AppButton from '@/components/AppButton';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';

const POPOVER_WIDTH = 168;
const POPOVER_GAP = 6;
const SCREEN_EDGE = 12;

type AnchorRect = { x: number; y: number; width: number; height: number };

type Props = {
  quantity: number;
  busy?: boolean;
  isVoucher?: boolean;
  className?: string;
  onIncrement: () => void;
  onDecrement: () => void;
  /** `sheet` — zavolá callback (drawer PDP). `popover` — potvrzení u tlačítka − na košíku. */
  minusAtOneUi?: 'sheet' | 'popover';
  onMinusAtOne?: () => void;
  onRemove?: () => void;
};

/** Parita web `ShopCartLineQuantity` v added-to-cart draweru. */
export default function ShopCartLineQuantity({
  quantity,
  busy = false,
  isVoucher = false,
  className,
  onIncrement,
  onDecrement,
  minusAtOneUi = 'sheet',
  onMinusAtOne,
  onRemove,
}: Props) {
  const { t } = useTranslation();
  const { width: windowWidth } = useWindowDimensions();
  const minusAnchorRef = useRef<View>(null);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);

  const closeRemovePopover = useCallback(() => {
    setRemoveOpen(false);
  }, []);

  const openRemovePopover = useCallback(() => {
    minusAnchorRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setRemoveOpen(true);
    });
  }, []);

  const confirmRemove = useCallback(() => {
    closeRemovePopover();
    onRemove?.();
  }, [closeRemovePopover, onRemove]);

  if (isVoucher) {
    return (
      <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
        {t('shopCartQtyOne')}
      </ThemedText>
    );
  }

  const onMinus = () => {
    if (quantity <= 1) {
      if (minusAtOneUi === 'popover') {
        openRemovePopover();
        return;
      }
      onMinusAtOne?.();
      return;
    }
    onDecrement();
  };

  const popoverLeft = (() => {
    if (!anchor) return SCREEN_EDGE;
    const preferred = anchor.x;
    const maxLeft = windowWidth - POPOVER_WIDTH - SCREEN_EDGE;
    return Math.min(Math.max(SCREEN_EDGE, preferred), Math.max(SCREEN_EDGE, maxLeft));
  })();

  const popoverTop = anchor ? anchor.y + anchor.height + POPOVER_GAP : 0;

  return (
    <>
      <View className={className ?? 'mt-2 flex-row items-center gap-2'}>
        <View ref={minusAnchorRef} collapsable={false}>
          <AppButton
            variant="outline"
            size="icon-sm"
            iconStart="Minus"
            iconSize={16}
            disabled={busy}
            onPress={onMinus}
            accessibilityLabel={t('shopCartQtyDecrease')}
          />
        </View>
        <ThemedText
          className="min-w-[28px] text-center text-sm font-medium text-light-text dark:text-dark-text"
          style={{ fontVariant: ['tabular-nums'] }}>
          {quantity}
        </ThemedText>
        <AppButton
          variant="outline"
          size="icon-sm"
          iconStart="Plus"
          iconSize={16}
          disabled={busy}
          onPress={onIncrement}
          accessibilityLabel={t('shopCartQtyIncrease')}
        />
      </View>

      {minusAtOneUi === 'popover' ? (
        <Modal
          visible={removeOpen}
          transparent
          animationType="fade"
          onRequestClose={closeRemovePopover}>
          <Pressable
            className="flex-1"
            onPress={closeRemovePopover}
            accessibilityLabel={t('shopCartRemoveConfirm')}>
            <View
              pointerEvents="box-none"
              style={{
                position: 'absolute',
                top: popoverTop,
                left: popoverLeft,
                width: POPOVER_WIDTH,
              }}>
              <Pressable onPress={(event) => event.stopPropagation()}>
                <SurfaceCard rounded="2xl" className="overflow-hidden">
                  <Pressable
                    onPress={confirmRemove}
                    disabled={busy}
                    className="px-4 py-3 active:bg-light-secondary/80 dark:active:bg-dark-secondary/80"
                    accessibilityRole="button">
                    <ThemedText className="text-center text-base font-semibold text-light-text dark:text-dark-text">
                      {t('shopCartRemoveConfirm')}
                    </ThemedText>
                  </Pressable>
                </SurfaceCard>
              </Pressable>
            </View>
          </Pressable>
        </Modal>
      ) : null}
    </>
  );
}