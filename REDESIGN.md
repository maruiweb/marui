# Redesign webu: zadání pro Cursor (platí přednostně před ostatními zadáními)

Web je moc postavený na brokovnici M870. Má to být **informační stránka o značce Tokyo Marui**, která ukazuje nové zbraně a vede návštěvníka na distributora **anareus.cz**. M870 a animace jsou jen **efekt**, ne hlavní téma. Web musí být přehledný, čistý a moderní.

## 1. Nová struktura stránky

| # | Sekce | Účel |
|---|---|---|
| 01 | Hero | Značka + claim + distributor. Animace M870 jen jako pozadí/efekt. |
| 02 | O značce | Krátký úvod (3 věty) + interaktivní historie |
| 03 | Novinky | Produktové karty s odkazem na Anareus. **Hlavní obsah webu, dej ji vysoko.** |
| 04 | Technologie | 4 systémy s ikonami a animacemi |
| 05 | Výcvik | Video z haly jako záznam z kamery (efekt) |
| 06 | Výbava a díly | Kategorie + proč přes distributora |
| 07 | Patička | |

- **Sekci „Nasazení“ smaž** (prázdné gradienty bez obsahu).
- **Armory smaž** jako samostatnou sekci. M870 je mezi produkty v Novinkách.
- V navigaci jen: Značka · Novinky · Technologie · Výcvik · Výbava · Koupit na Anareus.
- Max. 1 CTA na sekci. Méně HUD dekorací: souřadnice, čítače a mřížku nech jen v hero a ve Výcviku, jinde jen jemně.
- Kurzor‑zaměřovač: popisek „LOCK“ se nesmí překrývat s textem (zobraz ho jen nad tlačítky a kartami, posuň ho mimo text, nebo ho úplně vypusť).

## 2. Hero

- **Problém:** na začátku je černá puška ve tmě, než se začne scrollovat.
- **Řešení:** po načtení se snímky **1–48 přehrají automaticky** (intro ~1,6 s, odhalení světlem). Scroll řídí animaci až od snímku 48. Při opakované návštěvě nebo `prefers-reduced-motion` rovnou ukaž snímek 48.
- Výška hero zkrať na **300vh** (rychlejší průchod).
- Text v hero: **„TOKYO MARUI“** (velký wordmark) + claim „Přesnost z Tokia od roku 1965“ + odznak „Výhradní distributor pro ČR · ANAREUS“ + jedno CTA „Prohlédnout novinky“ (scroll na sekci 03). HUD fázové popisky omez na 3 (BARREL LOCK, PUMP ACTION, 3‑SHOT).
- Na konci hero puška zůstane malá a vedle ní text „Novinky 2026 →“ (plynulý přechod do sekce 03).

## 3. Novinky (produkty)

- Produktové fotky mají bílé pozadí a nejsou ořezané, proto **všechny karty mají světlé pole s obrázkem**: pozadí `#F2F1EE`, obrázek `object-fit: contain` s paddingem 8 %, jemný stín pod zbraní. Spodní část karty (text) zůstává tmavá. Render M870 dej taky na tuto světlou plochu, ať jsou karty jednotné.
- Na desktopu první karta (nejnovější) dvojnásobně široká jako „hlavní novinka“, zbytek mřížka 3 sloupce.
- Štítek `NOVINKA` přesuň na světlé pole (černý text na žlutém štítku).
- Hover: obrázek se lehce zvětší (1.04), šipka se posune, HUD rohy ve žluté. Celá karta = odkaz na Anareus (UTM `produkty`).
- Pod mřížkou CTA „Celá nabídka Tokyo Marui na Anareus“.

## 4. Historie (O značce): interaktivní a moderní

