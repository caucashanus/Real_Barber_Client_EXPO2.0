import { CRM_BASE } from '@/api/http';

export function shopOrderCrmAssetAbsoluteUrl(pathOrUrl: string): string {
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return trimmed;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  const base = CRM_BASE.replace(/\/$/, '');
  const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${base}${path}`;
}

export function shopOrderAccountPaymentQrPath(orderId: string): string {
  return shopOrderCrmAssetAbsoluteUrl(
    `/api/client/orders/${encodeURIComponent(orderId.trim())}/payment-qr`
  );
}

export async function fetchShopOrderCrmAsset(
  pathOrUrl: string,
  apiToken: string
): Promise<ArrayBuffer> {
  const token = apiToken.trim();
  if (!token) throw new Error('crm_asset_unauthorized');

  const url = shopOrderCrmAssetAbsoluteUrl(pathOrUrl);
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: '*/*',
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`crm_asset_${res.status}`);
  return res.arrayBuffer();
}