# Zadání: E-shop a „Moje nákupy“ v nativní app (parita s webem 2026)

> **Kopie z web repa** `seo-starter-2/docs/app-shop-parity-2026.md` (synchronizováno do Expo projektu).  
> Detail checkoutu: [`app-shop-checkout-parity.md`](./app-shop-checkout-parity.md). Detail objednávky + CRM: [`app-shop-order-detail-crm-extensions-native-spec.md`](./app-shop-order-detail-crm-extensions-native-spec.md).

| | |
|---|---|
| **Audience** | iOS / Android Real Barber |
| **Cíl** | Kompletní nákupní flow + seznam objednávek přihlášeného klienta, věrně webu |
| **Web reference** | `src/components/shop/*`, `src/lib/shop/*`, `docs/crm-shop-*.md` |
| **Související** | `docs/native-app-parita.md`, `docs/app-reservation-detail-parity-2026.md`, `docs/native-booking-flow-spec.md` |

**Legenda stavů (po implementaci):** `⚪ nezačato` · `🟡 rozpracováno` · `🟢 hotovo v appce`

---

## 0. Rozhodnutí produktu (nativní app ≠ web u auth)

| Web | Nativní app |
|-----|-------------|
| Host košík (`X-Shop-Cart-Token`), guest checkout, OTP u objednávky, detail s `accessToken` | **Nepodporovat — žádná implementace, žádné fallbacky** |
| Merge košíku po loginu | **Nepotřeba** (guest košík v appce neexistuje) |
| Nepřihlášený může prohlížet e-shop | **Ne** — do shop UI jen s platným `ClientApiToken` |

**Pravidlo:** V appce jsou **všichni přihlášení**. Shop API volat **vždy** s `Authorization: Bearer <ClientApiToken>`. Při 401 stejná politika jako u rezervací (login / odhlášení), **ne** přepnutí do host režimu.

**Co záměrně nekopírovat z webu:** URL segmenty `/eshop/Order1`, next-intl cesty, Next BFF (`/api/crm/shop`), SEO bloky katalogu, desktop layout, Gift Studio web-only chrome (skrytý site header). **Nepřenášet** guest větve z `shopClient.ts`, `ShopOrder3View`, `useShopOrderDetail` (token).

---

## 1. Referenční soubory na webu

| Oblast | Soubory |
|--------|---------|
| Katalog | `src/components/shop/ShopCatalogView.tsx`, `src/lib/shop/catalogSections.ts`, `fetchShopHome` v `src/lib/shop/server.ts` |
| PDP | `ShopProductDetailView.tsx`, `useShopProductDetailAddToCart.ts` |
| Košík | `ShopCartView.tsx`, `useShopCart.ts`, `shopClient.ts` |
| Checkout | `ShopOrder2View.tsx`, `ShopOrder3View.tsx`, `ShopCheckoutProvider`, `shopOrderPaths.ts` |
| Adresa / Mapy BFF | `ShopOrder2ShippingAddressForm.tsx`, `src/app/api/mapy/suggest/route.ts`, `src/lib/mapy/*` |
| Moje nákupy | `u/[username]/nakupy/page.tsx`, `ShopMyOrdersPageView.tsx`, `ShopClientOrderCardBody.tsx`, `clientOrdersApi.ts`, `authMyPurchasesHref` v `profileSlug.ts` |
| Legacy redirect | `moje-nakupy/page.tsx` → `MojeNakupyLegacyRedirect.tsx` |
| Detail objednávky | `ShopOrderDetailView.tsx`, `useShopOrderDetail.ts`, `shopOrderDetail.ts` |
| Stav / platba | `shopOrderCommerceModel.ts`, `shopOrderSituation.ts`, `orderStatusTimeline.ts`, `clientOrderUi.ts` |
| Chrome | `src/lib/layout/accountChrome.ts` (`shouldHideShopCartFloating`) |
| API docs | `docs/crm-shop-cart-api.md`, `docs/crm-shop-orders-developer-guide.md`, `docs/crm-shop-qr-payment-handoff.md`, `docs/crm-shop-branch-pickup-stock.md`, `docs/crm-shop-product-categories.md`, `docs/crm-shop-voucher-custom-amount.md` |

Checkout kroky na webu (logika, ne URL): `shopOrderPaths.ts` — `cart` → `shipping` → `details`.

---

## 2. Navigace a vstupy

### 2.1 Vstupní body (parita s webem)

