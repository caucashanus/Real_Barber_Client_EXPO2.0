import { Stack } from 'expo-router';
import React from 'react';

import useThemedNavigation from '@/hooks/useThemedNavigation';

/** Checkout Order 1–3 pod HomeTabs + spodní tab bar (parita web mobil). */
export default function ShopCheckoutTabLayout() {
  const { screenOptions } = useThemedNavigation();

  return (
    <Stack screenOptions={{ ...screenOptions, headerShown: false }}>
      <Stack.Screen name="cart" />
      <Stack.Screen name="(checkout)" />
    </Stack>
  );
}