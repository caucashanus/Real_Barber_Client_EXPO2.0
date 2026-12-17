import '../global.css';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { NativeWindStyleSheet } from 'nativewind';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';

SplashScreen.preventAutoHideAsync().catch(() => {});

if (Platform.OS === 'ios') {
  require('@/utils/registerIosWidgets');
}
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { vexo } from 'vexo-analytics';

import { AccentColorProvider } from '@/contexts/AccentColorContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { BookingsBadgeProvider } from '@/contexts/BookingsBadgeContext';
import { CommerceNavBadgeProvider } from '@/contexts/CommerceNavBadgeContext';
import { ShopCartProvider } from '@/contexts/ShopCartContext';
import { ShopCrmProvider } from '@/contexts/ShopCrmContext';
import { BranchFilterProvider } from '@/contexts/BranchFilterContext';
import { FavoritesSyncProvider } from '@/contexts/FavoritesSyncContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import LiveActivityPushProvider from '@/contexts/LiveActivityPushProvider';
import PushNotificationsProvider from '@/contexts/PushNotificationsProvider';
import { SelectedPurchaseProvider } from '@/contexts/SelectedPurchaseContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { CopyFeedbackProvider } from '@/contexts/CopyFeedbackContext';
import { PhoneCallFeedbackProvider } from '@/contexts/PhoneCallFeedbackContext';
import { NetworkConnectivityProvider } from '@/contexts/NetworkConnectivityContext';
import { TransferRecipientProvider } from '@/contexts/TransferRecipientContext';
import useThemedNavigation from '@/hooks/useThemedNavigation';
import { useListingCacheResume } from '@/hooks/useListingCacheResume';

import AuthGuard from '@/components/AuthGuard';
import ForceUpdateGate from '@/components/ForceUpdateGate';
import OfflineGate from '@/components/OfflineGate';
import PromoBannerGate from '@/components/PromoBannerGate';
import { APP_OPENS_KEY } from '@/constants/appOpens';
import { preloadHapticFeedbackPreference } from '@/utils/hapticFeedbackPreference';

export { APP_OPENS_KEY };

if (!__DEV__) {
  vexo('03e85209-b9e7-49b5-b098-0712f981606e');
}

async function incrementAppOpens(): Promise<void> {
  const raw = await AsyncStorage.getItem(APP_OPENS_KEY).catch(() => null);
  const current = parseInt(raw ?? '0', 10) || 0;
  await AsyncStorage.setItem(APP_OPENS_KEY, String(current + 1)).catch(() => {});
}

NativeWindStyleSheet.setOutput({
  default: 'native',
});

function ThemedLayout() {
  const { ThemedStatusBar, screenOptions } = useThemedNavigation();
  useListingCacheResume();

  useEffect(() => {
    incrementAppOpens();
  }, []);

  return (
    <>
      <ThemedStatusBar />
      <Stack screenOptions={screenOptions}>
        <Stack.Screen
          name="screens/in-app-web"
          options={
            Platform.OS === 'ios'
              ? {
                  presentation: 'formSheet',
                  sheetAllowedDetents: [0.55, 0.92],
                  sheetInitialDetentIndex: 0,
                  sheetGrabberVisible: true,
                  sheetExpandsWhenScrolledToEdge: true,
                }
              : { presentation: 'modal' }
          }
        />
        <Stack.Screen
          name="screens/rb-games"
          options={{
            headerShown: false,
            presentation: 'fullScreenModal',
            gestureEnabled: true,
          }}
        />
        <Stack.Screen
          name="screens/gift-studio-web"
          options={{
            headerShown: false,
            presentation: 'fullScreenModal',
            gestureEnabled: true,
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    void preloadHapticFeedbackPreference();
  }, []);

  return (
    <GestureHandlerRootView
      className={`bg-light-primary dark:bg-dark-primary ${Platform.OS === 'ios' ? 'pb-0 ' : ''}`}
      style={{ flex: 1 }}>
      <LanguageProvider>
        <ThemeProvider>
          <CopyFeedbackProvider>
            <AccentColorProvider>
              <AuthProvider>
                <ShopCrmProvider>
                  <CommerceNavBadgeProvider>
                  <ShopCartProvider>
                <BookingsBadgeProvider>
                  <TransferRecipientProvider>
                    <SelectedPurchaseProvider>
                      <BranchFilterProvider>
                        <FavoritesSyncProvider>
                          <PushNotificationsProvider>
                            <LiveActivityPushProvider>
                              <NetworkConnectivityProvider>
                              <AuthGuard>
                                <PhoneCallFeedbackProvider>
                                  <ForceUpdateGate>
                                    <OfflineGate>
                                      <PromoBannerGate>
                                        <ThemedLayout />
                                      </PromoBannerGate>
                                    </OfflineGate>
                                  </ForceUpdateGate>
                                </PhoneCallFeedbackProvider>
                              </AuthGuard>
                              </NetworkConnectivityProvider>
                            </LiveActivityPushProvider>
                          </PushNotificationsProvider>
                        </FavoritesSyncProvider>
                      </BranchFilterProvider>
                    </SelectedPurchaseProvider>
                  </TransferRecipientProvider>
                </BookingsBadgeProvider>
                  </ShopCartProvider>
                  </CommerceNavBadgeProvider>
                </ShopCrmProvider>
              </AuthProvider>
            </AccentColorProvider>
          </CopyFeedbackProvider>
        </ThemeProvider>
      </LanguageProvider>
    </GestureHandlerRootView>
  );
}
