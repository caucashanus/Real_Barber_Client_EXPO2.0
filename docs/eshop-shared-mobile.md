# E-shop (mobil) — CRM klient a domain v aplikaci

- **Logika + CRM:** `lib/real-barber/crm-client`, `lib/real-barber/domain` — zdroj v repu klienta (import `@real-barber/crm-client` / `@real-barber/domain` přes `tsconfig` paths).
- **Metro:** `unstable_enablePackageExports` v `metro.config.js`; `experiments.tsconfigPaths` v `app.json`.
- **App vrstva:** `contexts/ShopCrmContext.tsx`, `contexts/ShopCartContext.tsx`, katalog `/eshop` (`tabProducts` / Obchod), stack `app/screens/shop/*`.
- **Tab ikona:** `assets/img/home-tabs/products.png` — stejný slot 45 px jako ostatní home taby (bez kruhu).
- **Zákaz:** duplicitní kopie stejné logiky mimo `lib/real-barber/` (aktualizuj přímo tam).
- **Katalog home:** `ShopCatalogScreen` (tab `/eshop` + stack `screens/shop/catalog`) — promo, dlaždice kategorií → `screens/shop/category/[slug]`.
- **Kategorie:** `ShopCategoryScreen` — paralelně `listCategories` + `listProducts` (`limit=100`); slug `darkove` = merge `tag=Dárkové` + `categorySlug=darkove`. 404 jako web: neznámý slug a 0 produktů.
- **Gift Studio:** nativní samostatný flow `/screens/gift-studio` (bez HomeTabs; jen šipka zpět). Legacy `/gift-studio` → redirect. — `fetchVoucherLandingProduct`, shared logika v `utils/shop/giftStudio*`, `voucherPresentation.ts`, `POST cart/lines` přes `buildVoucherCartLineBody` → `navigateToShopOrderCart`. Vstupy: `openGiftStudioWebView()`; web odkaz `https://realbarber.cz/eshop/darkovy-poukaz` → `resolveWebPathToAppRoute` / `openRbicekHostUrl` → stejný screen. Legacy WebView: `screens/gift-studio-web` (nepoužívat z UI).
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
| Checkout | `checkoutPreview`, `createCheckoutOrder` | `checkout/preview`, `checkout/orders` |

**PDP Recenze:** `getProductDetail(id, 4)` + na pozadí dočtení zbytku přes `listProductReviews` (bez tlačítka „Zobrazit další“). Sekce vždy viditelná (`nativeID` `recenze`), řádek `ShopProductReviewListItem` (avatar 32×32 z `authorAvatarUrl`, jinak `CircleUserRound`), parsování v `crm-client` `normalizeReview`. CTA „Napsat recenzi“ → popover `ShopProductReviewWritePopover`, text `shopDetailReviewWritePopover` + `<link>` → `SHOP_MY_ORDERS_HREF`.

**Checkout:** Order 1–3 pod Home chrome — viz `docs/app-shop-checkout-parity.md`, `constants/shopOrderPaths.ts`.

**Moje nákupy / tab Nákupy:** `docs/app-commerce-nav-native-guide.md` — viditelnost z `GET app/v1/me` → `commerce.hasPurchases`, badge z `activeOrdersCount`; route `(tabs)/purchases` (`SHOP_MY_ORDERS_HREF`), legacy `profile/my-orders` → redirect. Seznam `GET client/orders`, detail `order-detail`.

**Detail objednávky (CRM rozšíření):** `paymentInstructions`, `fulfillment`, `lines[].voucherPdfUrl` — viz `docs/app-shop-order-detail-crm-extensions-native-spec.md` (QR/účet z API, ne `EXPO_PUBLIC_SHOP_QR_*`).

**Pro tebe (home):** kolečko `myPurchases` → `SHOP_MY_ORDERS_HREF` (`homeMoreMyPurchases`).

Aktualizace CRM/domain: uprav soubory v `lib/real-barber/`; žádný `npm` balíček ani `vendor/real-barber-shared` pro runtime.