import { buildOrderStatusTimeline } from '@real-barber/domain';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import Icon from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { formatShopOrderHistoryTimestamp } from '@/utils/shop/formatShopOrderHistoryTimestamp';
import { orderFlowStepLabel } from '@/utils/shop/orderFlowStepLabel';
import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';

const HISTORY_ICON_SLOT = 'h-5 w-5 shrink-0 items-center justify-center';
const HISTORY_ROW = 'flex-row items-center gap-2';
/** Celý blok mírně doprava oproti titulku situace */
const HISTORY_BLOCK_INSET = 'ml-3.5';
const HISTORY_ICON_DONE_COLOR = '#22c55e';
const HISTORY_ICON_TERMINAL_COLOR = '#ef4444';

type Props = {
  order: ShopOrderDetailUi;
  locale: string;
  t: (key: TranslationKey) => string;
  /** Menší mezery — zrušená / expirovaná / hotová objednávka bez platebního bloku */
  dense?: boolean;
  /** Centrovaný trigger (panel „Připravujeme objednávku“). */
  centered?: boolean;
};

export default function ShopOrderDetailStatusHistoryDisclosure({
  order,
  locale,
  t,
  dense = false,
  centered = false,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const steps = useMemo(() => buildOrderStatusTimeline(order), [order]);

  return (
    <View
      className={`${dense ? 'mt-1.5' : 'mt-3'} ${centered ? 'w-full items-center' : HISTORY_BLOCK_INSET}`}>
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        className={`active:opacity-80 ${centered ? 'w-full' : ''}`}>
        <View className={`${HISTORY_ROW} ${centered ? 'justify-center' : ''}`}>
          <View
            className={HISTORY_ICON_SLOT}
            style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
            <Icon
              name="ChevronDown"
              size={16}
              className="text-light-subtext dark:text-dark-subtext"
            />
          </View>
          <ThemedText
            className={`text-sm font-medium leading-5 text-light-subtext dark:text-dark-subtext ${
              centered ? 'shrink text-center' : 'min-w-0 flex-1'
            }`}>
            {t('shopOrderDetailStatusHistory')}
          </ThemedText>
        </View>
      </Pressable>

      {expanded ? (
        <View
          className={`self-stretch ${dense ? 'mt-2 gap-3' : 'mt-3 gap-4'} ${centered ? 'px-1' : ''}`}>
          {steps.map((step) => {
            const label = orderFlowStepLabel(step.id, step.state, t);
            const whenLine = step.at
              ? formatShopOrderHistoryTimestamp(step.at, locale)
              : null;

            return (
              <View key={`${step.id}-${step.state}`} className={`${HISTORY_ROW} items-start`}>
                <View className={HISTORY_ICON_SLOT}>
                  {step.state === 'terminal' ? (
                    <Icon
                      name="X"
                      size={16}
                      strokeWidth={2}
                      color={HISTORY_ICON_TERMINAL_COLOR}
                    />
                  ) : step.state === 'done' ? (
                    <Icon
                      name="Check"
                      size={16}
                      strokeWidth={2}
                      color={HISTORY_ICON_DONE_COLOR}
                    />
                  ) : (
                    <View className="h-1.5 w-1.5 rounded-full bg-light-subtext/35 dark:bg-dark-subtext/35" />
                  )}
                </View>
                <View className="min-w-0 flex-1">
                  <ThemedText className="text-sm font-semibold text-light-text dark:text-dark-text">
                    {label}
                  </ThemedText>
                  {whenLine ? (
                    <ThemedText className="mt-0.5 text-xs text-light-subtext dark:text-dark-subtext">
                      {whenLine}
                    </ThemedText>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}