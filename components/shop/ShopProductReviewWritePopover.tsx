import React, { useCallback, useRef, useState } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';

import AppButton from '@/components/AppButton';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ShopProductReviewWritePopoverText from '@/components/shop/ShopProductReviewWritePopoverText';
import { useTranslation } from '@/hooks/useTranslation';

const POPOVER_MAX_WIDTH = 320;
const POPOVER_GAP = 6;
const SCREEN_EDGE = 12;

type AnchorRect = { x: number; y: number; width: number; height: number };

/** CTA „Napsat recenzi“ + informační popover (stejný vzor jako `EmployeeBirthdayBadge`). */
export default function ShopProductReviewWritePopover() {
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
    const preferred = anchor.x;
    const maxLeft = windowWidth - popoverWidth - SCREEN_EDGE;
    return Math.min(Math.max(SCREEN_EDGE, preferred), Math.max(SCREEN_EDGE, maxLeft));
  })();

  const popoverTop = anchor ? anchor.y + anchor.height + POPOVER_GAP : 0;

  return (
    <>
      <View ref={anchorRef} collapsable={false} className="shrink-0">
        <AppButton
          title={t('shopDetailReviewWriteCta')}
          variant="outline"
          size="sm"
          iconStart="Pencil"
          iconSize={14}
          onPress={toggle}
        />
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable className="flex-1" onPress={close} accessibilityLabel={t('shopDetailReviewWriteCta')}>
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
                  <ShopProductReviewWritePopoverText onNavigate={close} />
                </SurfaceCard>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}