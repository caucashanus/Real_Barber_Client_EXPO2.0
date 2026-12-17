# Nativní app — záložka „Nákupy“ (Moje nákupy)

| | |
|---|---|
| **Audience** | iOS / Android — vývojáři |
| **CRM kontrakt** | [crm-client-me-commerce-nav-handoff.md](./crm-client-me-commerce-nav-handoff.md) |
| **Shop / seznam / detail** | [app-shop-parity-2026.md](./app-shop-parity-2026.md) §2–3, [app-shop-order-detail-crm-extensions-native-spec.md](./app-shop-order-detail-crm-extensions-native-spec.md) |

---

## 1. Co je „Nákupy“ (a co není)

| UI | Účel | API |
|----|------|-----|
| **Tab / položka v navigaci „Nákupy“** | Historie objednávek klienta (online + pobočka) | Viditelnost z **`GET /api/client/app/v1/me` → `commerce`**; obsah z **`GET /api/client/orders`** |
| **Badge na tabu** | Upozornění na rozpracované **online** objednávky | `commerce.activeOrdersCount` (stejný `/me`) |
| **Košík / FAB** | Aktivní nákup před objednávkou | **Shop API** `GET /api/shop/cart` — **nezaměňovat** s `commerce` |

V appce je uživatel vždy přihlášený → všechna Client/Shop API volat s **`Authorization: Bearer <ClientApiToken>`**.

---

## 2. Jedním obrázkem — tok dat

```mermaid
sequenceDiagram
  participant App
  participant CRM as CRM Client API

  Note over App: Po loginu / obnově session
  App->>CRM: GET /api/client/app/v1/me (Bearer)
  CRM-->>App: profil + commerce.hasPurchases, activeOrdersCount
  alt hasPurchases == true
    App->>App: Zobraz tab Nákupy
    alt activeOrdersCount > 0
      App->>App: Badge (číslo nebo tečka — viz §5)
    end
  end

  Note over App: Uživatel otevře Nákupy
  App->>CRM: GET /api/client/orders?limit=&offset=
  CRM-->>App: items[], pagination

  Note over App: Klik na řádek
  App->>CRM: GET /api/client/orders/{id}?source=online|branch
  CRM-->>App: detail objednávky
```

---

## 3. Kde se to z API dozvíš (pouze tento endpoint pro tab + badge)

### 3.1 Request

```
GET /api/client/app/v1/me
Authorization: Bearer <ClientApiToken>
```

**Důležité:**

- Pole `commerce` je **jen** na **`app/v1/me`**, **ne** na legacy `GET /api/client/me`.
- Odpověď je profil **v rootu JSON** (ne obal `{ "data": … }`).
- `PATCH /api/client/app/v1/me` v odpovědi **`commerce` nevrací** — po úpravě profilu udělej znovu **GET**, pokud potřebuješ aktualizovat badge.

### 3.2 Co parsovat

```json
"commerce": {
  "hasPurchases": true,
  "activeOrdersCount": 2
}
```

| Pole | Typ | Použití v UI |
|------|-----|--------------|
| `hasPurchases` | `boolean` | **`true`** → zobraz záložku / vstup **Nákupy**; jinak tab skryt |
| `activeOrdersCount` | `integer ≥ 0` | **`> 0`** → badge na tabu (viz §5) |

**Parsování (doporučení):**

- `hasPurchases` pouze pokud `=== true` (jinak `false`).
- `activeOrdersCount`: konečné číslo → `max(0, floor())`, jinak `0`.

Web reference: `src/lib/auth/clientAppV1MeApi.ts` (`parseClientAppV1CommerceNav`).

### 3.3 Význam polí (business)

**`hasPurchases`**

- `true`, pokud klient má aspoň jednu položku ve stejné množině jako seznam **`GET /api/client/orders`** (bez filtru stavu):
  - jakákoliv online `CommerceOrder` vázaná na `clientId`, **nebo**
  - poboční `SaleLog` s `buyerClientId` = klient a bez vazby na online expedici.
- **Nepočítá** se prázdný / aktivní košík bez objednávky.

**`activeOrdersCount`**

- Počítají se **jen online** objednávky v situacích **`pay`**, **`work`**, **`ready`** (stejná logika jako web `resolveShopOrderSituation`).
- Poboční hotový prodej zvýší `hasPurchases`, **ne** tento counter.
- Hotové / zrušené / expirované → do badge **ne**.

Detail pravidel: [crm-client-me-commerce-nav-handoff.md](./crm-client-me-commerce-nav-handoff.md) § `hasPurchases` / `activeOrdersCount`.

---

## 4. Kdy volat `GET /api/client/app/v1/me`

