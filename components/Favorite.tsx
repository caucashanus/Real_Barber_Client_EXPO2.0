import { router } from 'expo-router';
import React, { useState, useRef, useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { ActionSheetRef } from 'react-native-actions-sheet';

import ActionSheetThemed from './ActionSheetThemed';
import { Button } from './Button';
import Icon from './Icon';
import ThemedText from './ThemedText';

import {
  getFavorites,
  addFavorite,
  deleteFavorite,
  type FavoriteEntityType,
} from '@/api/favorites';
import { useAuth } from '@/contexts/AuthContext';
import { useFavoritesSync } from '@/contexts/FavoritesSyncContext';
import { useThemeColors } from '@/contexts/ThemeColors';
import { useTranslation } from '@/hooks/useTranslation';
import {
  markFavoriteFeedbackSheetClosed,
  shouldShowFavoriteFeedbackSheet,
  type FavoriteFeedbackSheetKind,
} from '@/utils/favoriteFeedbackSheetCooldown';

interface FavoriteProps {
  initialState?: boolean;
  size?: number;
  className?: string;
  productName?: string;
  isWhite?: boolean;
  variant?: 'icon' | 'pill';
  onToggle?: (isFavorite: boolean) => void;
  /** When set, syncs with API: load state from GET favorites, add/remove via POST/DELETE */
  entityType?: FavoriteEntityType;
  entityId?: string;
  /** When false, skip the add/remove action sheet (e.g. on the favorites list). */
  showToggleSheet?: boolean;
  title?: string;
  /** Nested feedback sheet above parent action sheet (nearest drawer). */
  nestedSheets?: boolean;
  /** Výška pill varianty — zarovnání s vedlejším CTA. */
  pillMinHeight?: number;
}

const Favorite: React.FC<FavoriteProps> = ({
  initialState = false,
  size = 24,
  className = '',
  productName = 'Product',
  onToggle,
  isWhite = false,
  variant = 'icon',
  entityType,
  entityId,
  title,
  showToggleSheet = true,
  nestedSheets = false,
  pillMinHeight = 44,
}) => {
  const { apiToken } = useAuth();
  const { t } = useTranslation();
  const { favoritesVersion, notifyFavoritesChanged } = useFavoritesSync();
  const [isFavorite, setIsFavorite] = useState(initialState);
  const [favoriteId, setFavoriteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const actionSheetRef = useRef<ActionSheetRef>(null);
  const pendingFeedbackSheetKindRef = useRef<FavoriteFeedbackSheetKind | null>(null);
  const colors = useThemeColors();

  const displayTitle = title ?? productName;
  const useApi = Boolean(apiToken && entityType && entityId);

  useEffect(() => {
    if (!useApi || !apiToken || !entityType || !entityId) return;
    let cancelled = false;
    getFavorites(apiToken, { entityType })
      .then((list) => {
        if (cancelled) return;
        const found = list.find((f) => f.entityId === entityId);
        if (found) {
          setIsFavorite(true);
          setFavoriteId(found.id);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [useApi, apiToken, entityType, entityId, favoritesVersion]);

  const maybeShowFeedbackSheet = async (added: boolean) => {
    if (!showToggleSheet) return;
    const kind: FavoriteFeedbackSheetKind = added ? 'add' : 'remove';
    const allowed = await shouldShowFavoriteFeedbackSheet(kind);
    if (!allowed) return;
    pendingFeedbackSheetKindRef.current = kind;
    actionSheetRef.current?.show();
  };

  const handleFeedbackSheetClose = () => {
    const kind = pendingFeedbackSheetKindRef.current;
    pendingFeedbackSheetKindRef.current = null;
    if (!kind) return;
    void markFavoriteFeedbackSheetClosed(kind);
  };

  const handleToggle = async () => {
    if (entityType && entityId && !apiToken) {
      router.push('/screens/login');
      return;
    }

    const newState = !isFavorite;
    if (useApi && apiToken) {
      setLoading(true);
      try {
        if (newState) {
          const created = await addFavorite(apiToken, {
            entityType: entityType!,
            entityId: entityId!,
            title: displayTitle || undefined,
          });
          setFavoriteId(created.id);
          setIsFavorite(true);
          notifyFavoritesChanged();
          await maybeShowFeedbackSheet(true);
        } else {
          if (favoriteId) {
            await deleteFavorite(apiToken, favoriteId);
            setFavoriteId(null);
          }
          setIsFavorite(false);
          notifyFavoritesChanged();
          await maybeShowFeedbackSheet(false);
        }
        onToggle?.(newState);
      } catch {
        // keep previous state on error
      } finally {
        setLoading(false);
      }
    } else {
      setIsFavorite(newState);
      await maybeShowFeedbackSheet(newState);
      onToggle?.(newState);
    }
  };

  const handleViewFavorites = () => {
    actionSheetRef.current?.hide();
    router.push('/favorites');
  };

  const heartIcon = isWhite ? (
    <Icon
      name="Heart"
      size={size}
      fill={isFavorite ? colors.highlight : 'rgba(0,0,0,0.3)'}
      color={isFavorite ? colors.highlight : 'white'}
      strokeWidth={1.8}
    />
  ) : (
    <Icon
      name="Heart"
      size={size}
      fill={isFavorite ? colors.highlight : 'none'}
      color={isFavorite ? colors.highlight : colors.icon}
      strokeWidth={1.8}
    />
  );

  const pillLabel = isFavorite ? t('favoritesTitle') : t('favoriteAddPill');

  return (
    <View className={variant === 'pill' ? className : undefined}>
      {variant === 'pill' ? (
        <Pressable
          onPress={handleToggle}
          disabled={loading}
          accessibilityRole="button"
          accessibilityState={{ selected: isFavorite }}
          className="flex-row items-center justify-center rounded-lg border border-light-secondary bg-light-surface px-4 dark:border-dark-secondary dark:bg-dark-secondary"
          style={{ minHeight: pillMinHeight, height: pillMinHeight }}>
          <ThemedText
            className="text-base font-semibold leading-5"
            style={isFavorite ? { color: colors.highlight } : undefined}>
            {pillLabel}
          </ThemedText>
          <View className="ml-2 justify-center">{heartIcon}</View>
        </Pressable>
      ) : (
        <Pressable onPress={handleToggle} disabled={loading} className={className}>
          {heartIcon}
        </Pressable>
      )}

      <ActionSheetThemed
        ref={actionSheetRef}
        gestureEnabled
        onClose={handleFeedbackSheetClose}
        isModal={!nestedSheets}
        zIndex={nestedSheets ? 10000 : undefined}>
        <View className="p-4 pb-6">
          <ThemedText className="mb-1 mt-4 text-left text-lg font-bold">
            {isFavorite ? t('favoritesSheetTitleAdded') : t('favoritesSheetTitleRemoved')}
          </ThemedText>

          <ThemedText className="mb-6 text-left">
            {isFavorite
              ? `${displayTitle} ${t('favoritesSheetMessageAdded')}`
              : `${displayTitle} ${t('favoritesSheetMessageRemoved')}`}
          </ThemedText>

          <View className="w-full flex-col gap-3">
            {isFavorite && (
              <Button
                title={t('favoritesSheetViewFavourites')}
                className="w-full"
                onPress={handleViewFavorites}
              />
            )}

            <Button
              title={t('favoritesSheetContinueBrowsing')}
              variant="outline"
              className="w-full"
              onPress={() => actionSheetRef.current?.hide()}
            />
          </View>
        </View>
      </ActionSheetThemed>
    </View>
  );
};

export default Favorite;
