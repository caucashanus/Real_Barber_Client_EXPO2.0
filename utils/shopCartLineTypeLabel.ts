import type { ShopCartLineType } from '@real-barber/crm-client';
import type { TranslationKey } from '@/locales';

export function shopCartLineTypeLabelKey(lineType: ShopCartLineType): TranslationKey {
  switch (lineType) {
    case 'voucher_digital':
      return 'shopLineTypeDigitalVoucher';
    case 'voucher_physical':
      return 'shopLineTypePhysicalVoucher';
    default:
      return 'shopLineTypeMerchandise';
  }
}