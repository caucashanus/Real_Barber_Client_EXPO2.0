import React from 'react';

import Favorite from '@/components/Favorite';
import IsNewBadge from '@/components/shared/IsNewBadge';
import TeamCardMediaGallery from '@/components/team/TeamCardMediaGallery';
import type { TranslationKey } from '@/locales';
import type { HomeTodayTeamCardModel } from '@/utils/homeTodayTeamHelpers';

type Props = {
  card: HomeTodayTeamCardModel;
  profileHref: string;
  t: (key: TranslationKey) => string;
  bottomRightOverlay?: React.ReactNode;
};

/** Galerie preview na kartě holiče (homepage / rozvrh). */
export default function TeamMemberCardMediaSlot({
  card,
  profileHref,
  t,
  bottomRightOverlay,
}: Props) {
  if (card.cardMedia.slides.length === 0) return null;

  return (
    <TeamCardMediaGallery
      media={card.cardMedia}
      profileHref={profileHref}
      t={t}
      topLeftOverlay={card.isNew ? <IsNewBadge /> : undefined}
      topRightOverlay={
        <Favorite isWhite title={card.name} entityType="employee" entityId={card.id} size={24} />
      }
      bottomRightOverlay={bottomRightOverlay}
    />
  );
}