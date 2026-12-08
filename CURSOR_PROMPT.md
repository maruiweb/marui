# Tokyo Marui CZ – promo web · zadání pro Cursor

> Vlož celý tento soubor do Cursoru (Agent mode) jako první zprávu, nebo napiš:
> „Přečti si `CURSOR_PROMPT.md` a postav web podle něj. Postupuj po fázích a po každé fázi spusť `npm run dev` a zkontroluj výsledek.“

---

## 1. Co stavíme

Promo microsite značky **Tokyo Marui** (japonský výrobce airsoftových replik zbraní, od roku 1965) pro českého distributora **ANAREUS**.

- Web **nic neprodává**. Každé tlačítko a odkaz vede na **anareus.cz**.
- Na webu musí být všude viditelné: **„Výhradní distributor pro ČR · ANAREUS“** (v hlavičce, v hero sekci a v patičce).
- Styl: **vojenský, ale prémiový** – taktické rozhraní (HUD), technický výkres, japonská přesnost. **Žádný maskáč**, žádné „herní“ efekty.
- Pocit „realistického 3D webu 2027“ dělá **předrenderovaná sekvence z Blenderu, přehrávaná podle scrollu** (jako produktové stránky Apple). Hlavní zbraň: **Tokyo Marui M870 Wood Stock Type** (pumpovací brokovnice s dřevěnou pažbou).
- Jazyk webu: **čeština** (strukturu připrav tak, aby šla později doplnit SK a EN).

Reference, kterou má klient rád (ale chceme to udělat kvalitněji): https://www.cichio.cz – převzít rytmus číslovaných sekcí `( 01 )`, velká čísla a jednu silnou úvodní scénu. Lépe: skutečný produkt, animace řízená scrollem místo autoplay, méně obecných fade-in efektů.

---

## 2. Technologie (dodržet)

- **Next.js (App Router, nejnovější stabilní) + TypeScript + Tailwind CSS**, hosting **Vercel**.
- **GSAP + ScrollTrigger** pro scrollové scény, **Lenis** pro plynulý scroll.
- **Framer Motion** jen na drobnosti (hover, karty, menu).
- **React Three Fiber + drei** až v sekci Armory (fáze 4) – zatím jen připravit komponentu se zástupným obrázkem.
- Obsah v **`content/cs.json`** (žádné CMS).
- Fonty přes `next/font/google`: **Saira Stencil One** (nadpisy), **JetBrains Mono** (HUD popisky, technická data), **Inter** (text).
- Žádné těžké UI knihovny. Komponenty piš sám.

---

## 3. Design systém

### Barvy (Tailwind theme + CSS proměnné)

| Token | Hex | Použití |
|---|---|---|
| `--bg` | `#0B0C0D` | pozadí stránky (tmavý režim je výchozí a jediný) |
| `--gunmetal` | `#16181A` | plochy sekcí |
| `--panel` | `#1E2124` | karty, HUD panely |
| `--line` | `#2C3034` | tenké linky, mřížka, rámečky |
| `--text` | `#E8E6E1` | hlavní text |
| `--muted` | `#8A8F94` | popisky, mono data |
| `--od` | `#4B5320` | OD green – doplňková |
| `--coyote` | `#81613C` | coyote – doplňková (ladí s dřevem M870) |
| `--signal` | `#FF5A1F` | jediná signální barva: CTA, aktivní body, záměrný kříž |

Pravidla: signální oranžová **jen** na CTA a aktivní stavy, nikdy jako plocha pozadí. Kontrast textu min. WCAG AA.

### Typografie
- H1/H2: Saira Stencil One, velká, kapitálky, těsné prokládání (`tracking-tight`), velikosti fluidně přes `clamp()`.
- HUD popisky, čísla sekcí, parametry: JetBrains Mono, malé, kapitálky, `tracking-widest`, barva `--muted`.
- Běžný text: Inter 16–18 px, max šířka řádku ~65 znaků.
- Japonská mikrotypografie jako ozdoba (malá, `--muted`): `東京マルイ`, `精密`, `トーキョーマルイ`.

