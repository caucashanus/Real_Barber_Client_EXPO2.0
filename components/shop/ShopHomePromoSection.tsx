import type { ShopHomePoster } from '@real-barber/crm-client';
import React, { useMemo } from 'react';
import { View } from 'react-native';

import { HomePromoCarousel } from '@/components/HomePromoCarousel';
import Section from '@/components/layout/Section';
import type { TranslationKey } from '@/locales';
import { useTranslation } from '@/hooks/useTranslation';
import { buildHomePromoFeed } from '@/utils/homePromoFeed';
import type { HomePromoCarouselLayout } from '@/utils/homePromoLayout';
import { shopPosterToClientPoster } from '@/utils/shopPostersForHomePromo';

type Props = {
  titleKey: TranslationKey;
  posters: ShopHomePoster[];
  layout: HomePromoCarouselLayout;
  className?: string;
};

/** Stejný promo strip jako homepage (`HomePromoFeedSection`). */
export default function ShopHomePromoSection({ titleKey, posters, layout, className }: Props) {
  const { t } = useTranslation();

  const feed = useMemo(
    () =>
      buildHomePromoFeed(
        posters.map(shopPosterToClientPoster),
        [],
        { nowMs: Date.now(), clientSeed: 0 }
      ),
    [posters]
  );

  if (feed.length === 0) return null;

  return (
    <Section title={t(titleKey)} titleSize="lg" titleAlign="left" className={className}>
      <View className="mt-3 shrink-0">
        <HomePromoCarousel feed={feed} layout={layout} loading={false} t={t} />
      </View>
    </Section>
  );
}