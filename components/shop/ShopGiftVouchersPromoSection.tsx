import { Image } from 'expo-image';
import React, { useCallback } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import ThemedText from '@/components/ThemedText';
import { useAuth } from '@/contexts/AuthContext';
import useThemeColors from '@/contexts/ThemeColors';
import { useTranslation } from '@/hooks/useTranslation';
import { isShopPublicNavEnabled } from '@/utils/shopCartChrome';
import { openGiftStudioWebView } from '@/utils/openGiftStudioWebView';

const PROMO_IMAGE = require('@/assets/img/shop/darkovy-poukaz-promo.png');

type Props = {
  className?: string;
};

const DEFAULT_CLASS = 'mt-10';

/** E-shop katalog + homepage — promo blok na Gift Studio (parita s web `ShopGiftVouchersPromoSection`). */
export default function ShopGiftVouchersPromoSection({ className = DEFAULT_CLASS }: Props) {
  const { apiToken } = useAuth();
  const colors = useThemeColors();
  const { t } = useTranslation();

  const onCtaPress = useCallback(() => {
    if (!apiToken) return;
    openGiftStudioWebView();
  }, [apiToken]);

  if (!apiToken || !isShopPublicNavEnabled()) {
    return null;
  }

  return (
    <View
      className={`flex-row items-stretch gap-4 pb-4 ${className}`.trim()}
      accessibilityRole="none"
      accessible>
      <View className="min-w-0 flex-1 justify-center gap-2.5">
        <ThemedText
          accessibilityRole="header"
          className="text-lg font-bold leading-snug md:text-xl">
          {t('shopGiftVouchersSectionTitle')}
        </ThemedText>
        <Button
          title={t('shopGiftVouchersSectionCta')}
          variant="ghost"
          size="medium"
          onPress={onCtaPress}
          className="mt-1 self-start px-5 py-4"
          style={{ backgroundColor: colors.text, minHeight: 44 }}
          textClassName={`font-medium ${colors.isDark ? 'text-[#0f0f0f]' : 'text-white'}`}
        />
      </View>
      <View className="shrink-0 items-center justify-center self-center">
        <Image
          source={PROMO_IMAGE}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          contentFit="contain"
          style={{
            height: 88,
            width: 120,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.45,
            shadowRadius: 24,
          }}
        />
      </View>
    </View>
  );
}