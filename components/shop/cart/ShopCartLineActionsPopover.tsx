import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { InteractionManager, Modal, Pressable, useWindowDimensions, View } from 'react-native';
import type { ActionSheetRef } from 'react-native-actions-sheet';

import { addFavorite, deleteFavorite, getFavorites } from '@/api/favorites';
import { CrmHttpError } from '@/api/http';
import ActionSheetThemed from '@/components/ActionSheetThemed';
import { Button } from '@/components/Button';
import Icon from '@/components/Icon';
import SurfaceCard from '@/components/layout/SurfaceCard';
import SheetNavRow from '@/components/shared/SheetNavRow';
import ThemedText from '@/components/ThemedText';
import { LOGIN_PATH } from '@/constants/authRoutes';
import { useAuth } from '@/contexts/AuthContext';
import { useFavoritesSync } from '@/contexts/FavoritesSyncContext';
import { useShopCrm } from '@/contexts/ShopCrmContext';
import { useThemeColors } from '@/contexts/ThemeColors';
import { useShopCartActions } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { addShopProductIdToCart } from '@/utils/shop/addShopProductIdToCart';
import { normalizeShopProductIdRef } from '@/utils/shop/shopOrderLineProductId';
import {
  markFavoriteFeedbackSheetClosed,
  shouldShowFavoriteFeedbackSheet,
} from '@/utils/favoriteFeedbackSheetCooldown';
import { shopProductPdpHref } from '@/utils/shopCatalogAddToCart';

const POPOVER_WIDTH_ORDER = 304;
const POPOVER_WIDTH_CART = 224;
const POPOVER_GAP = 6;
const SCREEN_EDGE = 12;

function runAfterPopoverDismissed(task: () => void) {
  const schedule = InteractionManager.runAfterInteractions;
  if (typeof schedule === 'function') {
    schedule(task);
    return;
  }
  queueMicrotask(task);
}

type AnchorRect = { x: number; y: number; width: number; height: number };

type CartProps = {
  variant?: 'cart';
  productId: string;
  productTitle: string;
  disabled?: boolean;
  onRemove: () => void;
};

type OrderProps = {
  variant: 'order';
  productId: string | null;
  productTitle: string;
  disabled?: boolean;
  reviewHref?: string | null;
  hasExistingReview?: boolean;
};

type Props = CartProps | OrderProps;

