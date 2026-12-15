# E-shop (mobil) — shared balíčky

- **Logika + CRM:** provizorně **v repu klienta** `embedded/real-barber/*` (snapshot shared `48e10f1`) → `@real-barber/crm-client`, `@real-barber/domain` (`file:` v `package.json`). Lokální vývoj může dál používat `vendor/real-barber-shared`; po sync zkopíruj balíčky do `embedded/real-barber/`.
- **Build:** `npm install` spouští `scripts/build-real-barber-shared.mjs` (tsc v obou balících).
- **Metro:** `unstable_enablePackageExports` v `metro.config.js`.
- **App vrstva:** `contexts/ShopCrmContext.tsx`, `contexts/ShopCartContext.tsx`, katalog `/eshop` (`tabProducts` / Obchod), stack `app/screens/shop/*`.
- **Tab ikona:** `assets/img/home-tabs/products.png` — stejný slot 45 px jako ostatní home taby (bez kruhu).
- **Zákaz:** vlastní `shopClient` / kopie domain modelu v app repu.
- **Katalog home:** `ShopCatalogScreen` (tab `/eshop` + stack `screens/shop/catalog`) — promo, dlaždice kategorií → `screens/shop/category/[slug]`.
- **Kategorie:** `ShopCategoryScreen` — paralelně `listCategories` + `listProducts` (`limit=100`); slug `darkove` = merge `tag=Dárkové` + `categorySlug=darkove`. 404 jako web: neznámý slug a 0 produktů.
- **Gift Studio:** nativní samostatný flow `/screens/gift-studio` (bez HomeTabs; jen šipka zpět). Legacy `/gift-studio` → redirect. — `fetchVoucherLandingProduct`, shared logika v `utils/shop/giftStudio*`, `voucherPresentation.ts`, `POST cart/lines` přes `buildVoucherCartLineBody` → `navigateToShopOrderCart`. Vstupy: `openGiftStudioWebView()` → `router.push('/gift-studio')`. Legacy WebView: `screens/gift-studio-web` (nepoužívat z UI).
- **Auth:** Bearer-only, `onUnauthorized` → `notifyUnauthorized()`.

## CRM shop API (parita web)

| Účel | Metoda `crm.shop.*` | HTTP |
|------|---------------------|------|
| E-shop home | `getHome()` | `GET /api/shop/home` |
| Kategorie (metadata) | `listCategories()` | `GET /api/shop/categories` |
| Produkty v kategorii | `listProducts({ categorySlug, limit, offset, tag? })` | `GET /api/shop/products?…` |
| PDP | `getProductDetail(id, reviewsLimit)` | `GET /api/shop/products/{id}?reviewsLimit=…` |
| Další recenze | `listProductReviews(id, { limit, offset })` | `GET …/products/{id}/reviews` |
| Košík | `getCart`, `addCartLine`, … | `cart`, `cart/lines` |

Normalizace: `@real-barber/crm-client` — `parseShopReviewStats`, `shopHasVisibleReviews`, `normalizeShopProductListItem` (`reviewStats`, `hasVariants` na list položkách).

**Katalogová karta:** jen agregát `reviewStats` (`ShopProductRatingRow`). **PDP:** stats + `reviews` + stránkování `/reviews`. Nedávně prohlížené ukládají `reviewStats` z PDP do AsyncStorage.

**PDP Skladem (merch):** `ShopProductDetailStockSection` + sheet `ShopProductStockFulfillmentDrawer` — `merchAvailability` (`utils/shopMerchAvailability.ts`, rozdělení `Hl. Sklad` vs pobočky), odhady vyzvednutí/doručení (`utils/shop/shopBranchPickupReady.ts`, `shopHomeDeliveryEstimate.ts`). Po změně varianty přepočet `selectedVariantId`.