| Vstup | Web | App |
|-------|-----|-----|
| HomeTabs **Peněženka / produkty** | `mobileHomeChrome` → `/eshop` | Stejný tab (`docs/native-app-parita.md` §1) → **ShopCatalog** (po auth) |
| Pro tebe kruh **E-shop** | `homeMoreCircles.ts` id `shop` | Stejný kruh → **ShopCatalog** |
| Sekce **Dárkové poukazy online** | `ShopGiftVouchersPromoSection` v `ShopCatalogView.tsx` (web i homepage dole — **app jen katalog**) | Viz [app-gift-vouchers-eshop-promo-native-spec.md](./app-gift-vouchers-eshop-promo-native-spec.md) |
| Profil / menu **Nákupy** | `/u/{profileSlug}/nakupy` (EN `…/orders`, UK `…/moi-pokupky`); legacy `/moje-nakupy` → redirect | **ShopMyOrders** (deep link = vlastní slug klienta) |
| Badge / ikona košíku | header / floating | Na katalogu + PDP → **ShopCart** |
| Tab **Nákupy** + badge | `CommerceNavBadgeProvider` + `mobile-bottom-nav.tsx` (jen pokud `hasPurchases`) | Po loginu: **`GET /api/client/app/v1/me`** → `commerce`. Návod: [app-commerce-nav-native-guide.md](./app-commerce-nav-native-guide.md); kontrakt: [crm-client-me-commerce-nav-handoff.md](./crm-client-me-commerce-nav-handoff.md) |
| Promo CTA do obchodu | poster / promo | Existující promo flow → PDP nebo katalog |

**Auth gate:** Před vstupem do shop stacku (nebo při prvním shop API 401) → **existující `requireAuth`**. Po zrušení loginu návrat (Domů / předchozí obrazovka), **ne** anonymní katalog.

### 2.2 Doporučená navigace (stack)

```
ShopCatalog
  → ShopCategory (volitelně)
  → ShopProductDetail (PDP)
  → ShopCart                    [Order1]
  → ShopCheckoutShipping        [Order2] — přeskočit pokud jen digitál
  → ShopCheckoutDetails         [Order3]
  → ShopOrderDetail             [účet, source=online]

ShopMyOrders   (/u/{slug}/nakupy — stejný vzor jako …/rezervace)
  → ShopOrderDetail   (/u/{slug}/objednavka/{id} — EN orders, UK moi-pokupky)
  → (volitelně) recenze objednávky — pokud v appce už máte paritu s webem
```

### 2.3 Chrome (skrývání UI)

Analogie `accountChrome.ts`:

- **Seznam nákupů** pod `/u/…/nakupy` + **detail objednávky v účtu:** skrýt floating košík (`shouldHideShopCartFloating` pro account strom).
- **Seznam nákupů** = bottom-nav tab (jako seznam rezervací); **detail / checkout:** skrýt bottom tab bar.
- **Checkout stack:** skrýt bottom tab bar (jako booking flow / account subpaths).
- **Gift Studio (fáze D):** vlastní stack bez globálního bottom nav (jako voucher micro-shop na webu `voucherShopChrome.ts`).

### 2.4 Mapování na existující komponenty appky

| Potřeba | Web | Použij v appce (existující pattern) |
|---------|-----|-------------------------------------|
| Seznam + filtry | `AccountReservationsPageView` | Stejný shell jako **seznam rezervací**: ghost zpět, nadpis, horizontální filtry, loading / empty / error |
| Řádek karty | `ContentCard` + `ClientReservationCardBody` | Stejná **ContentCard** + tělo dle `ShopClientOrderCardBody` (thumb, titul, datum, cena, badge) |
| Footer karty | `ContentCardActions` | Jako u rezervace: **accent** jen **Zaplatit**; jinak tap na kartu → detail |
| Hlavní stav detailu | `ReservationSpotlightStatusHeader` | Titulek situace z `resolveShopOrderSituation` (§9) |
| Footer detailu | `AccountReservationDetailFooter` | Stejný footer bar dle `allowedActions` |
| Operátor | `OperatorSupportSheet` | Stejný sheet jako u rezervace |
| Mapa / pobočka | `ShopPickupBranchMapPicker` | **Blízko mě** / výběr pobočky v bookingu |
| Bottom sheet | `SiteDrawer` | Sheety jako Fast book služby |
| Fakturační údaje | `BookingContactStepView` (logika polí) | Reuse validace a polí kde sedí (jméno, e-mail, telefon) |
| Promo | `ShopHomePromoRotator` | Stejný **promo karusel** jako na homepage (aspect ~2:1, titul pod fotkou) |
| Výběr | `Button variant="choice"` | **Choice chipy** z booking flow (`selected` + check) — varianta, expedice, platba |
| Accent CTA | `Button variant="default"` | Jen: Zaplatit, Dokončit objednávku, Přidat do košíku (PDP) |
| Pokračovat checkout | `outline` + sticky footer | **Booking parita:** outline v patičce; disabled + hint |
| Stepper | `ShopOrderStepper` | 3 kroky: Košík → Doprava → Údaje |

