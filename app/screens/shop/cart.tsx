/**
 * Checkout **Order 1** — web `/eshop/Order1` (`ShopCartView`).
 */
import { formatPriceMinor } from '@real-barber/domain';
import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import type { ActionSheetRef } from 'react-native-actions-sheet';

import AppButton from '@/components/AppButton';
import ConfirmationModal from '@/components/ConfirmationModal';
import Header from '@/components/Header';
import ShopCartLineActionsSheet from '@/components/shop/cart/ShopCartLineActionsSheet';
import ShopCartLineRow from '@/components/shop/cart/ShopCartLineRow';
import ShopCheckoutStickyBar from '@/components/shop/checkout/ShopCheckoutStickyBar';
import SiteLoadingState from '@/components/SiteLoadingState';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCheckoutScrollBottomPad } from '@/hooks/useShopCheckoutScrollPadding';
import { useShopCart, useShopCartActions } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { navigateShopOrderContinue } from '@/utils/shopOrderFlowNav';
import { navigateShopOrder1Back } from '@/utils/shopCartReturnHref';

export default function ShopCartScreen() {
  const { apiToken } = useAuth();
  const scrollBottom = useShopCheckoutScrollBottomPad();
  const { cart, loading, refresh } = useShopCart();
  const { patchLine, deleteLine } = useShopCartActions();
  const { t, locale } = useTranslation();
  const [lineBusyId, setLineBusyId] = useState<string | null>(null);
  const [clearBusy, setClearBusy] = useState(false);
  const clearSheetRef = useRef<ActionSheetRef>(null);
  const lineActionsRef = useRef<ActionSheetRef>(null);
  const pendingRemoveLineRef = useRef<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      void refresh({ force: true });
    }, [refresh])
  );

  const currency = cart?.currency ?? 'CZK';
  const lines = cart?.lines ?? [];
  const cartBusy = Boolean(lineBusyId) || clearBusy;

  const mutateLine = useCallback(async (lineId: string, fn: () => Promise<unknown>) => {
    setLineBusyId(lineId);
    try {
      await fn();
    } finally {
      setLineBusyId(null);
    }
  }, []);

  const clearCart = useCallback(async () => {
    if (!lines.length) return;
    setClearBusy(true);
    try {
      for (const line of lines) {
        await deleteLine(line.id);
      }
    } finally {
      setClearBusy(false);
    }
  }, [deleteLine, lines]);

  if (!apiToken) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        <Header title="" showBackButton />
        <View className="flex-1 items-center justify-center p-global">
          <ThemedText>{t('shopLoginRequired')}</ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      <Header title="" showBackButton={false} />

      {loading && !cart ? (
        <View className="flex-1 items-center justify-center p-global">
          <SiteLoadingState />
          <ThemedText className="mt-4 text-sm text-light-subtext dark:text-dark-subtext">
            {t('shopCartLoading')}
          </ThemedText>
        </View>
      ) : lines.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-4 px-global">
          <Image
            source={require('@/assets/img/home-tabs/products.png')}
            style={{ width: 72, height: 72 }}
            contentFit="contain"
            accessibilityIgnoresInvertColors
          />
          <ThemedText className="text-center text-xl font-bold text-light-text dark:text-dark-text">
            {t('shopCartEmptyTitle')}
          </ThemedText>
          <AppButton
            title={t('shopCartStartShopping')}
            variant="secondary"
            onPress={() => void navigateShopOrder1Back()}
          />
        </View>
      ) : (
        <>
          <ThemeScroller
            className="px-global pt-2"
            contentContainerStyle={{ paddingBottom: scrollBottom }}>
            <View className="mb-4 flex-row items-start justify-between gap-3">
              <ThemedText className="flex-1 text-xl font-bold text-light-text dark:text-dark-text">
                {t('shopCartContentTitle')}
              </ThemedText>
              <AppButton
                title={t('shopCartClear')}
                variant="ghost"
                size="sm"
                disabled={cartBusy}
                onPress={() => clearSheetRef.current?.show()}
                className="shrink-0"
              />
            </View>

            {lines.map((line) => (
              <ShopCartLineRow
                key={line.id}
                line={line}
                currency={currency}
                locale={locale}
                busy={lineBusyId === line.id}
                onPatchQty={(qty) =>
                  void mutateLine(line.id, () => patchLine(line.id, Math.max(1, qty)))
                }
                onMinusAtOne={() => {
                  pendingRemoveLineRef.current = line.id;
                  lineActionsRef.current?.show();
                }}
                onRemoveLine={() => void mutateLine(line.id, () => deleteLine(line.id))}
              />
            ))}

            {cart ? (
              <View className="mt-4 border-t border-light-secondary pt-4 dark:border-dark-secondary">
                <View className="flex-row items-center justify-between">
                  <ThemedText className="text-lg font-bold">{t('shopCartGrandTotal')}</ThemedText>
                  <ThemedText
                    className="text-lg font-bold"
                    style={{ fontVariant: ['tabular-nums'] }}>
                    {formatPriceMinor(cart.subtotalMinor, currency, locale)}
                  </ThemedText>
                </View>
              </View>
            ) : null}
          </ThemeScroller>

          <ShopCheckoutStickyBar
            backLabel={`← ${t('shopOrder1Back')}`}
            onBack={() => void navigateShopOrder1Back()}
            primaryTitle={t('shopCheckoutContinue')}
            onPrimary={() => navigateShopOrderContinue(cart)}
            primaryDisabled={cartBusy}
          />
        </>
      )}

      <ConfirmationModal
        actionSheetRef={clearSheetRef}
        title={t('shopCartClearConfirmTitle')}
        message={t('shopCartClearConfirmMessage')}
        confirmText={t('shopCartClearConfirmYes')}
        cancelText={t('shopCartClearConfirmNo')}
        onConfirm={() => {
          clearSheetRef.current?.hide();
          void clearCart();
        }}
        onCancel={() => clearSheetRef.current?.hide()}
      />

      <ShopCartLineActionsSheet
        ref={lineActionsRef}
        onRemove={() => {
          const id = pendingRemoveLineRef.current;
          pendingRemoveLineRef.current = null;
          if (id) void mutateLine(id, () => deleteLine(id));
        }}
      />
    </View>
  );
}