| Událost | Akce |
|---------|------|
| Úspěšný **login** / obnova session | GET `/me` (force) |
| **Logout** | Vynulovat lokální stav (`hasPurchases: false`, `activeOrdersCount: 0`) |
| **Úspěšný checkout** (`POST /api/shop/checkout/orders`) | GET `/me` znovu (na webu po `resetShopCartAfterSuccessfulOrder`) |
| **Platba / zrušení / expedice** objednávky (když mění situaci) | GET `/me` (nebo při návratu na hlavní tab) |
| Periodická cache | Volitelně stejně jako web: refresh max jednou za **60 s**, pokud už máš čerstvá data |

**Není** webhook ani push pro badge — jen další GET profilu.

---

## 5. Badge na tabu (parita s webem 2026)

| Platforma | Doporučení |
|-----------|------------|
| **Web (mobil)** | Červená **tečka** při `activeOrdersCount > 0` (stejně jako u Rezervací — **ne** číselný pill) |
| **Nativní app** | Produkt může zobrazit **číslo** s capem **9+** (handoff CRM); nebo tečku pro paritu s webem |

Podmínka zobrazení: `commerce.activeOrdersCount > 0` (ne `hasPurchases` samo o sobě).

---

## 6. Po otevření „Nákupy“ — seznam a detail

Tab/badge **nenahrazují** seznam. Obsah obrazovky = Client Orders API.

### 6.1 Seznam

```
GET /api/client/orders?limit=50&offset=0
Authorization: Bearer <ClientApiToken>
```

Volitelný filtr (např. záložka „K zaplacení“):

```
GET /api/client/orders?limit=50&offset=0&paymentState=unpaid
```

Parsování: port `src/lib/shop/clientOrdersApi.ts`, typy `clientOrdersTypes.ts`.

Každá položka má mimo jiné `source`: **`online`** | **`branch`** — potřebné pro detail.

### 6.2 Detail

```
GET /api/client/orders/{orderId}?source=online
GET /api/client/orders/{orderId}?source=branch
```

Plná specifikace polí (platba, QR, pickup, voucher PDF): [app-shop-order-detail-crm-extensions-native-spec.md](./app-shop-order-detail-crm-extensions-native-spec.md).

U `source=online` + neuhrazeno + online platba může být potřeba doplnit deadline z commerce GET (stejně jako web `useShopOrderDetail`) — viz parity doc §3.6.

### 6.3 Navigace v appce

- Obrazovka **ShopMyOrders** = stejný obsah jako web `/u/{profileSlug}/nakupy` (EN `…/orders`, UK `…/moi-pokupky`).
- Deep link drž v app stacku; slug v URL je na webu kvůli SEO — v appce stačí vlastní route + `orderId` + `source`.

---

## 7. Vstupy kromě bottom tabu (parita s webem)

| Vstup | Chování |
|-------|---------|
| Home **Pro tebe** → kruh **Moje nákupy** | Stejná destinace jako tab (web: `goToMyPurchases()` → `/u/…/nakupy`) |
| Profil / menu | Odkaz „Nákupy“ / „Moje nákupy“ |

Viditelnost kruhu na webu může být vázaná na zapnutý veřejný e-shop; **tab** na mobilu webu řídí **`hasPurchases`**. V appce doporučení: **tab i hlavní vstupy řídit `hasPurchases`** z `/me`.

---

## 8. Fallback (staré CRM / chybějící `commerce`)

Pouze dočasně:

| Potřeba | Fallback |
|---------|----------|
| Zobrazit tab? | `GET /api/client/orders?limit=1` → `pagination.total > 0` |
| Badge count? | **Bez** `activeOrdersCount` z CRM spolehlivě nepočítat (vyžaduje situace u každé objednávky) |

Po nasazení CRM musí být `commerce` na každém úspěšném `GET app/v1/me`.

---

## 9. Checklist implementace

- [ ] Po loginu: `GET /api/client/app/v1/me`, parse `commerce`.
- [ ] Tab **Nákupy** jen pokud `hasPurchases === true`.
- [ ] Badge pokud `activeOrdersCount > 0`.
- [ ] Po checkoutu / změně stavu objednávky: refresh `/me`.
- [ ] Seznam: `GET /api/client/orders` s paginací.
- [ ] Detail: `GET /api/client/orders/{id}?source=…` z položky seznamu.
- [ ] Košík: zvlášť `GET /api/shop/cart` — ne mixovat s `commerce`.
- [ ] Nepoužívat legacy `GET /api/client/me` pro `commerce`.

---

## 10. Reference v repu (web)

| Téma | Soubor |
|------|--------|
| Fetch + parse `commerce` | `src/lib/auth/clientAppV1MeApi.ts` |
| Provider + refresh 60 s + event po objednávce | `src/components/auth/CommerceNavBadgeProvider.tsx` |
| Mobilní tab | `src/components/layout/navigation/mobile-bottom-nav.tsx` |
| Seznam objednávek | `src/components/shop/ShopMyOrdersPageView.tsx`, `clientOrdersApi.ts` |
| Situace objednávky (badge logika CRM) | `vendor/@real-barber/domain/.../shopOrderSituation.ts` |