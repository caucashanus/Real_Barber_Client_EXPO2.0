import React, { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import Input from '@/components/forms/Input';
import GiftStudioStepCardPreview from '@/components/gift-studio/GiftStudioStepCardPreview';
import GiftStudioStepLayout from '@/components/gift-studio/GiftStudioStepLayout';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import { useGiftStudioStepFooter } from '@/contexts/GiftStudioStepFooterContext';
import { useTranslation } from '@/hooks/useTranslation';
import { MAX_AMOUNT } from '@/utils/shop/giftStudioOptions';

type Props = {
  onContinue: () => void;
};

function sanitizeGiftAmountInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^0+/, '');
  if (digits === '') return '';
  const value = Number(digits);
  if (!Number.isFinite(value)) return '';
  if (value > MAX_AMOUNT) return String(MAX_AMOUNT);
  return digits.slice(0, String(MAX_AMOUNT).length);
}

/** Mezery řízené přes `GiftStudioStepLayout` + spacer `View` (spolehlivé v RN). */
const AMOUNT_INPUT_LEAD_GAP = 24;
const AMOUNT_CARD_SECTION_GAP = 44;

export default function GiftStudioAmountStep({ onContinue }: Props) {
  const { t } = useTranslation();
  const { setFooter } = useGiftStudioStepFooter();
  const { draft, update, amountError } = useGiftStudio();
  const [touched, setTouched] = useState(false);
  const showError = touched && amountError;

  useEffect(() => {
    update({ amountMode: 'custom' });
  }, [update]);

  const handleContinue = useCallback(() => {
    if (amountError || draft.customAmount.trim() === '') {
      setTouched(true);
      return;
    }
    onContinue();
  }, [amountError, draft.customAmount, onContinue]);

  useEffect(() => {
    setFooter({ label: t('shopGiftVoucherContinue'), onPress: handleContinue });
    return () => setFooter(null);
  }, [handleContinue, setFooter, t]);

  const amountInput = (
    <View style={{ width: '100%', paddingRight: 12 }}>
      <Input
        label={t('shopGiftVoucherAmountFieldLabel')}
        labelFlush
        containerClassName="mb-0 w-full"
        containerStyle={{ marginBottom: 0 }}
        className="w-full"
        value={draft.customAmount}
        onChangeText={(text) =>
          update({
            amountMode: 'custom',
            customAmount: sanitizeGiftAmountInput(text),
          })
        }
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={String(MAX_AMOUNT).length}
        autoComplete="off"
        autoCorrect={false}
        error={showError ? amountError ?? undefined : undefined}
        accessibilityLabel={t('shopGiftVoucherAmountInputLabel')}
      />
    </View>
  );

  return (
    <GiftStudioStepLayout
      eyebrow={t('shopGiftVoucherStep3Eyebrow')}
      title={t('shopGiftVoucherStep3Title')}
      subtitle={t('shopGiftVoucherAmountInputLabel')}
      headerAddonLeadGap={AMOUNT_INPUT_LEAD_GAP}
      sectionLeadGap={AMOUNT_CARD_SECTION_GAP}
      headerAddon={amountInput}>
      <View style={{ width: '100%', paddingHorizontal: 4 }}>
        <GiftStudioStepCardPreview prominentGiftCardTitle />
      </View>
    </GiftStudioStepLayout>
  );
}