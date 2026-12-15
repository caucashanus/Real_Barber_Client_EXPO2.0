import React, { useState } from 'react';
import { View } from 'react-native';

import GiftCard from '@/components/gift-studio/GiftCard';
import GiftStudioStepLayout from '@/components/gift-studio/GiftStudioStepLayout';
import GiftStudioWalletBadges from '@/components/gift-studio/GiftStudioWalletBadges';
import Icon from '@/components/Icon';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import { useGiftStudioProduct } from '@/contexts/GiftStudioProductContext';
import { useShopCartActions } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { shopApiErrorTranslationKey } from '@/utils/shopApiError';
import { designLabel, formatCzk, typeLabel } from '@/utils/shop/giftStudioOptions';
import { giftStudioNominalMinorValid } from '@/utils/shop/giftStudioAmount';
import { isVoucherDesignCodeAllowed } from '@/utils/shop/giftStudioVoucherDesign';
import { buildVoucherCartLineBody, czkToMinor } from '@/utils/shop/voucherPresentation';
import { navigateToShopOrderCart } from '@/utils/shopOrderFlowNav';

export default function GiftStudioPreviewStep() {
  const { t } = useTranslation();
  const { product } = useGiftStudioProduct();
  const { draft, amount } = useGiftStudio();
  const { addLine } = useShopCartActions();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rows = [
    { label: t('shopGiftVoucherSummaryType'), value: typeLabel(draft.type) },
    { label: t('shopGiftVoucherSummaryDesign'), value: designLabel(draft.design) },
    {
      label: t('shopGiftVoucherSummaryValue'),
      value: amount !== null ? formatCzk(amount) : '–',
    },
  ];

  const addToCart = async () => {
    if (!product || amount === null) {
      setError(t('shopGiftVoucherPreviewProductMissing'));
      return;
    }
    const nominalMinor = czkToMinor(amount);
    if (!giftStudioNominalMinorValid(product, nominalMinor)) {
      setError(t('shopErrorVoucherAmountOutOfRange'));
      return;
    }
    if (draft.type === 'digital' && !isVoucherDesignCodeAllowed(product, draft.design)) {
      setError(t('shopErrorVoucherDesignNotFound'));
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const body = buildVoucherCartLineBody({
        product,
        channel: draft.type,
        nominalMinor,
        design: draft.design,
      });
      await addLine(body);
      navigateToShopOrderCart();
    } catch (e) {
      setError(t(shopApiErrorTranslationKey(e)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <GiftStudioStepLayout
      title={t('shopGiftVoucherPreviewTitle')}
      subtitle={t('shopGiftVoucherPreviewSubtitle')}
      primaryLabel={busy ? t('shopGiftVoucherPreviewAdding') : t('shopGiftVoucherPreviewAddToCart')}
      onPrimary={addToCart}
      primaryDisabled={busy || !product || amount === null}
      primaryLoading={busy}>
      <View className="gap-6">
        <GiftCard design={draft.design} amount={amount ?? undefined} />

        <SurfaceCard rounded="2xl" className="gap-0 p-0">
          {rows.map((row, index) => (
            <View
              key={row.label}
              className={`flex-row items-center justify-between px-4 py-3.5 ${
                index < rows.length - 1 ? 'border-b border-light-border dark:border-dark-border' : ''
              }`}>
              <View className="flex-row items-center gap-2">
                <Icon name="Circle" size={8} className="text-violet-500" />
                <ThemedText className="text-light-subtext dark:text-dark-subtext">{row.label}</ThemedText>
              </View>
              <ThemedText className="font-semibold">{row.value}</ThemedText>
            </View>
          ))}
        </SurfaceCard>

        {draft.type === 'digital' ? <GiftStudioWalletBadges variant="panel" /> : null}

        {error ? <ThemedText className="text-center text-sm text-red-500">{error}</ThemedText> : null}
      </View>
    </GiftStudioStepLayout>
  );
}