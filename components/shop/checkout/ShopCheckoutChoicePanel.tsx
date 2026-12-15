import React from 'react';
import { View } from 'react-native';

import SurfaceCard from '@/components/layout/SurfaceCard';

type Props = {
  children: React.ReactNode;
};

/** Parita web `ShopOrder2ChoicePanel` — jeden panel, dělené řádky. */
export default function ShopCheckoutChoicePanel({ children }: Props) {
  const items = React.Children.toArray(children).filter(Boolean);

  return (
    <SurfaceCard rounded="2xl" className="self-stretch overflow-hidden p-0">
      {items.map((child, index) => (
        <View key={index} className="self-stretch">
          {index > 0 ? (
            <View className="h-px bg-light-secondary dark:bg-dark-secondary" />
          ) : null}
          {child}
        </View>
      ))}
    </SurfaceCard>
  );
}