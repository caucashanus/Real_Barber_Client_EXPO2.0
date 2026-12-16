import { resolveShopOrderSituation } from '@real-barber/domain';

import type { TranslationKey } from '@/locales';
import { buildBranchProfileSmsLink } from '@/utils/branchProfileContactLinks';
import { fillTranslationParams } from '@/utils/fillTranslationParams';
import { shopOrderDetailToRules } from '@/utils/shop/shopOrderDetailRules';
import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';

export type ShopOrderCancelProfile = {
  firstName?: string | null;
  lastName?: string | null;
} | null;

export function shopOrderCancelRequestCode(orderNumber: number | null | undefined): string {
  if (orderNumber == null || !Number.isFinite(orderNumber)) return '';
  return String(Math.trunc(orderNumber));
}

export function shopOrderCancelCustomerName(
  billing: { fullName?: string } | null | undefined,
  profile?: ShopOrderCancelProfile
): string {
  const fromBilling = billing?.fullName?.trim();
  if (fromBilling) return fromBilling;
  return [profile?.firstName, profile?.lastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(' ');
}

export function shopOrderCancelSmsBody(
  order: ShopOrderDetailUi,
  profile: ShopOrderCancelProfile,
  t: (key: TranslationKey) => string
): string {
  const code = shopOrderCancelRequestCode(order.orderNumber);
  const name = shopOrderCancelCustomerName(order.billing, profile).trim();
  if (code) {
    return fillTranslationParams(t('shopOrderDetailCancelRequestSms'), { code, name });
  }
  return fillTranslationParams(t('shopOrderDetailCancelRequestSmsNoCode'), { name });
}

export function shopOrderCancelSmsHrefForOrder(
  order: ShopOrderDetailUi,
  profile: ShopOrderCancelProfile,
  t: (key: TranslationKey) => string
): string {
  return buildBranchProfileSmsLink(shopOrderCancelSmsBody(order, profile, t));
}

export function shopOrderCanRequestCancel(order: ShopOrderDetailUi): boolean {
  if (!order.allowedActions.includes('cancel')) return false;
  const situation = resolveShopOrderSituation(shopOrderDetailToRules(order));
  return situation === 'pay' || situation === 'work';
}