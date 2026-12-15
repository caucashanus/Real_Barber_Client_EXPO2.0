# E-shop — parita web ↔ mobil (2026)

Přehled zadání pro app tým. Checkout = **Order 1 → 2 → 3** (viz `constants/shopOrderPaths.ts`, `docs/app-shop-checkout-parity.md`).

## Shrnutí oblastí

| Oblast | Web (reference) | Mobil (app) |
|--------|-----------------|-------------|
| Checkout | `ShopOrder2View.tsx`, `ShopOrder3View.tsx`, `ShopCheckoutProvider`, `shopOrderPaths.ts` | `order-2.tsx`, `order-3.tsx`, `ShopCheckoutContext.tsx` |
| Adresa / Mapy BFF | `ShopOrder2ShippingAddressForm.tsx`, `src/app/api/mapy/suggest/route.ts`, `src/lib/mapy/*` | `ShopOrder2ShippingAddressForm.tsx`, `api/fetchMapySuggest.ts`, `utils/mapy/*` |
| Moje nákupy | `ShopMyOrdersPageView.tsx`, `ShopClientOrderCardBody.tsx`, `clientOrdersApi.ts` | `(tabs)/profile/my-orders`, `ShopMyOrdersScreen`, `ShopMyOrderCard` |

### Order 2 — expedice

- **Pickup:** choice + **mapa poboček**; stock dle `docs/crm-shop-branch-pickup-stock.md` (app: `useShopCartBranchPickupAvailability`, `ShopOrder2PickupBranchList`).
- **Shipping:** adresa (`ShopShippingAddress` — stejná pole jako web). **Našeptávač adres** — web BFF (§8.1), ne Mapy klíč v appce.
- **Platba:** choice chipy z preview (`card_online`, `bank_transfer`, `cash_on_pickup`, …) — parita ve fázi 2 Order 2.

---

## §8.1 Zadání pro app: našeptávač adres přes web

### Kontext

Order 2, expedice **doručení zásilkou**. Parita s webem `ShopOrder2ShippingAddressForm`. **Nepoužívat Mapy API klíč v appce** — volat náš **web BFF**.

### API (web, ne CRM)

```
GET https://realbarber.cz/api/mapy/suggest?q={text}&lang={cs|en|uk}
```

- **Bez** `Authorization`
- Debounce **320 ms**, volat až od **2 znaků**
- Response: `{ "items": MapySuggestItem[] }`

App implementace: `api/fetchMapySuggest.ts` (`APP_DEEP_LINK_ORIGIN` / `PRODUCTION_WEB_ORIGIN`).

### Logika na klientu

1. Filtrovat: `type === "regional.address"` a neprázdné `name`
2. Po tapu: mapovat na `ShopShippingAddress` 1:1 jako `mapyItemToShopShippingAddress` (`utils/mapy/mapyItemToShippingAddress.ts` + unit test)
3. **UI:** vyhledávání („Ulice“) + město + PSČ (po výběru editovatelná)
4. Při změně vyhledávání po vyplnění → vymazat `street`, `city`, `postalCode`
5. Kompletní adresa → po **700 ms** `POST checkout/preview` s **Bearer na CRM** (jako dnes)
6. Chyba BFF (429/502/503) → `shopShippingAddressMapyError`, adresu lze vyplnit ručně

### Co nedělat

- Mapy klíč v bundle
- Vlastní Mapy proxy na CRM (bez domluvy s backendem)
- Našeptávač u pickup / jen digitál

### Hotovo když (AC)

- [ ] Jen `GET {webBase}/api/mapy/suggest` (ne `/api/client/app/v1/…`)
- [ ] Mapper shodný s web testem (Týnská / Praha / 11000)
- [ ] Preview po kompletní adrese (700 ms debounce)
- [ ] Chyba BFF neblokuje checkout (ruční město + PSČ)

### Reference (web repo)

| Soubor | Role |
|--------|------|
| `src/app/api/mapy/suggest/route.ts` | server proxy + limity |
| `ShopOrder2ShippingAddressForm.tsx` | UI + debounce + combobox |
| `src/lib/mapy/mapyItemToShippingAddress.ts` | mapování |
| `src/lib/mapy/mapySuggestTypes.ts` | typy |
| `src/lib/shop/shippingAddress.ts` | validace kompletnosti |

### Mobil — implementované soubory

| Soubor | Role |
|--------|------|
| `components/shop/checkout/ShopOrder2ShippingAddressForm.tsx` | UI |
| `api/fetchMapySuggest.ts` | web BFF fetch |
| `hooks/useShopMapyAddressSuggest.ts` | debounce 320 ms |
| `utils/mapy/mapyItemToShippingAddress.ts` | mapper |
| `utils/shop/shippingAddress.ts` | `isCompleteShopShippingAddress` |