**Booking copy pravidlo (platí i pro shop):** „Pokračovat“ není accent; primární oranžová = zaplatit / dokončit nákup / přidat do košíku (viz `docs/native-booking-flow-spec.md` §14 bod 4).

---

## 3. API — pouze Bearer (CRM přímo)

Web používá proxy `/api/crm/shop` a `/api/client/…`. **App volá CRM** na stejném base URL jako ostatní client API.

### 3.1 Povinné hlavičky

```
Authorization: Bearer <ClientApiToken>
Accept: application/json
Content-Type: application/json   // u POST/PATCH
Cache-Control: respektovat private, no-store — neagresivní cache
```

### 3.2 Shop — košík a checkout

| Operace | Method | Path |
|---------|--------|------|
| Košík | GET | `/api/shop/cart` |
| Přidat řádku | POST | `/api/shop/cart/lines` |
| Upravit řádku | PATCH | `/api/shop/cart/lines/{id}` |
| Smazat řádku | DELETE | `/api/shop/cart/lines/{id}` |
| Preview | POST | `/api/shop/checkout/preview` |
| Pickup pobočky (košík) | GET | `/api/shop/checkout/pickup-options?cartId=` |
| Vytvořit objednávku | POST | `/api/shop/checkout/orders` |
| Home katalog | GET | `/api/shop/home` |
| Kategorie | GET | `/api/shop/categories` |
| Produkty | GET | `/api/shop/products?categorySlug=` |
| PDP | GET | `/api/shop/products/{id}` |

Odpověď košíku: `{ "meta": { "authenticated": true, "cartMerged"?: true }, "cart": { … } }`. Po loginu vždy **jeden GET cart** (Bearer + guest token na webu) — viz `docs/crm-shop-guest-login-order3-merge.md`. Řádky: viz `docs/crm-shop-cart-api.md`.

**V appce (jen přihlášený flow):** nevolat guest `X-Shop-Cart-Token` ani `POST /api/shop/checkout/phone-check`. Sloučení guest→client řeší web přes GET cart; app může stejný pattern, pokud jednou přidá host košík.

**Implementace:** Port chování `shopClient.ts` + `shopCartNormalize.ts` **bez** větve guest token. Modul např. `ShopApi` / `shopClientNative.ts`.

### 3.3 Objednávky klienta

| Operace | Method | Path |
|---------|--------|------|
| Seznam | GET | `/api/client/orders?limit=&offset=` |
| Filtr neuhrazené | GET | `…&paymentState=unpaid` |
| Detail | GET | `/api/client/orders/{id}?source=online` nebo `source=branch` |

Parsování: `src/lib/shop/clientOrdersApi.ts`.

### 3.4 Platba kartou (Comgate)

| Operace | Method | Path |
|---------|--------|------|
| Zahájit platbu | POST | `/api/commerce/orders/{id}/pay` |

Response `redirectUrl` → **SFSafariViewController** / Chrome Custom Tabs / WebView; po návratu refresh detailu dokud `paymentState === paid`.

### 3.5 QR bankovní převod

Po `checkout/orders` s metodou bank transfer **nevolat** `POST …/pay`. UI QR podle `docs/crm-shop-qr-payment-handoff.md` (SPD, VS = `orderNumber`, částka `remainderDueMinor`).

### 3.6 Deadline „Zaplatit do …“

Zdroj pravdy: `GET /api/commerce/orders/{id}` (Bearer) → `payment.deadlineAt`.  
`GET /api/client/orders/{id}` deadline zatím nemusí mít — po načtení client detailu u `unpaid` + online platba doplnit commerce GET (stejně jako web v `useShopOrderDetail`).

### 3.7 Sdílená logika (TS)

Zkopírovat / sdílet beze změny sémantiky:

- `shopOrderCommerceModel.ts`
- `shopOrderSituation.ts`
- `clientOrderUi.ts`
- `orderStatusTimeline.ts`
- `shopOrderSkipsShippingStep`, `shopOrderFlowNav`
- `formatPriceMinor`, `formatShopAddToCartError` (mapování chyb)

i18n: `messages/*/Shop.json` — `Shop`, `Shop.checkout`, `Shop.orderDetail`, `Shop.myOrders`.

### 3.8 Stavový model objednávky (kritické)

**Nespoléhat** na `pending_payment` / `paid` v poli `status`.

| Pole | Význam |
|------|--------|
| `status` | Expedice: `ordered`, `preparing`, `ready_for_pickup`, `fulfilled`, `cancelled`, `expired` |
| `paymentState` | Platba: `unpaid`, `paid`, `failed`, `expired` |

