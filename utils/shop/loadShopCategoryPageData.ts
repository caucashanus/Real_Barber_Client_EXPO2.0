import type { ShopApi, ShopCategoryListItem, ShopProductListItem } from '@real-barber/crm-client';

import {
  isShopGiftsCategorySlug,
  SHOP_CATALOG_PRODUCT_LIMIT,
  SHOP_GIFT_CATEGORY_SLUG,
  SHOP_GIFT_CATEGORY_TAG,
} from '@/constants/shopCategory';

export type ShopCategoryPageData = {
  slug: string;
  category: ShopCategoryListItem | null;
  products: ShopProductListItem[];
  variant: 'category' | 'gifts';
  notFound: boolean;
  pageTitle: string;
};

function findCategoryBySlug(
  categories: ShopCategoryListItem[],
  slug: string
): ShopCategoryListItem | null {
  const key = slug.trim().toLowerCase();
  return categories.find((c) => c.slug.toLowerCase() === key) ?? null;
}

function mergeProductsById(lists: ShopProductListItem[][]): ShopProductListItem[] {
  const merged = new Map<string, ShopProductListItem>();
  for (const list of lists) {
    for (const p of list) merged.set(p.id, p);
  }
  return [...merged.values()];
}

export async function loadShopCategoryPageData(
  shop: ShopApi,
  routeSlug: string,
  labels: { giftsTitle: string }
): Promise<ShopCategoryPageData> {
  const slug = routeSlug.trim();
  if (!slug) {
    return {
      slug: '',
      category: null,
      products: [],
      variant: 'category',
      notFound: true,
      pageTitle: '',
    };
  }

  if (isShopGiftsCategorySlug(slug)) {
    const [categories, fromTag, fromCategory] = await Promise.all([
      shop.listCategories(),
      shop.listProducts({ tag: SHOP_GIFT_CATEGORY_TAG }),
      shop.listProducts({
        categorySlug: SHOP_GIFT_CATEGORY_SLUG,
        limit: SHOP_CATALOG_PRODUCT_LIMIT,
        offset: 0,
      }),
    ]);
    const products = mergeProductsById([fromTag, fromCategory]);
    const category = findCategoryBySlug(categories, SHOP_GIFT_CATEGORY_SLUG);
    return {
      slug,
      category,
      products,
      variant: 'gifts',
      notFound: !category && products.length === 0,
      pageTitle: labels.giftsTitle,
    };
  }

  const [categories, products] = await Promise.all([
    shop.listCategories(),
    shop.listProducts({
      categorySlug: slug,
      limit: SHOP_CATALOG_PRODUCT_LIMIT,
      offset: 0,
    }),
  ]);
  const category = findCategoryBySlug(categories, slug);

  return {
    slug,
    category,
    products,
    variant: 'category',
    notFound: !category && products.length === 0,
    pageTitle: category?.name ?? slug,
  };
}