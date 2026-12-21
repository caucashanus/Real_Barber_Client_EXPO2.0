/** Parita web `giftStudioCardAmountLayout` + docs/gift-studio-svg-for-native/README.md */
export const GIFT_STUDIO_DIGITAL_CARD_VIEWBOX = {
  width: 595,
  height: 785.56,
} as const;

/** Baseline Y pevné částky v digitálním SVG (user units). */
export const GIFT_STUDIO_DIGITAL_AMOUNT_BASELINE_Y = 458;
export const GIFT_STUDIO_DIGITAL_AMOUNT_FONT_SIZE = 40;
export const GIFT_STUDIO_DIGITAL_AMOUNT_COLOR = '#1f1f1f';

/** Odhad posunu od baseline k horní hraně textu (Roboto bold). */
const BASELINE_TO_TOP_EM = 0.82;

export function giftStudioDigitalAmountOverlayStyle(cardHeight: number) {
  const scale = cardHeight / GIFT_STUDIO_DIGITAL_CARD_VIEWBOX.height;
  const fontSize = GIFT_STUDIO_DIGITAL_AMOUNT_FONT_SIZE * scale;
  const baselineY = GIFT_STUDIO_DIGITAL_AMOUNT_BASELINE_Y * scale;

  return {
    fontSize,
    top: baselineY - fontSize * BASELINE_TO_TOP_EM,
    color: GIFT_STUDIO_DIGITAL_AMOUNT_COLOR,
  };
}