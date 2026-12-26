import type { ClientOrderListItem } from '@real-barber/crm-client';
import { formatPriceMinor } from '@real-barber/domain';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/Button';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { shopOrderDetailHref } from '@/constants/shopOrderPaths';
import {
  clientOrderListDisplayStatusKey,
  clientOrderListItemCanPay,
} from '@/utils/shop/clientOrderListRules';
import { shopMyOrdersStatusTranslationKey } from '@/utils/shop/shopMyOrdersStatusCopy';
import { shadowPresets } from '@/utils/useShadow';
import { fillTranslationParams } from '@/utils/fillTranslationParams';

type Props = {
  item: ClientOrderListItem;
  locale: string;
  dateText: string;
  t: (key: TranslationKey) => string;
};

export default function ShopMyOrderCard({ item, locale, dateText, t }: Props) {
  const router = useRouter();
  const statusKey = clientOrderListDisplayStatusKey(item);
  const statusLabel = t(shopMyOrdersStatusTranslationKey(statusKey));
  const canPay = clientOrderListItemCanPay(item);
  const title =
    item.summary.label?.trim() || t('shopMyOrdersFallbackLineTitle');
  const detailHref = shopOrderDetailHref(item.id, item.source);

  const goDetail = () => router.push(detailHref as never);

  return (
    <View
      style={shadowPresets.card}
      className="mt-4 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-light-primary dark:border-neutral-700 dark:bg-dark-primary">
      <Pressable onPress={goDetail} className="p-4 pb-3" accessibilityRole="button">
        <View className="mb-3 flex-row flex-wrap items-center gap-2">
          <View className="rounded-full bg-neutral-100 px-2.5 py-1 dark:bg-neutral-800">
            <ThemedText className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
              {statusLabel}
            </ThemedText>
          </View>
          {item.source === 'branch' ? (
            <View className="rounded-full bg-neutral-100 px-2.5 py-1 dark:bg-neutral-800">
              <ThemedText className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                {t('shopMyOrdersSourceBranch')}
              </ThemedText>
            </View>
          ) : null}
          {item.source === 'online' ? (
            <View className="rounded-full bg-neutral-100 px-2.5 py-1 dark:bg-neutral-800">
              <ThemedText className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                {t('shopMyOrdersSourceOnline')}
              </ThemedText>
            </View>
          ) : null}
        </View>
        <View className="flex-row items-start gap-3">
          <Image
            source={
              item.summary.imageUrl?.trim()
                ? { uri: item.summary.imageUrl.trim() }
                : require('@/assets/img/barbers.png')
            }
            style={{ width: 56, height: 56, borderRadius: 8 }}
            contentFit="cover"
          />
          <View className="min-w-0 flex-1 gap-1">
            <ThemedText className="text-base font-semibold" numberOfLines={2}>
              {title}
            </ThemedText>
            <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
              {dateText}
            </ThemedText>
            <ThemedText className="text-base font-bold" style={{ fontVariant: ['tabular-nums'] }}>
              {formatPriceMinor(item.totalAmountMinor, item.currency, locale)}
            </ThemedText>
            {item.itemCount > 1 ? (
              <ThemedText className="text-xs text-light-subtext dark:text-dark-subtext">
                {fillTranslationParams(t('shopMyOrdersItemsCount'), {
                  count: String(item.itemCount),
                })}
              </ThemedText>
            ) : null}
          </View>
        </View>
      </Pressable>
      <View className="flex-row rounded-b-2xl bg-light-surface dark:bg-dark-secondary">
        {canPay ? (
          <>
            <Button
              variant="ghost"
              size="small"
              title={t('shopMyOrdersDetail')}
              onPress={goDetail}
              className="flex-1 rounded-none rounded-bl-2xl px-0 py-3.5"
              textClassName="text-sm font-semibold text-neutral-800 dark:text-neutral-200"
            />
            <View className="w-px self-stretch bg-neutral-200 dark:bg-neutral-700" />
            <Button
              variant="ghost"
              size="small"
              title={t('shopMyOrdersPay')}
              onPress={goDetail}
              className="flex-1 rounded-none rounded-br-2xl px-0 py-3.5"
              textClassName="text-sm font-semibold text-neutral-800 dark:text-neutral-200"
            />
          </>
        ) : (
          <Button
            variant="ghost"
            size="small"
            title={t('shopMyOrdersDetail')}
            onPress={goDetail}
            className="flex-1 rounded-none rounded-b-2xl px-0 py-3.5"
            textClassName="text-sm font-semibold text-neutral-800 dark:text-neutral-200"
          />
        )}
      </View>
    </View>
  );
}