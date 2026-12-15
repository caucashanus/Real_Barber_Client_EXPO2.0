import React from 'react';
import { Text, View } from 'react-native';

type Props = {
  count: number;
  className?: string;
};

export function shopCartCountPillLabel(count: number): string {
  return count > 99 ? '99+' : String(count);
}

/** Oranžový badge — parita web `CartCountPill`. */
export default function ShopCartCountPill({ count, className = '' }: Props) {
  if (count <= 0) return null;
  return (
    <View
      className={`min-h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 ${className}`}>
      <Text className="text-[10px] font-bold text-white">{shopCartCountPillLabel(count)}</Text>
    </View>
  );
}