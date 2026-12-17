import { router, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { View } from 'react-native';

import { useAuth } from '@/contexts/AuthContext';
import {
  isAuthFlowRoute,
  isLoginCompleteEmailRoute,
  isPublicRoute,
  LOGIN_COMPLETE_EMAIL_PATH,
  LOGIN_PATH,
} from '@/constants/authRoutes';
import { isClientMissingRequiredEmail } from '@/utils/signupHelpers';
import AppColdStartSplash from '@/components/AppColdStartSplash';
import OperatorFloatingButton from '@/components/OperatorFloatingButton';
import ShopCartFloatingButton from '@/components/shop/ShopCartFloatingButton';
import { useAppBootstrapGate } from '@/hooks/useAppBootstrapGate';
import { useColdStartHomePrefetchGate } from '@/hooks/useColdStartHomePrefetchGate';
import { useNetworkConnectivity } from '@/hooks/useNetworkConnectivity';

const ROOT_SHELL_CLASS = 'flex-1 bg-light-primary dark:bg-dark-primary';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { apiToken, client, isLoading } = useAuth();
  const pathname = usePathname();
  const showAuthBootstrap = useAppBootstrapGate(isLoading);
  const homePrefetchReady = useColdStartHomePrefetchGate(apiToken);
  const showColdStart = showAuthBootstrap || !homePrefetchReady;
  const { offline: networkOffline } = useNetworkConnectivity();

  useEffect(() => {
    if (!showColdStart) return;
    void SplashScreen.hideAsync();
  }, [showColdStart]);

  /** Imperativní navigace — `<Redirect>` zde odpojovalo celý root `Stack` a při odhlášení házelo expo-router do smyčky. */
  useEffect(() => {
    if (showColdStart) return;

    if (!apiToken && !isPublicRoute(pathname)) {
      if (pathname !== LOGIN_PATH && !pathname.startsWith(`${LOGIN_PATH}/`)) {
        router.replace(LOGIN_PATH);
      }
      return;
    }

    if (
      apiToken &&
      client &&
      isClientMissingRequiredEmail(client) &&
      !isLoginCompleteEmailRoute(pathname)
    ) {
      if (
        pathname !== LOGIN_COMPLETE_EMAIL_PATH &&
        !pathname.startsWith(`${LOGIN_COMPLETE_EMAIL_PATH}/`)
      ) {
        router.replace(LOGIN_COMPLETE_EMAIL_PATH);
      }
      return;
    }

    if (apiToken && isAuthFlowRoute(pathname)) {
      router.replace('/real-barber');
    }
  }, [showColdStart, apiToken, client, pathname]);

  if (showColdStart) {
    return (
      <View className={ROOT_SHELL_CLASS}>
        <AppColdStartSplash />
      </View>
    );
  }

  return (
    <View className={ROOT_SHELL_CLASS}>
      {children}
      {apiToken && !networkOffline ? (
        <>
          <ShopCartFloatingButton />
          <OperatorFloatingButton />
        </>
      ) : null}
    </View>
  );
}