Viz `docs/crm-shop-orders-developer-guide.md`.

---

## 4. Košík a badge

1. Po loginu / vstupu do shopu: `GET /api/shop/cart`.
2. Badge: součet položek — sjednotit s webem (`shopCartBadge`).
3. Po add-to-cart: bump badge; volitelně toast nebo outline „Do košíku“ (ne accent).
4. 401 → auth flow, ne guest.

---

## 5. Obrazovka: Katalog (`ShopCatalog`)

**Data:** `GET /api/shop/home` → `parseShopHomeResponse` (`shopHome.ts`).

**Pořadí scrollu (mobilní web):**

1. Nadpis `Shop.catalog.title` (variant home).
2. **Hero:** dlaždice kategorií (`productCount > 0`) + promo rotátor (`posters` eshop kanál).
3. **Sekce produktů** — `catalogSections`: nadpis + horizontální řady.
4. **Naposledy prohlížené** — lokální storage (AsyncStorage), stejné ID jako web `ShopRecentlyViewedSection`.
5. SEO blok dole — **vynechat**.

**Kategorie:** `GET /api/shop/products?categorySlug=`. Dárkové: slug/tag `darkove` (`docs/crm-shop-product-categories.md`).

**Karta:** obrázek, název, cena (od), cashback hint pokud je. Tap → PDP.

---

## 6. Obrazovka: PDP (`ShopProductDetail`)

**Data:** `GET /api/shop/products/{id}`.

- Galerie — existující carousel v appce.
- Varianty — choice chipy; množství pokud CRM dovolí.
- Cashback — `ShopCashbackHint` copy.
- **Přidat do košíku** (accent) → `POST cart/lines`.
- Fulfillment z produktu určuje další checkout (digital / pickup / shipping).

Chyby: `formatShopAddToCartError`, voucher limity (`docs/crm-shop-voucher-custom-amount.md`).

Odkaz na plný konfigurátor poukazu → Gift Studio (§12).

---

## 7. Obrazovka: Košík (`ShopCart` — Order1)

Řádek: thumb, `label`, `categoryName` (merch), ceny v haléřích, qty, odebrat. Cashback na řádce pokud `line.cashback`.

Souhrn celkem. **Pokračovat** (outline, sticky) → Order2 nebo **přímo Order3** pokud `shopOrderSkipsShippingStep(cart)` (jen digitální obsah).

Prázdný košík → zpět do katalogu.

---

## 8. Obrazovka: Doprava (`ShopCheckoutShipping` — Order2)

**Logika:** `useShopOrder2Fulfillment` / `ShopOrder2View`.

- Stepper krok 2/3.
- **Jen digitál:** `ShopOrder2DigitalOnlySection`, bez mapy.
- **Pickup:** choice + **mapa poboček**; dostupnost z `GET checkout/pickup-options`; preview až s `pickupBranchId` (viz `docs/crm-shop-branch-pickup-stock.md`).
- **Shipping:** adresa (`ShopShippingAddress` — stejná pole jako web). **Našeptávač adres** — web BFF (§8.1), ne Mapy klíč v appce.
- **Platba:** choice chipy z preview (`card_online`, `bank_transfer`, `cash_on_pickup`, …).

**Continue:** `POST checkout/preview` → uložit preview v checkout session (`ShopCheckoutProvider` ekvivalent) → Order3.

### 8.1 Zadání: našeptávač doručovací adresy (napojení na web BFF)

**Cíl:** Na obrazovce **ShopCheckoutShipping**, varianta expedice **doručení zásilkou**, stejné UX jako web `ShopOrder2ShippingAddressForm` — uživatel píše ulici, vybere návrh, doplní/opraví město a PSČ, pak se přepočítá `checkout/preview`.

**Scope:** Jen shipping Order 2. U **pickup** a **jen digitál** našeptávač neimplementovat.

#### Vývojář appky — úkol

1. Přidat **vyhledávací pole** (label jako web `Shop.checkout.shippingAddressSearchLabel` — CS „Ulice“) + pole **město** + **PSČ**.
2. Při psaní do vyhledávání (debounce **320 ms**, min. **2** znaky) volat **web BFF** (níže).
3. Zobrazit seznam návrhů (`name` + volitelně `location`); po výběru naplnit `ShopShippingAddress` **stejným mapováním jako web** (`mapyItemToShopShippingAddress`).
4. Město a PSČ uživatel může **ručně editovat** po výběru návrhu.
5. Pokud uživatel znovu mění text ve vyhledávání a adresa byla vyplněná → **vymazat** `street`, `city`, `postalCode` (parita webu).
6. Když je adresa kompletní (`street` + `city` + `postalCode` neprázdné po trim) → debounce **700 ms** → `POST checkout/preview` s `fulfillmentMode: "shipping"` a aktuálním `shippingAddress` (Bearer na CRM, ne na Mapy BFF).
7. Při chybě BFF zobrazit copy `shippingAddressMapyError`; uživatel může adresu vyplnit **ručně** bez nápovědy.

