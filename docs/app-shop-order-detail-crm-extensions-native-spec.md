# Detail objednávky — CRM rozšíření (`paymentInstructions`, `fulfillment`, PDF poukaz)

| | |
|---|---|
| **Audience** | iOS / Android Real Barber |
| **Cíl** | Stejná data a UX jako web po nasazení CRM handoffu — bez web ENV, QR a účet z API |
| **Web reference** | `ShopOrderDetailView.tsx`, `shopOrderDetail.ts`, `shopOrderPaymentInstructions.ts`, `shopOrderFulfillmentDetail.ts`, `shopOrderCrmAssets.ts`, `shopOrderVoucherPdf.ts` |
| **CRM / backend** | [crm-client-order-detail-extensions-handoff.md](./crm-client-order-detail-extensions-handoff.md) |
| **Stav platby (UI copy)** | [app-shop-order-detail-pay-state-spec.md](./app-shop-order-detail-pay-state-spec.md) — doplněno o nová pole níže |
| **E-shop parita obecně** | [app-shop-parity-2026.md](./app-shop-parity-2026.md) §10–11 |

**Datum srovnání s webem:** prosinec 2026.

---

## 0. Rozdíl web vs. nativní app

| | Web | Nativní app |
|---|-----|-------------|
| Auth u detailu | Účet **Bearer** nebo guest po checkoutu (`accessToken` / commerce token) | **Jen** `Authorization: Bearer <ClientApiToken>` ([app-shop-parity-2026.md](./app-shop-parity-2026.md) §0) |
| Volání API | BFF `/api/client/…`, `/api/crm/commerce/…` (proxy na CRM + cookies/session) | **Přímo CRM** `GET /api/client/orders/{id}?source=online\|branch` |
| Binární assety (QR PNG, PDF) | Stejný origin BFF, guest `?token=` nebo Bearer | **Přímo CRM URL** z JSON + Bearer (žádný Next proxy) |
| Zdroj QR / účtu | **`paymentInstructions` z CRM** — web **nepoužívá** `NEXT_PUBLIC_SHOP_QR_*` jako pravdu | Stejně — pouze pole z API |

App nemusí implementovat guest commerce flow ani merge commerce + client; stačí **jeden** client detail endpoint po přihlášení.

---

## 1. Endpoint a načtení

```
GET /api/client/orders/{orderId}?source=online
GET /api/client/orders/{orderId}?source=branch
Authorization: Bearer <ClientApiToken>
Accept: application/json
Cache-Control: no-store (doporučeno po platbě / polling)
```

**`source`:** musí odpovídat objednávce ze seznamu (`ClientOrderListItem.source`). Špatný `source` → 404 nebo prázdná data.

**Mapování na UI model (web):** `mapClientOrderToShopOrderDetail()` v `src/lib/shop/shopOrderDetail.ts`. App může držet vlastní typy, ale **stejná normalizace** (`paymentState`, `remainderDueMinor`, parsování vnořených objektů).

---

## 2. Přehled nových / rozšířených polí

| Pole | Úroveň | Kdy je vyplněné | Účel v UI |
|------|--------|-----------------|-----------|
| `paymentInstructions` | objednávka | `paymentState === "unpaid"` (CRM: vždy u unpaid, viz handoff) | Převod, VS, částka, deadline, QR payload / obrázek |
| `fulfillment` | objednávka | pickup / shipping / `digital_only` | Sekce „Doručení zboží“ — kde vyzvednout / kam doručit |
| `fulfillmentMode` | objednávka | vždy u e-shop | Fallback pro `fulfillment.mode` |
| `lines[].voucherPdfUrl` | řádek | digitální poukaz po vystavení / zaplacení | **Jediné** místo tlačítka stažení PDF |
| `lines[].voucherCode` | řádek | poukaz | Zobrazení kódu + název souboru při stažení |
| `allowedActions` | objednávka | dle stavu | `pay`, `pay_qr`, `cancel`, `download_voucher_pdf`, … |

Legacy **`bankTransfer`** může v odpovědi zůstat; web preferuje **`paymentInstructions`**. App stejně.

---

## 3. `paymentInstructions` — zdroj pravdy pro nezaplacenou objednávku

### 3.1 Kdy zobrazovat

| `paymentState` | `paymentInstructions` v API | UI |
|----------------|----------------------------|-----|
| `unpaid` | objekt (CRM handoff) | Platební hero + QR sheet |
| `paid` | `null` / chybí | Žádný převod/QR z tohoto bloku |
| `failed`, `expired` | typicky `null` | Situace z `resolveShopOrderSituation` |

