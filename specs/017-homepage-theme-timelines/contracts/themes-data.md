# Contract: theme data

Two editorial inputs: the new `editorial/themes.yaml` and an optional `themes` field in `editorial/events.yaml`. Entities and validation rules: [data-model.md](../data-model.md).

## `editorial/events.yaml`: `themes`

```yaml
'1904-jul-1-jul-10-nyoma-vesz-budapesten-tarcsai':
  title: …
  themes: [bunugyek, sport-tudomany]
```

- Optional. When it is left out, the event appears only on the full timeline.
- A non-empty flow list of distinct values from `epites`, `haboru`, `bunugyek`, `sport-tudomany`, `reklamok`, `utca`. `zene` is not allowed.
- The order inside the list has no effect. Theme pages always follow the full timeline's order.
- The starting values are in [theme-tags.txt](../theme-tags.txt): one line per event, `<id>` followed by a space and a comma-separated tag list, or `<id>` alone when the event has no tag. The values come from plan v5, chapter 8.

## `editorial/themes.yaml`

The complete starting file. The copy is plan v5 verbatim (chapters 2 and 3); later editorial changes live only in `editorial/themes.yaml`. `figureCaption` and the field names are this design's. Teasers and intros allow inline Markdown, as event descriptions do.

```yaml
# Home page and themed timelines (specs/017-homepage-theme-timelines/contracts/themes-data.md).
# Targets name an article section, an event (with the theme page it opens in) or a song;
# the build turns them into addresses and stops if a target does not exist.

opening:
  kicker: Levéltári nyomozás
  title: Ki tervezte ezt a házat?
  teaser: >-
    Több építészeti adatbázis 1910–1911-re teszi a ház tervezését.
    Csakhogy Spitz János Ferenc és Schuller Laura bérháza már 1901 tavaszán megkapta a használhatási engedélyt.
    A levéltárban előkerült alaprajzon pedig Mellinger Artúr építész bélyegzője és aláírása látható.
  linkLabel: A ház születésének története
  figure: kep-5a
  figureCaption: Részlet a módosított alaprajzból
  target: { kind: article, page: epulet, fragment: mellinger }

featured:
  - kicker: 1902 és 1922
    title: Egy vasutas két címtárban, húsz év különbséggel
    target: { kind: article, page: lakok, fragment: petrovits-robert }
  - kicker: '1904'
    title: A tanár, aki repülőgépet akart építeni
    target: { kind: event, id: 1904-jul-1-jul-10-nyoma-vesz-budapesten-tarcsai, theme: bunugyek }
  - kicker: '1924'
    title: A ház egyik vállalkozója indult a párizsi olimpián?
    target: { kind: event, id: 1924-jul-26-a-parizsi-olimpia-tandemversenyeben, theme: sport-tudomany }
  - kicker: 1945. január
    title: Razzia a ház pincéjében
    target: { kind: event, id: 1945-jan-15-vagy-17-denes-mari-visszaemlekezese-szerint, theme: haboru }
  - kicker: '1947'
    title: Rádióüzenet Moszkvából a Dembinszky utca 18.-ba
    target: { kind: event, id: 1947-jun-30-a-moszkvai-radio-hadifogoly, theme: haboru }

themes:
  - slug: epites
    title: Építés és tulajdon
    shortLabel: Építés
    teaser: Az első terven kagylók díszítették volna az ablakokat. Ma emberarcok néznek le az utcára.
    intro: >-
      1899 tavaszán Spitz János Ferenc és Schuller Laura két másik tulajdonossal együtt eladták a telket Márkus Géza építésznek.
      Másfél évvel később ők ketten vették vissza árverésen, fele-fele arányban. Mi történt a két adásvétel között?
    relatedPages: [epulet, epitok]
    relatedThemes: [utca, reklamok]
  - slug: haboru
    title: Háború és 1944
    shortLabel: Háború és 1944
    teaser: A ház felkerül a csillagos házak listájára. Hónapokkal később már újsághirdetésben keresik az eltűnteket.
    intro: >-
      1944 nyarán két jegyzéken is szerepelt a Dembinszky utca 18. Az egyik azt szabta meg, mely házakban lakhatnak zsidók Budapesten.
      A másikon az 545. sorszámnál Flam Jakab parkettázó itteni telephelyét találjuk a megszüntethető ipartelepek között.
    relatedPages: [lakok, epulet]
    relatedThemes: [utca, epites]
  - slug: bunugyek
    title: Bűnügyek és rejtélyek
    shortLabel: Bűnügyek
    teaser: Egy tanár eltűnése, egy asszony három napja és a III/3 lakójának nyomai a levéltárban.
    intro: >-
      Wágner Ferenc rabtörzskönyvéből még azt is tudjuk, melyik ajtó mögött lakott a harmadik emeleten.
      Tarcsai Viktor eltűnéséről egy rövid újsághírt ismerünk. Felesége balesettől tartott,
      a hírből pedig nem derül ki, történt-e bűncselekmény.
    relatedPages: [lakok]
    relatedThemes: [sport-tudomany, reklamok]
  - slug: sport-tudomany
    title: Sport, autók és tudomány
    shortLabel: Sport és tudomány
    teaser: Egy név bukkan fel a ház irataiban, a párizsi olimpián és egy kisautó történetében.
    intro: >-
      A párizsi olimpián versenyző Uhereczky Ferenc valószínűleg ugyanaz a vállalkozó volt, aki 1924-ben a közjegyző előtt a ház címét adta meg.
      Tizenöt évvel később már három fiatal egyetemi kutatót is ehhez a házhoz kötnek az iratok.
      Kloczol Irma például 54 tej- és savómintán próbált ki egy új vizsgálati módszert.
    relatedPages: [lakok, epitok]
    relatedThemes: [reklamok, bunugyek]
  - slug: reklamok
    title: Régi reklámok és mesterségek
    shortLabel: Reklámok
    teaser: Drescher Lipót többféle színben kínált női hócipőket. A hirdetésben a harmadik emelet ötös lakás címét adta meg.
    intro: >-
      1901 augusztusában „G. B.” vállalt takarítást, decemberben özvegy Kiss Józsefné.
      Mindkét hirdetés a Dembinszky utca 4. második emeleti 24-es lakásába irányította az érdeklődőket.
      A következő nyáron ugyanerről a címről már egy szépírású ember ajánlkozott kérvények és költségvetések elkészítésére.
    relatedPages: [lakok, epitok]
    relatedThemes: [sport-tudomany, zene]
  - slug: utca
    title: Az utca és a közlekedés
    shortLabel: Utca és közlekedés
    teaser: A piros 12-es busz útvonalát és a sarkon készült fényképeket követve végigjárhatjuk a régi utcát.
    intro: >-
      1929 nyarán a Dembinszky utcából délutánonként átszállás nélkül lehetett eljutni az Angol Parkig.
      A busz az Állatkertet és a Széchenyi fürdőt is útba ejtette.
      A kitérő csak néhány hétig tartott, mert a jegybevétel még a járat költségeit sem fedezte.
    relatedPages: [nevado, epulet]
    relatedThemes: [epites, zene]
  - slug: zene
    title: Mit hallgatott Budapest?
    shortLabel: Zene
    teaser: Az *Őszi rózsa* és az Illés között egy egész város zenei ízlése változott meg.
    intro: >-
      Vajon mi hallatszott ki a ház nyitott ablakaiból? A lakók kedvenc dalait nem ismerjük,
      de azt ma is meghallgathatjuk, hogyan énekelte Fráter Lóránd a saját szerzeményét.
      Az Őszi rózsa 1901-ben már kottában is megjelent, a szerző hangját egy 1914-es gramofonfelvétel őrzi.
    relatedPages: [lakok]
    relatedThemes: [reklamok, utca]

articles:
  - page: epulet
    teaser: Mit árulnak el a régi tervek a mai házról?
  - page: epitok
    teaser: A telek gazdái, az építész és az építőmester nyomában.
  - page: lakok
    teaser: Kik laktak itt, és mi maradt fenn róluk a nevükön kívül?
  - page: nevado
    teaser: Hogyan került egy lengyel tábornok neve egy pesti utcatáblára?
```

Notes:
- Year-like kickers are quoted so YAML keeps them as strings.
- A folded scalar (`>-`) joins the lines with spaces, giving one paragraph.
- The "Teljes idővonal" card on the home page has no entry here. Its line is built in code from the counts: „<N> esemény és <M> dal a ház, a környék és a világ történetéből.”
- The sources note and the Impresszum introduction are fixed page copy, written in their components, as `TimelineClosing` does.
