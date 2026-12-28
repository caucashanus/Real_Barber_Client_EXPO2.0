# Story lajky a zobrazení — mobilní app + web

Stav po sjednocení na main: **jedna sada public read URL** (guest i klient), **zápis like jen client POST**. `GET /api/client/stories/feed` je **zrušený (404)** — nepoužívat.

_Kanonická kopie: `seo-starter-2/docs/app-story-likes-client-api-spec.md` — při změně API nejdřív upravit web doc, pak synchronizovat sem._

---

## Princip

| Vrstva | Pravidlo |
|--------|----------|
| **Read** ring / seznam story | Stejné public URL; rozdíl jen `Authorization: Bearer` |
| **Write** like | Jen přihlášený — `POST …/stories/{id}/like` |
| **Staff / CRM** | `/api/stories` — jen `likesCount`, bez lajkování |

Neplatný Bearer u public GET → chování jako **guest** (ne 401 na celý request).

---

## 1. Read

### Homepage ring

`GET /api/public/home-story-rings?locale=cs`

| | Guest | Client + Bearer |
|--|-------|-----------------|
| `rings[]` | stejný tvar | stejný |
| `preview.likesCount` | ano | ano |
| `preview.likedByMe` | ne | ano |
| `preview.isViewed` | ne | ano (CRM) |
| `meta.authenticated` | false | true |
| `meta.unviewedRingCount` | ne | ano — prvních N ringů = neviděný pás (duhová); zbytek šedá; **ne** odvozovat z `preview.isViewed` |
| `rings[]` pořadí | podle data náhledu | CRM přesune ringy s neviděným pásem nahoru (stabilně) |
| Cache | veřejná (CDN TTL) | private, no-store |

### Homepage ring — handoff app (pouze s Bearer)

`GET /api/public/home-story-rings?locale=cs`  
`Authorization: Bearer <ClientApiToken>` (client / employee / user token rozpoznaný CRM).

**Nová / rozšířená pole**

| Pole | Význam |
|------|--------|
| `meta.authenticated` | `true` — Bearer platný, personalizovaná odpověď. |
| `meta.unviewedRingCount` | Celé číslo ≥ 0. Počet ringů **od začátku** `rings[]`, u kterých holič má v **celém pásu** ještě alespoň jednu neviděnou story. Ringy s indexem `0 … unviewedRingCount - 1` = skupina **A**; zbytek = skupina **B** (v pásu už vše viděné). |
| `preview.likedByMe` | Olajkoval přihlášený user **tuto náhledovou** story (`preview.storyId`). |
| `preview.isViewed` | User už viděl **jen** náhledovou story — **ne** celý ring. Pro barvu ringu **nepoužívat** (holič může mít `isViewed: true` na preview a přesto být ve skupině A). |
| `preview.likesCount` | Beze změny — globální počet lajků na `preview.storyId`. |

Na jednotlivých ringech **není** `hasUnviewed` ani `ringState` — jen pořadí v poli + `meta.unviewedRingCount`.

**UI (Expo)** — `homeStoryRingVariantForIndex(ringIndex, meta.unviewedRingCount)`; pořadí = `tiles[]` z API (bez client sortu); po zavření vieweru `loadHomeStoryRingTiles(locale, apiToken)` znovu.

### Story holiče (hlavní viewer kanál)

`GET /api/public/employees/{idOrSlug}/stories?locale=cs`

| | Guest | Bearer |
|--|-------|--------|
| `stories[]` | media, text, TTL… | stejný obsah |
| `stories[].likesCount` | ano | ano |
| `stories[].likedByMe` | ne | ano |
| `stories[].isViewed` | ne | ano |
| `meta.authenticated` | false | true |

**Web i app** — přehrání pásu holiče primárně odtud.

### Detail jedné story (širší viditelnost)

`GET /api/client/stories/{storyId}` — **vyžaduje Bearer** (401 bez něj).

`likesCount`, `likedByMe`, `viewsCount`, …; GET může zapsat view. Pro standardní public ring stačí public employee stories.

### Co neexistuje

- `GET /api/client/stories/feed` → 404

---

## 2. Write — like (CRM main)

