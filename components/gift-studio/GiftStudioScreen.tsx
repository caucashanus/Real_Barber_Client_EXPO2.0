import type { ShopProductDetail } from '@real-barber/crm-client';
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router/react-navigation';
import React, { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import GiftStudioAmountStep from '@/components/gift-studio/steps/GiftStudioAmountStep';
import GiftStudioDesignStep from '@/components/gift-studio/steps/GiftStudioDesignStep';
import GiftStudioPreviewStep from '@/components/gift-studio/steps/GiftStudioPreviewStep';
import GiftStudioTypeStep from '@/components/gift-studio/steps/GiftStudioTypeStep';
import AppButton from '@/components/AppButton';
import Header from '@/components/Header';
import SiteLoadingState from '@/components/SiteLoadingState';
import ThemeScroller from '@/components/ThemeScroller';
import ThemedText from '@/components/ThemedText';
import SurfaceCard from '@/components/layout/SurfaceCard';
import { GiftStudioProvider } from '@/contexts/GiftStudioContext';
import { GiftStudioProductProvider } from '@/contexts/GiftStudioProductContext';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCrm } from '@/contexts/ShopCrmContext';
import { useTranslation } from '@/hooks/useTranslation';
import { fetchVoucherLandingProduct } from '@/utils/shop/fetchVoucherLandingProduct';
import type { GiftStudioStepSlug } from '@/utils/shop/giftStudioOptions';

const STEP_ORDER: GiftStudioStepSlug[] = ['type', 'design', 'amount', 'preview'];

export default function GiftStudioScreen() {
  const { apiToken } = useAuth();
  const crm = useShopCrm();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [product, setProduct] = useState<ShopProductDetail | null>(null);
  const [step, setStep] = useState<GiftStudioStepSlug>('type');

  const load = useCallback(async () => {
    if (!apiToken) return;
    try {
      const detail = await fetchVoucherLandingProduct(crm.shop);
      setProduct(detail);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [apiToken, crm.shop]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const goBack = useCallback(() => {
    const index = STEP_ORDER.indexOf(step);
    if (index <= 0) {
      if (router.canGoBack()) router.back();
      else router.replace('/eshop');
      return;
    }
    setStep(STEP_ORDER[index - 1]!);
  }, [step]);

  const goNext = useCallback(() => {
    const index = STEP_ORDER.indexOf(step);
    if (index < 0 || index >= STEP_ORDER.length - 1) return;
    setStep(STEP_ORDER[index + 1]!);
  }, [step]);

  const header = <Header title="" showBackButton onBackPress={goBack} />;

  if (!apiToken) {
    return (
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        {header}
        <View className="flex-1 items-center justify-center p-global">
          <ThemedText className="text-center">{t('shopGiftVoucherLoginRequired')}</ThemedText>
          <AppButton
            title={t('loginTitle')}
            className="mt-4"
            onPress={() => router.push('/screens/login')}
          />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-light-primary dark:bg-dark-primary">
      {header}
      <ThemeScroller
        className="px-global pt-2"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View className="pb-8">
          {loading ? (
            <SiteLoadingState />
          ) : !product ? (
            <SurfaceCard rounded="2xl" className="items-center gap-3 p-6">
              <ThemedText className="text-center">{t('shopGiftVoucherEmpty')}</ThemedText>
            </SurfaceCard>
          ) : (
            <GiftStudioProductProvider product={product}>
              <GiftStudioProvider>
                {step === 'type' ? <GiftStudioTypeStep onContinue={goNext} /> : null}
                {step === 'design' ? <GiftStudioDesignStep onContinue={goNext} /> : null}
                {step === 'amount' ? <GiftStudioAmountStep onContinue={goNext} /> : null}
                {step === 'preview' ? <GiftStudioPreviewStep /> : null}
              </GiftStudioProvider>
            </GiftStudioProductProvider>
          )}
        </View>
      </ThemeScroller>
    </View>
  );
}