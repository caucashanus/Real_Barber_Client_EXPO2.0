import React from 'react';
import { View } from 'react-native';

import { Chip } from '@/components/Chip';
import Section from '@/components/layout/Section';
import ThemedText from '@/components/ThemedText';
import { formatPriceMinor } from '@real-barber/domain';
import { useTranslation } from '@/hooks/useTranslation';
import type { ShopProductVariant } from '@/utils/shopProductDetail';
import { readShopProductCurrency } from '@/utils/shopProductDetail';
import type { ShopProductDetail } from '@real-barber/crm-client';

type Props = {
  product: ShopProductDetail;
  variants: ShopProductVariant[];
  hasVariants: boolean;
  selectedVariantId: string | null;
  onSelectVariant: (id: string) => void;
  canPurchase: boolean;
};

export default function ShopProductDetailPurchaseFields({
  product,
  variants,
  hasVariants,
  selectedVariantId,
  onSelectVariant,
  canPurchase,
}: Props) {
  const { t, locale } = useTranslation();
  const currency = readShopProductCurrency(product);

  return (
    <View className="mt-6 gap-4">
      {hasVariants ? (
        <Section title={t('shopVariantsTitle')} titleSize="md">
          <View className="mt-2 flex-row flex-wrap gap-2">
            {variants.map((variant) => {
              const price =
                variant.priceMinor != null
                  ? formatPriceMinor(variant.priceMinor, currency, locale)
                  : '';
              const label = price ? `${variant.name} · ${price}` : variant.name;
              return (
                <Chip
                  key={variant.id}
                  label={label}
                  isSelected={selectedVariantId === variant.id}
                  onPress={variant.inStock ? () => onSelectVariant(variant.id) : undefined}
                  selectable={variant.inStock}
                />
              );
            })}
          </View>
        </Section>
      ) : null}
      {!canPurchase ? (
        <ThemedText className="text-sm font-medium text-light-subtext dark:text-dark-subtext">
          {t('shopDetailSoldOut')}
        </ThemedText>
      ) : null}
    </View>
  );
}