import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { shopOrderCrmAssetAbsoluteUrl } from '@/utils/shop/shopOrderCrmAssets';

export async function downloadShopOrderVoucherPdf(
  voucherPdfUrl: string,
  apiToken: string,
  fileName: string
): Promise<void> {
  const token = apiToken.trim();
  if (!token) throw new Error('crm_asset_unauthorized');

  const safeName = fileName.replace(/[^\w.-]+/g, '_') || 'voucher.pdf';
  const url = shopOrderCrmAssetAbsoluteUrl(voucherPdfUrl);
  const destination = new File(Paths.cache, safeName);

  const file = await File.downloadFileAsync(url, destination, {
    idempotent: true,
    headers: {
      Accept: 'application/pdf',
      Authorization: `Bearer ${token}`,
    },
  });

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) throw new Error('sharing_unavailable');

  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
  });
}