# Přehrávání videa v mobilní appce

## Git reference

| Verze | Commit | Chování |
| --- | --- | --- |
| **2.3.7** | `495e9ba` | `VideoPlayer` — `useVideoPlayer` + `VideoView`, `if (shouldPlay) p.play()` v setupu. Domů **bez** `cardMediaPreview`. Detail: `BarberWorkSamplesSection` (`shouldPlay` + muted + loop). `BarberHeroCarousel`: `shouldPlay={activeCarouselIndex === index}` (player namountovaný pořád). |
| **2.3.8** | `ddddd41` | Domů: `TeamCardMediaGallery` + stejný princip `shouldPlay` podle aktivního slidu. |

## Aktuální appka

- **Karusel (domů, hero):** `CarouselAutoplayVideoSlide` → `VideoPlayer` s `shouldPlay={active}` (jako `BarberHeroCarousel`, ne odpojování playeru černým placeholdrem).
- **Ukázka práce / Kudy:** `VideoPlayer` jako v `495e9ba` (+ play/pause při změně `shouldPlay`, Kudy ref/focus).

`components/VideoPlayer.tsx` — jediný wrapper nad expo-video. **Výchozí mute:** `nativeControls={false}` ⇒ `muted` (home karty, hero galerie holiče). Fullscreen s ovladači zůstává se zvukem, dokud nepředáte `isMuted`.