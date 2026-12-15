import React, { useState } from 'react';
import { TextInput, View } from 'react-native';

import GiftCard from '@/components/gift-studio/GiftCard';
import GiftStudioStepLayout from '@/components/gift-studio/GiftStudioStepLayout';
import ThemedText from '@/components/ThemedText';
import { Chip } from '@/components/Chip';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import { useGiftStudioProduct } from '@/contexts/GiftStudioProductContext';
import { useThemeColors } from '@/contexts/ThemeColors';
import { useTranslation } from '@/hooks/useTranslation';
import { formatCzk } from '@/utils/shop/giftStudioOptions';

type Props = {
  onContinue: () => void;
};

export default function GiftStudioAmountStep({ onContinue }: Props) {
  const { t, locale } = useTranslation();
  const colors = useThemeColors();
  const { presetAmountsCzk, bounds, fixedAmountOnly } = useGiftStudioProduct();
  const { draft, update, displayAmount, amountError } = useGiftStudio();
  const [touched, setTouched] = useState(false);
  const isCustom = draft.amountMode === 'custom';
  const showError = isCustom && touched && amountError;

  const customLabel = t('shopGiftVoucherCustomAmountLabel')
    .replace('{min}', bounds.minCzk.toLocaleString(locale))
    .replace('{max}', bounds.maxCzk.toLocaleString(locale));

  const handleContinue = () => {
    if (isCustom && amountError) {
      setTouched(true);
      return;
    }
    onContinue();
  };

  return (
    <GiftStudioStepLayout
      eyebrow={t('shopGiftVoucherStep3Eyebrow')}
      title={t('shopGiftVoucherStep3Title')}
      subtitle={
        fixedAmountOnly
          ? t('shopGiftVoucherStep3SubtitleFixed')
          : t('shopGiftVoucherStep3SubtitleOpen')
      }
      primaryLabel={t('shopGiftVoucherContinue')}
      onPrimary={handleContinue}>
      <View className="gap-6">
        <View
          className="flex-row flex-wrap gap-2"
          accessibilityRole="radiogroup"
          accessibilityLabel={t('shopGiftVoucherAmountGroup')}>
          {presetAmountsCzk.map((value) => {
            const active = !isCustom && draft.presetAmount === value;
            return (
              <Chip
                key={value}
                label={formatCzk(value)}
                isSelected={active}
                selectable
                onPress={() => update({ amountMode: 'preset', presetAmount: value })}
                size="lg"
              />
            );
          })}
          {!fixedAmountOnly ? (
            <Chip
              label={t('shopGiftVoucherCustomAmount')}
              isSelected={isCustom}
              selectable
              onPress={() => update({ amountMode: 'custom' })}
              size="lg"
            />
          ) : null}
        </View>

        {isCustom ? (
          <View className="gap-2">
            <ThemedText className="text-sm font-medium">{customLabel}</ThemedText>
            <View className="flex-row items-center gap-2 rounded-2xl border border-light-border bg-light-surface px-4 py-3 dark:border-dark-border dark:bg-dark-secondary">
              <TextInput
                value={draft.customAmount}
                onChangeText={(text) =>
                  update({
                    customAmount: text.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6),
                  })
                }
                onBlur={() => setTouched(true)}
                keyboardType="number-pad"
                placeholder={t('shopGiftVoucherCustomAmountPlaceholder')}
                placeholderTextColor={colors.placeholder}
                className="flex-1 text-base text-light-text dark:text-dark-text"
                accessibilityLabel={customLabel}
              />
              <ThemedText className="font-medium">Kč</ThemedText>
            </View>
            {showError ? (
              <ThemedText className="text-sm text-red-500">{amountError}</ThemedText>
            ) : (
              <ThemedText className="text-sm text-light-subtext dark:text-dark-subtext">
                {t('shopGiftVoucherCustomAmountHint')}
              </ThemedText>
            )}
          </View>
        ) : null}

        <GiftCard design={draft.design} amount={displayAmount} />
      </View>
    </GiftStudioStepLayout>
  );
}