# Profil holiče — galerie práce nahoře („velký rámeček“)

Handoff pro **mobilní aplikaci**. Cíl: stejný vizuál a chování jako web na detailu holiče (`/tym/[slug]/`), sekce **ukázky práce** nad obsahem profilu. Webová reference je zarovnaná s **Eroguide** galerií profilu (`GalleryDesktopGrid`, mobilní výška, profile sheet).

**Zdroj pravdy (repo `seo-starter-2`):**

| Oblast | Cesty |
|--------|--------|
| UI galerie | `src/components/team/profile/TeamProfileWorkGallery.tsx` |
| Rozměry, radiusy, sheet | `src/lib/team/teamProfileWorkGalleryLayout.ts` |
| Full-bleed viewport | `src/lib/carousel-mobile-bleed.ts` → `SITE_VIEWPORT_BLEED_OUTER_CLASS` |
| Mapování CRM → položky | `src/lib/employeeMedia.ts` |
| Umístění na stránce + sheet | `src/components/team/TeamMemberProfileView.tsx` |
| Lightbox / dialog | `src/components/employee/EmployeeWorkSamplesDialog.tsx` |
| CRM typ | `src/lib/crm/employees/types.ts` → `PublicEmployeeMedia` |
| Texty | `messages/*.json` → `TeamProfile.workGalleryCounter`, `workGalleryShowAll`, `workSamples`, `video` |

**Parita s appkou:** Pokud už máte galerii nahoře, srovnejte ji s tabulkami níže — zejména **mobilní výška rámečku**, **full-bleed**, **překryv sheetu** a **desktop grid 1 + 4**.

---

## 1. Kdy se galerie zobrazí

- Zobrazit **jen pokud** `employee.media` existuje a po filtřaci má **alespoň 1** položku.
- Na webu je galerie **hned pod drobečkovkou**, **nad** jménem / avatarem na mobilu (jméno je v sheetu pod galerií).
- Anchor sekce: `id="ukazky-prace"` (scroll z menu / deep link).

Bez médií: galerii vůbec nerenderovat; profil začíná běžným headerem.

---

## 2. Data (CRM)

Pole `media[]` na public employee:

| Pole | Význam |
|------|--------|
| `id` | stabilní klíč |
| `url` | obrázek nebo video URL |
| `type` | volitelně `"video"` |
| `order` | řazení vzestupně |
| `title` / `titleEn` / `titleUk` | popisek pro a11y a lightbox |

**Video:** `type === "video"` nebo přípona `.mp4` / `.webm` v URL.

**Řazení:** `order` ascending (stejně jako `mapEmployeeMediaToGalleryItems` na webu).

---

## 3. Mobil — „velký rámeček“ (hlavní case)

### 3.1 Šířka — edge-to-edge

Galerie **nesedí v page paddingu**. Obal má jít přes **celou šířku viewportu** (web: `left: 50%`, `width: 100vw`, `max-width: 100vw`, `translateX(-50%`).

Efekt: jeden velký **černý rámeč** od levého k pravému okraji telefonu.

### 3.2 Výška rámečku

Pevná logika výšky stage (ne volný aspect u carouselu):

```
height = min(135vw, 760px, 85svh)
```

- **`135vw`** — na úzkém telefonu dominuje šířka → vysoký „portrétový“ pás.
- **cap 760px** — na velkých telefonech nepřerůst přes rozumný strop.
- **`85svh`** — nikdy nepřekryje celou obrazovku (zůstane prostor pro sheet a systémové UI).

Pozadí stage: **černá** (`#000`). Zaoblení **na mobilu u full-bleed galerie žádné** (rohy čtverce u kraje displeje).

### 3.3 Horizontální carousel uvnitř rámečku

- Všechny položky `media` v **jedné řadě**, každý slide = **100 % šířky** stage, **100 % výšky** stage.
- Scroll: **snap na slide** (`snap-x snap-mandatory`, slide `snap-start`).
- Skrýt scrollbar (kosmetika).
- **Tap vs. swipe:** tap otevře lightbox; po posunu prstu > ~8 px tap ignorovat (aby swipe neotevíral detail).

