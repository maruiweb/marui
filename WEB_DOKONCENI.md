# Dokončení webu Tokyo Marui CZ: zadání pro Cursor

Hero se sekvencí M870 už funguje, na něm nic neměň (jen ověř, že sedí s `HERO_BRIEF.md`). Teď dokonči zbytek stránky podle `CURSOR_PROMPT.md` (kapitoly 3, 4, 6–8) a tohoto souboru. Tam, kde se zadání liší, platí tento soubor.

## 0. Pravidla pro celý web (Retina)

- Každý rastrový obrázek musí mít zdroj **alespoň 2× větší** než jeho největší zobrazená šířka v CSS px (karta 600 px → zdroj ≥ 1200 px, obrázek přes celou šířku → ≥ 2880 px). Používej `next/image` se správným `sizes`, ať prohlížeč volí `srcset`.
- Pokud zdroj nemá dost pixelů, **nezvětšuj ho**. Zobraz ho menší, nebo použij jiný zdroj (viz kap. 3). Do `NOTES.md` zapiš, které obrázky jsou pod 2×.
- Scrollové sekvence: vždy trojice `desktop-2x` (3840×2160, Retina), `desktop` (1920×1080), `mobile` (1920×1080, každý 2. snímek). Výběr zdroje stejně jako v `lib/sequence.ts`.

## 1. Sekce „Výcvik“ (druhá scrollová scéna, hala)

Snímky jsou hotové ve `public/sequences/m870-hala/`:

| Složka | Rozlišení | Počet |
|---|---|---|
| `desktop-2x/frame_0001…0284.webp` | 3840×2160 | **284** |
| `desktop/frame_0001…0284.webp` | 1920×1080 | **284** |
| `mobile/frame_0001…0142.webp` | 1920×1080 | **142** |

**Pozor: render má 284 snímků, ne 300.** Konec scény je záběr na terč se zásahy. Nic nedopočítávej a nezastavuj na černé.

- Uprav `lib/sequence.ts` tak, aby uměl víc sekvencí (`m870-hero`, `m870-hala`) a `ScrollSequence` dostal sekvenci v props. Hero nesmí přestat fungovat.
- Sekce `#vycvik` mezi Technologií (04) a Armory (05): výška 600vh, sticky scéna 100svh, canvas `cover` přes celou plochu. Obraz je neprůhledný, nepotřebuje pozadí.
- Na mobilu na výšku kresli `cover` do celé výšky (ořez boků je u téhle scény v pořádku, děj je uprostřed).
- Přednačítání spusť, až je sekce 1 obrazovku před viewportem (IntersectionObserver), ne při startu stránky.

Časová osa a HUD (vlevo dole HUD panel, nahoře vlevo `FRAME 120 / 284`, vpravo ukazatel 01–06):

| Snímky | Děj | HUD kód | Text v panelu |
|---|---|---|---|
| 1–50 | tma, zářivky se rozsvítí | `SEC-T · LIGHTS ON` | Výcviková hala. 22:40. |
| 51–103 | kamera letí ke zbrojní skříni | `ARMORY` | Uloženo pod zámkem. |
| 104–135 | dvířka se otevřou, uvnitř M870 | `UNLOCK` | M870 Wood Stock Type |
| 136–200 | puška na střeleckých opěrkách | `BENCH REST` | Tři kuličky na jeden výstřel. |
| 201–246 | výstřel, kamera letí za kuličkami | `IMPACT · 13 M` | Plyn. Bez zpětného rázu. Bez záblesku. |
| 247–284 | zásahy v terči, odjezd | `3 / 3 HITS` | + tlačítko „Koupit na Anareus“ (kampaň `vycvik`) |

Texty v tabulce jsou návrh, dej je do `content/cs.json` s `"todo": true`.

## 2. Zbylé sekce podle plánu

Postav je podle `CURSOR_PROMPT.md`, kap. 4. Pořadí: 01 Boot · 02 Hero · 03 Odkaz značky · 04 Technologie · **Výcvik** · 05 Armory · 06 Nasazení · 07 Novinky / Produkty · 08 Výbava a díly + Proč přes distributora · 09 Patička.

- Každá sekce má jednu hlavní interakci a nejvýš jeden odkaz na Anareus (s UTM přes `anareusUrl`).
- **03 Odkaz značky:** horizontální pinned timeline 1965 → dnes. Milníky jako návrh s `todo`.
- **04 Technologie:** 4 karty (GBB, AEG, Next Generation / Recoil Shock, Air). Při najetí se karta zvýrazní HUD rohy. Odkaz „Airsoftové zbraně“.
- **05 Armory:** zatím bez 3D. Velký render M870 (`_podklady/renders/m870_side_4k.png`, převeď do `public/`) + 3 hotspoty (pumpa, matice zásobníku, spoušť) s popisky. Přepínač modelů nedělej, je to až pro 3D fázi.
- **06 Nasazení:** 3 dlaždice (CQB, outdoor, sběratel), tmavé pozadí s jemnou paralaxou. Fotky zatím zástupné gradienty s HUD rámem, `todo`.
- **08:** dlaždice kategorií + 4 důvody + velké hlavní CTA.