**Nezávisí na checkout metodě:** CRM posílá instrukce u každého unpaid; zákazník může zvolit kartu / QR / jiný kanál dle `allowedActions`.

### 3.2 JSON (parita s CRM handoffem)

```json
{
  "paymentInstructions": {
    "variableSymbol": "100042",
    "amountMinor": 125000,
    "currency": "CZK",
    "accountNumber": "123456789/0100",
    "iban": "CZ6508000000192000145399",
    "swift": "GIBACZPX",
    "accountName": "Real Barber s.r.o.",
    "message": "Real Barber e-shop",
    "paymentDeadlineAt": "2026-12-20T14:30:00+01:00",
    "qr": {
      "format": "spd",
      "payload": "SPD*1.0*ACC:…*AM:1250.00*…"
    },
    "qrImageUrl": "https://crm…/api/client/orders/{id}/payment-qr"
  }
}
```

### 3.3 Parsování (web = reference)

Modul: `parseShopOrderPaymentInstructions()` → `ShopOrderPaymentInstructionsUi`:

| Výstupní pole | Zdroj v JSON |
|---------------|--------------|
| `qrPayload` | `qr.payload` nebo `qrPayload` |
| `qrImageUrl` | `qrImageUrl` nebo `qr.imageUrl` |
| `paymentDeadlineAt` | `paymentInstructions.paymentDeadlineAt` → také deadline v hero (`payment.deadlineAt`) |

**Validní blok:** povinné `variableSymbol` + `amountMinor`. Bez nich parser vrátí `null`.

### 3.4 Částka k zobrazení

Pořadí (web):

1. `paymentInstructions.amountMinor` + `paymentInstructions.currency`
2. jinak `remainderDueMinor` (pokud &gt; 0)
3. jinak `totalAmountMinor`

`remainderDueMinor`: pokud `paymentState === "paid"` → **0** (`resolveRemainderDueMinor`).

### 3.5 Kdy ukázat QR platbu (`showQrPayment`)

Web: `shopOrderHasCrmPaymentQr(instructions, allowedActions)`:

- `allowedActions` obsahuje **`pay_qr`** a existuje `paymentInstructions`, **nebo**
- `paymentInstructions.qrPayload` **nebo** `paymentInstructions.qrImageUrl` je neprázdné.

**Nepoužívat** starý `shopOrderCanShowQrTransfer` založený jen na `remainderPaymentMethod === qr_bank_transfer` — QR řídí CRM data + `pay_qr`.

### 3.6 Platební hero (nezaplacená objednávka)

Zobrazit blok s částkou + CTA, když:

```
paymentState === "unpaid"
AND (
  paymentInstructions != null
  OR (allowedActions obsahuje "pay" AND shopOrderCanPayOnline(order))
)
```

`shopOrderCanPayOnline` (`@real-barber/domain`): unpaid + `pay` + metoda `card_online` nebo `comgate`.

**Pořadí CTA (web, prosinec 2026):**

1. **Zaplatit aplikací banky** — pokud `showQrPayment`
2. **Zaplatit online** — pokud `shopOrderCanPayOnline` → Comgate redirect + polling `paymentState`
3. **Napsat dotaz** — operátor
4. **Zrušit objednávku** — pokud CRM / `shopOrderCanRequestCancel`

**PDF poukazu v hero už není** — viz §6.

Ikona QR v rohu sekce (jen při `showQrPayment` + platební hero): stejná akce jako „Zaplatit aplikací banky“.

---

## 4. QR sheet — chování (parita web)

Titulek sheetu: **`Shop.orderDetail.transferPaymentTitle`** — CS: *Údaje pro platbu převodem:*  
(Dříve „Platba objednávky“ u QR — web sjednotil copy.)

### 4.1 Řádky s kopírováním (jen 3)

| Label (CS) | Klíč | Hodnota z CRM |
|------------|------|----------------|
| Číslo účtu | `Shop.qrPayment.accountDomestic` | `accountNumber` nebo `iban` |
| Variabilní symbol | `Shop.qrPayment.variableSymbol` | `variableSymbol` |
| Částka k úhradě | `Shop.orderDetail.transferAmountDue` | formát `amountMinor` |

Bez tmavého „info panelu“ kolem řádků — prostý seznam + copy.

### 4.2 Zobrazení QR

**Priorita obrázku:**

1. Pokud je `qrImageUrl` → stáhnout PNG z CRM:
   - Účet: `GET /api/client/orders/{orderId}/payment-qr` + **Bearer**