export default function ShopCartLineActionsPopover(props: Props) {
  const { t } = useTranslation();
  const { apiToken } = useAuth();
  const crm = useShopCrm();
  const { addLine, refresh } = useShopCartActions();
  const { favoritesVersion, notifyFavoritesChanged } = useFavoritesSync();
  const colors = useThemeColors();
  const { width: windowWidth } = useWindowDimensions();
  const anchorRef = useRef<View>(null);
  const feedbackSheetRef = useRef<ActionSheetRef>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const [popoverSize, setPopoverSize] = useState({ width: 0, height: 0 });
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState<string | null>(null);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);

  const isOrder = props.variant === 'order';
  const busy = props.disabled ?? false;
  const productTitle = props.productTitle;
  const productId =
    normalizeShopProductIdRef(
      isOrder ? props.productId : props.productId
    ) ?? '';
  const hasProduct = Boolean(productId);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!apiToken || !hasProduct) {
      setIsFavorite(false);
      setFavoriteId(null);
      return;
    }
    let cancelled = false;
    getFavorites(apiToken, { entityType: 'product' })
      .then((list) => {
        if (cancelled) return;
        const found = list.find((f) => f.entityId === productId);
        setIsFavorite(Boolean(found));
        setFavoriteId(found?.id ?? null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [apiToken, productId, hasProduct, favoritesVersion]);

  const openMenu = useCallback(() => {
    if (busy || (!isOrder && (favoriteBusy || cartBusy))) return;
    anchorRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setOpen(true);
    });
  }, [busy, cartBusy, favoriteBusy, isOrder]);

  const popoverMinWidth = isOrder ? POPOVER_WIDTH_ORDER : POPOVER_WIDTH_CART;
  const popoverWidth = Math.max(
    popoverSize.width > 0 ? popoverSize.width : popoverMinWidth,
    popoverMinWidth
  );

  const popoverLeft = (() => {
    if (!anchor) return SCREEN_EDGE;
    const preferred = anchor.x + anchor.width - popoverWidth;
    const maxLeft = windowWidth - popoverWidth - SCREEN_EDGE;
    return Math.min(Math.max(SCREEN_EDGE, preferred), Math.max(SCREEN_EDGE, maxLeft));
  })();

  const popoverTop = anchor ? anchor.y + anchor.height + POPOVER_GAP : 0;

  const maybeShowFavoriteFeedback = async () => {
    const allowed = await shouldShowFavoriteFeedbackSheet('add');
    if (!allowed) return;
    feedbackSheetRef.current?.show();
  };

  const handleFeedbackSheetClose = () => {
    void markFavoriteFeedbackSheetClosed('add');
  };

  const runFavoriteToggleInBackground = async () => {
    if (!apiToken || !hasProduct) return;
    const wasFavorite = isFavorite;
    try {
      if (wasFavorite && favoriteId) {
        await deleteFavorite(apiToken, favoriteId);
        setIsFavorite(false);
        setFavoriteId(null);
      } else {
        try {
          await addFavorite(apiToken, {
            entityType: 'product',
            entityId: productId,
            title: productTitle,
          });
        } catch (err) {
          if (!(err instanceof CrmHttpError && err.status === 409)) throw err;
        }
        setIsFavorite(true);
        if (!wasFavorite) await maybeShowFavoriteFeedback();
      }
      notifyFavoritesChanged();
    } catch {
      // ignore — menu already closed
    }
  };

  /** Detail objednávky: jen API + stav, bez sheetu „Přidáno do oblíbených“. */
  const runOrderFavoriteInBackground = async () => {
    if (!apiToken || !hasProduct) return;
    const wasFavorite = isFavorite;
    const favId = favoriteId;
    try {
      if (wasFavorite && favId) {
        await deleteFavorite(apiToken, favId);
        setIsFavorite(false);
        setFavoriteId(null);
      } else {
        try {
          await addFavorite(apiToken, {
            entityType: 'product',
            entityId: productId,
            title: productTitle,
          });
        } catch (err) {
          if (!(err instanceof CrmHttpError && err.status === 409)) throw err;
        }
        setIsFavorite(true);
      }
      notifyFavoritesChanged();
    } catch {
      // ignore
    }
  };

  const handleOrderFavoritePress = () => {
    if (busy || !hasProduct) return;
    close();
    if (!apiToken) {
      router.push(LOGIN_PATH as never);
      return;
    }
    runAfterPopoverDismissed(() => {
      void runOrderFavoriteInBackground();
    });
  };

  const handleFavoriteToggle = async () => {
    if (favoriteBusy || busy || !hasProduct) return;
    if (!apiToken) {
      close();
      router.push(LOGIN_PATH as never);
      return;
    }
    setFavoriteBusy(true);
    try {
      await runFavoriteToggleInBackground();
      close();
    } catch {
      close();
    } finally {
      setFavoriteBusy(false);
    }
  };

  const runAddToCartInBackground = async () => {
    if (!apiToken || !hasProduct) return;
    try {
      await addShopProductIdToCart(productId, crm.shop, { addLine, refresh });
    } catch {
      // ignore
    }
  };

  const handleOrderAddToCartPress = () => {
    if (busy || !hasProduct) return;
    close();
    if (!apiToken) {
      router.push(LOGIN_PATH as never);
      return;
    }
    runAfterPopoverDismissed(() => {
      void runAddToCartInBackground();
    });
  };

  const handleAddToCart = async () => {
    if (!hasProduct) return;
    if (!apiToken) {
      close();
      router.push(LOGIN_PATH as never);
      return;
    }
    if (cartBusy || favoriteBusy) return;
    setCartBusy(true);
    try {
      await runAddToCartInBackground();
      close();
    } catch {
      close();
    } finally {
      setCartBusy(false);
    }
  };

  const handleOrderViewProductPress = () => {
    if (busy || !hasProduct) return;
    close();
    const href = shopProductPdpHref(productId);
    runAfterPopoverDismissed(() => {
      router.push(href as never);
    });
  };

  const handleOrderReviewPress = () => {
    if (!isOrder || !props.reviewHref) return;
    close();
    const href = props.reviewHref;
    runAfterPopoverDismissed(() => {
      router.push(href as never);
    });
  };

  const actionBusy = busy || (!isOrder && (favoriteBusy || cartBusy));
  const showReviewAction = isOrder && Boolean(props.reviewHref);
  const cartShowRemove = !isOrder;

  const hasMenuActions =
    isOrder ||
    cartShowRemove ||
    !isFavorite ||
    (hasProduct && isFavorite);

  const favoriteLabel = isFavorite
    ? t('shopCartLineActionRemoveFavorite')
    : t('shopCartLineActionAddFavorite');

  const favoriteMenuIcon = (
    <Icon
      name="Heart"
      size={16}
      strokeWidth={1.5}
      fill={isFavorite ? colors.highlight : 'none'}
      color={isFavorite ? colors.highlight : colors.icon}
      className={isFavorite ? undefined : 'opacity-80'}
    />
  );

  return (
    <View collapsable={false} pointerEvents="box-none" className="shrink-0">
      <View ref={anchorRef} collapsable={false} className="-mr-1 h-8 w-8 shrink-0">
        {(isOrder || hasMenuActions) ? (
          <Pressable
            onPress={openMenu}
            disabled={actionBusy}
            accessibilityRole="button"
            accessibilityLabel={t('shopCartLineMenuA11y')}
            accessibilityState={{ expanded: open, disabled: actionBusy }}
            className="h-8 w-8 items-center justify-center rounded-full active:bg-light-secondary/80 disabled:opacity-40 dark:active:bg-dark-secondary/80">
            <Icon name="Ellipsis" size={20} className="opacity-70" />
          </Pressable>
        ) : null}
      </View>

      <Modal visible={open} transparent animationType="none" onRequestClose={close}>
        <Pressable
          className="flex-1"
          onPress={close}
          accessibilityLabel={t('shopCartLineMenuA11y')}>
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              top: popoverTop,
              left: popoverLeft,
              width: Math.min(popoverWidth, windowWidth - SCREEN_EDGE * 2),
            }}>
            <Pressable onPress={(event) => event.stopPropagation()}>
              <View
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  setPopoverSize((prev) =>
                    prev.width === width && prev.height === height ? prev : { width, height }
                  );
                }}>
                <SurfaceCard rounded="2xl" className="py-1">
                  {isOrder ? (
                    <View>
                      {showReviewAction ? (
                        <SheetNavRow
                          suppressPressHighlight
                          label={
                            props.hasExistingReview
                              ? t('shopOrderDetailLineMenuEditReview')
                              : t('shopOrderDetailLineMenuWriteReview')
                          }
                          icon={
                            <Icon name="Star" size={16} strokeWidth={1.5} className="opacity-80" />
                          }
                          onPress={handleOrderReviewPress}
                        />
                      ) : null}
                      <SheetNavRow
                        suppressPressHighlight
                        label={t('shopCartAdd')}
                        icon={
                          <Icon
                            name="ShoppingCart"
                            size={16}
                            strokeWidth={1.5}
                            className="opacity-80"
                          />
                        }
                        onPress={handleOrderAddToCartPress}
                      />
                      <SheetNavRow
                        suppressPressHighlight
                        label={favoriteLabel}
                        icon={favoriteMenuIcon}
                        onPress={handleOrderFavoritePress}
                      />
                      <SheetNavRow
                        suppressPressHighlight
                        label={t('shopOrderDetailLineMenuViewProduct')}
                        icon={
                          <Icon name="Package" size={16} strokeWidth={1.5} className="opacity-80" />
                        }
                        onPress={handleOrderViewProductPress}
                      />
                    </View>
                  ) : (
                    <View>
                      <SheetNavRow
                        label={t('shopCartLineActionRemove')}
                        icon={
                          <Icon name="Trash2" size={16} strokeWidth={1.5} className="opacity-80" />
                        }
                        onPress={() => {
                          close();
                          props.onRemove?.();
                        }}
                      />
                      <SheetNavRow
                        label={favoriteLabel}
                        icon={favoriteMenuIcon}
                        onPress={() => void handleFavoriteToggle()}
                      />
                    </View>
                  )}
                </SurfaceCard>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {!isOrder ? (
        <ActionSheetThemed ref={feedbackSheetRef} gestureEnabled onClose={handleFeedbackSheetClose}>
          <View className="p-4 pb-6">
            <ThemedText className="mb-1 mt-4 text-left text-lg font-bold">
              {t('favoritesSheetTitleAdded')}
            </ThemedText>
            <ThemedText className="mb-6 text-left">
              {productTitle} {t('favoritesSheetMessageAdded')}
            </ThemedText>
            <View className="w-full flex-col gap-3">
              <Button
                title={t('favoritesSheetViewFavourites')}
                className="w-full"
                onPress={() => {
                  feedbackSheetRef.current?.hide();
                  router.push('/favorites');
                }}
              />
              <Button
                title={t('favoritesSheetContinueBrowsing')}
                variant="outline"
                className="w-full"
                onPress={() => feedbackSheetRef.current?.hide()}
              />
            </View>
          </View>
        </ActionSheetThemed>
      ) : null}
    </View>
  );
}