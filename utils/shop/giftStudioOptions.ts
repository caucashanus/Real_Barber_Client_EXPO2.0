export type VoucherType = 'digital' | 'physical';
export type DesignId = 'classic' | 'christmas' | 'birthday';

export type GiftStudioStepSlug = 'type' | 'design' | 'amount' | 'preview';

export const VOUCHER_TYPES: {
  id: VoucherType;
  label: string;
  short: string;
  description: string;
}[] = [
  {
    id: 'digital',
    label: 'Digitální poukaz',
    short: 'Digitální',
    description: 'Okamžitě e-mailem.',
  },
  {
    id: 'physical',
    label: 'Fyzický poukaz',
    short: 'Fyzický',
    description: 'Stylový tištěný dárek.',
  },
];

export const DESIGNS: { id: DesignId; label: string }[] = [
  { id: 'classic', label: 'Klasický' },
  { id: 'christmas', label: 'Vánoční' },
  { id: 'birthday', label: 'Narozeninový' },
];

export const PRESET_AMOUNTS = [500, 1000, 2000, 5000, 10000] as const;
export const MIN_AMOUNT = 500;
export const MAX_AMOUNT = 100_000;

const czk = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 });

/** 2500 → "2 500 Kč" (s nezlomitelnými mezerami) */
export const formatCzk = (value: number) =>
  `${czk.format(value).replace(/\s/g, '\u00a0')}\u00a0Kč`;

export const typeLabel = (id: VoucherType) =>
  VOUCHER_TYPES.find((t) => t.id === id)?.short ?? '–';

export const designLabel = (id: DesignId) =>
  DESIGNS.find((d) => d.id === id)?.label ?? '–';

export function isDigitalOnlyDesign(id: DesignId): boolean {
  return id === 'christmas' || id === 'birthday';
}

/** Šířka náhledu karty — odpovídá `px-global` (24+24), bez dvojitého odečtu. */
export const GIFT_CARD_SM_MAX_WIDTH = 296;
export const GIFT_CARD_DEFAULT_MAX_WIDTH = 400;
/** Horizontální padding scrollu (`px-global` 24+24). */
export const GIFT_CARD_SCREEN_GUTTER_PX = 48;

export function giftCardSmWidth(windowWidth: number): number {
  return Math.min(windowWidth - GIFT_CARD_SCREEN_GUTTER_PX, GIFT_CARD_SM_MAX_WIDTH);
}

export function giftCardDefaultWidth(windowWidth: number): number {
  return Math.min(windowWidth - GIFT_CARD_SCREEN_GUTTER_PX, GIFT_CARD_DEFAULT_MAX_WIDTH);
}

/** Krok 2 — `CardScroller` (Propia Services), náhled sousední karty. */
export const GIFT_STUDIO_DESIGN_CAROUSEL_SPACE = 15;

export function giftStudioDesignCarouselCardWidth(windowWidth: number): number {
  const content = windowWidth - GIFT_CARD_SCREEN_GUTTER_PX;
  return Math.round(Math.min(content * 0.78, GIFT_CARD_SM_MAX_WIDTH));
}