2. Fallback: vykreslit QR z **`qrPayload`** (SPD) lokálně v UI.

**Tlačítko „Zobrazit QR kód“** (`Shop.orderDetail.showQrCode`):

1. Web Share (text účet + VS + částka; volitelně PNG QR) — na app **nativní share sheet** se stejným textem a obrázkem QR, pokud je k dispozici.
2. Poté zobrazit QR v sheetu (`qrVisible = true`).

**Otevření sheetu:**

- Z **Zaplatit aplikací banky** → QR nejdřív schované, až po „Zobrazit QR kód“ (po share).
- Z řádku metody platby v souhrnu (QR metoda, situace `pay`) → web otevře sheet **s QR hned** (`showQrCodeOnOpen`).

**Důležité:** QR **není** Comgate pay API — jen zobrazení dat z CRM.

---

## 5. `fulfillment` — odběr a doručení

Parsování: `parseShopOrderFulfillmentDetail(fulfillment, fulfillmentMode)` → `ShopOrderFulfillmentDetailUi`.

### 5.1 Struktura

```json
{
  "fulfillment": {
    "mode": "pickup",
    "pickup": {
      "branchId": "…",
      "branchName": "Real Barber Barrandov",
      "formattedAddress": "Kříženeckého nám. 3220/6, 150 00 Praha 5",
      "mapUrl": "https://…",
      "country": "CZ"
    }
  }
}
```

```json
{
  "fulfillment": {
    "mode": "shipping",
    "shipping": {
      "recipientName": "Jan Novák",
      "formattedAddress": "…",
      "street": "…",
      "city": "…",
      "postalCode": "…",
      "country": "CZ",
      "phone": "+420…",
      "carrier": null,
      "trackingNumber": null
    }
  }
}
```

`mode: "digital_only"` → parser může vrátit `{ mode, pickup: null, shipping: null }`; web **nezobrazuje** sekci, pokud není pickup ani shipping (`OrderFulfillmentSection`).

### 5.2 UI sekce (parita web — prosinec 2026)

**Kdy zobrazit:** `order.fulfillmentDetail` existuje **a** (`pickup` **nebo** `shipping`). U `digital_only` bez adres → sekce **není**. Platba v této sekci **není** (jen doručení / odběr).

#### Společný obal

| Prvek | i18n | CS |
|--------|------|-----|
| Nadpis celé sekce `h2` | `Shop.myOrders.fulfillmentTitle` | **Doručení a platba** |

Pod ním **jen jeden** nebo **oba** bloky podle API (pickup + shipping je vzácné).

---

#### A) Osobní odběr — `fulfillment.pickup`

| Pořadí | UI | i18n / data |
|--------|-----|-------------|
| 1 | Tučný řádek | `Shop.myOrders.pickupBranch` → **Pobočka {branchName}** |
| 2 | Adresa (sekundární barva) | `pickup.formattedAddress` |
| 3 | **Řádek navigace** (ne `Button`) | `pickupShowOnMap` → **Zobrazit na mapě** — ikona mapy vlevo, text, **chevron vpravo**; tap → web **`/mapa`** (explore), **ne** `pickup.mapUrl` |
| 4 | **Řádek navigace** (ne `Button`) | `pickupNavigateToStore` → **Navigovat k prodejně** — ikona navigace vlevo, chevron vpravo; tap → výběr mapové app (stejný pattern jako detail pobočky / rezervace) |

---

#### B) Doručení na adresu — `fulfillment.shipping`

**1. Mapování API → řádky UI (povinná parita)**

Implementujte stejnou logiku jako web `shopOrderShippingDisplay()` v `src/lib/shop/shopOrderFulfillmentDetail.ts`:

```
recipientName = trim(shipping.recipientName) nebo null
phone         = trim(shipping.phone) nebo null
carrierLine   = join(carrier, trackingNumber, " · ") nebo null

composed = join(street, postalCode, city, ", ")  // jen neprázdné

addressLine:
  - pokud composed neprázdné → composed  (preferujte strukturovaná pole před formattedAddress)
  - jinak pokud formattedAddress:
      - když recipientName → formattedAddress bez prefixu recipientName
        (začátek řetězce = jméno → odstraňte jméno + úvodní čárku/mezeru)
      - jinak celé formattedAddress
  - jinak null
```

**Nepoužívat** jeden řádek „jméno + adresa“ z `formattedAddress`, pokud zároveň zobrazujete **Jméno:** — uživatel by viděl jméno dvakrát.