### Grafické prvky
- **HUD rámečky**: rohové značky (jen rohy, ne celý rámeček) kolem produktu a karet.
- **Číslování sekcí** ve stylu `( 01 )` + mono popisek `SEC-01 / SYSTEM BOOT`.
- Jemná **technická mřížka** v pozadí (CSS background, 1px linky, nízká opacita), souřadnice a měřítka u okrajů.
- **Kurzor = záměrný kříž** (jen na zařízeních s myší): tenký kříž v `--text`, nad odkazy/tlačítky se „zamkne“ (zmenší, zbarví na `--signal`, ukáže mono text `LOCK`). Na dotykových zařízeních vypnout.
- Kinetická typografie v nadpisech (rozpad na znaky / „dešifrování“ textu při vstupu do viewportu – krátké, max 600 ms).
- Přechody mezi sekcemi: View Transitions API, kde je k dispozici.
- Volitelný zvuk (cvaknutí závěru) s přepínačem v hlavičce, **výchozí stav vypnuto**. Zvuk zatím jen připravit (soubor dodám).

### Přístupnost a výkon (povinné)
- `prefers-reduced-motion: reduce` → žádné scrollové sekvence ani kinetická typografie, místo nich statické obrázky.
- Ovládání klávesnicí, viditelný focus (`outline` v `--signal`), sémantické HTML, `alt` texty.
- Lighthouse cíl: Performance 90+ na desktopu, LCP < 2,5 s. Hero načte nejdřív jen první snímky sekvence, zbytek dotahuje postupně.
- Obrázky ve WebP/AVIF přes `next/image` (kromě canvas sekvence).

---

## 4. Struktura stránky (jedna dlouhá stránka, 9 sekcí)

Každá sekce má **jednu hlavní interakci** a nejvýše **jeden odkaz na Anareus**.

| # | Sekce | Co se děje | Odkaz |
|---|---|---|---|
| 01 | **Spuštění systému** | Krátký HUD loader s procenty (skutečný průběh načítání prvních snímků sekvence), text typu `INITIALIZING · TOKYO MARUI CZ`. Max ~1,5 s, při opakované návštěvě přeskočit (sessionStorage). | – |
| 02 | **Hero – M870** | Scrollová sekvence (viz kap. 5): zbraň se složí z dílů, pumpne, vystřelí 3 kuličky ve zpomaleném záběru a skončí v čistém bočním pohledu. Kolem HUD popisky, které se mění podle fáze animace. Nadpis „PŘESNOST Z TOKIA OD ROKU 1965“. Odznak „Výhradní distributor pro ČR · ANAREUS“. | Nabídka Tokyo Marui |
| 03 | **Odkaz značky** | Vodorovně posouvaná časová osa (pinned section, horizontální scroll) 1965 → dnes. Milníky jako zástupný text, klient dodá. | – |
| 04 | **Technologie** | Karty systémů: **GBB** (plynový blowback), **AEG** (elektrické), **Next Generation / Recoil Shock**, **Air / manuální**. Každá karta: mono kód, krátký popis, místo pro krátkou smyčku mechaniky (zatím zástupný obrázek). | Airsoftové zbraně |
| 05 | **Armory** | Výběr vlajkových modelů (přepínač nahoře). Zatím velký render + parametry v HUD tabulce + aktivní body (hotspoty) na obrázku: hop-up, zásobník, závěr. Později nahradíme 3D (R3F). | „Koupit na Anareus“ u každého modelu |
| 06 | **Nasazení** | Tři scény: CQB, outdoor, sběratel. Pozadí s paralaxou (zatím tmavé zástupné obrázky / gradienty), text přes HUD panel. | – |
| 07 | **Novinky** | Mřížka nejnovějších zbraní (seznam v kap. 6), karta = obrázek, název, systém, šipka. Celá karta je odkaz na produkt. | Produkty |
| 08 | **Výbava a díly + Proč přes distributora** | Dlaždice kategorií (kap. 6) a pod nimi 4 důvody: originál, záruka, servis, díly skladem v ČR (body potvrdí Anareus). Velké hlavní CTA. | Kategorie + hlavní CTA |
| 09 | **Patička** | Logo, „Výhradní distributor pro ČR · ANAREUS“, kontakty Anareus (zástupně), upozornění na věk, právní texty, přepínač zvuku. | anareus.cz |

