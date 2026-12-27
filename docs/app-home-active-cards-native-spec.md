# App — Home API, spotlight rezervace a ready pickup karty

Krátký handoff pro **nativní app** (parita s webem k březnu 2026). CRM kontrakt: [crm-home-ready-pickup-handoff.md](./crm-home-ready-pickup-handoff.md) (web repo).

> Zdroj: `seo-starter-2/docs/app-home-active-cards-native-spec.md`

---

## 1. Endpoint (beze změny cesty)

| | |
|---|---|
| **Metoda** | `GET` |
| **CRM** | `/api/home` |
| **Web BFF** | `/api/home` (proxy) |
| **Auth** | Bearer **volitelný** — bez platného tokenu = guest payload |

**Query** (jako dřív, povinné pro home shell):

| Param | Příklad | Účel |
|-------|---------|------|
| `date` | `2026-03-22` | Pražský den pro „dnes k dispozici“ / availability |
| `serviceId` / `itemId` | interní ID služby homepage | stejné jako web `resolveHomepageServiceId()` |
| `locale` | `cs` \| `en` \| `uk` | jazyk meta / lokalizovaných částí |

**Cache:** přihlášený request **no-store**; guest může být cachovaný (web ISR). App: po loginu vždy fresh `GET` s Bearer.

---

## 2. Co je v JSON (root)

Stávající pole **beze změny významu**:

- `meta` — `authenticated`, `date`, `serviceId`, `timezone`, `locale`, …
- `todayTeam`, `availability` — homepage tým / sloty
- `posters`, `coupons`, `referral`
- **`bookings`** — pole `ClientBooking` (stejný tvar jako dřív pro home)

**Nové pole (CRM):**

```json
"readyPickupOrders": []
```

| Režim | `readyPickupOrders` |
|-------|---------------------|
| Guest | vždy `[]` (nebo vynechat → parsuj jako prázdné) |
| Přihlášený | **0–3** objektů, viz níže |

Web typ: `CrmHomeReadyPickupOrder` v `src/lib/crm/home/types.ts`, parse `src/lib/crm/home/parse.ts` (max 3, jen `source: "online"`, alespoň 1 URL v `productImageUrls`).

---

## 3. Tvar `readyPickupOrders[]`

```json
{
  "id": "uuid",
  "source": "online",
  "orderNumber": 10482,
  "paymentState": "paid",
  "productImageUrls": [
    "https://cdn…/produkt-a.jpg",
    "https://cdn…/produkt-b.jpg"
  ]
}
```

| Pole | App použití |
|------|-------------|
| `id` | Detail: `GET /api/client/orders/{id}?source=online` |
| `source` | vždy `"online"` |
| `orderNumber` | Druhý řádek karty — „Objednávka {číslo}“ (formát jako web `formatOrderNumberDisplay`) |
| `paymentState` | `paid` / `unpaid` — **web na home kartě nezobrazuje**; můžeš ignorovat nebo použít jen v detailu |
| `productImageUrls` | Miniatura vpravo; **1 URL** = statický obrázek; **2+** = rotace (web 4 s); deduplikace 1 SKU = 1 URL |

**Na home API záměrně není:** `pickupPin`, `lines[]`, QR, adresa pobočky — až na detailu objednávky.

**Výběr objednávek (CRM):** osobní odběr, `ready_for_pickup`, e-shop online, max **3**, pořadí nejnovější ready první (`preparationReadyAt desc`, pak `createdAt desc`). Ready ≠ „zákazník byl volán“.

---

## 4. Kde je spotlight a pickup na **webu** (kam v app UI)

### Umístění

| Dřív (web) | Teď (web) |
|------------|-----------|
| Spotlight rezervace v pořadí ~`order-4` uprostřed home | **`HomeActiveCardsTopSection`** — **úplně nahoře** home scrollu (`order-0`), nad fast-book |
| Pickup karty pod spotlightem | Stejná sekce nahoře |

**App doporučení:** stejné pořadí — **aktivní karty (rezervace + pickup) jako první blok** pod headerem, pak fast-book / promo / …

### Data — jeden request

Web na celý site layout volá **`GET /api/home` + Bearer** jednou (`SiteHomeClientDataBoundary` → `HomeClientDataProvider`):

- `bookings` → spotlight rezervace  
- `readyPickupOrders` → pickup karty  

Refresh: focus + event `rb-bookings-badge-refresh` (po změně rezervace), stale cca 60 s.

---

## 5. Logika spotlight **rezervace** (bez nového API)

Spotlight **ne** přichází jako samostatné pole — počítá se z `bookings[]`:

