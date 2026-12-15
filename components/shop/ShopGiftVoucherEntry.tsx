import React, { useCallback } from 'react';
import { Pressable, View } from 'react-native';

import Icon from '@/components/Icon';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from '@/hooks/useTranslation';
import { openGiftStudioWebView } from '@/utils/openGiftStudioWebView';

export default function ShopGiftVoucherEntry() {
  const { apiToken } = useAuth();
  const { t } = useTranslation();

  const onPress = useCallback(() => {
    if (!apiToken) return;
    openGiftStudioWebView();
  }, [apiToken]);

  if (!apiToken) return null;

  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="mb-4">
      <SurfaceCard rounded="2xl" className="flex-row items-center gap-3 p-4">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-light-primary dark:bg-dark-primary">
          <Icon name="Gift" size={24} />
        </View>
        <View className="flex-1">
          <ThemedText className="font-semibold">{t('shopGiftVoucherCtaTitle')}</ThemedText>
          <ThemedText className="mt-0.5 text-sm text-light-subtext dark:text-dark-subtext">
            {t('shopGiftVoucherCtaSubtitle')}
          </ThemedText>
        </View>
        <Icon name="ChevronRight" size={20} className="text-light-subtext dark:text-dark-subtext" />
      </SurfaceCard>
    </Pressable>
  );
}