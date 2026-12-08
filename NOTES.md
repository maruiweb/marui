# Rozhodnutí při stavbě

- Next.js 16.5.1, React 19, Tailwind CSS 4. Šablona `create-next-app` zapnula `cacheComponents`. Nechávám to, stránka je statická.
- `Saira Stencil One` v `next/font` už není. Google font je teď `Saira Stencil` (řez 400). Vizuálně je to stejný stencilový nadpis.
- Japonské znaky jdou ze systémového písma (Hiragino / Yu Gothic / Noto Serif JP). Webfont pro japonštinu by zbytečně zvětšil první načtení.
- Signální barva je žlutá `#FEED01` z anareus.cz (tlačítko vyhledávání a nadpis „KAMARÁD s VÝHODAMI“), místo původní oranžové `#FF5A1F`. Text na tlačítku zůstává `#0B0C0D`. Světlý text na žluté nemá kontrast (1 : 1), tmavé písmo má 16 : 1. Žlutá na tmavém pozadí má taky 16 : 1.
- Hero má jeden odkaz, „Prohlédnout nabídku“, kampaň `hero`. Tlačítko v hlavičce „Koupit na Anareus“ je součást lišty, kampaň `header`. Patička používá `paticka`. Dokud nepřijde adresa produktu M870, obě vedou na nabídku Tokyo Marui.
- Kontakty kromě webu anareus.cz jsou `TBD`. Adresu, telefon a e-mail nevymýšlím. Právní URL (podmínky, GDPR) taky ne — v zadání nejsou.
- Historické milníky, parametry zbraní a čtyři důvody nákupu přes distributora jsou návrh. V `content/cs.json` mají `"todo": true`.
- Souřadnice u okrajů jsou grafické měřítko (X/Y 00–100), ne zeměpisná poloha.
- Kurzor-záměrný kříž je jen při myši (`hover` + `fine`). Na dotyku zůstává systémový kurzor.
- Lenis je vypnutý při `prefers-reduced-motion`. ScrollTrigger bere pozici z tickeru GSAP, ať pozdější pin sekce neposkakuje.
- Přechody View Transitions uvnitř jedné stránky nezapínám. Sekce se posouvají Lenisem. Křížení s pinem by sekvence rozbilo.
- Zvukový přepínač mění stav a pamatuje si ho. Soubor se nepřehrává, dokud nepřijde.
- Výběr modelů v Armory (M870, Hi-Capa 4.3 D.O.R, AKX, VSR-ONE) je redakční, dokud ho distributor nepotvrdí (`selectionTodo`).
- Hero je scrollovací plátno přes celou obrazovku (500vh, sticky scéna). Snímky: `desktop-2x` při DPR ≥ 1,5 a šířce ≥ 1024, jinak `desktop`, pod 1024 px `mobile`. Přepnutí zdroje při změně okna už nedělám. Poslední fáze (209–240) přibližuje snímek 1 → 1,3. Loader počítá prvních 40 snímků a v rámci relace se přeskočí (`sessionStorage`).
- Náhled běží přes `npm run dev` na http://localhost:3001. Port 3000 držel jiný Next.js projekt, proto 3001.
- Logo ANAREUS je v `_podklady/Anareus_logo.svg` (žlutá `#FFED00`) a v patičce jako odkaz na anareus.cz. Soubor pro web je `public/brand/anareus.svg`.
- Logo Tokyo Marui: na tokyomaruiairsoft.store není samostatný emblém. V hlavičce je skládaný nápis TOKYO / MARUI / AIRSOFT, černý grotesk na bílé. Do tmavého HUD ho nedávám, wordmark „TOKYO MARUI“ zůstává ve fontu Saira Stencil. Soubor od výrobce pořád chybí.
- Hero se po dokončení stránky neměnil. ScrollSequence bere sekvenci v props; bez props zůstává `m870-hero` (240 snímků, zoom, výřez na výšku).
- Výcvik (`#vycvik`) je druhá sekvence `m870-hala`: 284 snímků, na výšku `cover`, přednačítání až když je sekce jednu obrazovku od viewportu. Texty HUD jsou návrh, `todo`. Pod 1024 px se bere složka `mobile` (1920×1080). Na vysokém telefonu `cover` ten snímek mírně zvětší na výšku, protože zdroj má 1080 px a plátno telefonu je vyšší.
- Časová osa odkazu je sticky + posun, ne GSAP pin. S Lenisem pin poskakoval už u hera.
- Armory je jen M870, bez přepínače modelů. Render je `public/renders/m870-side.webp` (3310×637, ořez z 3840×2160). Na stránce má strop 1650 CSS px, ať na Retině (DPR 2) nejde nad zdroj.
- Fotky produktů: thickbox na anareus.cz je 800×800, pod 1200 px, proto se nezvětšoval. V kartách jsou detaily z tokyo-marui.co.jp, 1456×772, světlé pozadí vyříznuté. Použití fotek musí potvrdit výrobce a Anareus. M870 v kartě je náš render. Produktová URL M870 na anareus.cz pořád chybí, karta vede na katalog.
- Dlaždice Nasazení jsou jen gradienty. Fotky dodá klient.
- Sekce Výbava má čtyři odkazy na kategorie a jedno hlavní CTA. Obojí je v zadání sekce 08.

## Redesign – úpravy po připomínkách

