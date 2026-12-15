import React from 'react';
import { Pressable, View } from 'react-native';

import GiftCard from '@/components/gift-studio/GiftCard';
import GiftStudioStepLayout from '@/components/gift-studio/GiftStudioStepLayout';
import GiftStudioWalletBadges from '@/components/gift-studio/GiftStudioWalletBadges';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import { useGiftStudioProduct } from '@/contexts/GiftStudioProductContext';
import { useTranslation } from '@/hooks/useTranslation';
import type { VoucherType } from '@/utils/shop/giftStudioOptions';

type Props = {
  onContinue: () => void;
};

export default function GiftStudioTypeStep({ onContinue }: Props) {
  const { t } = useTranslation();
  const { canDigital, canPhysical } = useGiftStudioProduct();
  const { draft, update } = useGiftStudio();

  const types: {
    id: VoucherType;
    labelKey: 'shopGiftVoucherTypeDigital' | 'shopGiftVoucherTypePhysical';
    descKey: 'shopGiftVoucherTypeDigitalDesc' | 'shopGiftVoucherTypePhysicalDesc';
  }[] = [];
  if (canDigital) {
    types.push({
      id: 'digital',
      labelKey: 'shopGiftVoucherTypeDigital',
      descKey: 'shopGiftVoucherTypeDigitalDesc',
    });
  }
  if (canPhysical) {
    types.push({
      id: 'physical',
      labelKey: 'shopGiftVoucherTypePhysical',
      descKey: 'shopGiftVoucherTypePhysicalDesc',
    });
  }

  return (
    <GiftStudioStepLayout
      eyebrow={t('shopGiftVoucherStep1Eyebrow')}
      title={t('shopGiftVoucherStep1Title')}
      subtitle={t('shopGiftVoucherStep1Subtitle')}
      primaryLabel={t('shopGiftVoucherContinue')}
      onPrimary={onContinue}>
      <View className="gap-4" accessibilityRole="radiogroup" accessibilityLabel={t('shopGiftVoucherTypeGroup')}>
        {types.map((item) => {
          const selected = draft.type === item.id;
          const isDigital = item.id === 'digital';

          const block = (
            <Pressable
              key={item.id}
              onPress={() =>
                update({
                  type: item.id,
                  ...(item.id === 'physical' ? { design: 'classic' as const } : {}),
                })
              }
              accessibilityRole="radio"
              accessibilityLabel={`${t(item.labelKey)}. ${t(item.descKey)}`}
              accessibilityState={{ selected }}
              className="gap-3">
              <View
                className={`self-center ${selected ? 'rounded-2xl border-2 border-violet-500 p-0.5' : ''}`}>
                <GiftCard
                  design={isDigital ? draft.design : 'classic'}
                  compact
                  frameless
                  centeredWidth
                  showCornerGiftIcon={!isDigital}
                />
              </View>
            </Pressable>
          );

          if (isDigital) {
            return (
              <View key={item.id} className="gap-3">
                {block}
                <GiftStudioWalletBadges variant="inline" />
              </View>
            );
          }
          return block;
        })}
      </View>
    </GiftStudioStepLayout>
  );
}