Hlavička (sticky, průhledná → po scrollu `--bg` s blur): vlevo logo/wordmark „TOKYO MARUI“ (zatím textem, logo dodáme), uprostřed mono navigace na sekce, vpravo tlačítko **„Koupit na Anareus“** v `--signal`.

---

## 5. Hero scrollová sekvence (nejdůležitější část)

Renderuji ji v Blenderu. **Než dodám finální snímky, použij zástupné** – ve složce `_podklady/renders/` jsou rendery M870 (`m870_side_4k.png` = finální boční pohled, `m870_detail_pumpa.png`, `m870_hero_final.png`). Napiš skript, který z nich vygeneruje dočasnou sekvenci (stačí např. 30 snímků s jemným posunem/zoomem), ať jde celá mechanika odladit.

**Finální data (dodám):**
- `public/sequences/m870-hero/desktop/frame_0001.webp` … `frame_0150.webp`, 1920×1080, **průhledné pozadí**.
- `public/sequences/m870-hero/mobile/` – každý druhý snímek, 1080×1080 (výřez).
- Snímky 30 fps, celkem 150.

**Časová osa animace (pro HUD popisky):**

| Snímky | Fáze | HUD popisek (mono) |
|---|---|---|
| 1–54 | díly se skládají (pažba, hlaveň, předpažbí) | `01 · ASSEMBLY` |
| 55–63 | detail na mechanismus | `02 · ACTION CHECK` |
| 64–80 | natažení pumpy | `03 · PUMP ACTION` |
| 81–130 | výstřel – 3 kuličky ve zpomaleném záběru | `04 · 3-SHOT SPREAD` |
| 131–150 | finální boční pohled | `05 · READY` |

**Implementace:**
- Komponenta `ScrollSequence` – `<canvas>` přes celou obrazovku, sekce je pinnutá (ScrollTrigger `pin: true`, délka ~400 % výšky okna).
- Snímky přednačítat do pole `HTMLImageElement` (nejdřív 1., pak každý 10., pak zbytek), kreslit vždy nejbližší načtený snímek. Respektovat `devicePixelRatio`, překreslovat jen při změně snímku.
- Pozadí sekce: tmavý radiální gradient (`--gunmetal` → `--bg`), volitelně připravené místo pro video smyčku (AI atmosféra – noční Tokio), zatím vypnuté.
- HUD popisky a nadpis se mění podle aktuální fáze (tabulka výše), mono technické údaje vedle zbraně: `MODEL · M870 WOOD STOCK TYPE`, `SYSTEM · GAS / SHELL`, `MAKER · TOKYO MARUI JP`. **Údaje neověřené od klienta označ v JSON `"todo": true`**, ať je lze snadno najít.
- Reduced motion / slabé zařízení: místo canvasu jen statický `m870_side_4k` + texty.

---

## 6. Odkazy na anareus.cz

Všechny odkazy dostávají UTM parametry přes jednu helper funkci `anareusUrl(path, campaign)`:
`?utm_source=tokyomarui-promo&utm_medium=referral&utm_campaign=<sekce>`
Odkazy otevírat ve stejném okně (je to cílová akce), `rel="noopener"`.

**Hlavní:**
- Nabídka Tokyo Marui: https://www.anareus.cz/cs/7_tokyo-marui
- Airsoftové zbraně: https://www.anareus.cz/cs/111-airsoftove-zbrane

**Kategorie (sekce 08):**
- Zásobníky: https://www.anareus.cz/cs/119-zasobniky-a-dalsi
- Kuličky a plyny: https://www.anareus.cz/cs/112-kulicky-a-plyny
- Upgrade díly: https://www.anareus.cz/cs/113-nahradni-a-upgrade-dily
- Příslušenství: https://www.anareus.cz/cs/116-prislusenstvi-zbrani

**Novinky (sekce 07), od nejnovější:**