### `storyId` v URL

Stejné UUID jako **`stories[].storyId`** z  
`GET /api/public/employees/{slug}/stories`  
(DB `Story.id` — **ne** employee id, ne index v poli).

Na webu jde do POST hodnota z `EmployeeStoryViewerItem.id` (mapuje se z `storyId` v public JSON).

### Request

```
POST /api/client/stories/{storyId}/like
Authorization: Bearer <ClientApiToken>
Content-Type: application/json
{}
```

- **Jediný** zápis — vždy POST na stejnou URL, **toggle** (like → unlike → like …).
- **Žádný** DELETE, žádné `action` / unlike v těle.

### Response 200 (plochý JSON)

Po like:

```json
{ "liked": true, "action": "liked", "likesCount": 3 }
```

Po unlike (hned druhý stejný POST):

```json
{ "liked": false, "action": "unliked", "likesCount": 2 }
```

| Pole | Význam |
|------|--------|
| `liked` | Aktuální stav **po** requestu → UI `likedByMe` |
| `action` | `"liked"` \| `"unliked"` |
| `likesCount` | Počet na story po operaci |

POST odpověď **neobsahuje** `likedByMe` ani obal `data`. Chyby: `{ "message": "…" }` + 401 / 404 / 500.

### UI (web + app)

- Po každém **200**: `likedByMe := liked`, `likesCount` z odpovědi (ne přepočet jen lokálně).
- **Debounce** — jeden POST najednou (`pending` / `likeBusy` na srdci).
- **Stejný Bearer** u POST i případného následného `GET …/employees/{slug}/stories`.
- Po unlike **nepřebírat** guest GET bez Beareru (staré `likesCount` / chybí `likedByMe`).

### Repro (očekávání CRM)

| Krok | Request | Výsledek |
|------|---------|----------|
| 1 | `POST …/like` | 200, `liked: true`, `likesCount: N` (N ≥ 1) |
| 2 | stejný POST hned | 200, `liked: false`, `likesCount: N-1` |

404 → špatné `storyId`, story nedostupná, nebo jiný token. 500 u druhého POST = CRM bug (např. kolize unikátního Like).

**Nepoužívat:** `POST /api/client/social/like` + `contentType: "story"` → 400.

---

## 3. View (volitelné)

`POST /api/client/stories/{storyId}/view` — jen Bearer.

Web může držet „viděno“ v localStorage; s Bearer lze brát `isViewed` z public GET.

---

## 4. Flow

**App (logged-in):** public employee stories **s Bearer** → UI z `likedByMe` / `likesCount` / `isViewed` → like přes POST → patch cache.

**Web guest:** public bez Bearer → `likesCount`; like disabled / login CTA; ring viewed = localStorage.

**Web logged-in:** stejné URL + Bearer → plná pole; POST like.

**Logout:** nevolat like; `likedByMe` false nebo public bez Bearer.

---

## 5. Shrnutí endpointů

| Akce | Endpoint | Auth |
|------|----------|------|
| Ring home | `GET /api/public/home-story-rings` | optional |
| Ring holiče | `GET /api/public/employees/{idOrSlug}/stories` | optional |
| Detail (širší) | `GET /api/client/stories/{id}` | povinný |
| Like | `POST /api/client/stories/{id}/like` | povinný |
| View CRM | `POST /api/client/stories/{id}/view` | povinný |
| ~~Feed~~ | `/api/client/stories/feed` | — |

---

## 6. Reference web (stav)

| Co | Stav |
|----|------|
| Public fetch vieweru | `fetchEmployeeStoriesRingClient(…, { apiToken? })` — Bearer při přihlášení |
| Public proxy | `/api/crm/public/*` forwarduje `Authorization` na CRM |
| Typy | `likesCount` / `likedByMe` v `storyRings.ts`, employee/highlights parse |
| Viewer | `StoryViewerLikeControl` + `toggleClientStoryLike`; guest → hint + login odkaz; like tap → pop + burst (§8) |
| Sync po toggle | `patchViewerStoryLike` + `onStoriesChange` (ring viewer, highlights, galerie profilu) |
| Home ring SSR | guest cache; client refresh s Bearer po loginu — **volitelně** (zatím ne) |

