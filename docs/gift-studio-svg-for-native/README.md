# Gift Studio — SVG pro nativní appku

Připravené assety stejné jako na webu v `public/shop/gift-studio/*.svg`.

## Soubory

| Soubor | Web / CRM design | Poznámka |
|--------|------------------|----------|
| `fyzicka-kovova-karta.svg` | fyzický poukaz | animace v SVG, **bez** částky |
| `digitalni-klasicky.svg` | `classic` | animace v SVG |
| `digitalni-vanocni.svg` | `christmas` | animace v SVG |
| `digitalni-narozeninovy.svg` | `birthday` | animace v SVG |

## Co je upravené oproti „originálu“ (svgassety)

U **digitálních** tří motivů je odstraněn pevný řádek s hodnotou:

```xml
<text x="297.5" y="458" …>2 000 Kč</text>
```

Částku doplní klient (web overlay / nativ label), stejně jako u nás.

V `aria-label` u digitálních SVG už není „hodnota 2 000 Kč“ — jen obecný popis karty.

**Fyzická karta** — beze změny hodnoty částky (částka na fyzickém poukazu není v UI); v SVG zůstává placeholder kódu `XXXXX` atd.

## Kde nativ doplnit částku (digitál)

Souřadnice podle původního SVG (`viewBox="0 0 595 785.56"`):

| Vlastnost | Hodnota |
|-----------|---------|
| Střed X | `297.5` (50 % šířky) |
| Baseline Y | `458` (~58,35 % výšky) |
| Font | Roboto **700**, velikost **40** v user units |
| Barva textu | `#1f1f1f` |

Formát řetězce (čeština): nezlomitelné mezery, např. `4 000 Kč`  
→ web: `formatCzk()` v `src/lib/shop/giftStudioOptions.ts`

## Sync s webem

Po úpravě SVG v této složce zkopíruj do:

```
public/shop/gift-studio/
  physical-card.svg      ← fyzicka-kovova-karta.svg
  digital-classic.svg    ← digitalni-klasicky.svg
  digital-christmas.svg  ← digitalni-vanocni.svg
  digital-birthday.svg   ← digitalni-narozeninovy.svg
```

Webová pozice overlay: `src/lib/shop/giftStudioCardAmountLayout.ts` + `GiftCard.tsx`.

Nativ (Expo): `utils/shop/giftStudioCardAmountLayout.ts` + `components/gift-studio/GiftCard.tsx`.  
Po úpravě SVG v této složce: `npm run sync:gift-studio-svgs` (zkopíruje do `assets/img/gift-studio/` a přegeneruje `constants/giftStudioSvgXml.ts`).