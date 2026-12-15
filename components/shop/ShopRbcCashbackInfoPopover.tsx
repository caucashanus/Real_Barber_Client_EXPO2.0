import React, { useCallback, useRef, useState } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';

import Icon from '@/components/Icon';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';

const POPOVER_MAX_WIDTH = 300;
const POPOVER_GAP = 6;
const SCREEN_EDGE = 12;

type AnchorRect = { x: number; y: number; width: number; height: number };

type Props = {
  iconSize?: number;
  /** Mezera od konce předchozího textu k boxu kolem ikony (vizuální kroužek „?“). */
  leadingGap?: number;
};

/** „?“ u cashbacku — stejný vzor jako `ShopProductReviewWritePopover`. */
export default function ShopRbcCashbackInfoPopover({ iconSize = 14, leadingGap = 0 }: Props) {
  const frame = iconSize + 4;
  const { t } = useTranslation();
  const { width: windowWidth } = useWindowDimensions();
  const anchorRef = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const [popoverSize, setPopoverSize] = useState({ width: 0, height: 0 });

  const close = useCallback(() => {
    setOpen(false);
    setPopoverSize({ width: 0, height: 0 });
  }, []);

  const toggle = useCallback(() => {
    if (open) {
      close();
      return;
    }
    anchorRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setOpen(true);
    });
  }, [close, open]);

  const popoverWidth = popoverSize.width > 0 ? popoverSize.width : POPOVER_MAX_WIDTH;

  const popoverLeft = (() => {
    if (!anchor) return SCREEN_EDGE;
    const preferred = anchor.x + anchor.width / 2 - popoverWidth / 2;
    const maxLeft = windowWidth - popoverWidth - SCREEN_EDGE;
    return Math.min(Math.max(SCREEN_EDGE, preferred), Math.max(SCREEN_EDGE, maxLeft));
  })();

  const popoverTop = anchor ? anchor.y + anchor.height + POPOVER_GAP : 0;

  return (
    <>
      <View
        ref={anchorRef}
        collapsable={false}
        className="shrink-0"
        style={{ marginLeft: leadingGap }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('shopRbcCashbackPopoverA11y')}
          accessibilityState={{ expanded: open }}
          hitSlop={{ top: 6, bottom: 6, left: 4, right: 6 }}
          onPress={toggle}
          className="items-center justify-center active:opacity-70"
          style={{ width: frame, height: frame }}>
          <Icon
            name="CircleHelp"
            size={iconSize}
            className="text-light-subtext dark:text-dark-subtext"
          />
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable
          className="flex-1"
          onPress={close}
          accessibilityLabel={t('shopRbcCashbackPopoverA11y')}>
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
                    {t('shopRbcCashbackPopover')}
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