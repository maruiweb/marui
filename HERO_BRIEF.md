# Hero M870: moderní scrollová scéna (Apple styl). Zadání pro Cursor

Současný hero (statický obrázek v polovině šířky) **nahraď celý**. Puška má být hlavní obraz přes celou obrazovku, ne fotka v rámečku.

## Podklady (vše už je ve složce projektu)

| Složka | Obsah | Kdy použít |
|---|---|---|
| `public/sequences/m870-hero/desktop-2x/frame_0001…0240.webp` | 3840×2160, průhledné pozadí, 240 snímků (~37 MB) | Retina a 4K displeje: `devicePixelRatio ≥ 1.5` a šířka okna ≥ 1024 px |
| `public/sequences/m870-hero/desktop/frame_0001…0240.webp` | 1920×1080, 240 snímků (~10 MB) | běžné displeje (DPR < 1.5), šířka ≥ 1024 px |
| `public/sequences/m870-hero/mobile/frame_0001…0120.webp` | 1920×1080, 120 snímků (každý druhý, ~5 MB) | šířka < 1024 px (telefony mají DPR 2–3, proto 1920 px) |
| `_podklady/renders/m870_side_4k.png` | statický boční pohled 4K | fallback při `prefers-reduced-motion` a jako poster před načtením |

Snímky se mapují na stejnou časovou osu: mobilní snímek `n` = desktopový snímek `2n−1`.

## Rozvržení

- Sekce `#hero`: výška **500vh**. Uvnitř `position: sticky; top: 0; height: 100svh` scéna přes celou šířku okna (ne `max-w` kontejner).
- **Canvas přes celou scénu** (100vw × 100svh). Snímek kresli jako `cover` (vyplnit plochu, ořez okrajů) a vycentruj. Na 16:9 monitoru tak puška vyplní obrazovku jako ve videu.
- **Poslední fáze (snímky 209–240):** puška je v renderu menší. Při kreslení ji plynule přibliž faktorem 1 → 1,3 (ease-out), aby celá puška včetně ústí a pažby zabírala ~85 % šířky okna a nic se neořízlo. Zdroj je 4K, takže zůstane ostrá.
- **Portrait (telefon):** `cover` by uřízl hlaveň. Použij výšku pásu 62svh, snímek kresli tak, aby výška obrazu = výška pásu (boky se ořežou), pás vertikálně uprostřed. Ve fázi 209–240 přejdi plynule na `contain` podle šířky (celá puška viditelná).
- Pozadí scény: `--bg` + jemný radiální gradient (`--gunmetal` uprostřed → `--bg`), technická mřížka nad ním s nízkou opacitou. Canvas je průhledný, takže puška „visí“ ve tmě.

## Text a HUD přes scénu (žádné textové sloupce vedle obrázku)

| Snímky | Co je na obrazovce |
|---|---|
| 1–30 | Velký claim ve dvou řádcích **„PŘESNOST Z TOKIA / OD ROKU 1965“** v dolní třetině, zarovnaný na střed (font-display, `clamp(3rem, 7.5vw, 8.5rem)`, nikdy nepřetéká okraj), pod ním odznak „Výhradní distributor pro ČR · ANAREUS“. Při scrollu claim zmizí (opacity + lehký blur + posun nahoru) do snímku 40. |
| 41–97 | Vlevo dole HUD panel `02 · BARREL LOCK` + 1 řádek textu. Na snímku 90 krátké „cvak“ v HUD (blik rámečku signální barvou). |
| 98–124 | HUD `03 · MAG CAP` |
| 125–160 | HUD `04 · PUMP ACTION`, vpravo mono data: `MODEL M870 WOOD STOCK TYPE`, `SYSTEM GAS / SHELL`, `MAKER TOKYO MARUI JP` |
| 161–208 | HUD `05 · 3-SHOT SPREAD`, velké mono číslo `3` / `6` (ran na výstřel) |
| 209–240 | Puška uprostřed (zvětšená, viz výše). Pod ní název **M870 WOOD STOCK TYPE**, odznak distributora a tlačítko **„Koupit na Anareus“** + sekundární „Prohlédnout nabídku“. |

- HUD panely: rohové značky (HudFrame), poloprůhledné tmavé pozadí `rgba(11,12,13,.55)` + `backdrop-filter: blur(6px)`, max šířka 360 px, mono popisky.
- Vpravo svislý ukazatel průběhu scény (tenká linka + `01…06`), aktivní fáze v signální barvě.
- Nahoře vlevo mono čítač `FRAME 120 / 240`. Je to drobný detail, ale působí „technicky“.

## Technika

- Komponenta `components/ScrollSequence.tsx` (client), props: `frames`, `basePath`, `phases`, `zoomFrom`.
- GSAP ScrollTrigger: `trigger` = sekce, `start: "top top"`, `end: "bottom bottom"`, `scrub: 0.5`. Pinování řeší sticky, ne `pin: true`, aby nekolidoval s Lenisem.
- Přednačítání: nejdřív snímek 1 (+ poster), pak každý 8., pak zbytek. Kresli nejbližší už načtený snímek. Načítání zdroje vyber podle tabulky výše a při změně velikosti okna už znovu nepřepínej (jen přepočítej velikost canvasu).
- Canvas velikost = `clientWidth × devicePixelRatio` (max 3840 px šířky), překresluj jen při změně snímku nebo velikosti.
- `prefers-reduced-motion`: žádný canvas, jen `m870_side_4k.png` přes celou šířku + text a CTA.
- Loader v sekci 01 počítá skutečné procento načtených snímků prvních 40 snímků.

Po dokončení spusť `npm run dev`, otevři http://localhost:3001 na desktopu (1440×900) i v mobilním náhledu (390×844) a ověř, že puška v hero zabírá většinu šířky okna.
