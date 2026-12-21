import React from 'react';
import { View } from 'react-native';

import Favorite from '@/components/Favorite';
import InvertedFlowButton from '@/components/shared/InvertedFlowButton';
import type { TranslationKey } from '@/locales';
import { buildBarberBookingHref } from '@/utils/teamMemberPageHelpers';

type Props = {
  employeeId: string;
  displayName: string;
  t: (key: TranslationKey) => string;
};

/** Stejná výška jako `InvertedFlowButton` size medium. */
export const BARBER_PROFILE_BOOK_CTA_HEIGHT = 44;

/** Mobilní profil holiče — `bookBlock` (web `TeamMemberProfileContactActions`). */
export default function BarberProfileBookCtaRow({ employeeId, displayName, t }: Props) {
  const bookingHref = buildBarberBookingHref({ employeeId });

  return (
    <View className="w-full flex-row items-center" style={{ columnGap: 8 }}>
      {employeeId ? (
        <Favorite
          variant="pill"
          size={18}
          productName={displayName}
          title={displayName}
          entityType="employee"
          entityId={employeeId}
          className="shrink-0"
          pillMinHeight={BARBER_PROFILE_BOOK_CTA_HEIGHT}
        />
      ) : null}
      <InvertedFlowButton
        title={t('commonReserve')}
        size="medium"
        className="min-w-0 flex-1"
        textClassName="font-bold"
        style={{ minHeight: BARBER_PROFILE_BOOK_CTA_HEIGHT }}
        href={bookingHref}
      />
    </View>
  );
}