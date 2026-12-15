import React from 'react';
import { View } from 'react-native';

import ThemedText from '@/components/ThemedText';
import type { ShopBranchPickupLine } from '@/utils/shop/shopBranchPickupLines';
import type { ShopPickupDayKind } from '@/utils/shop/shopBranchPickupReady';

type Props = {
  line: ShopBranchPickupLine;
  copy: {
    pickupUntil: string;
    pickupSuffix: string;
    pickupInBranch: string;
    pickupOrderBy: string;
  };
};

function orderDotClass(kind: ShopPickupDayKind): string {
  if (kind === 'today') return 'bg-green-400';
  if (kind === 'tomorrow') return 'bg-light-accent dark:bg-dark-accent';
  return 'bg-neutral-400 dark:bg-neutral-500';
}

export default function ShopPickupHeroLine({ line, copy }: Props) {
  const { slots } = line;
  const branchTail = line.locationShort ? ` - ${line.locationShort}` : '';
  const boldPhrase = `${line.dayLabel} ${copy.pickupUntil.replace('{time}', slots.readyTimeLabel)} ${copy.pickupSuffix}`;

  return (
    <View className="gap-0.5">
      <ThemedText className="text-sm leading-6">
        <ThemedText className="text-sm font-semibold text-light-text dark:text-dark-text">
          {boldPhrase}
        </ThemedText>
        <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
          {' '}
          {copy.pickupInBranch.replace('{name}', line.name)}
          {branchTail}
        </ThemedText>
      </ThemedText>
      <View className="flex-row items-center gap-2">
        <View className={`h-2 w-2 rounded-full ${orderDotClass(slots.dayKind)}`} />
        <ThemedText className="text-xs leading-5 text-light-subtext dark:text-dark-subtext">
          {copy.pickupOrderBy.replace('{time}', slots.orderByTimeLabel)}
        </ThemedText>
      </View>
    </View>
  );
}