| Model | Systém | URL |
|---|---|---|
| Takina's Handgun | plynová pistole GBB | https://www.anareus.cz/cs/ostatni/20147-tm-plynova-pistole-takina-s-handgun-gbb-seda-cerna.html |
| Hi-Capa 4.3 D.O.R | plynová pistole GBB | https://www.anareus.cz/cs/hi-capa/19505-tm-plynova-pistole-hi-capa-43-dor-gbb-cerna.html |
| P320 Full Size | plynová pistole GBB | https://www.anareus.cz/cs/sig-series/19471-tm-plynova-pistole-p320-full-size-gbb-cerna.html |
| VSR-ONE (černá) | manuální odstřelovací puška | https://www.anareus.cz/cs/manualni/13694-tm-odstrelovaci-puska-vsr-one-cerna-4952839135155.html |
| VSR-ONE (černá/zlatá) | manuální odstřelovací puška | https://www.anareus.cz/cs/manualni/19472-tm-odstrelovaci-puska-vsr-one-cerna-zlata.html |
| Hi-Capa D.O.R R-Series | plynová pistole GBB, verze od 14 let | https://www.anareus.cz/cs/hi-capa/19228-tm-plynova-pistole-hi-capa-dor-gbb-r-series-pro-deti-14-cerna.html |
| Night Warrior | plynová pistole GBB | https://www.anareus.cz/cs/pistole-na-plyn/1648-night-warrior-gbb-4952839142436.html |
| AKX | plynová puška GBB | https://www.anareus.cz/cs/plynove-airsoft-zbrane-ak74/15229-tokyo-marui-akx-gbb.html |

- **M870 Wood Stock Type** – produktovou URL na anareus.cz doplním. Zatím odkaz na nabídku Tokyo Marui a v JSON `"todo": true`.
- Obrázky produktů zatím zástupné (tmavá karta s HUD rohy a názvem). Fotky dodám.

---

## 7. Texty

Napiš návrh všech českých textů do `content/cs.json` – krátké, sebevědomé, technické, bez superlativů typu „nejlepší na světě“. Tón: přesnost, poctivé řemeslo, japonská kvalita. Každý údaj, který nemáš ověřený (historie firmy, parametry, výhody distributora), označ `"todo": true`.

Povinné texty:
- Claim: **„Přesnost z Tokia od roku 1965“**
- Odznak: **„Výhradní distributor pro ČR · ANAREUS“**
- Hlavní CTA: **„Koupit na Anareus“**, sekundární: „Prohlédnout nabídku“
- Patička: upozornění „Airsoftové repliky nejsou hračky. Prodej a použití dle platných předpisů; věkovou hranici upřesní distributor.“ (`todo`)

---

## 8. Právní pravidla (dodržet)

- **Nepoužívat loga výrobců skutečných zbraní** (Remington, Glock, Colt, H&K, SIG…). Názvy modelů jen tak, jak je uvádí Tokyo Marui / Anareus.
- Logo Tokyo Marui zatím **nevkládat** – jen textový wordmark (souhlas výrobce se řeší).
- Žádné násilné motivy, krev, míření na lidi.

---

## 9. Struktura projektu

```
murai/
├─ CURSOR_PROMPT.md          ← toto zadání
├─ _podklady/renders/        ← rendery M870 (zástupné snímky)
├─ app/ (layout.tsx, page.tsx, globals.css)
├─ components/
│  ├─ hud/ (HudFrame, SectionLabel, Crosshair, DecryptText, Grid)
│  ├─ sections/ (Boot, Hero, Legacy, Technology, Armory, Deployment, News, Gear, Footer)
│  └─ ScrollSequence.tsx
├─ content/cs.json
├─ lib/ (anareusUrl.ts, sequence.ts, useReducedMotion.ts)
├─ public/sequences/m870-hero/{desktop,mobile}/
└─ scripts/make-placeholder-sequence.mjs
```

---

## 10. Postup po fázích

Po každé fázi spusť `npm run dev`, zkontroluj v prohlížeči (desktop 1440 px i mobil 390 px) a krátce shrň, co je hotové.

