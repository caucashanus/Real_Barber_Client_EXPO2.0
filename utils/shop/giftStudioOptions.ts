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

export const PRESET_AMOUNTS = [500, 1000, 2000, 4000, 10000] as const;
export const MIN_AMOUNT = 500;
export const MAX_AMOUNT = 50_000;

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