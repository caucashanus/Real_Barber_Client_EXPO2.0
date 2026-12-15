# E-shop checkout — parita web Order 1 → 2 → 3 (mobil)

Web: checkout ve stylu Alzy, URL `/eshop/Order1` | `Order2` | `Order3`.  
Mobil: **stejný flow a pravidla**, jiné URL (viz `constants/shopOrderPaths.ts`). V komentářích vždy **Order 1 / 2 / 3** = webové kroky.

Širší parita e-shopu (pickup, adresa, platba, Moje nákupy): **[app-shop-parity-2026.md](./app-shop-parity-2026.md)** — našeptávač adres **§8.1** (web BFF, ne CRM).

## Mapa kroků (web ↔ app)

| Krok | Web URL | Web view | App route (`shopOrderPaths`) | Stav app |
|------|---------|----------|------------------------------|----------|
| **Order 1** | `/eshop/Order1` | `ShopCartView` | `SHOP_ORDER_1_HREF` → `/shop-checkout/cart` | částečně |
| **Order 2** | `/eshop/Order2` | `ShopOrder2View` | `SHOP_ORDER_2_HREF` → `/shop-checkout/order-2` | částečně |
| **Order 3** | `/eshop/Order3` | `ShopOrder3View` | `SHOP_ORDER_3_HREF` → `/shop-checkout/order-3` | částečně |

**Chrome (mobil):** Order 1–3 běží pod `HomeTabs` + spodní `NativeTabs` (jako web checkout v menu), ne fullscreen stack. Gift Studio zůstává izolované. Legacy `/screens/shop/cart` + `order-2` / `order-3` → redirect na nové cesty.

Stepper na webu (`ShopOrderStepper`, md+): Košík → Doprava a platba → Dodací údaje.  
Mobil: ekvivalent progress / titulky kroku, sticky lišta dole (ne desktop stepper).

## Sdílený stav

| | Web | Mobil (cíl) |
|---|-----|-------------|
| Order 1 | jen `useShopCart` | `ShopCartContext` |
| Order 2 + 3 | `ShopCheckoutProvider` v `eshop/(checkout)/layout` | `ShopCheckoutProvider` v `app/(tabs)/(home)/shop-checkout/(checkout)/_layout` |
| Preview / platba / submit | provider od Order 2 | stejně — přechod 2→3 bez ztráty preview |

## Flow (stejné jako web)

```
                    ┌─────────────────────────────────────┐
                    │  Košík má jen digitální poukaz(y)?   │
                    └─────────────────┬───────────────────┘
                          ano         │         ne
                    ┌─────────────────┴───────────────────┐
                    ▼                                       ▼
            Order1 ──Pokračovat──► Order3          Order1 ──► Order2 ──► Order3
            (přeskočí Order2)                      (doprava/platba)   (údaje+submit)
```

- **Přeskočení Order 2:** `shopOrderSkipsShippingStep(cart)` — košík není prázdný a žádný řádek není `merchandise` ani `voucher_physical` (jen digitál). Web: `cartFulfillment.ts` → portovat do shared / `utils/shopOrderFlowNav.ts` při implementaci.
- **Continue z Order 1:** `shopOrderCheckoutContinueHref(cart)` → Order 2 nebo rovnou Order 3.
- **Vstup na Order 2 s jen digitálem:** `replace` na Order 3.
- **Vstup na Order 3:** bez preview → digitál `runPreview('digital_only')`, jinak redirect Order 2; chybí platba u merch/fyz. → zpět Order 2.
- **Prázdný košík:** `replace` na katalog (`SHOP_CATALOG_HREF` / web `/eshop`).

## Navigace a historie (cíl = web)

| Akce | Chování |
|------|---------|
| Pokračovat (další krok) | `push` na další Order |
| Zpět v checkoutu | `replace` na krok −1 |
| Zpět z Order 1 („Zpět k nákupu“) | `replace` na uložený return (PDP/katalog), jinak katalog |
| Do košíku z flow | uvnitř cart flow `replace` na Order 1 |
| Floating košík | skrytý na Order 1–3 (`shopIsCartFlowPath`) |

## Order 1 — Košík (implementováno částečně)

- Soubor: `components/shop/checkout/ShopOrder1Screen.tsx` → route `(home)/shop-checkout/cart`
- API: `getCart`, `addCartLine`, `patchCartLine`, `deleteCartLine`
- Chybí oproti webu: stepper, empty state parita, merge host košíku (`ShopCartMergeOnLogin`), confirm vyprázdnit, řádky jako `ShopCartLineItem` (PDP odkaz, cashback), `shopOrderCheckoutContinueHref`, sticky „Pokračovat“ + cena (`ShopCheckoutDueNow`)

## Order 2 — Doprava a platba (TODO)

- Preview: `POST checkout/preview`
- Merch / fyz. poukaz: fáze 1 výběr dopravy → fáze 2 platba; dvě fáze „Pokračovat“
- Jen digitál na Order 2: krátká sekce → auto `replace` Order 3
- Mobil lišta: «Zpět k košíku» vlevo (`replace` Order 1), «Pokračovat» vpravo — bez «K úhradě» v liště (parita `ShopOrder2MobileFulfillmentBar`)

## Order 3 — Dodací údaje (TODO)

- Guest billing, přihlášený kontakt, rekapitulace, submit → `createShopCheckoutOrder` / `finishShopCheckoutOrder`
- Zpět: Order 2, nebo Order 1 pokud `skipShippingStep`

## API shrnutí

| Krok | Hlavní API |
|------|------------|
| Order 1 | cart |
| Order 2 | checkout/preview |
| Order 3 | preview v provideru + vytvoření objednávky |

## Web referenční soubory (repo web)

`shopOrderPaths.ts`, `shopOrderFlowNav.ts`, `cartFulfillment.ts`, `ShopCartView`, `ShopOrder2View`, `ShopOrder3View`, `ShopCheckoutProvider`, `ShopOrderStepper`, `order2FulfillmentContinue.ts`

## Mobil — co přidat při vývoji

1. `utils/shopOrderFlowNav.ts` — port navigace + skip (ze shared/web).
2. `contexts/ShopCheckoutProvider.tsx` + layout `order-2` / `order-3`.
3. Konstanty už v `constants/shopOrderPaths.ts`; `SHOP_CART_HREF` = alias Order 1.

**PDP sheet „Doprava a vyzvednutí“** není Order 2 — jen informativní sklad; skutečný výběr je na Order 2.