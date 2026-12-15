import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import ShopCategoryScreen from '@/components/shop/ShopCategoryScreen';

/** Kategorie e-shopu — stejný shell jako tab `/eshop` (HomeTabs nahoře). */
export default function EshopCategoryTabScreen() {
  const params = useLocalSearchParams<{ slug?: string | string[] }>();
  const raw = params.slug;
  const slug = typeof raw === 'string' ? raw : Array.isArray(raw) ? (raw[0] ?? '') : '';
  return <ShopCategoryScreen slug={slug} embeddedInHomeTabs />;
}