### 3.4 Výřez fotky ve slides

- **Cover** (`aspect fill`), ne letterbox, kromě edge cases na desktopu.
- **Anchor:** střed horizontálně, **25 % shora** (`object-position: 50% 25%`) — typický portrét účesu, hlava nahoře v záběru.
- Video: stejný frame, přehrát po zobrazení (v náhledech thumb na desktopu autoplay vypnout — viz §4).

### 3.5 Počítadlo fotek

Jen pokud `count > 1`:

- Pozice: **vpravo dole uvnitř** stage, ale **nad** překryvem sheetu — web offset `bottom: 4rem` (64px) od spodku stage.
- Vzhled: pill `rounded-full`, pozadí `black/60`, text bílý, **14px**, `font-semibold`.
- Formát: `{current} / {total}` (CS: `1 / 12`, klíč `TeamProfile.workGalleryCounter`).
- Aktualizovat při scrollu (index = zaokrouhlení `scrollX / width`).

### 3.6 Sheet pod galerií (kritické pro „velký rámeček“)

Obsah profilu (avatar, jméno, texty, …) na mobilu **není** pod galerií s mezerou — **překrývá spodek** galerie:

| Vlastnost | Hodnota (web) |
|-----------|----------------|
| Negativní margin nahoru | `-3rem` (`-mt-12`) — sheet „najíždí“ na galerii |
| Horní rohy sheetu | `28px` radius (`rounded-t-[28px]`) |
| Pozadí sheetu | barva pozadí app / stránky |
| Stín | `0 -8px 30px rgba(0,0,0,0.35)` |
| Horizontální padding sheetu | `20px` (`px-5`) |
| Padding nahoře v sheetu | `32px` (`pt-8`) |
| z-index | sheet nad galerií |

**Galerie zůstává vidět nahoře** jako velký rámeč; identita holiče začíná v zaobleném panelu přes spodek fotky.

Na **tablet/desktop (web ≥ lg / 1024px)** sheet **nepoužívat** — galerie je v layoutu s breadcrumbs, pod ní běžný grid.

---

## 4. Desktop / tablet landscape (web breakpoint `lg`, 1024px+)

Jeden **široký kompozitní rámeč** — ne carousel.

### 4.1 Celkový poměr rámečku

- Kontejner: **`aspect-ratio 48∶25`** (šířka : výška).
- Mezery mezi buňkami: **4px** (`gap-1`).

### 4.2 Rozdělení sloupců

| Položky | Layout |
|---------|--------|
| **1 médium** | jeden sloupec na celou šířku, všechny rohy **16px** (`rounded-2xl`) |
| **2+** | **levý sloupec ~58 %** (`1.4fr`) = **hero** (1. fotka), **pravý ~42 %** (`1fr`) = mřížka miniatur |

### 4.3 Hero (levý)

- První položka v pořadí `order`.
- Radius: pokud jsou miniatury → **`rounded-tl-2xl` + `rounded-bl-2xl`** (pravá strana hero bez radiusu).
- Obrázek: **cover** + anchor 50 % 25 %.

### 4.4 Miniatury (pravý) — max 4 kusy

Zobrazit média **index 1…4** (tedy celkem max **5** náhledů: 1 hero + 4 thumb).

Mřížka: **2×2**, gap 4px. Radiusy podle počtu thumb (1–4) — vnější rohy kompozitu musí sedět:

- **4 thumb:** pravý horní + pravý dolní roh **16px** na příslušných buňkách; vnitřní rohy bez radiusu.
- **1–3 thumb:** speciální rozložení přes celou pravou polovinu (viz `workGalleryThumbSlots` v layout souboru) — vždy uzavřený „pravý blok“ se správnými vnějšími rohy.

### 4.5 Overlay `+N` na poslední miniatuře

Pokud `total > 5` (hero + 4 preview):