Soubory: `src/lib/stories/clientStoryLike.ts`, `src/lib/crm/public/storyRings.ts`, `src/lib/home/homeStoryRingsClient.ts`, `useEmployeeStoryRingViewer.tsx`, `EmployeeStoryViewer.tsx`, `TeamProfileStoryAvatar.tsx`.

Médium / overlay: web `app-staff-employee-stories-native-spec.md`.

---

## 7. Proxy web → CRM (500 vs 200)

CRM na `https://crm.xrb.cz` vrací na `POST …/stories/{id}/like` s platným Bearer **200**. Pokud web vidí **500**, často:

| Příčina | Řešení |
|--------|--------|
| **Jiný host** pro public GET vs client POST | `getCrmServerOrigin()` — `NEXT_PUBLIC_CRM_PUBLIC_ORIGIN` nebo `CRM_API_URL`, stejné pořadí pro obě proxy |
| Chybí forward `Authorization` / `{}` | `/api/client/[...path]` → `proxyCrmClientRequest` |
| Špatné `storyId` | UUID z `stories[].storyId` |

**Lokální debug:** v terminálu `pnpm dev` při failed like:  
`[crm-client-proxy] POST 500 https://…/api/client/stories/{uuid}/like` — ověř host (má být prod CRM).

**curl (stejný token jako v prohlížeči):**

```bash
curl -sS -X POST "https://crm.xrb.cz/api/client/stories/{storyId}/like" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}'
```

200 na CRM + 500 přes localhost → opravit web proxy / env. 500 i na CRM → eskalovat CRM s `message` z body.

---

## 8. Like animace (parita s webem)

Referenční implementace: `StoryViewerLikeControl.tsx`, keyframes `story-like-heart-burst` / `story-like-heart-pop` v `globals.css`.

### Kdy spustit

| Akce uživatele | Animace |
|----------------|---------|
| Tap na srdce, **aktuálně nelajkováno** (`likedByMe == false`) → záměr **like** | **Pop** hlavního srdce + **burst** malých srdíček |
| Tap při **`likedByMe == true`** → unlike | **Žádná** burst/pop animace (jen API + změna fill / čísla po 200) |
| `pending` (běží POST) | Tap ignorovat, animaci nespouštět |
| Reduce motion zapnuto | Jen **pop** hlavního srdce, **bez** vylétajících částic |

Animaci spouštět **hned na tap** (ne až po odpovědi API). Stav srdce (fill) a `likesCount` se na webu mění až po **200** — viz §2 UI.

Guest bez přihlášení: web po tapu otevře login hint; burst se stejně spustí (volitelná parita — pokud v appce není interaktivní like, animaci nepoužívat).

### Layout ovládání

| Prvek | Web |
|-------|-----|
| Hlavní ikona srdce | **32×32 pt** (outline; při `likedByMe` výplň) |
| Počet lajků | Vedle srdce, **18 pt** semibold, tabular nums; **skrýt**, když `likesCount < 1` |
| Barva | Bílá na tmavém overlay vieweru + jemný drop shadow |
| Gap ikona ↔ číslo | 8 pt |

### 8.1 Pop hlavního srdce

Krátké zvětšení ikony při like tapu.

| Parametr | Hodnota |
|----------|---------|
| Délka | **380 ms** |
| Easing | ease-out (nebo ekvivalent `UIView` / `spring` s malým přeletem) |
| Křivka scale | `1.0` → **`1.26`** @ 40 % času → `1.0` @ 100 % |
| Anchor | střed ikony srdce |

Při opakovaném like tapu (např. jiná story) animaci **restartovat** od začátku.

### 8.2 Burst — vylétající srdíčka

Z **středu** hlavní ikony vyletí krátká série malých srdíček nahoru a do stran, pak zmizí (fade out).

| Parametr | Hodnota |
|----------|---------|
| Počet částic | **7** |
| Základní velikost částice | **~20×20 pt** (před násobením scale) |
| Výplň | plné srdce, stejná barva jako hlavní ikona |
| Délka letu | **720 ms** ease-out |
| Zpoždění startu | náhodně **0–70 ms** na částici |
| Počátek (0 %) | střed hlavního srdce, opacity **0,95**, scale **0,55**, rotace **0°** |
| Konec (100 %) | opacity **0**, pozice podle vektoru níže, scale **náhodně 0,58–1,13**, rotace **náhodně ±25°** |

