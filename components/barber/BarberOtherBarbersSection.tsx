import React, { useMemo } from 'react';
import { View } from 'react-native';

import type { TeamMemberRelatedEmployee } from '@/api/publicTeamMember';
import type { Locale } from '@/contexts/LanguageContext';
import HomeTodayTeamSection from '@/components/home/HomeTodayTeamSection';
import ThemedText from '@/components/ThemedText';
import type { TranslationKey } from '@/locales';
import { BARBER_DETAIL_SECTION_SPACING } from '@/constants/barberDetailLayout';
import { pickTeamMemberLocalizedField } from '@/utils/teamMemberPageHelpers';
import type { HomeTodayTeamCardModel } from '@/utils/homeTodayTeamHelpers';
import { getPragueTodayDateString } from '@/utils/teamMemberPageHelpers';

type Props = {
  employees: TeamMemberRelatedEmployee[];
  locale: Locale;
  t: (key: TranslationKey) => string;
};

function mapRelatedToCards(
  employees: TeamMemberRelatedEmployee[],
  locale: Locale
): HomeTodayTeamCardModel[] {
  const today = getPragueTodayDateString();
  return employees.map((emp) => {
    const name =
      pickTeamMemberLocalizedField(emp, 'name', locale)?.trim() ||
      emp.name?.trim() ||
      '—';
    return {
      id: emp.id,
      name,
      avatarUrl: emp.avatarUrl?.trim() || null,
      cardMedia: { slides: [] },
      footer: { kind: 'noShift' as const },
      branches: [],
      liveDotVariant: null,
      birthdayBadge: undefined,
      shiftStatusLabel: null,
      shiftPhase: 'none' as const,
      todaySlots: [],
      sortSlotKey: null,
      waitlistDayIso: today,
      waitlistRequireActiveNow: false,
      isNew: false,
    };
  });
}

/** Sekce dole na profilu — bez položky v tab menu. */
export default function BarberOtherBarbersSection({ employees, locale, t }: Props) {
  const cards = useMemo(() => mapRelatedToCards(employees, locale), [employees, locale]);
  if (cards.length === 0) return null;

  return (
    <View nativeID="otherBarbers" className={`w-full max-w-full overflow-hidden ${BARBER_DETAIL_SECTION_SPACING}`}>
      <ThemedText className="mb-3 text-xl font-semibold">{t('barberOtherBarbersTitle')}</ThemedText>
      <HomeTodayTeamSection
        contentOnly
        cards={cards}
        loading={false}
        refreshingAvailability={false}
        error={null}
        locale={locale}
        t={t}
      />
    </View>
  );
}