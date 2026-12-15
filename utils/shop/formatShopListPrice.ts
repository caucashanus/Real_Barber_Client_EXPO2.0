import type { ShopProductListItem } from '@real-barber/crm-client';

function formatCzk(amount: number): string {
  return `${new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 0 }).format(amount)} Kč`;
}

function listVariantPrices(product: ShopProductListItem): { from: number; to: number | null } {
  const from =
    product.priceFrom != null && Number.isFinite(product.priceFrom)
      ? product.priceFrom
      : product.price;
  const to =
    product.priceTo != null && Number.isFinite(product.priceTo) ? product.priceTo : null;
  return { from, to };
}

/** Parita web `formatShopListPrice` — `price` v listu je Kč, ne haléře. */
export function formatShopListPriceLabel(
  product: ShopProductListItem,
  fromLabel: string
): string {
  if (!product.hasVariants) {
    return formatCzk(product.price);
  }
  const { from, to } = listVariantPrices(product);
  if (to != null && to !== from) {
    return `${fromLabel} ${formatCzk(from)} – ${formatCzk(to)}`;
  }
  return `${fromLabel} ${formatCzk(from)}`;
}