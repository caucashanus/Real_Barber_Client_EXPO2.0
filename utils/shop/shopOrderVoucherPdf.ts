import type { ShopOrderDetailLineUi, ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';

export function shopOrderLineHasVoucherPdf(line: ShopOrderDetailLineUi): boolean {
  return Boolean(line.voucherPdfUrl?.trim());
}

export function shopOrderVoucherPdfFileName(line: ShopOrderDetailLineUi): string {
  const code = line.voucherCode?.trim();
  if (code) return `voucher-${code}.pdf`;
  return 'voucher.pdf';
}