**Nepoužívat:** Mapy.cz API klíč v mobilním klientě, vlastní proxy na Mapy (pokud není domluveno jinak).

#### HTTP — web BFF (ne CRM)

App volá **produkční / staging web** (stejný host jako marketing web), **ne** `/api/crm/shop`.

| | |
|---|---|
| Metoda | `GET` |
| Cesta | `/api/mapy/suggest` |
| Příklad produkce | `https://realbarber.cz/api/mapy/suggest?q=Budějovická&lang=cs` |

Query parametry:

| Parametr | Povinné | Popis |
|----------|---------|--------|
| `q` | ano | Text z vyhledávacího pole (trim). Web vrátí `{ items: [] }` pokud `len < 2` nebo `len > 150`. |
| `lang` | doporučeno | Locale UI: `cs`, `en`, `uk`, … (web fallback `cs` u neznámého jazyka). |

**Autentizace:** žádná (veřejný read-only proxy). **Neposílat** `Authorization` jen kvůli suggestu (CRM token zůstává u `checkout/preview`).

**Odpověď 200:**

```json
{
  "items": [
    {
      "name": "Týnská ulička 610/7",
      "type": "regional.address",
      "location": "…",
      "zip": "11000",
      "regionalStructure": [
        { "type": "regional.municipality", "name": "Praha" },
        { "type": "regional.country", "name": "Česko", "isoCode": "CZ" }
      ]
    }
  ]
}
```

**Filtrování na klientu (povinné, jako web):**

```ts
items.filter((row) => row?.type === "regional.address" && row.name?.trim());
```

**Mapování na `ShopShippingAddress` (1:1 s webem):**

| Pole CRM / checkout | Zdroj |
|---------------------|--------|
| `street` | `item.name` (trim) |
| `city` | `regional.municipality`, jinak `regional.municipality_part` |
| `postalCode` | `item.zip` |
| `country` | `regional.country` (ISO), default `"CZ"` |

Reference implementace: `src/lib/mapy/mapyItemToShopShippingAddress.ts` (+ test v `mapyItemToShippingAddress.test.ts`). **Doporučení:** stejná funkce do shared balíčku app + web.

Typy: `src/lib/mapy/mapySuggestTypes.ts` (`MapySuggestItem`).

#### Chybové stavy BFF

| HTTP | Tělo / význam | Chování app |
|------|----------------|-------------|
| `200` + `items: []` | žádné shody | prázdný seznam, bez error banneru |
| `429` | `rate_limited` | copy error + ruční vyplnění |
| `503` | `not_configured` | chybí `MAPY_CZ_API_KEY` na deployi — escalation na web tým |
| `502` | `mapy_upstream` / `mapy_failed` | copy error + ruční vyplnění |

Rate limit na webu: cca **40 požadavků / min / IP** — při debounce 320 ms běžné psaní je v pohodě; nedělat request na každý znak bez debounce.

**Nativní app:** běžný HTTPS GET na `realbarber.cz` **nevyžaduje CORS**. Pokud by suggest běžel z **WebView na cizí origin**, domluvit s web týmem CORS — default není nastavený.

#### Napojení na CRM checkout (zůstává Bearer)

Po výběru / editaci adresy posílat na CRM stejný objekt jako web:

```ts
type ShopShippingAddress = {
  street: string;
  city: string;
  postalCode: string;
  country: string; // typicky "CZ"
};
```

Validace „můžu pokračovat na Order 3“: `isCompleteShopShippingAddress` — logika v `src/lib/shop/shippingAddress.ts`.

#### i18n (parity klíče)

| Klíč (`Shop.checkout`) | CS |
|------------------------|-----|
| `shippingAddressSearchLabel` | Ulice |
| `shippingAddressMapyLoading` | Hledám adresy… |
| `shippingAddressMapyError` | Nápověda adres teď nefunguje. Zkuste to za chvíli znovu. |
| `city` / `postalCode` | jako na webu |

#### Acceptance criteria

- [ ] Suggest volá **jen** `GET {webBase}/api/mapy/suggest`, žádný Mapy klíč v app bundle.
- [ ] Po výběru návrhu sedí `street/city/postalCode/country` jako na webu pro stejný `item` (unit test mapperu).
- [ ] Ruční oprava města/PSČ funguje; preview se přepočítá po kompletní adrese.
- [ ] Chyba BFF neblokuje checkout — ruční vyplnění + preview.
- [ ] Pickup / digit-only Order 2 našeptávač neobsahuje.

