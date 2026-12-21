import type { ShopProductCashback } from '@real-barber/crm-client';
import React from 'react';

import SoftChip from '@/components/shared/SoftChip';
import { useTranslation } from '@/hooks/useTranslation';

type Props = {
  cashback: ShopProductCashback;
};

/** Soft brand chip (cashback) — jiný styl než skleněný `IsNewBadge`. */
export default function ShopProductCashbackChip({ cashback }: Props) {
  const { t } = useTranslation();
  const valueLabel =
    cashback.type === 'percentage'
      ? `${cashback.value}% RBC`
      : `${cashback.amountRbc} RBC`;

  return (
    <SoftChip
      title={`${t('shopDetailCashback')} ${valueLabel}`}
      icon="Coins"
      className="h-[22px] shrink-0 justify-center rounded-md px-1.5 py-0"
      textClassName="text-xs font-semibold"
      iconSize={10}
    />
  );
}