import type { ShopProductDetail } from '@real-barber/crm-client';
import React, { useMemo, useRef } from 'react';
import { Pressable, View } from 'react-native';

import ShopPickupHeroLine from '@/components/shop/detail/ShopPickupHeroLine';
import ShopProductStockFulfillmentDrawer, {
  type ShopProductStockFulfillmentDrawerHandle,
  type StockFulfillmentDrawerSection,
} from '@/components/shop/detail/ShopProductStockFulfillmentDrawer';
import ShopRbMark from '@/components/shop/detail/ShopRbMark';
import ShopStockFulfillmentRow from '@/components/shop/detail/ShopStockFulfillmentRow';
import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';
import {
  merchAvailability,
  merchTotalMixedStockCount,
} from '@/utils/shopMerchAvailability';
import {
  primaryShopBranchPickupLine,
  shopBranchPickupLinesFromAvailability,
} from '@/utils/shop/shopBranchPickupLines';
import {
  shopHomeDeliveryDayLabel,
  shopHomeDeliveryEstimateDate,
} from '@/utils/shop/shopHomeDeliveryEstimate';
import { isShopMerchProduct } from '@/utils/shopProductUi';

type Props = {
  product: ShopProductDetail;
  selectedVariantId: string | null;
};

export default function ShopProductDetailStockSection({ product, selectedVariantId }: Props) {
  const { t, locale } = useTranslation();
  const drawerRef = useRef<ShopProductStockFulfillmentDrawerHandle>(null);

  const centralWarehouseLabel = t('warehouseDisplayCentral');

  const availability = useMemo(
    () => merchAvailability(product, selectedVariantId, centralWarehouseLabel),
    [product, selectedVariantId, centralWarehouseLabel]
  );

  const mixedCount = availability ? merchTotalMixedStockCount(availability) : 0;

  const branchPickupLines = useMemo(() => {
    if (!availability) return [];
    return shopBranchPickupLinesFromAvailability(availability, locale, {
      today: t('shopDetailPickupToday'),
      tomorrow: t('shopDetailPickupTomorrow'),
    });
  }, [availability, locale, t]);

  const primaryPickupLine = primaryShopBranchPickupLine(branchPickupLines);
  const hasBranchPickup = branchPickupLines.length > 0;
  const mainWarehouseStock = (availability?.shippableQty ?? 0) > 0;
  const showPickupRow = hasBranchPickup || Boolean(availability?.shippable);
  const homeDeliveryDate = shopHomeDeliveryDayLabel(shopHomeDeliveryEstimateDate(), locale);

  const openDrawer = (section: StockFulfillmentDrawerSection) => {
    drawerRef.current?.open(section);
  };

  if (!isShopMerchProduct(product) || !availability || mixedCount <= 0) {
    return null;
  }

  const headingAria = t('shopDetailStockSectionHeadingAria');
  const countLabel = t('shopDetailStockSectionMoreThanCount').replace('{count}', String(mixedCount));
  const pickupCopy = {
    pickupUntil: t('shopDetailStockSectionPickupUntil'),
    pickupSuffix: t('shopDetailStockSectionPickupSuffix'),
    pickupInBranch: t('shopDetailStockSectionPickupInBranch'),
    pickupOrderBy: t('shopDetailStockSectionPickupOrderBy'),
  };

  return (
    <View className="mt-8 gap-2">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={headingAria}
        onPress={() => openDrawer('pickup')}
        className="self-start">
        <ThemedText
          className="text-lg font-bold leading-6 text-light-text dark:text-dark-text"
          style={{ fontVariant: ['tabular-nums'] }}>
          {t('shopDetailStockSectionTitle')} {countLabel}
        </ThemedText>
      </Pressable>

      <View className="gap-1">
        {primaryPickupLine ? (
          <ShopStockFulfillmentRow
            leadingIcon="Store"
            leadingAlign="top"
            onPress={() => openDrawer('pickup')}>
            <ShopPickupHeroLine line={primaryPickupLine} copy={pickupCopy} />
          </ShopStockFulfillmentRow>
        ) : null}

        {showPickupRow ? (
          <ShopStockFulfillmentRow leading={<ShopRbMark />} onPress={() => openDrawer('pickup')}>
            <ThemedText className="text-sm leading-6 text-light-subtext dark:text-dark-subtext">
              {t('shopDetailStockSectionPickupCheckStores')}
            </ThemedText>
          </ShopStockFulfillmentRow>
        ) : null}

        <ShopStockFulfillmentRow
          leadingIcon={mainWarehouseStock ? 'Truck' : 'MapPin'}
          muted={!mainWarehouseStock}
          onPress={() => openDrawer(mainWarehouseStock ? 'delivery' : 'pickup')}>
          {mainWarehouseStock ? (
            <ThemedText className="text-sm leading-6">
              <ThemedText className="text-sm font-bold">{homeDeliveryDate}</ThemedText>
              <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
                {' '}
                {t('shopDetailStockSectionDeliveryHomeSubtitle')}
              </ThemedText>
            </ThemedText>
          ) : (
            <ThemedText className="text-sm font-medium leading-6 text-light-subtext dark:text-dark-subtext">
              {t('shopDetailStockSectionBranchesOnly')}
            </ThemedText>
          )}
        </ShopStockFulfillmentRow>
      </View>

      <ShopProductStockFulfillmentDrawer ref={drawerRef} availability={availability} />
    </View>
  );
}