import { Stack } from 'expo-router';
import React from 'react';

import useThemedNavigation from '@/hooks/useThemedNavigation';

/** Profil + Moje nákupy — spodní native tab bar zůstane (trigger `profile`). */
export default function ProfileTabLayout() {
  const { screenOptions } = useThemedNavigation();

  return (
    <Stack screenOptions={{ ...screenOptions, headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="my-orders" />
    </Stack>
  );
}