- M870 Wood Stock odebrána z Novinek na přání klienta (render smazán z public/products). Všechny produktové karty mají stejnou velikost; 7 produktů → na desktopu 3 + 3 + 1.
- Výkon: při scrollu se kreslí 1920px snímky (desktop), ostrá Retina verze (desktop-2x) se načte a vykreslí až 180 ms po zastavení scrollu. Retina zůstává ostrá v klidu, scroll nedekóduje 3840px snímky.
- Výcvik: canvas kamery běží v 1× rozlišení (záznam je záměrně měkký), modrý tón je zapečený v canvasu. Rozmazané rohy přes backdrop-filter odstraněny kvůli výkonu, nahrazuje je vinětace. Zrno 0,055, scanlines 0,04.
- Hero: jemné filmové zrno 0,07 (overlay, 18 fps). Zrno se posouvá jen přes transform (GPU), běží jen když je sekce vidět.
- Hlavička a HUD panely bez backdrop-blur (neprůhledné pozadí) kvůli plynulosti nad canvasem.

## Prodejna, kontakty, audit (8. 12.)

- Kontakty převzaty z anareus.cz/cs/content/1-kontakty (adresa, GPS, telefon, e-mail, otevírací doba prodejny a podpory, MHD, auto, IČ/DIČ, sídlo). Sváteční otevírací doba se nepřebírá, odkazujeme na stránku Kontakty.
- Mapa: vlastní SVG z dat OpenStreetMap (public/map/anareus-base.svg + content/map.json, generátor /tmp/map/build.mjs). Atribuce „© přispěvatelé OpenStreetMap“ je povinná. Žádné Google Maps (rychlost, styl, bez cookies).
- Trasa od zastávky Jalodvorská je schematická (ne přesná pěší trasa). Metro D (Libuš) v OSM je, ale neuvádíme ho – dle Anareus se jezdí busem 113 z Kačerova.
- Výjimka z pravidla „vše na anareus.cz s UTM“: sociální sítě Anareus v patičce (Instagram, Facebook, YouTube, TikTok), tel: a mailto:. Potvrdit s klientem.
- Nová sekce 07 Prodejna, v navigaci „Prodejna“.
- Mobil: hlavička zmenšena na jeden řádek (Menu, wordmark, Koupit); odznak distributora a zvuk jsou v menu. Hlavička je fixed (CLS 0).
- Neaktivní milníky historie mají průhlednost 0,55 místo 0,35 kvůli kontrastu WCAG.
- Maximální šířka obsahu 1680 px (dřív 1440) kvůli velkým monitorům.
- Lighthouse produkce: mobil 99/100/100/100, desktop 100/100/100/100, CLS 0.

## Wow funkce (8. 12.)

- Zvuky: syntetizované přes Web Audio (lib/sfx.ts), žádné soubory ani cizí nahrávky. Pumpa při snímku 138 hera, výstřel (měkký plynový „puf“, ne práskání) při snímku 170. Hrají jen při zapnutém SND a jen při scrollu dolů. Prohlížeč pustí zvuk až po kliknutí nebo klávese; kdo má SND zapnutý z minula a jen scrolluje, uslyší zvuk až po prvním kliknutí.
- Mise na mapě: přehled Praha 4 se skutečnou trasou busu 113 Kačerov → Jalodvorská (OSM relace 2807097), briefing psaný po písmenech, pak zoom na detail prodejny. Tlačítko „Přehrát misi“. Generátor /tmp/map/mission.mjs, data content/map.json `wide`, podklad public/map/anareus-wide.svg. Doba jízdy „9 min“ je z textu Anareus.
- 360° otáčení nejde: TM ani Anareus nemají fotky z více úhlů (vedlejší fotky jsou detaily, krabice, zásobník). Místo toho 3D náklon karty za kurzorem s odleskem, jen myš, ne dotyk ani reduced motion. Pro skutečné 360° by klient musel dodat fotky z otočného stolu (24–36 snímků na produkt).
- Štítek Skladem: lib/stock.ts čte `availability_value` z produktových stránek Anareus, cache 1 h ("use cache" + cacheLife hours, stránka se přegeneruje max. jednou za hodinu). Zobrazuje se jen „Skladem“ a „Na cestě“; „Není skladem“ a chyba načtení = žádný štítek. Když Anareus změní HTML, štítky tiše zmizí. Potvrdit s Anareus, že scraping vadí méně než feed; lepší by byl XML feed skladu.
- Parametry v kartách (délka, hmotnost, zásobník, pohon) z oficiálních stránek TM (`specsSource` v products.json). Úsťová rychlost se neuvádí, TM ji nezveřejňuje.
- Kvíz „Najdi svou repliku“ (sekce 05 Výběr, sekce dál přečíslovány 06–08): typ, pohon, věk. Pod 18 let vždy Hi-Capa D.O.R R-Series (od 14 let) s vysvětlením. Elektrické zbraně v novinkách nejsou, proto odkaz na katalog TM. Text a logiku pro mladistvé potvrdit s klientem (zákonné limity prodeje).
- Výcvik: panel „M870 · Target data“ (od snímku 104, jen od 1024 px) s oficiálními údaji M870 Wood Stock Type: 954 mm, hlaveň 260 mm, 2 660 g, 30 BB, 3/6 BB na výstřel. Zdroj tokyo-marui.co.jp/products/gas/gasshot_grenade/414.
- Hlavička: plná navigace až od 1280 px (7 položek se do 1024 px nevešlo), pod tím menu.
- Lighthouse produkce po změnách: mobil 98/100/100/100, desktop 99/100/100/100, CLS 0.

## 404 a ikona (8. 12.)

- Odznak Next.js (kolečko s N vlevo dole) je vypnutý: `devIndicators: false`. V produkci se neukazuje vůbec.
- Výchozí favicona Next.js (N) je pryč. Nová je žlutý zaměřovač na černé, `app/favicon.ico`, `app/icon.png`, `app/apple-icon.png`. Není to logo Tokyo Marui ani výrobce zbraní.
- 404 je vlastní stránka `app/not-found.tsx`: „Cíl nenalezen“, odkaz na základnu, novinky a katalog ANAREUS s UTM `404`.
