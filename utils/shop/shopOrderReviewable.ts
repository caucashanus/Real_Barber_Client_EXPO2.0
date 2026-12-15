import type { ShopOrderSituationId } from '@real-barber/domain';

import type { ShopOrderDetailLineUi } from '@/utils/shop/shopOrderDetailUi';

function saleLogId(line: ShopOrderDetailLineUi): string | null {
  const id = line.saleLogId?.trim();
  return id || null;
}

function hasReviewId(line: ShopOrderDetailLineUi): boolean {
  return Boolean(line.reviewId?.trim());
}

export function shopOrderLineCanAccessReview(line: ShopOrderDetailLineUi): boolean {
  const logId = saleLogId(line);
  if (!logId) return false;
  return hasReviewId(line) || line.canReview === true;
}

/** ⋯ menu — recenze jen na přihlášeném detailu, situation `done`. */
export function shopOrderLineReviewMenuVisible(
  situationId: ShopOrderSituationId,
  line: ShopOrderDetailLineUi
): boolean {
  if (situationId !== 'done') return false;
  return shopOrderLineCanAccessReview(line);
}

export function shopOrderLineReviewHref(
  saleLogId: string,
  entityName: string,
  imageUrl?: string | null
): string {
  const imageParam = imageUrl?.trim()
    ? `&entityImage=${encodeURIComponent(imageUrl.trim())}`
    : '';
  return `/screens/review?entityType=sale_log&entityId=${encodeURIComponent(saleLogId)}&entityName=${encodeURIComponent(entityName)}${imageParam}`;
}