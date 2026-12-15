import type { ShopCategoryListItem, ShopHomeData } from "./types.js";
export declare const EMPTY_SHOP_HOME: ShopHomeData;
/** `GET /api/shop/categories` */
export declare function parseShopCategoriesResponse(raw: unknown): ShopCategoryListItem[];
export declare function sortShopCategories<T extends {
    sortOrder: number;
    name: string;
}>(categories: readonly T[]): T[];
export declare function parseShopHomeResponse(raw: unknown): ShopHomeData;
//# sourceMappingURL=parseHome.d.ts.map