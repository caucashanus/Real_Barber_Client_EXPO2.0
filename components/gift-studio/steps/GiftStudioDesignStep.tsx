import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import GiftCard from '@/components/gift-studio/GiftCard';
import GiftStudioStepLayout from '@/components/gift-studio/GiftStudioStepLayout';
import Icon from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import { useTranslation } from '@/hooks/useTranslation';
import { Chip } from '@/components/Chip';
import { DESIGNS, isDigitalOnlyDesign, type DesignId } from '@/utils/shop/giftStudioOptions';

type Props = {
  onContinue: () => void;
};

const DESIGN_ICON: Record<DesignId, 'CreditCard' | 'TreePine' | 'Cake'> = {
  classic: 'CreditCard',
  christmas: 'TreePine',
  birthday: 'Cake',
};

export default function GiftStudioDesignStep({ onContinue }: Props) {
  const { t } = useTranslation();
  const { draft, update, displayAmount } = useGiftStudio();
  const isDigital = draft.type === 'digital';
  const [previewDesign, setPreviewDesign] = useState<DesignId>(draft.design);

  useEffect(() => {
    if (isDigital) setPreviewDesign(draft.design);
  }, [isDigital, draft.design]);

  useEffect(() => {
    if (!isDigital) setPreviewDesign('classic');
  }, [isDigital]);

  const carouselDesign = isDigital ? draft.design : previewDesign;
  const index = DESIGNS.findIndex((d) => d.id === carouselDesign);
  const prev = DESIGNS[(index - 1 + DESIGNS.length) % DESIGNS.length];
  const next = DESIGNS[(index + 1) % DESIGNS.length];

  const go = (dir: 1 | -1) => {
    const id = (dir === 1 ? next : prev).id;
    if (isDigital) update({ design: id });
    else setPreviewDesign(id);
  };

  const selectDesign = (id: DesignId) => {
    if (!isDigital && isDigitalOnlyDesign(id)) return;
    update({ design: id });
    setPreviewDesign(id);
  };

  const designLabelKey = (id: DesignId) => {
    if (id === 'classic') return 'shopGiftVoucherDesignClassic';
    if (id === 'christmas') return 'shopGiftVoucherDesignChristmas';
    return 'shopGiftVoucherDesignBirthday';
  };

  return (
    <GiftStudioStepLayout
      eyebrow={t('shopGiftVoucherStep2Eyebrow')}
      title={t('shopGiftVoucherStep2Title')}
      subtitle={t('shopGiftVoucherStep2Subtitle')}
      primaryLabel={t('shopGiftVoucherContinue')}
      onPrimary={onContinue}>
      <View className="gap-4">
        <View className="flex-row items-center justify-center gap-2">
          <Pressable
            onPress={() => go(-1)}
            accessibilityRole="button"
            accessibilityLabel={t('shopGiftVoucherCardPrev').replace('{label}', t(designLabelKey(prev.id)))}
            className="h-10 w-10 items-center justify-center rounded-full bg-light-surface dark:bg-dark-secondary">
            <Icon name="ChevronLeft" size={22} />
          </Pressable>
          <View className="flex-1">
            <GiftCard design={carouselDesign} amount={displayAmount} />
            {!isDigital && isDigitalOnlyDesign(carouselDesign) ? (
              <ThemedText className="mt-2 text-center text-xs text-light-subtext dark:text-dark-subtext">
                {t('shopGiftVoucherDigitalOnlyHint')}
              </ThemedText>
            ) : null}
          </View>
          <Pressable
            onPress={() => go(1)}
            accessibilityRole="button"
            accessibilityLabel={t('shopGiftVoucherCardNext').replace('{label}', t(designLabelKey(next.id)))}
            className="h-10 w-10 items-center justify-center rounded-full bg-light-surface dark:bg-dark-secondary">
            <Icon name="ChevronRight" size={22} />
          </Pressable>
        </View>

        <View className="flex-row justify-center gap-2">
          {DESIGNS.map((d) => (
            <View
              key={d.id}
              className={`h-1.5 rounded-full ${d.id === carouselDesign ? 'w-6 bg-violet-500' : 'w-4 bg-black/15 dark:bg-white/20'}`}
            />
          ))}
        </View>

        <View
          className="flex-row flex-wrap gap-2"
          accessibilityRole="radiogroup"
          accessibilityLabel={t('shopGiftVoucherDesignGroup')}>
          {DESIGNS.map((d) => {
            const digitalOnlyDisabled = !isDigital && isDigitalOnlyDesign(d.id);
            const active = isDigital
              ? d.id === draft.design
              : d.id === 'classic' && draft.design === 'classic';
            return (
              <Chip
                key={d.id}
                label={t(designLabelKey(d.id))}
                icon={DESIGN_ICON[d.id]}
                isSelected={active}
                selectable
                onPress={digitalOnlyDisabled ? undefined : () => selectDesign(d.id)}
                size="md"
              />
            );
          })}
        </View>
      </View>
    </GiftStudioStepLayout>
  );
}