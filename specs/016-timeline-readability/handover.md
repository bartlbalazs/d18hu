# Handover: Idővonal olvashatóbbá tétele (3. és 4. pont)

**Állapot:** Az 1. és 2. pont (teljes tartalmi átírás, világesemények kurálása, forráskritika szétválasztása, címek/képaláírások javítása és az `editorial/events.yaml` átkulcsolása) **elkészült** és a munkakönyvtárban van (nem commitolt változtatások).
**A te feladatod:** A 3. és 4. pont elvégzése — kód és tesztek szinkronizálása, majd a teljes ellenőrzés és a minőségkapuk lefuttatása.

---

## 1. Mi készült el eddig (1. + 2. pont)

### Módosított fájlok
- `input/timeline.md`
- `editorial/events.yaml`

*(Más fájlhoz nem nyúltunk; a többi oldal, a zenei réteg, a képfájlok, a CSS és a szkriptek változatlanok.)*

### Fő tartalmi változások
1. **Világesemények (`Világ`) kurálása** (21 → 19 kártya; a 4 csúszka-fokozat és a `Környék` alapállás változatlan):
   - **Törölt 6 kártya:**
     - `1918-nov-11-a-nyugati-front-harcainak` (Fegyverszünet a nyugati fronton)
     - `1943-febr-a-nemet-hadero-sztalingradi` (Sztálingrád)
     - `1945-aug-japan-kapitulal-a-hirosimat` (Hirosima és Nagaszaki)
     - `1949-a-hideghaboru-intezmenyes-keretet` (NATO)
     - `1955-magyarorszag-is-tagja-a` (Varsói Szerződés)
     - `1963-a-polgarjogi-mozgalom-tortenetenek` (Martin Luther King beszéde)
   - **Hozzáadott 4 új `Világ` kártya:**
     - `1895-dec-28-a-lumiere-testverek-parizsban` — *Első nyilvános mozielőadás Párizsban*
     - `1896-apr-6-athenban-megnyilik-az-elso` — *Az első újkori olimpia Athénban*
     - `1963-1964-a-beatles-vilagmeretu-sikere` — *A Beatles és a beatkorszak indulása*
     - `1968-jan-1968-aug-csehszlovakiaban-reformmozgalom-bontakozik-ki` — *A prágai tavasz*
   - **Megtartott `Világ` kártyák (15 db):** köztük kifejezetten a `1927` hangosfilm (Spitz-rímeléssel), `1957` Szputnyik–1 és `1961` Berlini fal.
2. **Nyelvezet és forráskritika szétválasztása mind a 4 korszakban:**
   - A kártyák előlapja történetmesélő, ember- és eseményközpontú, következetesen **történelmi jelen idejű** lett; csak a félreértést megelőző szigorú minimum maradt látható.
   - A `Forráskritika és pontosítások` (`sourceCriticism`) lenyitható blokkban megmaradt a **levéltári-forráskritikai hangulat**, ahová minden módszertani korlát, negatív eredmény, dokumentumtípus-határ és azonosítási érvelés átkerült — tény-, dátum- vagy forráslink-vesztés nélkül.
   - A `sourceCriticism` blokkal rendelkező kártyák száma **24-ről 103-ra** nőtt (összesen **124** bekezdés).
3. **Címek, dátumok és képaláírások javítása:**
   - Rintche Márton dátuma: `1928. okt. 20. – eltérő lapfejléc` → `1928. okt. 20.` (az okt. 13-i fejléceltérés a `sourceCriticism`-ben).
   - Pontosított címek:
     - `1920-1929-takats-eberhard-arpad-es`: *Autós vállalkozók a 18-as címen*
     - `1924-szalay-ferenc-aki-kesobb`: *Szalay Ferenc és újabb nevek a címtárban*
     - `1933-1938-haztartasi-alkalmazottak-vasvari-borbala`: *Mesterségek a harmincas években*
     - `1945-1954-szoghy-dezso-asztalosmester-es`: *Szöghy Dezső parkettázómester*
   - Képaláírások tisztítása: `1905. jún. 25.` „timeline dátuma” → „idővonal dátuma”; `1947` csempészper „korábbi lakójához” → „a házhoz 1924-ben kapcsolt Uhereczkyhez”; redundáns ismétlések leszedve a képaláírásokról.
4. **Előzetes tartalmi ellenőrzés (Node 22-vel lefuttatva):**
   - `parseTimeline`, `eventsEditorialSchema`, `assembleEvents`, `auditEditorial`: **0 hiba**, **0 hiányzó audit-tétel**, **0 cím-előtag ütközés**, maximális ID-hossz **70** (≤ 80).
   - Minden megmaradó 169 eseménynél az eredeti kép URL, sáv, bizonyosság és külső forrás URL-lista 1:1-ben megegyezik a `HEAD`-del.

