import type { TeamMemberPageEmployee } from '@/api/publicTeamMember';
import type { Locale } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/locales';
import { hasSkillContent } from '@/utils/teamMemberPageHelpers';

export type TeamProfileNavSectionId =
  | 'availability'
  | 'nearestSlots'
  | 'skills'
  | 'about'
  | 'reviews'
  | 'work';

export type TeamProfileNavSection = {
  id: TeamProfileNavSectionId;
  titleKey: TranslationKey;
};

type BuildParams = {
  locale: Locale;
  employee: TeamMemberPageEmployee;
  bio: string | null;
  shiftCalendarConfigured: boolean;
  showNearestSlots: boolean;
  displayTotalReviews: number;
  showHeroWorkGallery: boolean;
};

function skillsNavTitleKey(employee: TeamMemberPageEmployee, locale: Locale): TranslationKey {
  const skillKeys = [
    ...Object.keys(employee.hairstyleSkills ?? {}),
    ...Object.keys(employee.coloringSkills ?? {}),
  ].filter((k) => k.trim());
  const favCount = (employee.favoriteServices ?? []).length;
  if (skillKeys.length === 0 && favCount > 0) return 'barberMyFavorites';
  return 'barberSkills';
}

/** Parita web `buildTeamProfileNavSections` — bez „Další holiči“ a bez galerie při hero. */
export function buildTeamProfileNavSections(params: BuildParams): TeamProfileNavSection[] {
  const { employee, bio, shiftCalendarConfigured, showNearestSlots, displayTotalReviews, showHeroWorkGallery } =
    params;
  const sections: TeamProfileNavSection[] = [];

  if (shiftCalendarConfigured) {
    sections.push({ id: 'availability', titleKey: 'barberAvailability' });
  }
  if (showNearestSlots) {
    sections.push({ id: 'nearestSlots', titleKey: 'barberNearestSlotsTitle' });
  }
  if (hasSkillContent(employee)) {
    sections.push({ id: 'skills', titleKey: skillsNavTitleKey(employee, params.locale) });
  }
  if (bio?.trim()) {
    sections.push({ id: 'about', titleKey: 'barberAboutMe' });
  }
  sections.push({ id: 'reviews', titleKey: 'barberReview' });
  if (!showHeroWorkGallery && (employee.media?.length ?? 0) > 0) {
    sections.push({ id: 'work', titleKey: 'barberWorkSamples' });
  }

  return sections;
}