- Na **poslední** zobrazené miniaturě tmavý overlay ~55 % + text **`+{N}`** bílý, **bold**, ~20–24px.
- `N = total - 5` (kolik fotek je „schovaných“ za preview).
- Tap/click: otevřít lightbox od **6. položky** (index 5) nebo rovnou „galerii všeho“ — web otevře dialog na indexu `min(5, total-1)`.
- a11y label: `Zobrazit vše ({more} dalších, celkem {total})` — klíč `workGalleryShowAll`.

### 4.6 Jedna fotka na desktopu

Hero přes celou šířku, **`object-contain`** v černém rámečku (letterbox), všechny rohy zaoblené 16px.

---

## 5. Lightbox / fullscreen galerie

Tap na libovolný náhled (kromě overlay „+N“, který má vlastní vstup):

- Fullscreen modal / nativní galerie se **všemi** položkami v pořadí `order`.
- Swipe mezi položkami, zavření gestem nebo tlačítkem.
- Video: přehrávání v lightboxu se stejným pravidlem jako na webu (`EmployeeWorkSamplesDialog`).

Sekce **recenze / oblíbené** na webu **nejsou** přes galerii jako overlay — srdíčko je v identity headeru.

---

## 6. Co neměnit (sjednocení s webem)

| Prvek | Pravidlo |
|-------|----------|
| Počet preview na desktopu | 1 hero + max **4** thumb |
| Mobilní výška | `min(135vw, 760px, 85svh)` |
| Mobilní šířka | full viewport bleed |
| Sheet overlap | ~48px přes spodek galerie, horní radius 28px |
| Fotky v rámečku | cover, anchor nahoře (50 %, 25 %) |
| Počítadlo | jen při 2+ položkách, vpravo dole, nad sheetem |

---

## 7. i18n (minimum)

| Klíč (namespace `TeamProfile`) | CS příklad |
|-------------------------------|------------|
| `workGalleryCounter` | `{current} / {total}` |
| `workGalleryShowAll` | `Zobrazit vše ({more} dalších, celkem {total})` |
| `workSamples` | `Ukázky práce` (screen reader / skrytý nadpis sekce) |
| `video` | `Video` (a11y u video položek) |

---

## 8. Rychlý checklist pro review app implementace

1. [ ] Galerie je ** přes celou šířku** displeje na telefonu (ne v okraji 16–20px).
2. [ ] Výška odpovídá **`min(135vw, 760px, 85svh)`** — působí jako **velký rámeč**, ne malý thumbnail.
3. [ ] Pod galerií **zaoblený panel** překrývá spodek fotky (sheet), ne čistý scroll pod sebou.
4. [ ] Počítadlo `1 / N` je čitelné a **není schované** pod sheetem.
5. [ ] Desktop/tablet: **jeden wide frame** 48∶25, vlevo velká, vpravo 2×2, případně **+N**.
6. [ ] Lightbox ukazuje **všechna** média z CRM, ne jen preview.

---

## 9. Diagram (mobil)

```
┌──────────────────────────── viewport ────────────────────────────┐
│ breadcrumbs (v page paddingu)                                     │
│ ┌──────────────────── 100vw bleed ────────────────────────────┐ │
│ │                                                                 │ │
│ │              VELKÝ RÁMEČ (černý stage)                          │ │
│ │              min(135vw, 760px, 85svh)                         │ │
│ │              [ foto / video — horizontal snap ]          1/12 │ │
│ │                                                                 │ │
│ └───────────────────────────╮                                    │ │
│              ╭──────────────┴──────────────╮                      │ │
│              │  sheet rounded-t 28px        │  ← -mt overlap     │ │
│              │  avatar + jméno + rating     │                      │ │
│              │  … zbytek profilu …          │                      │ │
│              ╰──────────────────────────────╯                      │ │
└──────────────────────────────────────────────────────────────────┘
```

---

*Poslední sync s webem: galerie `TeamProfileWorkGallery` + `teamProfileWorkGalleryLayout.ts` (produční web Real Barber).*