**2. Vzhled bloku (CS copy)**

| Pořadí | UI | i18n (`Shop.myOrders`) |
|--------|-----|-------------------------|
| Podnadpis (tučně) | Dodací údaje | `shippingDeliveryDetailsTitle` |
| Řádek | `{label}: {value}` — label sekundární, hodnota primární | |
| | **Jméno:** … | `shippingDeliveryName` — jen pokud `recipientName` |
| | **Adresa:** … | `shippingDeliveryAddress` — jen pokud `addressLine` |
| | **Kontakt pro převzetí:** … | `shippingDeliveryContact` — jen pokud `phone` |
| Volitelně | `carrierLine` bez vlastního labelu, sekundární text | `carrier · trackingNumber` |

Příklad (CS):

```
Dodací údaje
Jméno: Jan Novák
Adresa: Vodičkova 12, 110 00, Praha 1
Kontakt pro převzetí: +420 777 000 000
```

**3. EN / UK**

| Klíč | EN | UK |
|------|----|----|
| `shippingDeliveryDetailsTitle` | Delivery details | Дані доставки |
| `shippingDeliveryName` | Name | Ім’я |
| `shippingDeliveryAddress` | Address | Адреса |
| `shippingDeliveryContact` | Contact for delivery | Контакт для отримання |

---

#### C) Seznam Moje nákupy (krátká poznámka)

U `source === "online"` web **nezobrazuje** badge „E-shop“ u karty — jen stav objednávky. Badge **Na pobočce** zůstává u `source === "branch"`.

---

## 6. PDF dárkového poukazu (`lines[].voucherPdfUrl`)

### 6.1 Produktové pravidlo (web, prosinec 2026)

- **Jedno tlačítko na řádek** — pod cenou / množstvím daného produktu.
- **Žádné** globální PDF tlačítko nahoře (stav objednávky) ani v platebním hero.
- Tlačítko jen pokud **konkrétní řádek** má neprázdné `voucherPdfUrl` (`shopOrderLineHasVoucherPdf`).

### 6.2 Label

| Locale | `Shop.orderDetail.downloadPdf` |
|--------|--------------------------------|
| CS | **Stáhnout PDF poukaz** |
| EN | Download voucher PDF |
| UK | Завантажити PDF ваучера |

### 6.3 Stažení (app)

1. URL z API (typicky absolutní CRM cesta).
2. `GET` s **`Authorization: Bearer`**. Web u guest používá commerce token — app ne.
3. Volitelně dedikovaná cesta BFF na webu:  
   `GET /api/client/orders/{orderId}/lines/{lineId}/voucher-pdf` — app může volat **stejný CRM path** jako v `voucherPdfUrl`, nebo kanonický suffix `/voucher-pdf`, dle CRM dokumentace.
4. Název souboru: `voucher-{voucherCode}.pdf` pokud je `lines[].voucherCode`, jinak `voucher.pdf`.

**Kdy CRM URL / akce:**

- Po zaplacení a vystavení dokumentu.
- `allowedActions` může obsahovat `download_voucher_pdf` — web už **nezobrazuje** tlačítko jen podle akce bez URL; rozhoduje **`voucherPdfUrl` na řádku**.

Při více poukazech v jedné objednávce: **každý řádek stahuje svůj PDF**, ne „první dostupný“.

---

## 7. `allowedActions` — doporučené mapování

| Akce | Význam | UI (app) |
|------|--------|----------|
| `pay` | Lze platit kartou (Comgate) | Zaplatit online ze seznamu / detailu |
| `pay_qr` | Lze QR / převod dle `paymentInstructions` | Zaplatit aplikací banky + QR sheet |
| `cancel` | Žádost o zrušení | SMS / flow jako web `shopOrderCanRequestCancel` |
| `download_voucher_pdf` | CRM signalizuje PDF (informativní) | **Ne** samostatné CTA — řídí `voucherPdfUrl` na řádku |

Fallback pokud CRM nepošle pole: web odvodí `["pay","cancel"]` u unpaid s `remainderDueMinor > 0` (`inferAllowedActions`).

---

## 8. Platební metoda v souhrnu — jak číst z API

Řádek **metody platby** v souhrnu (nad Celkem / balné) **není** odvozen z `paymentInstructions` — jen z polí objednávky podle stavu zaplacení.

**Admin změna platby v CRM** (cash / card / mince po zaplacení): [crm-commerce-order-payment-admin-handoff.md](./crm-commerce-order-payment-admin-handoff.md).