### Új eseményszámok
- **Összesen:** **173** esemény (korábban 175)
- **Korszakonként:** `1873-1913`: **47**, `1914-1938`: **63**, `1939-1945`: **33**, `1946-1968`: **30**
- **Kategóriánként:** `house`: **82**, `area`: **46**, `hungary`: **26**, `world`: **19**
- **Kumulatív csúszka-darabszámok (`scopeCounts`):** `house`: **82**, `area`: **128**, `hungary`: **154**, `world`: **173**

---

## 2. A te feladataid (3. + 4. pont)

### 3. pont — Kód és tesztek szinkronizálása

1. **`src/pages/index.astro` (22–23. sor):**
   A fix `175 esemény` szöveget cseréld dinamikus `${events.length} esemény` értékre:
   ```ts
   const description =
     `Egy erzsébetvárosi bérház, lakói és a körülötte változó Budapest 1873-tól 1968-ig: ${events.length} esemény forrásokkal és archív fényképekkel.`;
   ```
   *(Ellenőrizd, hogy a meta description hossza továbbra is 50–160 karakter között marad — a `tests/site/output.test.ts` 115–117. sorai ezt ellenőrzik.)*

2. **`tests/site/output.test.ts` (464–487. sorok):**
   A 115 újra-kulcsolt eseményből a tesztekben szereplő 11 beégetett ID közül **5 változott meg** (6 változatlan maradt). Frissítsd ezt az 5 ID-t:

   | Tesztblokk | Régi ID | Új ID |
   |---|---|---|
   | `one authorship story` (467. sor) | `1901-korul-a-megvalosult-haz-tervlapja` | `1901-korul-a-megvalosult-haz-modositott` |
   | `building milestones` (480. sor) | `1899-apr-15-markus-geza-epitesz-megveszi` | `1899-apr-15-markus-geza-epitesz-megvasarolja` |
   | `building milestones` (483. sor) | `1901-jul-2-terv-keszul-spitz-janos` | `1901-jul-2-uj-terv-keszul-spitz` |
   | `building milestones` (484. sor) | `1942-az-ingatlancimtar-ozv-spitz` | `1942-ozv-spitz-janos-ferencne` |
   | `building milestones` (486. sor) | `1956-aug-22-jovahagyjak-a-haz-lakasmegosztasi` | `1956-aug-22-nehany-hettel-a-forradalom` |

   *(Változatlan maradt a másik 6 ID: `1899-maj-18-jovahagyjak-markus-geza-epitkezesenek`, `1899-jul-a-pesti-magyar-kereskedelmi`, `1900-szept-29-az-arveresen-spitz-janos`, `1901-apr-20-a-vii-keruleti-eloljarosag`, `1948-helyreallitasi-terv-keszul-az`, `1960-jan-25-ezen-a-napon-hal`.)*

3. **Átfogó ellenőrzés más hivatkozásokra:**
   Nézz rá a `git diff` és egy gyors grep segítségével, hogy maradt-e bárhol régi esemény-ID vagy elavult `175` hivatkozás a `src/` vagy `tests/` könyvtárakban. *(A `specs/015-source-criticism-disclosure/` történeti archívum, ahhoz ne nyúlj.)*

### 4. pont — Ellenőrzés és minőségkapuk

**Fontos környezeti tudnivaló:** A projekt **Node 22**-t vár (`.nvmrc` / `package.json`: `>=22.18.0 <23`), az alapértelmezett shellben viszont előfordulhat Node 20. Futtatás előtt aktiváld a Node 22-t (`nvm use 22`).

Futtasd sorban az összes alábbi ellenőrzést, és javíts minden esetleges hibát:

1. Unit tesztek:
   ```bash
   pnpm test
   ```
2. Astro / TypeScript típusellenőrzés:
   ```bash
   pnpm check
   ```
3. Draft build + teljes oldal-ellenőrzés (Vitest site tesztek, `html-validate`, `linkinator` belső hivatkozások és fragmentek):
   ```bash
   pnpm build:draft && pnpm test:site
   ```
4. Release build (szigorú szerkesztői audit):
   ```bash
   pnpm build:release
   ```
5. Opcionális, ha elérhető a környezetben:
   - `pnpm lighthouse` (figyelve az oldalméretre, LCP/CLS/Accessibility 100-ra; a `sourceCriticism` 24→103 növekedés miatt érdemes ránézni a `dist/index.html` tömörített méretére és a teljesítményre).
   - Böngészős / Playwright vizuális szúrópróba néhány átírt kártyán (nyitott/zárt lenyitható, új világesemények, Rintche dátuma).

---

## 3. Elfogadási feltételek (Definition of Done)

- `src/pages/index.astro` dinamikusan írja ki a `${events.length} esemény` számot (`173 esemény`).
- `tests/site/output.test.ts` mind az 5 megváltozott mérföldkő-ID-val naprakész.
- `pnpm test`, `pnpm check`, `pnpm build:draft && pnpm test:site` és `pnpm build:release` mind **0 hibával** lefut.
- Egyetlen nem szándékolt fájl (pl. ideiglenes szkriptek, régi spec-ek) nincs módosítva; commitot csak akkor készíts, ha a felhasználó kifejezetten kéri.
