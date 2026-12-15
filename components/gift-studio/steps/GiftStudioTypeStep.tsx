import React, { useEffect } from 'react';
import { View } from 'react-native';

import Selectable from '@/components/forms/Selectable';
import GiftStudioStepLayout from '@/components/gift-studio/GiftStudioStepLayout';
import type { IconName } from '@/components/Icon';
import { useGiftStudio } from '@/contexts/GiftStudioContext';
import { useGiftStudioStepFooter } from '@/contexts/GiftStudioStepFooterContext';
import { useGiftStudioProduct } from '@/contexts/GiftStudioProductContext';
import { useTranslation } from '@/hooks/useTranslation';
import type { VoucherType } from '@/utils/shop/giftStudioOptions';

type Props = {
  onContinue: () => void;
};

const TYPE_OPTIONS: {
  id: VoucherType;
  labelKey: 'shopGiftVoucherTypeDigital' | 'shopGiftVoucherTypePhysical';
  descKey: 'shopGiftVoucherTypeDigitalDesc' | 'shopGiftVoucherTypePhysicalDesc';
  icon: IconName;
}[] = [
  {
    id: 'digital',
    labelKey: 'shopGiftVoucherTypeDigital',
    descKey: 'shopGiftVoucherTypeDigitalDesc',
    icon: 'TabletSmartphone',
  },
  {
    id: 'physical',
    labelKey: 'shopGiftVoucherTypePhysical',
    descKey: 'shopGiftVoucherTypePhysicalDesc',
    icon: 'Mail',
  },
];

export default function GiftStudioTypeStep({ onContinue }: Props) {
  const { t } = useTranslation();
  const { canDigital, canPhysical } = useGiftStudioProduct();
  const { setFooter } = useGiftStudioStepFooter();
  const { draft, update } = useGiftStudio();

  useEffect(() => {
    setFooter({ label: t('shopGiftVoucherContinue'), onPress: onContinue });
    return () => setFooter(null);
  }, [onContinue, setFooter, t]);

  const visibleOptions = TYPE_OPTIONS.filter((item) =>
    item.id === 'digital' ? canDigital : canPhysical
  );

  return (
    <GiftStudioStepLayout
      eyebrow={t('shopGiftVoucherStep1Eyebrow')}
      title={t('shopGiftVoucherStep1Title')}
      subtitle={t('shopGiftVoucherStep1Subtitle')}>
      <View
        style={{ width: '100%' }}
        accessibilityRole="radiogroup"
        accessibilityLabel={t('shopGiftVoucherTypeGroup')}>
        {visibleOptions.map((item) => (
          <Selectable
            key={item.id}
            title={t(item.labelKey)}
            description={t(item.descKey)}
            icon={item.icon}
            selected={draft.type === item.id}
            onPress={() =>
              update({
                type: item.id,
                ...(item.id === 'physical' ? { design: 'classic' as const } : {}),
              })
            }
          />
        ))}
      </View>
    </GiftStudioStepLayout>
  );
}