### 8.1 Pravidlo podle `paymentState` (parita webu)

Web: `shopOrderPaymentMethodForDisplay` → `shopOrderPaymentMethodLabel` / `TotalsSection`.

| `paymentState` | Co použít pro label řádku metody |
|----------------|-----------------------------------|
| **`paid`** | 1. kořenové **`order.paymentMethod`** (trim) |
| | 2. pokud chybí → odvodit z **`payment.breakdown`** (haléře, viz §8.3) |
| | 3. pokud chybí → `payment.method`, **ale ne** `"manual"` |
| | 4. jinak žádný label (řádek skrýt nebo neutrální text — **ne** „Platba převodem“ jen kvůli `manual`) |
| **`unpaid`** (a ostatní ne‑`paid`) | `remainderPaymentMethod ?? payment.method` |

**Proč:** Po „Potvrdit platbu“ / admin úpravě CRM často nechá `payment.provider: "manual"` a `payment.method: "manual"`, zatímco skutečná úhrada je v **`paymentMethod: "cash"`** a **`payment.breakdown.cashMinor`**.

#### Příklad z produkce (zaplacený poukaz, staff přepsal na hotovost)

```json
"paymentState": "paid",
"paymentMethod": "cash",
"payment": {
  "status": "paid",
  "method": "manual",
  "provider": "manual",
  "breakdown": { "cashMinor": 50000, "cardMinor": 0, "coinsMinor": 0 }
}
```

| Chybně (jen `payment.method`) | Správně (`paymentMethod` / breakdown) |
|------------------------------|----------------------------------------|
| „Platba převodem“ (`manual`) | „Hotově při převzetí“ (`cash` → `paymentOptionCash`) |

### 8.2 Pole z `GET /api/client/orders/{id}`

| Pole | Kdy číst |
|------|----------|
| `paymentState` | Rozhodne větev §8.1 (`paid` vs zbytek) |
| `paymentMethod` | **Primárně u `paid`** — `cash`, `card`, `rbcoins`, `combined`, nebo legacy checkout klíče |
| `remainderPaymentMethod` | **Nezaplacené** — kanál zbytku / checkout |
| `payment.method` | Nezaplacené; u `paid` jen fallback, **ignorovat `manual`** |
| `payment.breakdown` | U `paid` — `{ cashMinor, cardMinor, coinsMinor }` v **haléřích** |
| `paymentInstructions` | Účet + QR u **`unpaid`** — **ne** label řádku metody |

Parser na webu: `clientOrdersApi.ts` (`paymentMethod`, `payment.breakdown`).

### 8.3 Odvodění metody z `breakdown` (když chybí `paymentMethod`)

Stejná logika jako web `shopOrderPaymentMethodFromBreakdown`:

```text
count > 0 z: cashMinor, cardMinor, coinsMinor
  0 aktivních → null
  1 aktivní   → "cash" | "card" | "rbcoins"
  2+ aktivní  → "combined"
```

### 8.4 Mapování API token → copy (CS reference)

Normalizace před mapováním: `trim` + `lowerCase`.

| API hodnota | Zobrazit (CS) | i18n (`Shop.checkout`) |
|-------------|---------------|-------------------------|
| **`manual`** | **Platba převodem** | `paymentMethodManual` — typicky **`unpaid`**, ne po admin cash u `paid` |
| `qr_bank_transfer` | Okamžitá platba QR kódem | `paymentOptionQr` |
| `cash_on_pickup` | Hotově při převzetí | `paymentOptionCash` |
| `card_on_pickup` | Kartou při převzetí | `paymentOptionCard` |
| **`cash`** (CRM admin) | Hotově při převzetí* | `paymentOptionCash` |
| **`card`** (CRM admin) | Kartou při převzetí* | `paymentOptionCard` |
| `card_online`, `comgate` | Platba kartou online | `paymentMethodCardOnline` |
| `combined` | *(doplnit copy)* | zatím fallback / vlastní klíč |
| `rbcoins` | *(doplnit copy)* | zatím fallback / vlastní klíč |
| neznámé | **Nikdy** surový token | skrýt řádek nebo generický text |

\*U digitálního poukazu může být copy „Hotově“ přesnější než „při převzetí“ — produktově volitelné; web zatím sdílí `paymentOptionCash`.

**Poznámky:**

