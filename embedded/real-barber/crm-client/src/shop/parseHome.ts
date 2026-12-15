import { normalizeShopProductListItem } from "./parseProductList.js";
import type {
  ShopCategoryListItem,
  ShopHomeData,
  ShopHomePoster,
  ShopProductListItem,
} from "./types.js";

export const EMPTY_SHOP_HOME: ShopHomeData = {
  authenticated: false,
  posters: [],
  categories: [],
  recentPurchases: [],
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  return t.length > 0 ? t : null;
}

function readOrder(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function normalizePoster(raw: unknown, index: number): ShopHomePoster | null {
  const row = asRecord(raw);
  if (!row) return null;
  const id = readString(row.id);
  const title = readString(row.title);
  if (!id || !title) return null;
  return {
    id,
    title,
    subtitle: readString(row.subtitle),
    imageUrl: readString(row.imageUrl),
    videoUrl: readString(row.videoUrl),
    websiteUrl: readString(row.websiteUrl),
    buttonText: readString(row.buttonText),
    sortOrder: readOrder(row.sortOrder, index),
  };
}

function normalizeCategory(raw: unknown, index: number): ShopCategoryListItem | null {
  const row = asRecord(raw);
  if (!row) return null;
  const id = readString(row.id);
  const name = readString(row.name);
  const slug = readString(row.slug);
  if (!id || !name || !slug) return null;
  const productCount =
    typeof row.productCount === "number" && Number.isFinite(row.productCount)
      ? Math.max(0, row.productCount)
      : 0;
  return {
    id,
    name,
    slug,
    color: readString(row.color) ?? "#888888",
    description: readString(row.description),
    sortOrder: readOrder(row.sortOrder, index),
    productCount,
  };
}

function normalizeRecentPurchase(raw: unknown): ShopProductListItem | null {
  const row = asRecord(raw);
  if (!row) return null;
  const productId = readString(row.productId);
  const name = readString(row.name);
  if (!productId || !name) return null;
  const price =
    typeof row.price === "number" && Number.isFinite(row.price) ? row.price : 0;
  return {
    id: productId,
    name,
    price,
    imageUrl: readString(row.imageUrl),
  };
}

/** `GET /api/shop/categories` */
export function parseShopCategoriesResponse(raw: unknown): ShopCategoryListItem[] {
  const root = asRecord(raw);
  const rows = Array.isArray(root?.categories)
    ? root.categories
    : Array.isArray(raw)
      ? raw
      : [];
  return sortShopCategories(
    rows
      .map((row, index) => normalizeCategory(row, index))
      .filter((c): c is ShopCategoryListItem => c !== null),
  );
}

export function sortShopCategories<T extends { sortOrder: number; name: string }>(
  categories: readonly T[],
): T[] {
  return [...categories].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.name.localeCompare(b.name, "cs");
  });
}

export function parseShopHomeResponse(raw: unknown): ShopHomeData {
  const root = asRecord(raw);
  if (!root) return EMPTY_SHOP_HOME;

  const meta = asRecord(root.meta);
  const authenticated = meta?.authenticated === true;

  const posters = Array.isArray(root.posters)
    ? root.posters
        .map((row, index) => normalizePoster(row, index))
        .filter((p): p is ShopHomePoster => p !== null)
    : [];

  const categories = Array.isArray(root.categories)
    ? sortShopCategories(
        root.categories
          .map((row, index) => normalizeCategory(row, index))
          .filter((c): c is ShopCategoryListItem => c !== null),
      )
    : [];

  const recentPurchases = Array.isArray(root.recentPurchases)
    ? root.recentPurchases
        .map(normalizeRecentPurchase)
        .filter((p): p is ShopProductListItem => p !== null)
    : [];

  return {
    authenticated,
    posters,
    categories,
    recentPurchases,
  };
}