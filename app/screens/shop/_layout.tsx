/**
 * E-shop stack. Checkout: Order 1 = `cart`; Order 2/3 = `order-2`, `order-3` (viz `shopOrderPaths.ts`).
 */
import { Stack } from 'expo-router';
import React from 'react';

import useThemedNavigation from '@/hooks/useThemedNavigation';

export default function ShopLayout() {
  const { screenOptions } = useThemedNavigation();

  return (
    <Stack screenOptions={{ ...screenOptions, headerShown: false }}>
      <Stack.Screen name="catalog" />
      <Stack.Screen name="category/[slug]" />
      <Stack.Screen name="cart" />
      <Stack.Screen name="(checkout)" />
      <Stack.Screen name="product/[id]" />
      <Stack.Screen name="order-detail" />
      <Stack.Screen name="my-orders" />
    </Stack>
  );
}