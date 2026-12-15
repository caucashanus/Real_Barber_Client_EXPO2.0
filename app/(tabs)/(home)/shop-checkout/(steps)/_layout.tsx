import { Stack } from 'expo-router';
import React from 'react';

/** Jen redirecty order-2/3 — žádný checkout provider. */
export default function ShopCheckoutStepsRedirectLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}