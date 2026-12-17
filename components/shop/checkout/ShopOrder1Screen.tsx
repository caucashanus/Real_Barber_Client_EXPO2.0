/**
 * Checkout **Order 1** — web `/eshop/Order1` (`ShopCartView`).
 */
import { formatPriceMinor } from '@real-barber/domain';
import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { Button } from '@/components/Button';
import ShopCartLineRow from '@/components/shop/cart/ShopCartLineRow';
import ShopCheckoutStickyBar from '@/components/shop/checkout/ShopCheckoutStickyBar';
import SiteLoadingState from '@/components/SiteLoadingState';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import { useAuth } from '@/contexts/AuthContext';
import useThemeColors from '@/contexts/ThemeColors';
import { useShopCheckoutScrollBottomPad } from '@/hooks/useShopCheckoutScrollPadding';
import { useShopCart, useShopCartActions } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { navigateShopOrderContinue } from '@/utils/shopOrderFlowNav';
import { navigateShopOrder1Back } from '@/utils/shopCartReturnHref';

/** Order 1 — v HomeTabs shellu (`/shop-checkout/cart`), parita web Order1. */
export default function ShopOrder1Screen() {
  const { apiToken } = useAuth();
  const scrollBottom = useShopCheckoutScrollBottomPad();
  const { cart, loading, refresh } = useShopCart();
  const { patchLine, deleteLine } = useShopCartActions();
  const colors = useThemeColors();
  const { t, locale } = useTranslation();
  const [lineBusyId, setLineBusyId] = useState<string | null>(null);
  const [clearBusy, setClearBusy] = useState(false);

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

  const confirmClearCart = useCallback(() => {
    Alert.alert(t('shopCartClearConfirmMessage'), undefined, [
      { text: t('shopCartClearConfirmNo'), style: 'cancel' },
      {
        text: t('shopCartClearConfirmYes'),
        style: 'destructive',
        onPress: () => void clearCart(),
      },
    ]);
  }, [clearCart, t]);

  if (!apiToken) {
    return (
      <View className="flex-1 items-center justify-center bg-light-primary p-global dark:bg-dark-primary">
        <ThemedText>{t('shopLoginRequired')}</ThemedText>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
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
          <Button
            title={t('shopCartStartShopping')}
            variant="ghost"
            size="medium"
            onPress={() => void navigateShopOrder1Back()}
            className="px-6 py-4"
            style={{ backgroundColor: colors.text, minHeight: 44 }}
            textClassName={`font-medium ${colors.isDark ? 'text-[#0f0f0f]' : 'text-white'}`}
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
              <Pressable
                accessibilityRole="button"
                disabled={cartBusy}
                onPress={confirmClearCart}
                className={`shrink-0 py-1 active:opacity-70 ${cartBusy ? 'opacity-50' : ''}`}>
                <ThemedText className="text-sm font-semibold text-light-text dark:text-dark-text">
                  {t('shopCartClear')}
                </ThemedText>
              </Pressable>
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
                minusAtOneUi="popover"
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

    </View>
  );
}