#### Web reference (pro code review)

| Soubor | Role |
|--------|------|
| `src/app/api/mapy/suggest/route.ts` | BFF proxy |
| `src/lib/mapy/fetchMapySuggestClient.ts` | volání z web klienta |
| `src/components/shop/ShopOrder2ShippingAddressForm.tsx` | UX + debounce |
| `.env.example` | `MAPY_CZ_API_KEY` (jen server webu) |

Mobile sticky bar: cena + Pokračovat (disabled + `continueDisabledHint`).

---

## 9. Obrazovka: Údaje a odeslání (`ShopCheckoutDetails` — Order3)

**Pouze přihlášená větev** (bez guest billing, bez phone-check, bez OTP pro objednávku).

- Fakturační údaje z profilu / předvyplnění.
- `ShopOrder3BillingSummary`, recap `ShopOrder3OrderRecap`.
- Osobní údaje / GDPR notice — `ShopOrder3PersonalDataNotice`.
- **Submit (accent):** `POST checkout/orders` s Bearer.

**Po úspěchu:**

- Karta → `redirectUrl` z pay flow nebo z create response dle API.
- Bank transfer → detail s QR.
- Pickup cash/card on pickup → detail, situace `work`.

Navigace na **ShopOrderDetail** přes client orders API (`source=online`), **ne** guest token URL.

---

## 10. Obrazovka: Moje nákupy (`ShopMyOrders`)

**Web:** `ShopMyOrdersPageView` na route `/u/[username]/nakupy` (viz `src/i18n/pathnames.ts`).

### 10.1 URL (web) — parita s rezervacemi

| Locale | Seznam | Detail |
|--------|--------|--------|
| CS | `/u/{profileSlug}/nakupy/` | `/u/{profileSlug}/objednavka/{orderId}/` |
| EN | `/u/{profileSlug}/orders/` | `/u/{profileSlug}/orders/{orderId}/` |
| UK | `/u/{profileSlug}/moi-pokupky/` | `/u/{profileSlug}/moi-pokupky/{orderId}/` |

`profileSlug` = `authClientProfileSlug(client)` (stejný jako profil a `/u/…/rezervace`).

- Odkazy z profilu / checkoutu: `authMyPurchasesHref(client)` → typed href na `/u/[username]/nakupy`.
- **Legacy** `/moje-nakupy` (EN `/my-purchases`, UK `/moi-pokupky` bez `/u/`) po přihlášení **přesměruje** na vlastní `/u/{slug}/nakupy` (`MojeNakupyLegacyRedirect`).
- Cizí slug v URL (`/u/jiný-uživatel/nakupy`) → `router.replace(authMyPurchasesHref(client))` (stejná logika jako `AccountReservationsPageView`).

**App:** Nemusí kopírovat URL segmenty; **musí** držet auth + guard „jen vlastní klient“ a stejný stack jako seznam rezervací.

### 10.2 Chrome (`accountChrome.ts`)

| Prvek | `/u/…/nakupy` |
|--------|----------------|
| Mobilní Domů header | Schovaný |
| Site footer | Schovaný |
| Bottom tab bar | **Viditelný** (`nakupy` / `orders` / `moi-pokupky` = tab jako `rezervace`) |
| Floating košík | Schovaný |

Detail objednávky pod `/u/…/objednavka/…` = hlubší podcesta → bottom nav **schovaný**.

### 10.3 Layout (shora dolů)

1. **Header řádek:** ghost **Zpět** (`smartBack`), **H1** `Shop.myOrders.title`, vpravo outline **Vše** → katalog (`Shop.nav.all` → `/eshop`).
2. **Filtry** (`Button variant="choice"`): horizontální scroll na mobilu, wrap na desktopu.
   - **Vše** — `GET …/orders?limit=50&offset=0`
   - **Čeká na platbu** — `…&paymentState=unpaid` (query param `status` ve view mapuje na `paymentState`)
3. Volitelný **warning panel** po chybě platby ze seznamu (`Shop.errors.paymentUnavailable`).
4. **Seznam** (`ul`, mezery mezi kartami): `ContentCard` + `ShopClientOrderCardBody`.

**Tělo karty**

- Badges: stav (`clientOrderStatusKey` → `Shop.myOrders.status.*`), zdroj **E-shop** / **Na pobočce**.
- Thumb `summary.imageUrl`, titulek `summary.label`, datum `createdAt`, cena `totalAmountMinor`, při `itemCount > 1` počet položek.
- Tap na kartu → detail (`shopOrderDetailHref` / `authOrderDetailHref` podle `source`).

