import { CONTENT_HORIZONTAL_PADDING } from '@/utils/contentCarouselLayout';
import {
  TEAM_PROFILE_MOBILE_SHEET_OVERLAP_PX,
  TEAM_PROFILE_MOBILE_SHEET_TOP_RADIUS_PX,
  getTeamProfileWorkGalleryMobileHeight,
} from '@/utils/teamProfileWorkGalleryLayout';

/** Vertical spacing between barber detail sections (tailwind `global` = 24px). */
export const BARBER_DETAIL_SECTION_SPACING = 'mb-global' as const;

/** Galerie ukázky práce nahoře — spec `app-team-profile-work-gallery-native-spec.md`. */
export const BARBER_DETAIL_HERO_MEDIA_ENABLED = true;

/** Sheet překrývá spodek galerie (web `-mt-12`). */
export const BARBER_DETAIL_SHEET_OVERLAP_PX = TEAM_PROFILE_MOBILE_SHEET_OVERLAP_PX;

export const BARBER_DETAIL_SHEET_TOP_RADIUS_PX = TEAM_PROFILE_MOBILE_SHEET_TOP_RADIUS_PX;

export function getBarberDetailHeroHeight(screenWidth: number, screenHeight: number): number {
  return getTeamProfileWorkGalleryMobileHeight(screenWidth, screenHeight);
}

/** Map tile on branch detail — slightly shorter than promo 3:2 carousel. */
export const BRANCH_DETAIL_MAP_ASPECT_RATIO = 16 / 10;

export function getBranchDetailMapSize(screenWidth: number) {
  const width = screenWidth - CONTENT_HORIZONTAL_PADDING;
  return {
    width,
    height: Math.round(width / BRANCH_DETAIL_MAP_ASPECT_RATIO),
  };
}