- U **`unpaid`**: `manual` + vyplněné `paymentInstructions` = převod/QR v hero, label metody stále z `remainderPaymentMethod ?? payment.method`.
- Checkout může poslat `qr_bank_transfer`; CRM na detailu někdy vrátí `manual` — u **nezaplacené** je „Platba převodem“ OK.

### 8.5 Pseudokód (Swift / Kotlin — držet u detailu objednávky)

```text
function displayPaymentMethod(order):
  if order.paymentState == "paid":
    if order.paymentMethod?.trim().notEmpty:
      return order.paymentMethod
    b = order.payment.breakdown
    if b != null:
      m = methodFromBreakdown(b)  // §8.3
      if m != null: return m
    legacy = order.payment.method?.lowercased()
    if legacy != null && legacy != "manual":
      return order.payment.method
    return null
  return order.remainderPaymentMethod ?? order.payment.method

function methodFromBreakdown(b):
  kinds = []
  if (b.cashMinor ?? 0) > 0: kinds.append("cash")
  if (b.cardMinor ?? 0) > 0: kinds.append("card")
  if (b.coinsMinor ?? 0) > 0: kinds.append("rbcoins")
  if kinds.isEmpty: return null
  if kinds.count > 1: return "combined"
  return kinds[0]

label = mapToI18n(displayPaymentMethod(order))  // §8.4
```

Doména v shared balíčku zatím **není** — přenést 1:1 nebo číst z webového `shopOrderPaymentMethodForDisplay.ts` při code review.

### 8.6 Seznam objednávek (`GET /api/client/orders`)

Položka seznamu často **nemá** `paymentMethod` ani `breakdown`. Dokud CRM neobohatí list:

- stejná mapování jako dřív: `remainderPaymentMethod ?? payment.method` ze `ClientOrderListItem`;
- u položek, kde víte že jsou **`paid`** a list vrací jen `manual`, preferujte **otevření detailu** pro správný label, nebo požádejte CRM o pole v listu.

### 8.7 Reference (web)

| Krok | Soubor |
|------|--------|
| Výběr metody pro UI | `src/lib/shop/shopOrderPaymentMethodForDisplay.ts` |
| Token → i18n klíč | `src/lib/shop/shopOrderPaymentMethodLabel.ts` |
| Checkout klíče | `src/lib/shop/shopOrder2PaymentOptions.tsx` |
| Parsování API | `src/lib/shop/clientOrdersApi.ts` |
| Řádek v UI | `TotalsSection` v `ShopOrderDetailView.tsx` |
| Testy | `shopOrderPaymentMethodForDisplay.test.ts` |

---

## 9. Situační hlavička a kdy ukázat platbu (QR, banka, karta)

Doména: `resolveShopOrderSituation`, `shopOrderNeedsOnlinePayment` — `@real-barber/domain` (`shopOrderSituation.ts`).

Copy titulků: `Shop.orderDetail.situation.{pay|work|ready|done|cancelled|expired}.*` — viz [app-shop-order-detail-pay-state-spec.md](./app-shop-order-detail-pay-state-spec.md).

### 9.1 Dvě vrstvy — nemíchat

| Vrstva | Účel | App |
|--------|------|-----|
| **`situationId`** | Titulek + lead v hlavičce („Čeká na platbu“, „Zrušeno“…) | Vždy z `resolveShopOrderSituation(order)` |
| **Platební CTA** | Zaplatit aplikací banky, Zaplatit online, QR sheet, částka k úhradě | **Jen** když platí pravidla v §9.3 — **ne** odvodit jen ze `situationId === pay` |

U **`cancelled`**, **`expired`**, **`paid`**, **`failed`** (a obecně když `paymentState !== unpaid`) **nezobrazovat** platební hero ani aktivní QR/Comgate, i když API omylem pošle staré `paymentInstructions`.

### 9.2 Jak vznikne `situationId` (pořadí)

```
1. fulfillmentStatus === "cancelled"     → cancelled
2. fulfillmentStatus === "expired"
   NEBO paymentState === "expired"      → expired
3. fulfillmentStatus === "fulfilled"     → done
4. fulfillmentStatus === "ready_for_pickup" → ready
5. shopOrderNeedsOnlinePayment(order)    → pay
6. jinak                                 → work
```

`shopOrderNeedsOnlinePayment` = **všechno** musí platit:

- expedice **není** `cancelled` / `expired`
- `paymentState === "unpaid"` a `remainderDueMinor > 0`
- metoda **není** `cash_on_pickup` / `card_on_pickup`

→ Typicky online/QR/převod **čeká na platbu** → situace **`pay`**.  
→ Nezaplacené, ale platba až na pobočce → situace **`work`** (titulek typu „Připravujeme…“, **ne** „Čeká na platbu“).

