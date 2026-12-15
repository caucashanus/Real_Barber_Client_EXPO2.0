import type { ShopAddCartLineBody, ShopCartLine } from '@real-barber/crm-client';
import { formatPriceMinor } from '@real-barber/domain';
import { Image } from 'expo-image';
import { usePathname } from 'expo-router';
import React, { forwardRef, useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import type { ActionSheetRef } from 'react-native-actions-sheet';

import ShopAddedToCartDrawerFooter from '@/components/shop/detail/ShopAddedToCartDrawerFooter';
import ShopCartLineActionsSheet from '@/components/shop/cart/ShopCartLineActionsSheet';
import ShopCartLineQuantity from '@/components/shop/cart/ShopCartLineQuantity';
import ExpoBottomSheet from '@/components/sheets/ExpoBottomSheet';
import SheetContent from '@/components/sheets/SheetContent';
import ThemedText from '@/components/ThemedText';
import { useShopCartActions } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { findShopCartLineAfterAdd } from '@/utils/shopFindCartLineAfterAdd';
import { navigateToShopCartWithReturn } from '@/utils/shopCartReturnHref';

export type ShopAddedToCartSnapshot = {
  lineId: string;
  productId: string;
  variantId: string | null;
  productName: string;
  label: string;
  imageUrl: string | null;
  quantity: number;
  unitPriceMinor?: number;
  lineAmountMinor?: number;
  currency: string;
  isVoucher: boolean;
  payload: ShopAddCartLineBody;
};

type Props = {
  snapshot: ShopAddedToCartSnapshot | null;
  onSnapshotChange: (next: ShopAddedToCartSnapshot | null) => void;
  onCloseAndClear: () => void;
};

const THUMB = 80;

const ShopProductAddedToCartDrawer = forwardRef<ActionSheetRef, Props>(
  function ShopProductAddedToCartDrawer({ snapshot, onSnapshotChange, onCloseAndClear }, ref) {
    const innerRef = useRef<ActionSheetRef | null>(null);
    const lineActionsRef = useRef<ActionSheetRef>(null);
    const { t, locale } = useTranslation();
    const pathname = usePathname();
    const { patchLine, deleteLine } = useShopCartActions();
    const [busy, setBusy] = useState(false);

    const setRef = useCallback(
      (node: ActionSheetRef | null) => {
        innerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref != null) (ref as React.MutableRefObject<ActionSheetRef | null>).current = node;
      },
      [ref]
    );

    const hide = () => innerRef.current?.hide();

    const closeAndClear = useCallback(() => {
      hide();
      onCloseAndClear();
    }, [onCloseAndClear]);

    const syncFromLine = useCallback(
      (line: ShopCartLine, currency: string) => {
        if (!snapshot) return;
        onSnapshotChange({
          ...snapshot,
          lineId: line.id,
          quantity: line.quantity,
          unitPriceMinor: line.unitPriceMinor,
          lineAmountMinor: line.lineAmountMinor,
          currency,
          label: line.label?.trim() || snapshot.productName,
          imageUrl: line.imageUrl ?? snapshot.imageUrl,
        });
      },
      [onSnapshotChange, snapshot]
    );

    const removeLine = useCallback(async () => {
      if (!snapshot || busy) return;
      setBusy(true);
      try {
        await deleteLine(snapshot.lineId);
        closeAndClear();
      } finally {
        setBusy(false);
      }
    }, [busy, closeAndClear, deleteLine, snapshot]);

    const patchQuantity = useCallback(
      async (nextQty: number) => {
        if (!snapshot || busy) return;
        setBusy(true);
        try {
          const res = await patchLine(snapshot.lineId, nextQty);
          const line = findShopCartLineAfterAdd(res, snapshot.payload);
          if (!line) {
            closeAndClear();
            return;
          }
          syncFromLine(line, res.cart.currency);
        } finally {
          setBusy(false);
        }
      },
      [busy, closeAndClear, patchLine, snapshot, syncFromLine]
    );

    const amountMinor = snapshot
      ? snapshot.lineAmountMinor ?? (snapshot.unitPriceMinor ?? 0) * snapshot.quantity
      : 0;
    const currency = snapshot?.currency || 'CZK';

    return (
      <>
        <ExpoBottomSheet ref={setRef} onClose={onCloseAndClear} showDragIndicator>
          {snapshot ? (
            <SheetContent className="w-full gap-0 self-stretch bg-light-primary px-global pb-4 pt-2 dark:bg-dark-primary">
              <View className="w-full self-stretch">
                <ThemedText className="mb-3 text-base font-bold text-light-text dark:text-dark-text">
                  {t('shopCartAddedToCartTitle')}
                </ThemedText>

                <View className="flex-row items-start gap-3">
                  <View
                    className="overflow-hidden rounded-xl bg-black"
                    style={{ width: THUMB, height: THUMB }}>
                    {snapshot.imageUrl ? (
                      <Image
                        source={{ uri: snapshot.imageUrl }}
                        style={{ width: THUMB, height: THUMB }}
                        contentFit="cover"
                        accessibilityIgnoresInvertColors
                      />
                    ) : null}
                  </View>
                  <View className="min-w-0 flex-1">
                    <ThemedText
                      className="font-semibold text-light-text dark:text-dark-text"
                      numberOfLines={2}>
                      {snapshot.label}
                    </ThemedText>
                    <ThemedText
                      className="mt-1 text-base font-bold text-light-text dark:text-dark-text"
                      style={{ fontVariant: ['tabular-nums'] }}>
                      {formatPriceMinor(amountMinor, currency, locale)}
                    </ThemedText>
                    <ShopCartLineQuantity
                      quantity={snapshot.quantity}
                      busy={busy}
                      isVoucher={snapshot.isVoucher}
                      onIncrement={() => void patchQuantity(snapshot.quantity + 1)}
                      onDecrement={() => void patchQuantity(snapshot.quantity - 1)}
                      onMinusAtOne={() => lineActionsRef.current?.show()}
                    />
                  </View>
                </View>

                <ShopAddedToCartDrawerFooter
                  onContinueToCart={() => {
                    hide();
                    navigateToShopCartWithReturn(pathname || '/eshop');
                  }}
                />
              </View>
            </SheetContent>
          ) : null}
        </ExpoBottomSheet>
        <ShopCartLineActionsSheet ref={lineActionsRef} onRemove={() => void removeLine()} />
      </>
    );
  }
);

export default ShopProductAddedToCartDrawer;