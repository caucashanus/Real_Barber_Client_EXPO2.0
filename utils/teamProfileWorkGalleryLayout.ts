/**
 * Parita web `teamProfileWorkGalleryLayout.ts` + `app-team-profile-work-gallery-native-spec.md`.
 */

export const WORK_GALLERY_PREVIEW_THUMB_COUNT = 4;
export const WORK_GALLERY_DESKTOP_PREVIEW_COUNT = 1 + WORK_GALLERY_PREVIEW_THUMB_COUNT;

/** Mobilní stage — `min(135vw, 760px, 85svh)`. */
export function getTeamProfileWorkGalleryMobileHeight(
  viewportWidth: number,
  viewportHeight: number
): number {
  const fromWidth = viewportWidth * 1.35;
  const fromVh = viewportHeight * 0.85;
  return Math.round(Math.min(fromWidth, 760, fromVh));
}

/** Překryv sheetu nad galerií (web `-mt-12` = 48px). */
export const TEAM_PROFILE_MOBILE_SHEET_OVERLAP_PX = 48;

/** Horní radius sheetu (web `rounded-t-[28px]`). */
export const TEAM_PROFILE_MOBILE_SHEET_TOP_RADIUS_PX = 28;

/** Počítadlo nad sheetem (web `bottom-16` = 64px). */
export const WORK_GALLERY_MOBILE_COUNTER_BOTTOM_PX = 64;

/** Tap ignorovat po horizontálním posunu větším než tento práh (px). */
export const WORK_GALLERY_TAP_CANCEL_DRAG_PX = 8;

export const WORK_GALLERY_DESKTOP_BREAKPOINT = 1024;

/** Desktop kompozit 48∶25 (šířka : výška). */
export const WORK_GALLERY_DESKTOP_ASPECT_RATIO = 48 / 25;

export type WorkGalleryThumbSlot = {
  gridColumn: string;
  gridRow: string;
  radiusClass: string;
};

/** Parita web `workGalleryThumbSlots` — pro CSS grid na webu; na RN mapujte na flex layout. */
export function workGalleryThumbSlots(thumbCount: number): WorkGalleryThumbSlot[] {
  const cell = 'relative min-h-0 h-full w-full overflow-hidden';
  switch (thumbCount) {
    case 1:
      return [
        {
          gridColumn: '1 / -1',
          gridRow: '1 / -1',
          radiusClass: `${cell} rounded-tr-2xl rounded-br-2xl`,
        },
      ];
    case 2:
      return [
        {
          gridColumn: '1 / -1',
          gridRow: '1 / 2',
          radiusClass: `${cell} rounded-tr-2xl`,
        },
        {
          gridColumn: '1 / -1',
          gridRow: '2 / 3',
          radiusClass: `${cell} rounded-br-2xl`,
        },
      ];
    case 3:
      return [
        { gridColumn: '1 / 2', gridRow: '1 / 2', radiusClass: cell },
        {
          gridColumn: '2 / 3',
          gridRow: '1 / 2',
          radiusClass: `${cell} rounded-tr-2xl`,
        },
        {
          gridColumn: '1 / -1',
          gridRow: '2 / 3',
          radiusClass: `${cell} rounded-br-2xl`,
        },
      ];
    case 4:
    default:
      return [
        { gridColumn: '1 / 2', gridRow: '1 / 2', radiusClass: cell },
        {
          gridColumn: '2 / 3',
          gridRow: '1 / 2',
          radiusClass: `${cell} rounded-tr-2xl`,
        },
        { gridColumn: '1 / 2', gridRow: '2 / 3', radiusClass: cell },
        {
          gridColumn: '2 / 3',
          gridRow: '2 / 3',
          radiusClass: `${cell} rounded-br-2xl`,
        },
      ];
  }
}

export function workGalleryHeroRadiusClass(hasThumbs: boolean): string {
  const cell = 'relative min-h-0 h-full w-full overflow-hidden';
  return hasThumbs ? `${cell} rounded-tl-2xl rounded-bl-2xl` : `${cell} rounded-2xl`;
}