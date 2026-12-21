import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { View } from 'react-native';

import type { TeamMemberPageEmployee } from '@/api/publicTeamMember';
import type { Locale } from '@/contexts/LanguageContext';
import ChoiceChipLabel from '@/components/ChoiceChipLabel';
import ThemedText from '@/components/ThemedText';
import Section from '@/components/layout/Section';
import type { TranslationKey } from '@/locales';
import {
  pickTeamMemberLocalizedField,
  teamMemberFavoriteServiceHref,
} from '@/utils/teamMemberPageHelpers';
import { BARBER_DETAIL_SECTION_SPACING } from '@/constants/barberDetailLayout';

interface BarberSkillsSectionProps {
  employee: TeamMemberPageEmployee;
  locale: Locale;
  embedded?: boolean;
  showHeading?: boolean;
  t: (key: TranslationKey) => string;
}

function skillLabels(employee: TeamMemberPageEmployee): string[] {
  const labels: string[] = [];
  for (const label of Object.keys(employee.hairstyleSkills ?? {})) {
    const trimmed = label.trim();
    if (trimmed) labels.push(trimmed);
  }
  for (const label of Object.keys(employee.coloringSkills ?? {})) {
    const trimmed = label.trim();
    if (trimmed) labels.push(trimmed);
  }
  return labels;
}

function favoriteServicesForDisplay(employee: TeamMemberPageEmployee, locale: Locale) {
  return (employee.favoriteServices ?? [])
    .map((service) => {
      const name = pickTeamMemberLocalizedField(service, 'name', locale) ?? service.name;
      const label = name?.trim();
      const href = teamMemberFavoriteServiceHref(service, locale);
      if (!label || !href) return null;
      return { key: service.id.trim(), label, href };
    })
    .filter((row): row is { key: string; label: string; href: string } => row != null);
}

export default function BarberSkillsSection({
  employee,
  locale,
  embedded = false,
  showHeading = true,
  t,
}: BarberSkillsSectionProps) {
  const skills = useMemo(() => skillLabels(employee), [employee]);
  const favorites = useMemo(
    () => favoriteServicesForDisplay(employee, locale),
    [employee, locale]
  );
  const sectionTitle = embedded ? t('barberMyFavorites') : t('barberSkills');

  if (skills.length === 0 && favorites.length === 0) return null;

  const content = (
    <View className={`w-full max-w-full flex-row flex-wrap ${embedded ? '' : 'mt-3'}`}>
      {skills.map((label) => (
        <View key={`skill-${label}`} className="mb-2 mr-2">
          <ChoiceChipLabel label={label} />
        </View>
      ))}
      {favorites.map((item) => (
        <View key={`service-${item.key}`} className="mb-2 mr-2">
          <ChoiceChipLabel
            label={item.label}
            onPress={() => router.push(item.href as never)}
          />
        </View>
      ))}
    </View>
  );

  if (embedded) {
    return (
      <View className={showHeading ? BARBER_DETAIL_SECTION_SPACING : ''}>
        {showHeading ? (
          <ThemedText className="mb-3 text-lg font-semibold">{sectionTitle}</ThemedText>
        ) : null}
        {content}
      </View>
    );
  }

  return (
    <Section title={sectionTitle} titleSize="lg" className="mb-6 mt-8">
      {content}
    </Section>
  );
}