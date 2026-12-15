import React from 'react';
import { View } from 'react-native';

import Favorite from '@/components/Favorite';
import ProfileActionsMenu from '@/components/profile/ProfileActionsMenu';
import type { TranslationKey } from '@/locales';

type Props = {
  productId: string;
  productName: string;
  shareUrl: string;
  onScrollToReviews: () => void;
  onAddToCart: () => void;
  t: (key: TranslationKey) => string;
};

/** Stejné ⋮ + oblíbené jako `BarberProfileHeaderActions`. */
export default function ShopProductProfileHeaderActions({
  productId,
  productName,
  shareUrl,
  onScrollToReviews,
  onAddToCart,
  t,
}: Props) {
  return (
    <View className="shrink-0 flex-row items-center gap-1">
      <Favorite
        entityType="product"
        entityId={productId}
        title={productName}
        size={22}
      />
      <ProfileActionsMenu
        mode="product"
        displayName={productName}
        shareUrl={shareUrl}
        shareTitle={productName}
        shareEmailSubject={productName}
        shareEmailBody={shareUrl}
        onScrollToReviews={onScrollToReviews}
        onAddToCart={onAddToCart}
        t={t}
      />
    </View>
  );
}