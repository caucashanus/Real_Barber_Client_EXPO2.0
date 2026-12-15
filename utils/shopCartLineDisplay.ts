import type { ShopCartLine, ShopCartLineType } from '@real-barber/crm-client';

import type { TranslationKey } from '@/locales';

import { shopCartLineTypeLabelKey } from '@/utils/shopCartLineTypeLabel';

type LineSubtitleInput = {
  categoryName?: string | null;
  lineType: ShopCartLineType;
};

export function shopLineSubtitle(
  line: LineSubtitleInput
): { kind: 'text'; text: string } | { kind: 'i18n'; key: TranslationKey } | null {
  const category = line.categoryName?.trim();
  if (category) return { kind: 'text', text: category };
  if (line.lineType !== 'merchandise') {
    return { kind: 'i18n', key: shopCartLineTypeLabelKey(line.lineType) };
  }
  return null;
}

export function shopCartLineSubtitle(
  line: ShopCartLine
): { kind: 'text'; text: string } | { kind: 'i18n'; key: TranslationKey } | null {
  return shopLineSubtitle(line);
}

export function sumShopCartCashbackRbc(lines: ShopCartLine[]): number {
  return lines.reduce((acc, line) => acc + (line.cashback?.amountRbc ?? 0), 0);
}