- Funkce: **`pickHomeSpotlight(bookings, now)`** — app: `utils/homeSpotlight.ts`
- Prezentace: **`resolveClientBookingSpotlightPresentation`** — `utils/clientBookingSpotlightPresentation.ts`

App komponenta: `components/HomeSpotlightCard.tsx` (`homeSurface`)

**Důležité pro paritu UI (web):**

- Fáze **dnes** (`today`): jeden meta řádek  
  `Jméno holiče · Pobočka · 15.6. v 14:30`  
  Odpočet v hlavičce vpravo (badge).
- Odpočet **jen v hlavičce** (badge vpravo) u soon / today / upcoming — **ne** duplicitně dole.
- Na home kartě **žádné** tlačítko Zavolat / Navigovat / Otevřít — tap na kartu → detail rezervace.
- Akce navigace / hovor / kalendář zůstávají na **detailu** rezervace.

---

## 6. Logika **pickup** karty (web)

Komponenta: `components/home/HomeReadyPickupOrderCard.tsx`

**Obsah (jen 2 textové řádky + fotka):**

1. Tučný stav: „Připraveno k vyzvednutí“ + zelená tečka  
2. `Objednávka {orderNumber}` (tlumený `text-xs`)  
3. Vpravo `productImageUrls` (48×48, `rounded-xl`), bez chevronu  

Tap → detail objednávky (`source=online`).

---

## 7. Mobilní střídání (web)

Když existuje **zároveň** spotlight **a** alespoň jedna ready pickup:

| | |
|---|---|
| **Mobil** | Jedna viditelná karta; každých **5 s** crossfade rezervace ↔ **první** pickup |
| **Další pickup** (2.–3.) | Pod rotátorem vlastní karty (mobil); desktop vše pod sebou |
| **`prefers-reduced-motion`** | bez rotace — první slide (rezervace) |

Když je jen rezervace nebo jen pickup → bez rotace, všechny pickupy pod sebou.

---

## 8. Mobil — scroll pod horní sekci → floating karta (parita s webem)

Platí **jen homepage** a **jen mobil** (telefon; tablet může zůstat jako desktop — vše nahoře, bez floatingu).

### Co uživatel vidí

| Stav scrollu | UI |
|--------------|-----|
| Horní blok **je na obrazovce** | Aktivní karty **jen v obsahu** scrollu. Žádný duplikát nad tab barem. |
| Uživatel **odscrolloval dolů** — horní blok **není** ve viewportu | **Stejná** aktivní karta jako **plovoucí panel** nad spodní navigací (tab bar). |
| Scroll **zpět nahoru** | Floating **zmizí**; zůstane jen inline karta nahoře. |

**Nikdy ne:** dvě stejné karty najednou (nahoře + dole).

### Data a rotace (sdílený stav)

- **Jeden** zdroj pravdy pro slides: viz §7 — spotlight + **první** pickup v rotátoru.
- **Index aktivního slidu** drž **globálně na home screenu** — floating musí ukazovat **stejný** slide jako horní sekce (interval **5 s**, reduce motion → bez rotace).

### Detekce „uživatel je pod sekcí“

**App doporučení:**

1. Kotva na horním bloku aktivních karet.
2. Při scrollu: `showFloatingDock = hasActiveSlides && !isTopSectionIntersecting && isHomeRoute`.

### Vzhled floating varianty

Obsah **identický** s inline kartou; kompaktnější padding, stín, fixed nad tab barem + safe area.

---

## 9. Checklist app (stav v tomto repu)

| Položka | Stav |
|---------|------|
| `GET /api/home` + parse `readyPickupOrders` | ✅ `api/home.ts`, `useHomePage` |
| Horní blok nad fast-book | ✅ `real-barber.tsx` + `HomeActiveCardsTopSection` |
| Pickup UI (2 řádky + thumb vpravo) | ✅ `HomeReadyPickupOrderCard` |
| Spotlight `homeSurface` (bez CTA, odpočet v pill) | ✅ `HomeSpotlightCard` |
| Rotace 5 s + reduce motion + crossfade | ✅ `HomeActiveCardsChromeProvider` |
| Refresh po změně rezervace / stale 60 s | ✅ `useHomePage` + `notifyHomeActiveCardsRefresh` |
| Floating dock po scrollu | ✅ `MobileHomeActiveCardsFloatingDock` |
| Sdílený slide index s floatingem | ✅ stejný provider / `renderRotator` |

Související: `docs/app-shop-order-detail-crm-extensions-native-spec.md` (detail objednávky).