**Patička karty** (`ContentCardActions`, ghost)

- **Detail** — vždy, když existuje detail href.
- **Zaplatit** — jen pokud `clientOrderCanPay(item)` (`paymentState` unpaid, `source === online`, `allowedActions` obsahuje `pay`): `payCommerceOrderAsClient` → `redirectUrl` (Comgate); loading na řádku (`payingId`).

### 10.4 API

```
GET /api/client/orders?limit=50&offset=0
GET /api/client/orders?limit=50&offset=0&paymentState=unpaid
Authorization: Bearer <ClientApiToken>
```

Parsování: `fetchClientOrders` v `clientOrdersApi.ts`. Při **401** → `handleUnauthorized` (jako rezervace).

### 10.4.1 Řazení seznamu (app = web)

Po načtení `items` z API **na klientu** seřadit **stabilně** (zachovat pořadí CRM uvnitř skupiny):

| Priorita | Kdy | Badge (orientačně) |
|----------|-----|---------------------|
| **0** | `status` → expedice **`ready_for_pickup`** (normalizace jako `normalizeShopFulfillmentStatus`) | Připraveno k vyzvednutí |
| **1** | `paymentState === unpaid` a expedice **není** `cancelled` / `expired` / `fulfilled` | Čeká na platbu |
| **2** | vše ostatní | — |

- Objednávka může být **ready i unpaid** → patří do skupiny **0** (pickup má přednost před platbou).
- **Nepřerovnávat** podle `createdAt` — zbytek nech v pořadí, v jakém položky přišly z API.
- Platí pro filtr **Vše** i **Čeká na platbu** (u unpaid filteru jsou ready pickupy pořád nahoře).

Web: `sortClientOrdersForMyOrdersList` v `src/lib/shop/clientOrderUi.ts` (+ test `clientOrderUi.sort.test.ts`). Doména: `normalizeShopFulfillmentStatus`, `normalizeShopPaymentState` z `@real-barber/domain`.

### 10.5 Stavy UI

| Stav | Copy / chování |
|------|----------------|
| Auth ne ready | Celostránkový loader `Shop.myOrders.loading` |
| Loading dat | Kompaktní loader |
| Error | Warning panel + outline pill `Shop.myOrders.retry` |
| Prázdný seznam | `Shop.myOrders.empty` |
| Bez přihlášení | `requireAuth`; po zrušení loginu web → `/eshop` |

### 10.6 App mapování

| Web | App |
|-----|-----|
| `AccountReservationsPageView` shell | Stejný shell pro **ShopMyOrders** |
| `authMyPurchasesHref(client)` | Vstup z profilu / zpět z detailu objednávky |
| §2.4 tabulka (ContentCard, filtry) | 1:1 reuse existujících app komponent |

---

## 11. Obrazovka: Detail objednávky (`ShopOrderDetail`)

**CRM rozšíření (paymentInstructions, fulfillment, PDF):** kompletní handoff pro app — [app-shop-order-detail-crm-extensions-native-spec.md](./app-shop-order-detail-crm-extensions-native-spec.md).

**Načtení:** `GET /api/client/orders/{id}?source=online|branch` + enrich commerce pro deadline pokud potřeba (web guest); **app jen client GET + Bearer**.

**Situace** (`resolveShopOrderSituation`):

| `situation` | UX |
|-------------|-----|
| `pay` | Zaplatit do {deadline}; CTA Zaplatit + QR sheet |
| `work` | Připravuje se / čeká na platbu při vyzvednutí |
| `ready` | Připraveno k vyzvednutí; navigace na pobočku |
| `done` | Hotovo; voucher kódy v řádcích; recenze pokud allowed |
| `cancelled` / `expired` | Terminální; bez pay |

**Bloky (parita `ShopOrderDetailView`):**

1. Status header (spotlight-like).
2. Timeline — `buildOrderStatusTimeline`.
3. Řádky (thumb, label, `voucherCode` po fulfilled).
4. Fulfillment / pickup — adresa pobočky (pattern BranchAddress / navigovat).
5. Platba — metoda, VS, remainder, QR z **`paymentInstructions`** (ne web ENV / lokální SPD builder).
6. Historie stavů (collapsible).
7. Footer — Zaplatit, zrušit žádost (`shopOrderCanRequestCancel`), operátor, kopírovat VS.

Polling po platební bráně. QR: **bez** Comgate pay endpointu.

---

## 12. Gift Studio (dárkový poukaz) — fáze D

**Web:** `/eshop/darkovy-poukaz/*`, `src/components/shop/gift-studio/`.

Konfigurátor (typ, částka, design, obálka, preview) → `buildVoucherCartLineBody` → košík → checkout (skip Order2 u čistě digitálního poukazu).