**PDP Recenze:** `getProductDetail(id, 4)` + na pozadí dočtení zbytku přes `listProductReviews` (bez tlačítka „Zobrazit další“). Sekce vždy viditelná (`nativeID` `recenze`), řádek `ShopProductReviewListItem` (avatar 32×32 z `authorAvatarUrl`, jinak `CircleUserRound`), parsování v `crm-client` `normalizeReview`. CTA „Napsat recenzi“ → popover `ShopProductReviewWritePopover`, text `shopDetailReviewWritePopover` + `<link>` → `SHOP_MY_ORDERS_HREF`.

**PDP Do košíku (parita web):** `ShopProductDetailCartProvider` → `addLine` + drawer. `ShopProductDetailStickyBar`: průhledný fixed kontejner (bez stínu); pill „Do košíku“ + `ShopPdpMobileCartShortcut` sdílí `SHOP_PDP_FLOATING_PILL_SHADOW` (`0 8px 28px rgba(0,0,0,0.45)`). Ikona košíku **iff** badge > 0; layout `constants/shopPdpPurchaseBar.ts`; fade `useShopPdpCartShortcutFade`. `useFocusEffect` → `refreshCart({ force: true })`.

## Checkout Order 1 → 2 → 3 (parita web)

Stejný checkout jako web (`/eshop/Order1` | `Order2` | `Order3`). V appce jsou cesty v `constants/shopOrderPaths.ts` — v kódu vždy označuj **Order 1 / 2 / 3**, aby bylo jasné k webu.

| Order | App route | Web | Chrome |
|-------|-----------|-----|--------|
| 1 | `/shop-checkout/cart` | `ShopCartView` | HomeTabs + spodní tab bar |
| 2 | `/shop-checkout/order-2` | `ShopOrder2View` | stejně |
| 3 | `/shop-checkout/order-3` | `ShopOrder3View` | stejně |

Legacy `/screens/shop/cart` + `order-2` / `order-3` → redirect. Implementace: `components/shop/checkout/ShopOrder{1,2,3}Screen.tsx`.

**Moje nákupy:** `(tabs)/profile/my-orders` (`SHOP_MY_ORDERS_HREF`) — stack pod záložkou Profil, spodní tab bar jako u rezervací; legacy `screens/shop/my-orders` → redirect. `GET client/orders`, filtry Vše / Čeká na platbu, karta → `order-detail`.

`ShopCheckoutProvider` + `utils/shopOrderFlowNav.ts`; skip Order 2: `shopOrderSkipsShippingStep` (`@real-barber/domain`). **Pickup na Order 2:** `utils/shopCartBranchPickupAvailability.ts`, `utils/shop/branchWarehouseDrawerRows.ts`, `hooks/useShopCartBranchPickupAvailability` (PDP `stockByWarehouse` × interní klíč `kacerov`, větev `voucher_physical`, pořadí poboček z `/public/branches`, chyba PDP ≠ „vše K dispozici“). Detail: **[app-shop-checkout-parity.md](./app-shop-checkout-parity.md)**, našeptávač adres: **[app-shop-parity-2026.md](./app-shop-parity-2026.md)** (§8.1).

**Order 2 adresa (Mapy Suggest):** web BFF `GET https://realbarber.cz/api/mapy/suggest` (`api/fetchMapySuggest.ts`, bez Bearer). Preview po adrese → CRM Bearer. Mapper `utils/mapy/mapyItemToShippingAddress.ts`.

**Košík v chrome:** `ShopCartContext` = jeden zdroj (`shopCartBadgeCount`, `useShopProductIdsInCart`). **`ShopCartFloatingButton`** v `AuthGuard` — pill ikona + „Košík“ bez počtu (jen `itemCount > 0` řídí viditelnost), skrytí `utils/shopCartChrome.ts`. PDP: `ShopPdpMobileCartShortcut` (s badge). Katalog header: `ShopHeaderCartButton` + `ShopCartCountPill`. Tap → `navigateToShopCartWithReturn`. **`ShopCartReturnTracker`** → `@shop_cart_return_href`.

Aktualizace shared: bump ve `vendor/real-barber-shared`, zkopíruj `packages/crm-client` + `packages/domain` (bez `node_modules`) do `embedded/real-barber/`, pak `npm install`.