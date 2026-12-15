import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import GiftStudioStepAmountStyleCard from '@/components/gift-studio/GiftStudioStepAmountStyleCard';
import GiftStudioStepLayout from '@/components/gift-studio/GiftStudioStepLayout';
import Icon from '@/components/Icon';
import SurfaceCard from '@/components/layout/SurfaceCard';
import ThemedText from '@/components/ThemedText';
import useThemeColors from '@/contexts/ThemeColors';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import { useGiftStudioStepFooter } from '@/contexts/GiftStudioStepFooterContext';
import { useGiftStudioProduct } from '@/contexts/GiftStudioProductContext';
import { useShopCartActions } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { shopApiErrorTranslationKey } from '@/utils/shopApiError';
import { designLabel, formatCzk, typeLabel } from '@/utils/shop/giftStudioOptions';
import { giftStudioNominalMinorValid } from '@/utils/shop/giftStudioAmount';
import { isVoucherDesignCodeAllowed } from '@/utils/shop/giftStudioVoucherDesign';
import { buildVoucherCartLineBody, czkToMinor } from '@/utils/shop/voucherPresentation';
import { navigateToShopOrderCart } from '@/utils/shopOrderFlowNav';

/** Stejné jako `AMOUNT_CARD_SECTION_GAP` v kroku 3. */
const PREVIEW_CARD_SECTION_GAP = 44;
const PREVIEW_BELOW_CARD_GAP = 24;

function SummaryRowDivider({ color }: { color: string }) {
  return (
    <View
      style={{
        marginLeft: 16,
        marginRight: 16,
        height: StyleSheet.hairlineWidth,
        backgroundColor: color,
      }}
    />
  );
}

export default function GiftStudioPreviewStep() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { product } = useGiftStudioProduct();
  const { setFooter } = useGiftStudioStepFooter();
  const { draft, amount } = useGiftStudio();
  const { addLine } = useShopCartActions();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [digitalTipOpen, setDigitalTipOpen] = useState(false);

  const rows = [
    { label: t('shopGiftVoucherSummaryType'), value: typeLabel(draft.type) },
    { label: t('shopGiftVoucherSummaryDesign'), value: designLabel(draft.design) },
    {
      label: t('shopGiftVoucherSummaryValue'),
      value: amount !== null ? formatCzk(amount) : '–',
    },
  ];

  const addToCart = useCallback(async () => {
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
  }, [addLine, amount, draft.design, draft.type, product, t]);

  useEffect(() => {
    setFooter({
      label: busy ? t('shopGiftVoucherPreviewAdding') : t('shopGiftVoucherPreviewAddToCart'),
      onPress: () => void addToCart(),
      disabled: busy || !product || amount === null,
      loading: busy,
    });
    return () => setFooter(null);
  }, [addToCart, amount, busy, product, setFooter, t]);

  return (
    <GiftStudioStepLayout
      title={t('shopGiftVoucherPreviewTitle')}
      subtitle={t('shopGiftVoucherPreviewSubtitle')}
      sectionLeadGap={PREVIEW_CARD_SECTION_GAP}>
      <View style={{ width: '100%' }}>
        <GiftStudioStepAmountStyleCard />

        <View style={{ height: PREVIEW_BELOW_CARD_GAP, width: '100%' }} />

        <SurfaceCard rounded="2xl" className="gap-0 p-0">
          {rows.map((row, index) => (
            <View key={row.label}>
              {index > 0 ? <SummaryRowDivider color={colors.border} /> : null}
              <View className="flex-row items-center justify-between px-4 py-3.5">
                <ThemedText className="text-light-subtext dark:text-dark-subtext">
                  {row.label}
                </ThemedText>
                <ThemedText className="font-semibold">{row.value}</ThemedText>
              </View>
            </View>
          ))}
        </SurfaceCard>

        {draft.type === 'digital' ? (
          <>
            <View style={{ height: PREVIEW_BELOW_CARD_GAP, width: '100%' }} />
            <SurfaceCard rounded="2xl" className="gap-0 p-0">
            <Pressable
              onPress={() => setDigitalTipOpen((open) => !open)}
              accessibilityRole="button"
              accessibilityState={{ expanded: digitalTipOpen }}
              accessibilityLabel={t('shopGiftVoucherDigitalTipLabel')}
              className="active:opacity-90">
              <View className="px-4 py-3.5">
                <View className="flex-row items-center justify-between gap-2">
                  <ThemedText className="min-w-0 flex-1 text-light-subtext dark:text-dark-subtext">
                    {t('shopGiftVoucherDigitalTipLabel')}
                  </ThemedText>
                  <Icon
                    name={digitalTipOpen ? 'ChevronUp' : 'ChevronDown'}
                    size={20}
                    className="shrink-0 text-light-subtext dark:text-dark-subtext"
                  />
                </View>
                {digitalTipOpen ? (
                  <ThemedText className="mt-2 text-sm leading-5 text-light-text dark:text-dark-text">
                    {t('shopGiftVoucherDigitalTipBody')}
                  </ThemedText>
                ) : null}
              </View>
            </Pressable>
          </SurfaceCard>
          </>
        ) : null}

        {error ? (
          <>
            <View style={{ height: PREVIEW_BELOW_CARD_GAP, width: '100%' }} />
            <ThemedText className="text-center text-sm text-red-500">{error}</ThemedText>
          </>
        ) : null}
      </View>
    </GiftStudioStepLayout>
  );
}