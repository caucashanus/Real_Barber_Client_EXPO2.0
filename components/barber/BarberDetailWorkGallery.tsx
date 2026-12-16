import React from 'react';

import type { TeamMemberMediaItem } from '@/api/publicTeamMember';
import type { TranslationKey } from '@/locales';
import { barberWorkMediaForHero } from '@/utils/barberDetailHero';
import { WORK_GALLERY_DESKTOP_BREAKPOINT } from '@/utils/teamProfileWorkGalleryLayout';

import BarberDetailHero from '@/components/barber/BarberDetailHero';
import BarberDetailWorkGalleryDesktop from '@/components/barber/BarberDetailWorkGalleryDesktop';

type Props = {
  workMedia: TeamMemberMediaItem[];
  screenWidth: number;
  screenHeight: number;
  /** Šířka obsahu u desktop galerie (bez page paddingu). */
  contentWidth?: number;
  onMediaPress?: (item: TeamMemberMediaItem, index: number) => void;
  t: (key: TranslationKey) => string;
};

export default function BarberDetailWorkGallery({
  workMedia,
  screenWidth,
  screenHeight,
  contentWidth,
  onMediaPress,
  t,
}: Props) {
  const slides = barberWorkMediaForHero(workMedia);
  if (slides.length === 0) {
    return null;
  }

  if (screenWidth >= WORK_GALLERY_DESKTOP_BREAKPOINT) {
    const width = contentWidth ?? screenWidth;
    return (
      <BarberDetailWorkGalleryDesktop
        workMedia={slides}
        screenWidth={screenWidth}
        contentWidth={width}
        onMediaPress={onMediaPress}
        t={t}
      />
    );
  }

  return (
    <BarberDetailHero
      workMedia={slides}
      screenWidth={screenWidth}
      screenHeight={screenHeight}
      onMediaPress={onMediaPress}
      t={t}
    />
  );
}