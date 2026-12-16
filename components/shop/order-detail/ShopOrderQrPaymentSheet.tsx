import { Image } from 'expo-image';
import React, { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import type { ActionSheetRef } from 'react-native-actions-sheet';
import QRCode from 'react-native-qrcode-svg';

import ActionSheetThemed from '@/components/ActionSheetThemed';
import ListLink from '@/components/ListLink';
import CopyIconButton from '@/components/shared/CopyIconButton';
import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';
import {
  fetchShopOrderCrmAsset,
  shopOrderAccountPaymentQrPath,
} from '@/utils/shop/shopOrderCrmAssets';
import type { ShopOrderPaymentTransferUi } from '@/utils/shop/resolveShopOrderPaymentUi';

type Props = {
  orderId: string;
  apiToken: string | null;
  payment: ShopOrderPaymentTransferUi | null;
  showQrCodeOnOpen?: boolean;
};

function TransferRow({
  label,
  value,
  copyValue,
}: {
  label: string;
  value: string;
  copyValue: string;
}) {
  if (!value?.trim()) return null;
  const valueTextStyle = Platform.OS === 'android' ? { includeFontPadding: false as const } : undefined;
  return (
    <View className="w-full flex-row items-center gap-3">
      <View className="min-w-0 flex-1 gap-0.5">
        <ThemedText className="text-left text-xs leading-4 text-light-subtext dark:text-dark-subtext">
          {label}
        </ThemedText>
        <ThemedText
          className="text-left text-base font-semibold leading-6"
          style={valueTextStyle}>
          {value}
        </ThemedText>
      </View>
      <CopyIconButton
        value={copyValue}
        accessibilityLabel={label}
        className="h-9 w-9 shrink-0 items-center justify-center active:opacity-60"
      />
    </View>
  );
}

const ShopOrderQrPaymentSheet = forwardRef<ActionSheetRef, Props>(function ShopOrderQrPaymentSheet(
  { orderId, apiToken, payment, showQrCodeOnOpen = false },
  ref
) {
  const { t } = useTranslation();
  const innerRef = useRef<ActionSheetRef | null>(null);
  const [qrVisible, setQrVisible] = useState(false);
  const [qrImageUri, setQrImageUri] = useState<string | null>(null);

  const setRef = useCallback(
    (node: ActionSheetRef | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref != null) (ref as React.MutableRefObject<ActionSheetRef | null>).current = node;
    },
    [ref]
  );

  useEffect(() => {
    setQrVisible(showQrCodeOnOpen);
  }, [showQrCodeOnOpen]);

  useEffect(() => {
    if (!qrVisible || !payment || !apiToken?.trim()) {
      setQrImageUri(null);
      return;
    }
    const url =
      payment.qrImageUrl?.trim() ||
      shopOrderAccountPaymentQrPath(orderId);
    let cancelled = false;
    void (async () => {
      try {
        const buffer = await fetchShopOrderCrmAsset(url, apiToken);
        const base64 = uint8ToBase64(new Uint8Array(buffer));
        if (!cancelled) {
          setQrImageUri(`data:image/png;base64,${base64}`);
        }
      } catch {
        if (!cancelled) setQrImageUri(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [apiToken, orderId, payment, qrVisible]);

  const shareAndRevealQr = async () => {
    if (payment) {
      const text = [
        t('shopQrPaymentShareMessage'),
        '',
        `${t('shopQrPaymentAccountDomestic')}: ${payment.accountDisplay}`,
        `${t('shopQrPaymentVariableSymbol')}: ${payment.variableSymbol}`,
        `${t('shopOrderDetailTransferAmountDue')}: ${payment.amountDisplay}`,
      ].join('\n');
      try {
        await Share.share({ message: text });
      } catch {
        /* user dismissed */
      }
    }
    setQrVisible(true);
  };

  const qrPayload = payment?.qrPayload?.trim() ?? '';

  return (
    <ActionSheetThemed ref={setRef} fitContent gestureEnabled onClose={() => setQrVisible(false)}>
      <View className="gap-4 px-global pb-8 pt-2">
        <ThemedText className="text-lg font-bold">
          {t('shopOrderDetailTransferPaymentTitle')}
        </ThemedText>
        {payment ? (
          <View className="gap-3">
            <View className="gap-3">
              <TransferRow
                label={t('shopQrPaymentAccountDomestic')}
                value={payment.accountDisplay}
                copyValue={payment.accountCopy}
              />
              <TransferRow
                label={t('shopQrPaymentVariableSymbol')}
                value={payment.variableSymbol}
                copyValue={payment.variableSymbol}
              />
              <TransferRow
                label={t('shopOrderDetailTransferAmountDue')}
                value={payment.amountDisplay}
                copyValue={payment.amountCopy}
              />
            </View>
            {qrVisible ? (
              qrImageUri ? (
                <View className="items-center">
                  <Image source={{ uri: qrImageUri }} style={{ width: 220, height: 220 }} />
                </View>
              ) : qrPayload ? (
                <View className="items-center rounded-2xl bg-white p-4">
                  <QRCode value={qrPayload} size={220} />
                </View>
              ) : null
            ) : (
              <ListLink
                icon="QrCode"
                title={t('shopOrderDetailShowQrCode')}
                showChevron
                className="px-0 py-1"
                iconSize={20}
                onPress={() => void shareAndRevealQr()}
                accessibilityLabel={t('shopOrderDetailShowQrCode')}
              />
            )}
          </View>
        ) : null}
      </View>
    </ActionSheetThemed>
  );
});

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return globalThis.btoa(binary);
}

export default ShopOrderQrPaymentSheet;