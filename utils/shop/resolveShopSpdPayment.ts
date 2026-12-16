import { buildCzechSpdPaymentString } from '@real-barber/domain';
import { formatPriceMinor } from '@real-barber/domain';

import { getShopQrPaymentConfig } from '@/constants/shopQrPayment';
import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';

export type ShopSpdPaymentUi = {
  spd: string;
  accountDisplay: string;
  accountCopy: string;
  variableSymbol: string;
  amountDisplay: string;
  amountCopy: string;
};

export function resolveShopSpdPayment(order: ShopOrderDetailUi): ShopSpdPaymentUi | null {
  const bank = getShopQrPaymentConfig();
  const bt = order.bankTransfer;
  const variableSymbol =
    bt?.variableSymbol?.trim() ||
    (order.orderNumber != null ? String(order.orderNumber) : '');
  if (!variableSymbol) return null;

  const amountMinor =
    bt?.amountMinor ?? order.remainderDueMinor ?? order.totalAmountMinor;
  const currency = bt?.currency ?? order.currency;

  const iban = (bt?.iban?.replace(/\s+/g, '') || bank.iban || '').trim();
  const accountDisplay =
    bank.domesticAccount.trim() || bt?.iban?.trim() || bank.iban || '';

  let spd: string | null = null;
  if (iban) {
    try {
      spd = buildCzechSpdPaymentString({
        iban,
        amountMinor,
        currency,
        variableSymbol,
        message: bt?.message?.trim() || bank.message,
        accountName: bank.accountName,
      });
    } catch {
      spd = null;
    }
  }

  const accountCopy = accountDisplay.replace(/\s+/g, '') || iban;
  const amountCopy = (amountMinor / 100).toFixed(2);
  return {
    spd: spd ?? '',
    accountDisplay,
    accountCopy,
    variableSymbol,
    amountDisplay: formatPriceMinor(amountMinor, currency),
    amountCopy,
  };
}