import type { ShopCartLine } from '@real-barber/crm-client';
import { formatPriceMinor } from '@real-barber/domain';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';

import ShopCartLineActionsPopover from '@/components/shop/cart/ShopCartLineActionsPopover';
import ShopCartLineQuantity from '@/components/shop/cart/ShopCartLineQuantity';
import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';
import { shopCartLineSubtitle } from '@/utils/shopCartLineDisplay';

const THUMB = 80;

type Props = {
  line: ShopCartLine;
  currency: string;
  locale: string;
  busy: boolean;
  showDivider?: boolean;
  onPatchQty: (qty: number) => void;
  onRemoveLine: () => void;
  minusAtOneUi?: 'sheet' | 'popover';
  onMinusAtOne?: () => void;
};

export default function ShopCartLineRow({
  line,
  currency,
  locale,
  busy,
  showDivider = false,
  onPatchQty,
  onRemoveLine,
  minusAtOneUi = 'sheet',
  onMinusAtOne,
}: Props) {
  const { t } = useTranslation();
  const amountMinor = line.lineAmountMinor ?? (line.unitPriceMinor ?? 0) * line.quantity;
  const label = line.label?.trim() || line.productId;
  const isVoucher = line.lineType !== 'merchandise';
  const subtitle = shopCartLineSubtitle(line);
  const titleMaxLines = subtitle ? 1 : 2;

  const openPdp = () => {
    router.push(`/screens/shop/product/${line.productId}` as never);
  };

  return (
    <View
      className={
        showDivider
          ? 'mb-6 border-b border-light-secondary pb-6 dark:border-dark-secondary'
          : 'mb-2'
      }>
      <View className="flex-row items-start gap-4">
        <Pressable
          onPress={openPdp}
          accessibilityRole="button"
          style={{ width: THUMB, height: THUMB }}
          className="shrink-0">
          <Image
            source={line.imageUrl ? { uri: line.imageUrl } : require('@/assets/img/barbers.png')}
            style={{ width: THUMB, height: THUMB, borderRadius: 12 }}
            contentFit="cover"
          />
        </Pressable>

        <View className="min-w-0 flex-1 justify-between" style={{ height: THUMB }}>
          <View className="min-h-0 shrink">
            <View className="flex-row items-start gap-1">
              <Pressable onPress={openPdp} className="min-w-0 flex-1">
                <ThemedText
                  className="text-sm font-semibold leading-5 text-light-text dark:text-dark-text"
                  numberOfLines={titleMaxLines}>
                  {label}
                </ThemedText>
              </Pressable>
              <ShopCartLineActionsPopover
                productId={line.productId}
                productTitle={label}
                disabled={busy}
                onRemove={onRemoveLine}
              />
            </View>
            {subtitle ? (
              <ThemedText
                className="mt-0.5 text-xs leading-4 text-light-subtext dark:text-dark-subtext"
                numberOfLines={1}>
                {subtitle.kind === 'text' ? subtitle.text : t(subtitle.key)}
              </ThemedText>
            ) : null}
          </View>

          <View className="flex-row items-center justify-between gap-2">
            <View className="shrink-0">
              {isVoucher ? (
                <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
                  {t('shopCartQtyOne')}
                </ThemedText>
              ) : (
                <ShopCartLineQuantity
                  className="flex-row items-center gap-1.5"
                  quantity={line.quantity}
                  busy={busy}
                  isVoucher={false}
                  minusAtOneUi={minusAtOneUi}
                  onIncrement={() => onPatchQty(line.quantity + 1)}
                  onDecrement={() => onPatchQty(line.quantity - 1)}
                  onMinusAtOne={onMinusAtOne}
                  onRemove={onRemoveLine}
                />
              )}
            </View>
            <ThemedText
              className="shrink-0 text-sm font-bold text-light-text dark:text-dark-text"
              style={{ fontVariant: ['tabular-nums'] }}>
              {formatPriceMinor(amountMinor, currency, locale)}
            </ThemedText>
          </View>
        </View>
      </View>
    </View>
  );
}