**`paymentState === "failed"`** není `unpaid` → situace **není** `pay` (obvykle `work` nebo dle expedice).

### 9.3 Kdy zobrazit platební hero (web `showPaymentActions`)

**Povinná podmínka (gate):**

```text
paymentState === "unpaid"
```

Bez toho **žádné**:

- „Prosím zaplaťte {částka}“ / deadline  
- **Zaplatit aplikací banky**  
- **Zaplatit online**  
- ikona QR v rohu hlavičky  
- (web skrývá duplicitní Zrušit dole, pokud je hero zapnuté)

**A zároveň** alespoň jedno z:

```text
paymentInstructions != null   // CRM blok převod/QR
NEBO (
  shopOrderCanPayOnline(order)  // unpaid + allowedActions obsahuje "pay" + metoda card/comgate
)
```

`shopOrderCanPayOnline` — z domény; guest na webu má navíc `shopOrderDetailCanPay`.

### 9.4 Jednotlivá tlačítka uvnitř hero

| CTA | Zobrazit když |
|-----|----------------|
| **Zaplatit aplikací banky** | `showPaymentActions` **a** `shopOrderHasCrmPaymentQr(paymentInstructions, allowedActions)` — QR data v instrukcích nebo `pay_qr` |
| **Zaplatit online** | `showPaymentActions` **a** `shopOrderCanPayOnline(order)` |
| **Napsat dotaz** | při aktivním hero vždy (web) |
| **Zrušit objednávku** | pokud `shopOrderCanRequestCancel` / `cancel` v `allowedActions` |

QR sheet (účet, VS, částka, Zobrazit QR kód): otevírá se z hero nebo z kliknutelného řádku metody v souhrnu — **app doporučení:** stejný gate `paymentState === unpaid` před interaktivním QR.

### 9.5 Matice stavů — shrnutí pro app

| `paymentState` / expedice | Typická `situation` | Platební hero + QR + Zaplatit online | `paymentInstructions` z CRM |
|---------------------------|---------------------|--------------------------------------|-----------------------------|
| `unpaid` + online platba potřeba | `pay` | **Ano** (pokud §9.3) | Obvykle **ano** |
| `unpaid` + platba na pobočce | `work` | **Ne** | Často ano u CRM, ale web **neukáže** hero (není `showPaymentActions` bez online větve — typicky bez hero) |
| `paid` | `work` / `ready` / `done` | **Ne** | **Ne** (null) |
| `failed` | `work` (typicky) | **Ne** | Ne |
| `expired` | `expired` | **Ne** | Ne |
| `cancelled` expedice | `cancelled` | **Ne** | Ne |
| `unknown` / jiné legacy | dle expedice | **Ne**, pokud `paymentState !== unpaid` | Ne spoléhat |

**Seznam Moje nákupy — tlačítko Zaplatit:** jen `clientOrderCanPay` = `paymentState === unpaid` **+** `source === online` **+** `allowedActions` obsahuje `"pay"` (Comgate). **Ne** u cancelled/expired/paid.

### 9.6 Reference (web)

- `ShopOrderDetailView.tsx`: `showPaymentActions`, `showQrPayment`, `showPayOnline`
- `shopOrderHasCrmPaymentQr` — `shopOrderPaymentInstructions.ts`
- `useShopOrderDetail.ts`: `canPay` / `payOnline`

---

## 10. Pořadí bloků na obrazovce (shora dolů)

1. Zpět + **Objednávka {číslo}**
2. **Stav / situace** (+ platební hero pokud §3.6)
3. **Historie stavů** (collapsible)
4. **`fulfillment`** — pickup / shipping (§5)
5. **Zboží v objednávce** — řádky + **Stáhnout PDF poukaz** per line (§6)
6. **Souhrn** — metoda platby (QR řádek klik → QR sheet s QR hned), cena
7. Fakturační údaje, podrobnosti, podpora

---

## 11. i18n — klíče k překladu (minimum pro nová pole)

Namespace `Shop.orderDetail`, `Shop.qrPayment`, `Shop.myOrders`:

| Klíč | CS (reference) |
|------|----------------|
| `transferPaymentTitle` | Údaje pro platbu převodem: |
| `transferAmountDue` | Částka k úhradě |
| `showQrCode` | Zobrazit QR kód |
| `downloadPdf` | Stáhnout PDF poukaz |
| `payPrompt` / `payUntil` | Prosím zaplaťte {amount} / Zaplatit můžete do {date}. |
| `payBankApp` / `payOnline` | Zaplatit aplikací banky / Zaplatit online |
| `myOrders.pickupBranch` | Pobočka {name} |
| `myOrders.pickupShowOnMap` | Zobrazit na mapě |
| `myOrders.pickupNavigateToStore` | Navigovat k prodejně |
| `myOrders.shippingDeliveryDetailsTitle` | Dodací údaje |
| `myOrders.shippingDeliveryName` | Jméno |
| `myOrders.shippingDeliveryAddress` | Adresa |
| `myOrders.shippingDeliveryContact` | Kontakt pro převzetí |
| `myOrders.fulfillmentTitle` | Doručení a platba (h2 sekce) |
| `qrPayment.accountDomestic` / `variableSymbol` | Číslo účtu / Variabilní symbol |
| `qrPayment.shareMessage` / `shareQr` | Text pro share sheet |
| `checkout.paymentMethodManual` | Platba převodem (`manual`) |
| `checkout.paymentOptionQr` / `paymentOptionCash` / `paymentOptionCard` | QR / hotově / karta při převzetí |
| `checkout.paymentMethodCardOnline` | Platba kartou online |

Plné Wordingy: `messages/cs.json`, `en.json`, `uk.json`.

---

## 12. Acceptance checklist (app)

- [ ] Detail vždy `GET /api/client/orders/{id}?source=…` + Bearer.
- [ ] U `unpaid` zobrazit `paymentInstructions`; u `paid` ne.
- [ ] QR a účet **jen** z `paymentInstructions`, ne z lokálního IBAN configu.
- [ ] QR PNG: `payment-qr` endpoint nebo render `qr.payload`.
- [ ] Share před / spolu se zobrazením QR (nativní share).
- [ ] `fulfillment.pickup` / `shipping` ze snapshotu; pickup: **Pobočka**, mapa → `/mapa`, navigace; shipping: **`shopOrderShippingDisplay` + Dodací údaje** (Jméno / Adresa / Kontakt pro převzetí).
- [ ] Seznam nákupů: bez badge E-shop u online objednávek.
- [ ] PDF **pouze** pod řádkem s `voucherPdfUrl`; label *Stáhnout PDF poukaz*.
- [ ] Více poukazů → více tlačítek, každé stáhne svůj soubor.
- [ ] Po Comgate: polling dokud `paymentState === "paid"`, pak zmizí hero a případně se objeví PDF na řádcích.
- [ ] Situace a timeline stejná doména jako web (`resolveShopOrderSituation`, `buildOrderStatusTimeline`).
- [ ] Platební hero / QR / Zaplatit online **jen** při `paymentState === unpaid` + §9.3; u `cancelled` / `expired` / `paid` / `failed` **nikdy**.
- [ ] Metoda platby v souhrnu: **`paid`** → `paymentMethod` / `payment.breakdown` (§8), **ne** `payment.method: manual`; **`unpaid`** → `remainderPaymentMethod ?? payment.method`; mapování §8.4, nikdy raw API token.

---

## 13. Soubory na webu (pro diff / code review)

| Odpovědnost | Soubor |
|-------------|--------|
| UI detail | `src/components/shop/ShopOrderDetailView.tsx` |
| Mapování API → UI | `src/lib/shop/shopOrderDetail.ts` |
| `paymentInstructions` | `src/lib/shop/shopOrderPaymentInstructions.ts` |
| `fulfillment` + dodací řádky | `src/lib/shop/shopOrderFulfillmentDetail.ts` (`shopOrderShippingDisplay`) |
| Karta seznamu nákupů | `ShopClientOrderCardBody.tsx` |
| Stažení QR/PDF | `src/lib/shop/shopOrderCrmAssets.ts` |
| PDF pravidla řádku | `src/lib/shop/shopOrderVoucherPdf.ts` |
| Share QR | `src/lib/shop/shopOrderQrShare.ts` |
| Typy client API | `src/lib/shop/clientOrdersTypes.ts` |
| Výběr metody (`paid` vs `unpaid`) | `src/lib/shop/shopOrderPaymentMethodForDisplay.ts` |
| Label metody platby | `src/lib/shop/shopOrderPaymentMethodLabel.ts` |
| CRM handoff (backend) | `docs/crm-client-order-detail-extensions-handoff.md` |

---

*Webová implementace je referenční chování; app volá CRM přímo, ale drží stejná pravidla visibility polí a stejné copy (i18n klíče).*