## 3. Sekce 07: Nejzajímavější zbraně (produkty s odkazem na Anareus)

Mřížka karet. Desktop 4 sloupce, tablet 2, mobil 1 (vodorovné posouvání se snapem). Karta:

- obrázek produktu na tmavém pozadí (průhledné PNG / WebP, nebo fotka na bílém → ořízni pozadí, ne bílý rámeček do tmavého webu),
- mono štítek systému (`GBB`, `GAS / SHELL`, `MANUAL` …), název, 1 věta popisu,
- celá karta je odkaz na produkt (`anareusUrl(url, "produkty")`), vpravo dole šipka. Při hoveru HUD rohy a posun obrázku o 6 px,
- štítek `NOVINKA` u prvních tří.

Produkty (pořadí = pořadí na webu):

| # | Model | Štítek | Odkaz |
|---|---|---|---|
| 1 | M870 Wood Stock Type | GAS / SHELL | **TODO: produktová URL na anareus.cz zatím chybí**, dočasně `https://www.anareus.cz/cs/7_tokyo-marui` |
| 2 | Takina's Handgun | GBB | https://www.anareus.cz/cs/ostatni/20147-tm-plynova-pistole-takina-s-handgun-gbb-seda-cerna.html |
| 3 | Hi-Capa 4.3 D.O.R | GBB | https://www.anareus.cz/cs/hi-capa/19505-tm-plynova-pistole-hi-capa-43-dor-gbb-cerna.html |
| 4 | P320 Full Size | GBB | https://www.anareus.cz/cs/sig-series/19471-tm-plynova-pistole-p320-full-size-gbb-cerna.html |
| 5 | VSR-ONE | MANUAL | https://www.anareus.cz/cs/manualni/13694-tm-odstrelovaci-puska-vsr-one-cerna-4952839135155.html |
| 6 | Night Warrior | GBB | https://www.anareus.cz/cs/pistole-na-plyn/1648-night-warrior-gbb-4952839142436.html |
| 7 | AKX | GBB | https://www.anareus.cz/cs/plynove-airsoft-zbrane-ak74/15229-tokyo-marui-akx-gbb.html |
| 8 | Hi-Capa D.O.R R-Series (od 14 let) | GBB | https://www.anareus.cz/cs/hi-capa/19228-tm-plynova-pistole-hi-capa-dor-gbb-r-series-pro-deti-14-cerna.html |

**Obrázky produktů** (ulož do `public/products/<slug>.webp`, šířka ≥ 1200 px):

1. Z produktové stránky na anareus.cz vezmi největší variantu fotky (v PrestaShopu změň v URL `home_default` / `large_default` na `thickbox_default`, případně vezmi `og:image`).
2. Pokud má fotka méně než 1200 px na šířku, zkus oficiální fotku z tokyo-marui.co.jp (detail produktu má 1456×772, hlavní 3840 px), např. Night Warrior: https://www.tokyo-marui.co.jp/products/gas/blowback/243, Takina's Handgun: https://www.tokyo-marui.co.jp/products/gas/blowback/532.
3. Pro M870 použij náš render `_podklady/renders/m870_side_4k.png` (průhledné pozadí).
4. Do `content/products.json` zapiš ke každé položce `name, slug, tag, desc, url, image, imageSource, imageWidth`. Zdroje fotek zapiš i do `NOTES.md` (použití fotek je potřeba potvrdit s výrobcem / Anareusem).

Popisy (1 věta, česky, bez superlativů, `todo: true`) napiš z veřejných informací o modelu. Nevymýšlej parametry, které nejsou na produktové stránce.

## 4. Kontrola před předáním

- `npm run build` bez chyb, pak `npm run dev` na http://localhost:3001.
- Projeď stránku na 1440×900, 2560×1440 (Retina) a 390×844:
  - obě sekvence (hero, hala) běží plynule tam i zpět,
  - na Retině se načítá `desktop-2x`,
  - žádný obrázek není rozmazaný (zdroj ≥ 2×),
  - všechny odkazy vedou na anareus.cz s UTM,
  - `prefers-reduced-motion` zobrazí statické obrázky.
- Lighthouse desktop: Performance ≥ 85, Accessibility ≥ 95.
- Shrň mi česky, co je hotové, a vypiš všechny `todo` položky, které musí potvrdit klient.
