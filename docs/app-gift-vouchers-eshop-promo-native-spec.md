# Nativní app — sekce „Dárkové poukazy online“ (jen e-shop katalog)

| | |
|---|---|
| **Audience** | iOS / Android — vývojáři |
| **Kde v appce** | **Pouze hlavní obrazovka e-shopu** (`ShopCatalog` / kořen katalogu po auth) |
| **Kde NE** | Homepage, profil, peněženka, menu — na webu je promo i na homepage; **v appce implementujte jen e-shop** |
| **Web reference** | `src/components/shop/ShopGiftVouchersPromoSection.tsx`, vložení v `ShopCatalogView.tsx` |
| **Gift Studio** | [app-gift-studio-native-spec.md](./app-gift-studio-native-spec.md) |

---

## 1. Účel

Na **hlavním katalogu e-shopu** (ekvivalent webu `GET /eshop`) zobrazit marketingový blok, který vede do **konfigurátoru dárkového poukazu** — ne do legacy kategorie `/eshop/kategorie/darkove`.

| Akce | Cíl |
|------|-----|
| Tap na **„Vytvořit poukaz“** | Nativní **Gift Studio landing** (první krok konfigurátoru) |
| Ilustrace | Dekorativní (obálka + karta RB) |

---

## 2. Kdy sekci zobrazit

Stejná logika jako zapnutý veřejný e-shop na webu:

- E-shop stack je dostupný (v appce: uživatel **přihlášen** + shop feature zapnutý produktově).
- Web používá `isShopPublicNavEnabled()` (`NEXT_PUBLIC_SHOP_NAV_ENABLED`); v appce ekvivalent vašeho shop feature flagu.

**Skrýt**, pokud je e-shop pro uživatele vypnutý.

---

## 3. Pozice na obrazovce katalogu

Pořadí shodné s webem (`ShopCatalogView`, `variant === "all"`):

```
[H1 E-shop]
[Hero: kategorie + promo rotátor — pokud máte paritu]
[Naposledy prohlížené — pokud neprázdné]
[Naposledy zakoupené — pokud neprázdné]
>>> SEKCE DÁRKOVÉ POUKAZY ONLINE <<<
[Produktové řady / kategorie karusely…]
[SEO blok dole — volitelně na webu]
```

Vertikální odsazení od předchozí sekce: na webu **`mt-10`** (40 px) na `SiteSection`.

---

## 4. Layout a typografie (parita s webem 2026)

Horizontální **řádek**: text vlevo, ilustrace vpravo (na úzkém displeji stejně — ne pod sebou).

| Prvek | Web třídy | Doporučení app |
|-------|-----------|----------------|
| Kontejner | `flex`, `gap-4` (16 px), `md:gap-6` (24 px) | Stejné |
| Nadpis sekce | `h2`, `text-lg` → `md:text-xl`, `font-bold`, `leading-snug` | **Nadpis** ≈ 18 px mobil / 20 px desktop, bold |
| Popisek | `text-sm` → `md:text-base`, `leading-6`, barva sekundárního textu (~55 % bílé / muted) | 14 px mobil, 16 px desktop |
| CTA | `Button` **`secondary`**, `size` default | Plné **invertované** tlačítko (světlý podklad, tmavý label) — **ne** oranžové „Rezervovat“ |
| Ilustrace | `h-[5.5rem]` (88 px) → `md:h-28` (112 px), `object-contain`, jemný stín | Viz §6 |

Mezery ve sloupci textu: cca **10 px** mezi nadpisem, popisem a tlačítkem (`gap-2.5`).

**Pozadí / rámeček:** žádná karta, žádný accent border — jen obsah na pozadí obrazovky (jako aktuální web).

**Přístupnost:** nadpis = `accessibilityHeading` pro sekci; ilustrace **dekorativní** (`accessibilityHidden` / prázdný alt); CTA má label z `cta`.

---

## 5. Texty (přesně — klíče i18n)

Namespace: **`Shop.giftVouchersSection`** (soubor `messages/{cs,en,uk}.json`).