- Horizontální timeline, která se posouvá scrollem (pin), plus ovládání šipkami/tažením a klávesnicí.
- Každý milník má **ikonu** (lineární SVG, jednotný styl, 1,5 px, např. [Lucide](https://lucide.dev): `factory`, `crosshair`, `target`, `cog`, `zap`, `award`) v kruhu 64 px.
- Nahoře **průběžná čára**, která se scrollem vykresluje (SVG `stroke-dashoffset`). Body na ní se rozsvítí žlutě, když je milník aktivní.
- Rok se při vstupu **odpočítá** (číslo naběhne, např. 1965 → 1985). Ikona se při aktivaci jemně „nakreslí“ (path draw, 600 ms).
- Neaktivní milníky jsou ztlumené (opacity 0.35), aktivní plné. Žádný text nesmí být oříznutý u okraje (teď je „…OŽENÍ“ uříznuté).

## 5. Technologie: ikony a animace

Každá ze 4 karet dostane **animovanou SVG ilustraci** nahoře (cca 120 px, linkový styl, žlutá + šedá), spustí se při vstupu do viewportu a znovu při hoveru:

| Karta | Animace |
|---|---|
| GBB | závěr pistole cukne dozadu a vrátí se, z ústí obláček plynu |
| AEG | ozubená kolečka se otáčí, baterie se nabije (3 dílky) |
| Next Generation / Recoil Shock | šipka zpětného rázu + vibrace siluety zbraně |
| AIR | pružina se stlačí a vystřelí kuličku |

Animace dělej v SVG + GSAP (nebo Lottie, pokud je jednodušší). Kratší texty (max 2 řádky).

## 6. Výcvik: video jako záznam z kamery

Přes canvas se sekvencí haly dej vrstvu, která schová počítačový vzhled a udělá z toho „záznam z bezpečnostní / bodycam kamery“:

- **film grain / šum** (animovaný canvas nebo SVG `feTurbulence`, opacity ~0.12, mění se každý snímek),
- jemné **scanlines** (CSS repeating‑linear‑gradient, opacity 0.06),
- **vinětace** a lehké **zakřivení / rozostření okrajů** (radial‑gradient + `backdrop-filter: blur` jen v rozích),
- barevně: lehce desaturovat a do studena (`filter: saturate(.75) contrast(1.08)` na canvas),
- jemná **chromatická aberace** na hranách (2 posunuté kopie s `mix-blend-mode: screen` nebo SVG filter, 1–2 px),
- HUD záznamu: vlevo nahoře `● REC` (blikající červená tečka), `CAM 04 · TRAINING HALL`, vpravo nahoře časová značka `2026-12-07 22:40:13` (běží s posunem scrollu), dole `ISO 3200 · 1/50`,
- občasný krátký „glitch“ (posun řádků 2–3 snímky) při střihu kamery na snímcích 136 a 201.

Efekt musí fungovat i na mobilu bez sekání (grain v nižším rozlišení, 30 fps).

## 7. Výbava a díly: ikony a animace

- 4 kategorie (Zásobníky, Kuličky a plyny, Upgrade díly, Příslušenství) dostanou **ikonu 48 px** (linková SVG ve stylu historie) a hover animaci (ikona se posune / „nakreslí“, šipka vyjede).
- 4 důvody (Originál, Záruka, Servis, Díly skladem) taky s ikonami (`badge-check`, `shield`, `wrench`, `package`) a čísla 01–04 naběhnou při vstupu.
- Hlavní CTA na konci sekce přes celou šířku obsahu, ne malé tlačítko vlevo.

## 8. Kontrola

- `npm run build` bez chyb, pak http://localhost:3001 na 1440×900, 2560×1440 a 390×844.
- Hero: po načtení se sama přehraje intro, žádná černá puška.
- Produkty: všechny fotky na světlém poli, nic s bílým okrajem na tmavém pozadí.
- Historie, Technologie, Výbava: ikony a animace fungují, `prefers-reduced-motion` je vypne.
- Výcvik vypadá jako záznam z kamery, ne jako 3D render.
- Česky mi shrň, co se změnilo, a zapiš rozhodnutí do `NOTES.md`.