**Směr letu:** částice indexuj od `i = 0 … 6`. Úhel v radiánech (0 = vpravo, nahoru = −π/2):

```
angle_i = (-π/2) + ((i / 6) - 0.5) * 1.5
```

( výsek ≈ **86°** kolem směru nahoru )

**Vzdálenost** od středu (náhodná na částici):

```
distance = 38 + random(0 … 1) * 46   // pt, tedy cca 38–84 pt
offsetX = cos(angle_i) * distance
offsetY = sin(angle_i) * distance
```

**End transform** každé částice: `translate(offsetX, offsetY)` + `scale(particleScale)` + `rotate(particleRot)`.

Částice nesmí brát touch / neblokují tap na ovladač.

### 8.2.1 Pseudokód (Swift / obecně)

```text
onHeartTap:
  if pending: return
  if likedByMe:  // unlike
    postLikeToggle()
    return
  playMainHeartPop(duration: 0.38, peakScale: 1.26)
  if !reduceMotion:
    particles = 7
    for i in 0..<particles:
      angle = (-π/2) + ((i/6) - 0.5) * 1.5
      dist = 38 + random * 46
      spawnParticle(
        duration: 0.72,
        delay: random * 0.07,
        endX: cos(angle)*dist,
        endY: sin(angle)*dist,
        endScale: 0.58 + random * 0.55,
        endRotation: random * 50 - 25
      )
  postLikeToggle()
```

### 8.3 Viewer — nesmí přerušit přehrávání story

Na webu tap na srdce **nezastavuje** progress pásu (zastavení progressu je na celém vieweru, srdce má `stopPropagation` na pointer down).

V appce: tap na like **nepauseuje** story a **nerestartuje** segment, pokud pause není záměr platformy — držet jednu obrazovku jako Instagram story overlay.

**Expo implementace:** `storyViewerControlTouchProps()` na obalu srdce + mute (`lib/stories/storyViewerControlTouch.ts`); při patchi `stories` po like ukládá progress `freezeStoryProgress` v cleanup timer effectu (`EmployeeStoryViewer.tsx`).

### 8.4 Reduce motion

- **iOS:** `UIAccessibility.isReduceMotionEnabled`
- **Android:** `Settings.Global.TRANSITION_ANIMATION_SCALE` / `Animator duration scale` == 0 nebo systémový „Remove animations“

Při zapnuto: pouze **pop** (§8.1), žádný burst.

### 8.5 Co animace neřeší

- Optimistic UI — web **nemá**; počet a fill až po 200.
- Chyba POST — žádná „shake“ animace; toast / banner s chybou (web: krátký text pod viewerem).
- Staff preview bez client like — bez této animace nebo bez tlačítka.

---

## 9. Stav implementace v Expo repu

| Oblast | Soubor | Poznámka |
|--------|--------|----------|
| Public GET + Bearer | `api/publicHomeStories.ts` | 🟢 |
| POST like | `api/storyLike.ts` | 🟢 |
| Mapper + patch cache | `utils/employeeStories.ts` | 🟢 |
| Srdce v UI | `StoryLikeButton.tsx`, `EmployeeStoryViewer.tsx` | 🟢 layout ~§8 (32 px, skrytý count při 0) |
| Hold-pauza vs like | `lib/stories/storyViewerControlTouch.ts` | 🟢 §8.3 |
| Home viewer + chain | `contexts/HomeStoryRingsContext.tsx` | 🟢 |
| Ring fetch + token | `hooks/useHomeStoryRingTiles.ts` | 🟢 |
| Profil holiče | `components/barber/BarberDetailScreen.tsx` | 🟢 |
| Like pop + burst animace | `StoryLikeButton.tsx`, `lib/stories/storyLikeAnimation.ts` | 🟢 §8 (+ `useReduceMotion`) |
| Guest / logout bez Bearer like | — | mimo scope klientské app |