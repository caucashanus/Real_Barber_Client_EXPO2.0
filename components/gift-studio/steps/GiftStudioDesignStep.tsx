import React, { useEffect } from 'react';
import { View } from 'react-native';

import GiftStudioDesignCarousel from '@/components/gift-studio/GiftStudioDesignCarousel';
import GiftStudioSmCardFrame from '@/components/gift-studio/GiftStudioSmCardFrame';
import GiftStudioStepLayout from '@/components/gift-studio/GiftStudioStepLayout';
import Icon, { type IconName } from '@/components/Icon';
import ThemedText from '@/components/ThemedText';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import { useGiftStudioStepFooter } from '@/contexts/GiftStudioStepFooterContext';
import { useThemeColors } from '@/contexts/ThemeColors';
import { useTranslation } from '@/hooks/useTranslation';
import type { DesignId } from '@/utils/shop/giftStudioOptions';

type Props = {
  onContinue: () => void;
};

const DESIGN_ICON: Record<DesignId, IconName> = {
  classic: 'Sparkles',
  christmas: 'TreePine',
  birthday: 'Cake',
};

const ROW_GAP = 8;
const CAROUSEL_FOOTER_GAP = 24;

export default function GiftStudioDesignStep({ onContinue }: Props) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { setFooter } = useGiftStudioStepFooter();
  const { draft, update } = useGiftStudio();
  const isDigital = draft.type === 'digital';
  const highlightDesign = draft.design;

  const selectDesign = (id: DesignId) => {
    update({ design: id });
  };

  const designLabelKey = (id: DesignId) => {
    if (id === 'classic') return 'shopGiftVoucherDesignClassic';
    if (id === 'christmas') return 'shopGiftVoucherDesignChristmas';
    return 'shopGiftVoucherDesignBirthday';
  };

  useEffect(() => {
    setFooter({ label: t('shopGiftVoucherContinue'), onPress: onContinue });
    return () => setFooter(null);
  }, [onContinue, setFooter, t]);

  const stepTitle = isDigital
    ? t('shopGiftVoucherStep2Title')
    : t('shopGiftVoucherStep2TitlePhysical');
  const stepSubtitle = isDigital
    ? t('shopGiftVoucherStep2Subtitle')
    : t('shopGiftVoucherStep2SubtitlePhysical');

  return (
    <GiftStudioStepLayout
      eyebrow={t('shopGiftVoucherStep2Eyebrow')}
      title={stepTitle}
      subtitle={stepSubtitle}>
      <View style={{ width: '100%' }}>
        {isDigital ? (
          <GiftStudioDesignCarousel
            highlightDesign={highlightDesign}
            onDesignPress={selectDesign}
          />
        ) : (
          <GiftStudioSmCardFrame design="classic" />
        )}

        {isDigital ? (
          <>
            <View style={{ height: CAROUSEL_FOOTER_GAP, width: '100%' }} />
            <View
              style={{ width: '100%' }}
              accessibilityRole="summary"
              accessibilityLabel={`${t('shopGiftVoucherSelectedDesignLabel')}: ${t(designLabelKey(highlightDesign))}`}>
              <ThemedText className="text-base text-light-subtext dark:text-dark-subtext">
                {t('shopGiftVoucherSelectedDesignLabel')}
              </ThemedText>
              <View style={{ height: ROW_GAP, width: '100%' }} />
              <View className="flex-row items-center gap-2">
                <Icon name={DESIGN_ICON[highlightDesign]} size={24} color={colors.text} />
                <ThemedText className="text-2xl font-semibold">
                  {t(designLabelKey(highlightDesign))}
                </ThemedText>
              </View>
            </View>
          </>
        ) : null}
      </View>
    </GiftStudioStepLayout>
  );
}