import type { Href } from 'expo-router';

import { shopCategoryHref } from '@/constants/shopCategory';
import type { TranslationKey } from '@/locales';

export type BreadcrumbItem = {
  name: string;
  /** Interní route; bez href = aktuální stránka (neklikací). */
  href?: Href;
};

export const BREADCRUMB_BRAND = 'Real Barber';

export const BREADCRUMB_APP_ROUTES = {
  home: '/real-barber' as Href,
  branches: '/branches' as Href,
  services: '/services' as Href,
  team: '/experience' as Href,
  inspirace: '/inspirace' as Href,
  guides: '/guides' as Href,
  eshop: '/eshop' as Href,
} as const;

/** Mobil PDP — zkrácený aktuální segment (parita web breadcrumbs). */
export function truncateBreadcrumbLabel(label: string, maxLen = 28): string {
  const trimmed = label.trim();
  if (trimmed.length <= maxLen) return trimmed;
  return `${trimmed.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`;
}

type Translate = (key: TranslationKey) => string;

export function branchBreadcrumbItems(branchName: string, t: Translate): BreadcrumbItem[] {
  return [
    { name: BREADCRUMB_BRAND, href: BREADCRUMB_APP_ROUTES.home },
    { name: t('tabBranches'), href: BREADCRUMB_APP_ROUTES.branches },
    { name: branchName },
  ];
}

export function serviceBreadcrumbItems(serviceName: string, t: Translate): BreadcrumbItem[] {
  return [
    { name: BREADCRUMB_BRAND, href: BREADCRUMB_APP_ROUTES.home },
    { name: t('tabServices'), href: BREADCRUMB_APP_ROUTES.services },
    { name: serviceName },
  ];
}

export function teamMemberBreadcrumbItems(memberName: string, t: Translate): BreadcrumbItem[] {
  return [
    { name: BREADCRUMB_BRAND, href: BREADCRUMB_APP_ROUTES.home },
    { name: t('tabBarbers'), href: BREADCRUMB_APP_ROUTES.team },
    { name: memberName },
  ];
}

export function hairstyleBreadcrumbItems(hairstyleName: string, t: Translate): BreadcrumbItem[] {
  return [
    { name: BREADCRUMB_BRAND, href: BREADCRUMB_APP_ROUTES.home },
    { name: t('tabInspirace'), href: BREADCRUMB_APP_ROUTES.inspirace },
    { name: hairstyleName },
  ];
}

export function blogBreadcrumbItems(articleTitle: string, t: Translate): BreadcrumbItem[] {
  return [
    { name: BREADCRUMB_BRAND, href: BREADCRUMB_APP_ROUTES.home },
    { name: t('breadcrumbBlog'), href: BREADCRUMB_APP_ROUTES.guides },
    { name: articleTitle },
  ];
}

export function promoBreadcrumbItems(itemTitle: string, t: Translate): BreadcrumbItem[] {
  return [
    { name: BREADCRUMB_BRAND, href: BREADCRUMB_APP_ROUTES.home },
    { name: t('homePromoSectionTitle') },
    { name: itemTitle },
  ];
}

export function shopCategoryBreadcrumbItems(categoryName: string, t: Translate): BreadcrumbItem[] {
  return [
    { name: BREADCRUMB_BRAND, href: BREADCRUMB_APP_ROUTES.home },
    { name: t('tabProducts'), href: BREADCRUMB_APP_ROUTES.eshop },
    { name: categoryName },
  ];
}

export function shopProductBreadcrumbItems(
  productName: string,
  categoryName: string | null,
  categorySlug: string | null,
  t: Translate
): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [
    { name: BREADCRUMB_BRAND, href: BREADCRUMB_APP_ROUTES.home },
    { name: t('tabProducts'), href: BREADCRUMB_APP_ROUTES.eshop },
  ];

  const categoryLabel = categoryName?.trim();
  const slug = categorySlug?.trim();
  if (categoryLabel) {
    items.push({
      name: categoryLabel,
      ...(slug ? { href: shopCategoryHref(slug) as Href } : {}),
    });
  }

  items.push({ name: truncateBreadcrumbLabel(productName) });
  return items;
}
