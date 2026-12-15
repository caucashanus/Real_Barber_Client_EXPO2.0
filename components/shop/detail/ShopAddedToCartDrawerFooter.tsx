import React from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import useThemeColors from '@/contexts/ThemeColors';
import { useTranslation } from '@/hooks/useTranslation';

type Props = {
  onContinueToCart: () => void;
};

/** Invertované CTA jako „Dál“, zarovnané vpravo. */
export default function ShopAddedToCartDrawerFooter({ onContinueToCart }: Props) {
  const { t } = useTranslation();
  const colors = useThemeColors();

  return (
    <View className="mt-3 w-full flex-row justify-end">
      <Button
        title={t('shopCartContinueToCart')}
        variant="ghost"
        size="medium"
        className="shrink py-4 px-5"
        onPress={onContinueToCart}
        style={{ backgroundColor: colors.text, minHeight: 44 }}
        textClassName={`font-medium ${colors.isDark ? 'text-[#0f0f0f]' : 'text-white'}`}
      />
    </View>
  );
}