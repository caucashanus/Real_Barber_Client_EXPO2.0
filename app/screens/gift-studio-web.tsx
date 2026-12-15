import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import type { WebViewNavigation } from 'react-native-webview';
import { WebView } from 'react-native-webview';

import Header from '@/components/Header';
import SiteLoadingSpinner from '@/components/SiteLoadingSpinner';
import ThemedText from '@/components/ThemedText';
import { GIFT_STUDIO_WEB_START_URL } from '@/constants/giftStudioWebView';
import { SHOP_ORDER_1_HREF } from '@/constants/shopOrderPaths';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCart } from '@/hooks/useShopCart';
import { useTranslation } from '@/hooks/useTranslation';
import { classifyGiftStudioWebUrl } from '@/utils/giftStudioWebViewUrl';

function dismissGiftStudioWeb() {
  if (router.canDismiss()) {
    router.dismiss();
    return;
  }
  router.back();
}

/** Gift Studio — web pod standardní hlavičkou se šipkou zpět (jako RB Games). */
export default function GiftStudioWebScreen() {
  const { startUrl: startUrlParam } = useLocalSearchParams<{ startUrl?: string }>();
  const startUrl =
    typeof startUrlParam === 'string' && startUrlParam.trim().length > 0
      ? startUrlParam.trim()
      : GIFT_STUDIO_WEB_START_URL;
  const { apiToken } = useAuth();
  const { refresh: refreshCart } = useShopCart();
  const { t } = useTranslation();
  const webViewRef = useRef<WebView>(null);
  const completingRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [blockingHint, setBlockingHint] = useState(false);

  const finishToNativeCart = useCallback(async () => {
    if (completingRef.current) return;
    completingRef.current = true;
    try {
      await refreshCart({ force: true });
    } finally {
      dismissGiftStudioWeb();
      router.push(SHOP_ORDER_1_HREF as never);
    }
  }, [refreshCart]);

  const handleUrl = useCallback(
    (url: string) => {
      const decision = classifyGiftStudioWebUrl(url);
      if (decision === 'complete') {
        webViewRef.current?.stopLoading();
        void finishToNativeCart();
        return;
      }
      if (decision === 'block') {
        setBlockingHint(true);
        webViewRef.current?.stopLoading();
      }
    },
    [finishToNativeCart]
  );

  const onNavigationStateChange = useCallback(
    (event: WebViewNavigation) => {
      if (event.url) handleUrl(event.url);
    },
    [handleUrl]
  );

  const onShouldStartLoadWithRequest = useCallback(
    (event: { url: string }) => {
      const decision = classifyGiftStudioWebUrl(event.url);
      if (decision === 'complete') {
        void finishToNativeCart();
        return false;
      }
      if (decision === 'block') {
        setBlockingHint(true);
        return false;
      }
      return true;
    },
    [finishToNativeCart]
  );

  const onBackPress = useCallback(() => {
    void refreshCart({ force: true });
    dismissGiftStudioWeb();
  }, [refreshCart]);

  if (!apiToken) {
    return (
      <>
        <Stack.Screen
          options={{
            headerShown: false,
            presentation: 'fullScreenModal',
            gestureEnabled: true,
          }}
        />
        <View className="flex-1 bg-light-primary dark:bg-dark-primary">
          <Header
            showBackButton
            title={t('shopGiftStudioWebTitle')}
            onBackPress={onBackPress}
          />
          <View className="flex-1 items-center justify-center p-global">
            <ThemedText className="text-center">{t('shopLoginRequired')}</ThemedText>
          </View>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: false,
          presentation: 'fullScreenModal',
          gestureEnabled: true,
        }}
      />
      <View className="flex-1 bg-light-primary dark:bg-dark-primary">
        <Header
          showBackButton
          title={t('shopGiftStudioWebTitle')}
          onBackPress={onBackPress}
        />
        {blockingHint ? (
          <View className="bg-amber-100 px-global py-2 dark:bg-amber-900/40">
            <ThemedText className="text-center text-xs text-amber-950 dark:text-amber-100">
              {t('shopGiftStudioStayInFlow')}
            </ThemedText>
          </View>
        ) : null}
        <View className="relative flex-1">
          <WebView
            ref={webViewRef}
            source={{ uri: startUrl }}
            className="flex-1 bg-light-primary dark:bg-dark-primary"
            onLoadEnd={() => setLoading(false)}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled={Platform.OS === 'android'}
            setSupportMultipleWindows={false}
            allowsBackForwardNavigationGestures
            onNavigationStateChange={onNavigationStateChange}
            onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
          />
          {loading ? (
            <View className="absolute inset-0 items-center justify-center bg-light-primary dark:bg-dark-primary">
              <SiteLoadingSpinner size="compact" />
            </View>
          ) : null}
        </View>
      </View>
    </>
  );
}