# Detail objednávky — stav „Čeká na platbu“ (handoff app)

Popis **webové** obrazovky pro mobilní tým. Zdroj: `ShopOrderDetailView.tsx` + `messages/cs.json` (`Shop.orderDetail`, `Shop.myOrders`, `Shop.checkout`, `Shop.qrPayment`, `Shop.errors`).

**URL (web):**
- Účet: `/u/{username}/objednavka/{orderId}`
- Po checkoutu (guest token flow): `/eshop/objednavka/{orderId}` — stejné UI, jiný `access`

**Layout:** `SiteContentShell` max šířka **~512px** (`max-w-lg`), vertikální stack `gap-6`.

---

## 1. Kdy platí stav „Čeká na platbu“

Logika: `resolveShopOrderSituation(order) === "pay"` (`@real-barber/domain`).

| Podmínka | Význam |
|----------|--------|
| `paymentState === "unpaid"` a `remainderDueMinor > 0` | Něco ještě dluží |
| Metoda **není** `cash_on_pickup` / `card_on_pickup` | Platba online / převodem, ne až na pobočce |
| `fulfillmentStatus` není `cancelled` / `expired` | Objednávka žije |

**Poznámka:** Nezaplacená objednávka s platbou při vyzvednutí má situaci **`work`** (titulek „Připravujeme objednávku“), **ne** „Čeká na platbu“.

---

## 2. Struktura stránky shora dolů

### 2.1 Horní lišta

| Prvek | Typ | Text (CS) | Klíč i18n |
|-------|-----|-----------|-----------|
| Zpět | Ghost icon button (šípka vlevo) | aria: **Zpět na seznam** | `Shop.myOrders.backToList` |
| Nadpis `h1` | Text | **Objednávka {číslo}** nebo **Objednávka** | `Shop.orderDetail.pageTitle` / `pageTitlePlain` |

**Akce zpět:** účet → Moje nákupy; guest → `/eshop`.

---

### 2.2 Panel stavu (raised) — hlavní blok

Tmavý panel (`Panel variant="raised"`). Pokud jsou aktivní platební akce: **levý accent pruh 4px** + v pravém horním rohu **ikonové tlačítko QR** (jen když jde QR převod).

#### Titulek situace (vždy při `pay`)

| Prvek | Text (CS) | Klíč |
|-------|-----------|------|
| Titulek | **Čeká na platbu** | `Shop.orderDetail.situation.pay.title` |
| Podtitulek | **Uhraďte částku níže. Po připsání platby objednávku připravíme** | `Shop.orderDetail.situation.pay.lead` |

#### Platební hero (podmíněné)

Zobrazí se jen pokud `situation === "pay"` **a** `canPay` **a** (QR převod **nebo** online karta):

| Prvek | Text (CS) | Klíč |
|-------|-----------|------|
| Výzva | **Prosím zaplaťte {částka}** | `Shop.orderDetail.payPrompt` |
| Deadline | **Zaplatit můžete do {datum}.** (volitelné, z `payment.deadlineAt`) | `Shop.orderDetail.payUntil` |

**Tlačítka** (vše `variant="outline"`, `block`, ikona vlevo) — pořadí:

| # | Viditelnost | Label (CS) | Klíč | Akce |
|---|-------------|------------|------|------|
| 1 | QR převod (`qr_bank_transfer` + SPD) | **Zaplatit aplikací banky** | `payBankApp` | Otevře bottom sheet QR platby |
| 2 | Online brána (`shopOrderCanPayOnline`) | **Zaplatit online** / při odesílání **Odesílám…** | `payOnline` / `Shop.checkout.submitting` | Redirect Comgate |
| 3 | Vždy v hero bloku | **Stáhnout PDF** | `downloadPdf` | **`disabled`** (zatím nefunkční) |
| 4 | Vždy | **Napsat dotaz** | `askQuestion` | `OperatorSupportSheet` |
| 5 | Pokud CRM dovolí zrušení | **Zrušit objednávku** | `cancelOrder` | Odkaz `sms:` s předvyplněnou zprávou |

Chyba platby: **Platba online brzy — objednávku máte vytvořenou.** (`Shop.errors.paymentUnavailable`).

**Ikona QR v rohu panelu:** aria **Zobrazit QR platbu** (`showQr`) — stejné jako tlačítko bankovní app.

#### Historie stavů (collapsible)

| Prvek | Text (CS) | Klíč |
|-------|-----------|------|
| Summary | **Historie stavů objednávky** | `statusHistory` |

