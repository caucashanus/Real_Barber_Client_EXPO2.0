import { router } from 'expo-router';
import React from 'react';

import ThemedText from '@/components/ThemedText';
import { SHOP_MY_ORDERS_HREF } from '@/constants/shopNavigation';
import { useTranslation } from '@/hooks/useTranslation';

type Props = {
  onNavigate?: () => void;
};

const LINK_RE = /<link>([^<]*)<\/link>/;

/** Parita web `Shop.detail.reviewWritePopover` — jeden odstavec s inline odkazem. */
export default function ShopProductReviewWritePopoverText({ onNavigate }: Props) {
  const { t } = useTranslation();
  const raw = t('shopDetailReviewWritePopover');
  const match = raw.match(LINK_RE);

  const goOrders = () => {
    onNavigate?.();
    router.push(SHOP_MY_ORDERS_HREF as never);
  };

  if (!match || match.index == null) {
    return (
      <ThemedText className="text-sm leading-6 text-light-subtext dark:text-dark-subtext">
        {raw}
      </ThemedText>
    );
  }

  const before = raw.slice(0, match.index);
  const after = raw.slice(match.index + match[0].length);
  const linkLabel = match[1];

  return (
    <ThemedText className="text-sm leading-6 text-light-subtext dark:text-dark-subtext">
      {before}
      <ThemedText
        accessibilityRole="link"
        onPress={goOrders}
        className="text-sm font-semibold leading-6 text-light-text underline dark:text-dark-text">
        {linkLabel}
      </ThemedText>
      {after}
    </ThemedText>
  );
}