1. **Základ:** Next.js projekt přímo v této složce, Tailwind, fonty, design tokeny, `cs.json`, hlavička, patička, technická mřížka, kurzor-záměrný kříž, Lenis.
2. **Hero:** `ScrollSequence` se zástupnou sekvencí, HUD popisky podle fáze, loader (sekce 01), reduced-motion varianta.
3. **Ostatní sekce:** 03–08 se zástupným obsahem a všemi odkazy s UTM.
4. **Armory 3D:** připravit R3F komponentu, která načte GLB (`public/models/m870.glb`, dodám), HDRI osvětlení, otáčení myší, hotspoty; do dodání modelu fallback na render.
5. **Ladění:** výkon (Lighthouse), přístupnost, mobil, OG obrázek z renderu, `metadata`, structured data `Organization`, sitemap, `robots.txt`.

Na nic se neptej, pokud to jde rozumně rozhodnout – rozhodni, napiš do `NOTES.md`, co jsi rozhodl, a pokračuj. Zeptej se jen u věcí, které mění vzhled celého webu.

---

## 11. AKTUALIZACE: finální hero sekvence M870 je hotová (platí místo údajů v kap. 5)

Snímky z renderu jsou už ve složce projektu, zástupnou sekvenci smaž a použij tyto:

- `public/sequences/m870-hero/desktop/frame_0001.webp` … `frame_0240.webp`, **1920×1080, 240 snímků**, průhledné pozadí (WebP s alfou), celkem cca 10 MB.
- `public/sequences/m870-hero/desktop-2x/` **3840×2160** pro Retinu (240 snímků) a `mobile/` **1920×1080** (120 snímků). Přesná pravidla a rozvržení hero jsou v `HERO_BRIEF.md`.
- Originál ve 4K: `_podklady/M870_marui_FARM_4K/` (PNG) a `M870_marui_FARM_4K.mp4`. Do webu je nedávej.

**Nová časová osa (240 snímků, 30 fps, 8 s), podle ní přepni HUD popisky:**

| Snímky | Fáze | HUD popisek |
|---|---|---|
| 1–48 | ze tmy přejede světlo po pouzdru závěru | `01 · REVEAL` |
| 49–97 | hlaveň se zasune do pouzdra, cvaknutí na sn. 90 | `02 · BARREL LOCK` |
| 98–124 | našroubování matice zásobníku | `03 · MAG CAP` |
| 125–160 | natažení pumpy v detailu | `04 · PUMP ACTION` |
| 161–208 | výstřel, 3 kuličky zpomaleně | `05 · 3-SHOT SPREAD` |
| 209–240 | celá puška z boku, odlesk po kovu | `06 · READY` |

V posledních snímcích je puška menší uprostřed obrazu. Text a tlačítko „Koupit na Anareus“ dej vedle ní.

Volitelný zvuk: cvaknutí hlavně k snímku 90, pumpa ke snímkům 136–149.

## 12. Připrav druhou scrollovou scénu „Výcviková hala“ (render na farmě dobíhá)

Mezi sekce 04 a 05 přidej pinnutou sekci **„Výcvik“** se stejnou komponentou `ScrollSequence`:

- Data budou ve `public/sequences/m870-hala/desktop/frame_0001.webp` … `frame_0284.webp` (1920×1080, 284 snímků — viz WEB_DOKONCENI.md, **neprůhledné, celý obraz**), `desktop-2x/` 3840×2160 pro Retinu a v `mobile/` 150 snímků 1920×1080. Do dodání použij zástupný obrázek.
- Časová osa (300 snímků, 30 fps, 10 s):

| Snímky | Co je vidět | HUD popisek |
|---|---|---|
| 1–50 | tma, zářivky se postupně rozsvítí | `SEC-T · LIGHTS ON` |
| 51–103 | kamera letí halou ke zbrojní skříni | `ARMORY` |
| 104–135 | dvířka se otevřou, uvnitř M870 | `UNLOCK` |
| 136–200 | puška na stole na opěrkách | `BENCH REST` |
| 201–246 | výstřel, kamera letí za kuličkami | `IMPACT · 13 M` |
| 247–300 | zásahy v terči, odjezd do celku | `3 / 3 HITS` |

- Na konci sekce tlačítko „Koupit na Anareus“ (kampaň `vycvik`).
- Sekce má celoplošný obraz, takže text dávej do HUD panelů s tmavým poloprůhledným pozadím.
