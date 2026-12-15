import { Redirect, useLocalSearchParams } from 'expo-router';
import React from 'react';

import { shopCategoryHref } from '@/constants/shopCategory';

/** Legacy stack — přesměrování do home tab layoutu. */
export default function ShopCategoryStackRedirect() {
  const params = useLocalSearchParams<{ slug?: string | string[] }>();
  const raw = params.slug;
  const slug = typeof raw === 'string' ? raw : Array.isArray(raw) ? (raw[0] ?? '') : '';
  if (!slug.trim()) {
    return <Redirect href="/eshop" />;
  }
  return <Redirect href={shopCategoryHref(slug) as never} />;
}