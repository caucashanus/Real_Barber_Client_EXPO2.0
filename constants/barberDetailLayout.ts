import { CONTENT_HORIZONTAL_PADDING } from '@/utils/contentCarouselLayout';
import {
  TEAM_PROFILE_MOBILE_SHEET_OVERLAP_PX,
  TEAM_PROFILE_MOBILE_SHEET_TOP_RADIUS_PX,
  getTeamProfileWorkGalleryMobileHeight,
} from '@/utils/teamProfileWorkGalleryLayout';

/** Vertical spacing between barber detail sections (tailwind `global` = 24px). */
export const BARBER_DETAIL_SECTION_SPACING = 'mb-global' as const;

/** Sentinel pod hlavním CTA Rezervovat pro pin mobilní lišty (web `team-profile-pin-sentinel`). */
export const BARBER_DETAIL_RESERVE_PIN_SENTINEL_HEIGHT = 1;

/** Sentinel pod řádkem sekcčních tabů — pin tabů do sticky lišty. */
export const BARBER_DETAIL_SECTION_TABS_PIN_SENTINEL_HEIGHT = 1;

/** Mezera pod textovým menu sekcí před prvním nadpisem sekce. */
export const BARBER_PROFILE_SECTION_TABS_CONTENT_GAP_PX = 24;

/** Výška druhého řádku sticky lišty se sekčními taby (bez paddingů). */
export const BARBER_DETAIL_SECTION_TABS_STICKY_ROW_HEIGHT = 46;

/** scrollTo + scroll spy — sekce pod sticky lištou a taby (≈ web scroll-mt). */
export const BARBER_PROFILE_SECTION_SCROLL_OFFSET_PX = 120;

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