### Čeština (CS)

| Klíč | Text |
|------|------|
| `title` | Dárkové poukazy online |
| `lead` | Poukaz si sami vytvoříte podle vlastních představ, vyberete jeho vzhled i hodnotu nabití. Následně ho můžete opakovaně využívat na služby i produkty ve všech našich pobočkách. |
| `cta` | Vytvořit poukaz |

### English (EN)

| Klíč | Text |
|------|------|
| `title` | Gift vouchers online |
| `lead` | You create the voucher yourself to your own taste and choose its design and load amount. You can then use it again and again for services and products at every Real Barber branch. |
| `cta` | Create voucher |

### Українська (UK)

| Klíč | Text |
|------|------|
| `title` | Подарункові ваучери онлайн |
| `lead` | Ваучер створите самі на власний смак, оберете його вигляд і суму поповнення. Далі його можна повторно використовувати на послуги та товари у всіх наших філіях. |
| `cta` | Створити ваучер |

Na webu se nepřekládá URL konfigurátoru — segment zůstává `darkovy-poukaz` i v EN/UK ([AGENTS.md](../AGENTS.md) booking/shop path pravidla u gift micro-shop).

---

## 6. Ilustrace („ikona“)

| | |
|---|---|
| **Soubor v repu** | `public/shop/darkovy-poukaz-promo.png` |
| **Relativní URL (web static)** | `/shop/darkovy-poukaz-promo.png` |
| **Produktová URL (příklad)** | `https://realbarber.cz/shop/darkovy-poukaz-promo.png` |

**Obsah:** tmavá obálka, karta s logem RB (graffiti) — PNG s průhledným/podle assetu pozadím; v layoutu **`object-fit: contain`**, ne ořez na fill.

**Doporučení pro app:**

1. Zkopírovat asset do app bundle **nebo** načítat z CDN stejné URL jako web (cache, `@2x`/`@3x` volitelně z jednoho PNG).
2. Výška zobrazení: **88 pt** (mobil) / **112 pt** (větší breakpoint), šířka **auto** podle poměru stran.
3. Volitelný stín jako na webu: `drop-shadow`, blur ~24 px, opacity ~45 % (dekorace).

**Nepoužívat** jako app icon — jen ilustrace v této sekci.

---

## 7. Navigace po tapu na CTA

| Web path | Účel |
|----------|------|
| `/eshop/darkovy-poukaz` | Landing Gift Studia (`GIFT_STUDIO_BASE` v `giftStudioOptions.ts`) |

**App:** navigace na nativní **Gift Studio** entry (viz [app-gift-studio-native-spec.md](./app-gift-studio-native-spec.md)), ne WebView na celý web, pokud máte nativní flow.

Další kroky konfigurátoru (`/type`, `/design`, `/amount`, `/preview`) — mimo tuto sekci; sekce řeší jen vstup z katalogu.

---

## 8. Checklist implementace

- [ ] Sekce **jen** na **Shop catalog home**, ne na homepage.
- [ ] Texty 1:1 z tabulky §5 (nebo stejné klíče z backend/lokalisace).
- [ ] Ilustrace z `public/shop/darkovy-poukaz-promo.png`.
- [ ] Layout: text vlevo, obrázek vpravo; bez karty kolem celku.
- [ ] CTA: sekundární / invertovaný styl, label `cta`.
- [ ] Tap CTA → Gift Studio landing.
- [ ] Skrýt při vypnutém shopu.

---

## 9. Reference v repu

| Téma | Soubor |
|------|--------|
| UI sekce | `src/components/shop/ShopGiftVouchersPromoSection.tsx` |
| Vložení v katalogu | `src/components/shop/ShopCatalogView.tsx` |
| Překlady | `messages/cs.json` → `Shop.giftVouchersSection` |
| Gift Studio URL | `src/lib/shop/giftStudioOptions.ts` (`GIFT_STUDIO_BASE`) |
| E-shop parita | [app-shop-parity-2026.md](./app-shop-parity-2026.md) §2 |