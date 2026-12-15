import { Stack } from 'expo-router';
import React from 'react';

import { ShopCheckoutProvider } from '@/contexts/ShopCheckoutContext';
import useThemedNavigation from '@/hooks/useThemedNavigation';

/** Order 2 + 3 — sdílený `ShopCheckoutProvider` (jako web checkout layout). */
export default function ShopCheckoutLayout() {
  const { screenOptions } = useThemedNavigation();

  return (
    <ShopCheckoutProvider>
      <Stack screenOptions={{ ...screenOptions, headerShown: false }}>
        <Stack.Screen name="order-2" />
        <Stack.Screen name="order-3" />
      </Stack>
    </ShopCheckoutProvider>
  );
}