**Pouze přihlášený.** Reuse choice chipy, validace z `voucherExtras`. Chrome: vlastní stack bez bottom nav.

Dočasný workaround (ne cíl): WebView na web Gift Studio se session — jen pokud produkt spěchá.

---

## 13. Feature flag

Web: `isShopPublicNavEnabled` / `NEXT_PUBLIC_SHOP_NAV_ENABLED`. App: stejný remote config — při vypnutí skrýt tab Peněženka, kruh shop, menu Nákupy.

---

## 14. Pořadí implementace

| Fáze | Rozsah | Stav |
|------|--------|------|
| **A** | Shop API (Bearer only) + auth gate + katalog + PDP + košík | 🟢 |
| **B** | Order2 + Order3 + create order + Comgate + QR detail | 🟡 |
| **C** | Moje nákupy + detail + pay ze seznamu | 🟡 |
| **D** | Gift Studio | 🟡 |

### Expo — kde to v appce je

| Oblast | Routy / soubory |
|--------|------------------|
| Katalog / PDP | `app/screens/shop/catalog.tsx`, `category/[slug].tsx`, `product/[id].tsx` |
| Košík + checkout | `cart.tsx`, `(checkout)/order-2.tsx`, `order-3.tsx`, `contexts/ShopCheckoutContext.tsx` |
| Mapy suggest (web BFF) | `api/fetchMapySuggest.ts`, `hooks/useShopMapyAddressSuggest.ts`, `ShopOrder2ShippingAddressForm.tsx` |
| Moje nákupy | `ShopMyOrdersScreen.tsx`, `SHOP_MY_ORDERS_HREF` (`wallet-history` tab); legacy `screens/shop/my-orders` → redirect |
| Detail | `screens/shop/order-detail.tsx`, `ShopOrderDetail*`, `ShopOrderQrPaymentSheet.tsx` |
| Gift Studio | `app/screens/gift-studio/*`, `contexts/GiftStudioContext.tsx` |

### Známé mezery vůči tomuto dokumentu (k prosazení)

- [x] **§10.4.1** — řazení `sortClientOrdersForMyOrdersList` v `utils/shop/clientOrderListRules.ts`, volá `useShopMyOrders`.
- [ ] **§8.1 AC** — ověřit checklist našeptávače adres (unit test mapperu, 700 ms preview) v CI.
- [ ] **§2.3 / §10.2** — chrome floating košík + bottom tab na seznamu nákupů dle `app-commerce-nav-native-guide.md`.
- [ ] **§15** — projít QA checklist před releasem.

---

## 15. Acceptance checklist (QA)

1. [ ] Žádný shop call neposílá `X-Shop-Cart-Token`.
2. [ ] V kódu appky není `merge`, `phone-check`, guest order, commerce `?token=`.
3. [ ] Bez přihlášení uživatel nedostane funkční shop (auth gate nebo 401 → login).
4. [ ] HomeTabs Peněženka → katalog s `shop/home`.
5. [ ] PDP add-to-cart → badge; košík edit/delete; cashback.
6. [ ] Order2: mapa pickup + stock; shipping validace; preview před Order3.
7. [ ] Jen digitál → skip Order2.
8. [ ] Order3 pouze billing přihlášeného; submit → detail přes client orders.
9. [ ] Status UI z `paymentState` + fulfillment `status`, ne legacy `paid` v `status`.
10. [ ] Moje nákupy: filtr „Čeká na platbu“ = `paymentState=unpaid`; route pod `/u/{slug}/nakupy` (ne globální `/moje-nakupy`).
11. [ ] Zaplatit ze seznamu i detailu; po kartě polling až `paid`.
12. [ ] QR platba nevolá `/pay`.
13. [ ] Timeline, situace, operátor, cancel dle `allowedActions`.
14. [ ] Floating cart skrytý na seznamu nákupů / detail účtu; bottom nav **viditelný** na `/u/…/nakupy`, skrytý v checkoutu a na detailu objednávky.
15. [ ] Copy CS/EN/UK z webových klíčů `Shop.*`.
16. [ ] Objednávky `source=branch` — badge a detail s `source=branch`.

---

## 16. Co nativní tým nemá kopírovat

- Guest cart, merge, phone-check, OTP checkout, guest order detail tokeny.
- Web proxy cesty a Alza-style URL `Order1` / `Order2`.
- Konkrétní React / CSS webu — **má** zachovat kroky checkoutu, stavy objednávky, CTA sémantiku, empty states a reuse app komponent z tabulky §2.4.

---

*Dokument odpovídá e-shopu na webu Real Barber (2026) s výjimkou host/guest flows — v nativní appce výhradně přihlášený klient.*