import React, { useCallback, useState } from 'react';
import { View } from 'react-native';

import AppButton from '@/components/AppButton';
import ThemedText from '@/components/ThemedText';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCatalogAddToCart } from '@/hooks/useShopCatalogAddToCart';
import { useShopCart } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { shopApiErrorTranslationKey } from '@/utils/shopApiError';
import { isProductInShopCart } from '@/utils/shopCatalogAddToCart';

type Props = {
  productId: string;
  hasVariants?: boolean;
};

export default function ShopProductListAddToCartButton({ productId, hasVariants }: Props) {
  const { apiToken } = useAuth();
  const { cart } = useShopCart();
  const { addFromCatalog } = useShopCatalogAddToCart();
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inCart = isProductInShopCart(cart, productId);

  const onPress = useCallback(async () => {
    if (!apiToken || inCart || busy) return;
    setBusy(true);
    setError(null);
    try {
      await addFromCatalog({ productId, hasVariants });
    } catch (e) {
      setError(t(shopApiErrorTranslationKey(e)));
    } finally {
      setBusy(false);
    }
  }, [addFromCatalog, apiToken, busy, hasVariants, inCart, productId, t]);

  if (!apiToken) return null;

  if (inCart) {
    return (
      <ThemedText className="text-center text-sm font-medium text-light-subtext dark:text-dark-subtext">
        {t('shopCartAddedToCart')}
      </ThemedText>
    );
  }

  return (
    <View className="w-full gap-1">
      <AppButton
        variant="outline"
        size="sm"
        fullWidth
        iconStart="ShoppingCart"
        title={busy ? t('shopCartAdding') : t('shopAddToCart')}
        loading={busy}
        disabled={busy}
        onPress={() => void onPress()}
      />
      {error ? (
        <ThemedText className="text-center text-xs text-red-500 dark:text-red-400">{error}</ThemedText>
      ) : null}
    </View>
  );
}