Timeline kroky (`flow.*`): Objednáno → **Čeká na platbu** (current) / Platba / Zaplaceno → Připraveno → Dokončeno (dle `buildOrderStatusTimeline`).

---

### 2.3 Sekce Zboží

| Prvek | Text (CS) | Klíč |
|-------|-----------|------|
| `h2` | **Zboží v objednávce** | `linesTitle` |

Každý řádek:
- Název produktu (bold)
- Menu **⋮** → **Zobrazit detail zboží** (`lineMenuViewProduct`) — recenze v tomto stavu **ne**
- Stav řádku (oranžově): **V procesu** / **Rezervováno** (`lineStatus.*`)
- **{n} ks · {cena}** (`lineQty`)

---

### 2.4 Souhrn ceny a metoda platby

| Prvek | Text (CS) | Klíč |
|-------|-----------|------|
| Řádek metody | např. **Okamžitá platba QR kódem** / **Kartou online** (z checkoutu) | `Shop.checkout.paymentOptionQr` / `paymentOptionCard` / … |
| | Klikatelné (modrý tint) jen u **QR** v `pay` → otevře QR sheet s kódem | — |
| Cena | **Cena** + celková částka | `priceLabel` |

---

### 2.5 Fakturační údaje (pokud jsou v API)

| Prvek | Text (CS) | Klíč |
|-------|-----------|------|
| `h2` | **Fakturační údaje** | `billingTitle` |
| Tlačítko | **Změnit fakturační údaje** | `editBilling` |

Sheet po kliku: lead + **Změnit** (profil) + kroky zrušit / nová objednávka (`billingEditSheet.*`).

---

### 2.6 Podrobnosti

| Prvek | Text (CS) | Klíč |
|-------|-----------|------|
| `h2` | **Podrobnosti** | `detailsTitle` |
| Řádek | **Vytvořeno** + datum | `createdAt` |

---

### 2.7 Podpora (spodní sekce)

| Prvek | Text (CS) | Klíč |
|-------|-----------|------|
| `h2` | **Máte dotaz k objednávce?** | `supportTitle` |
| Tlačítko | **Napsat dotaz** | `askQuestion` |
| Zrušit | **Zrušit objednávku** | `cancelOrder` |

**Poznámka:** Když je aktivní **platební hero** (viz §2.2), tlačítko zrušit je **jen v hero**, ne znovu dole (`showCancelButton={canCancel && !showPaymentHero}`).

---

## 3. Bottom sheet / dialog — QR platba

Titulek draweru: **Platba objednávky** (`Shop.qrPayment.title`).

| Prvek | Text (CS) | Klíč |
|-------|-----------|------|
| Nadpis bloku | **Údaje pro platbu převodem:** | `orderDetail.transferPaymentTitle` |
| Řádky | **Číslo účtu**, **Variabilní symbol**, **Částka** + kopírovat | `qrPayment.accountDomestic`, `variableSymbol`, `amount`, `copyAriaLabel` |
| Před QR | **Zobrazit QR kód** | `orderDetail.showQrCode` |
| QR | SPD řetězec `buildCzechSpdPaymentString` | — |

Otevření:
- **Zaplatit aplikací banky** → sheet, QR až po **Zobrazit QR kód**
- Klik na řádek metody QR v souhrnu → sheet **s QR hned**

---

## 4. Operátor / dotaz

`OperatorSupportSheet` — stejný jako jinde v účtu (mimo scope tohoto docu).

---

## 5. Co v appce 1:1 držet

1. Titulek situace **Čeká na platbu** + lead, ne jen badge ze seznamu.
2. Výrazný platební blok s částkou + deadlinem + pořadím CTA.
3. QR **bez** volání pay API — jen SPD + QR.
4. **Zaplatit online** → redirect + polling `paymentState`.
5. PDF disabled na webu — app nemusí zobrazovat, dokud není API.
6. Duplicitní **Napsat dotaz** (hero + podpora) je na webu záměr; app může sloučit do jedné sekce.
7. Copy vždy z `Shop.orderDetail` / `Shop.qrPayment` (CS/EN/UK).

---

## 6. Související seznam „Moje nákupy“

Filtr **Čeká na platbu**: `Shop.myOrders.filterUnpaid` — karty s CTA **Zaplatit** (`myOrders.pay`) → stejný detail.

---

*Reference kódu: `src/components/shop/ShopOrderDetailView.tsx`, `src/lib/shop/useShopOrderDetail.ts`, `vendor/@real-barber/domain/src/shop/shopOrderSituation.ts`.*