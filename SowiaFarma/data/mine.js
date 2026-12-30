// Sowia Farma — katalog kopalni (Analiza 9, etap 2 — walka; etap K1): strefy co 10 poziomów, kamienie i rudy, ćmy,
// pająki i boss Ćma Księżycowa, wydarzenia na poziomach, klasy Sówki (trzy podstawowe, od 2026-12-03 też trzy
// premium), ekwipunek ze Skrzyni górniczej (Kuźnia, skrzynie bossa, Sowi Butik), mikstury na pasie i „Iskierki
// wyprawy” (wzmocnienia na jedną wyprawę — tryb w stylu gier rogue-lite, rozdz. 3.6). Zdrowie i obrażenia liczone w POŁÓWKACH serduszka (liczby całkowite: 2 = jedno serduszko).
// Identyfikatory są na zawsze (zapis gry) — nowe tylko dopisujemy. Liczby — „na start”, do strojenia symulatorem.

// Kopalnia otwiera się listem Wujka Romana po pierwszej porze roku (dzień 29) albo od Rangi 2 — co pierwsze (rozdz. 3.1).
export const MINE_OPEN = Object.freeze({ day: 29, rank: 2 });

// Wielkość poziomu (rozdz. 3.3): 11 × 15 kafelków; od poziomu 20 czasem większa jaskinia 15 × 21.
export const LEVEL_SIZE = Object.freeze({ w: 11, h: 15 });
export const BIG_LEVEL = Object.freeze({ w: 15, h: 21, from: 20, chance: 0.3 });

// Strefy co 10 poziomów (rozdz. 3.3): 1–9 Kamienna, 10–19 Kryształowa, … 50–59 Gwiezdna, potem „Kamienna II” itd.
// `rocks` — wagi kamieni strefy (klucze ROCKS). `light` — ile kafelków widzą sowie oczy.
export const ZONES = Object.freeze([
  Object.freeze({
    id: "kamienna",
    name: "Kamienna",
    rocks: Object.freeze({ kamien: 60, miedz: 30, srebro: 5, "krysztal-rozowy": 5 }),
  }),
  Object.freeze({
    id: "krysztalowa",
    name: "Kryształowa",
    rocks: Object.freeze({
      kamien: 40,
      miedz: 18,
      srebro: 15,
      zloto: 4,
      "krysztal-rozowy": 9,
      "krysztal-blekitny": 14,
    }),
  }),
  Object.freeze({
    id: "grzybowa",
    name: "Grzybowa",
    rocks: Object.freeze({ kamien: 45, srebro: 25, miedz: 10, zloto: 10, "krysztal-kozi": 10 }),
  }),
  Object.freeze({
    id: "bursztynowa",
    name: "Bursztynowa",
    rocks: Object.freeze({ kamien: 40, zloto: 20, srebro: 15, "krysztal-blekitny": 10, "krysztal-kozi": 15 }),
  }),
  Object.freeze({
    id: "lodowa",
    name: "Lodowa",
    rocks: Object.freeze({ kamien: 35, zloto: 25, srebro: 15, "krysztal-ksiezycowy": 15, teczowa: 10 }),
  }),
  Object.freeze({
    id: "gwiezdna",
    name: "Gwiezdna",
    rocks: Object.freeze({ kamien: 30, zloto: 20, teczowa: 15, "krysztal-ksiezycowy": 25, "krysztal-kozi": 10 }),
  }),
]);
export const ZONE_LEVELS = 10;

// Miejsca wypraw (etap K5b, Analiza 9, rozdz. 3.7 — uwaga właściciela z 2026-12-03): Przedsionek jest wspólny,
// Sówka wybiera, dokąd idzie dziś (dalej jedna wyprawa dziennie). Ten sam silnik poziomów i walki; każde miejsce ma
// własne strefy (tło, przeszkody), przeciwników, łupy, bossa i rekord głębokości. `open` — rekord w kopalni potrzebny
// do otwarcia (0 — od razu), `soon` — jeszcze nie w grze (na drogowskazie z kłódką i „wkrótce”; dziś żadne miejsce).
export const PLACES = Object.freeze({
  kopalnia: Object.freeze({
    name: "Stara kopalnia",
    short: "rudy, kryształy, skamieniałości",
    open: 0,
    boss: "Ćma Księżycowa",
  }),
  las: Object.freeze({
    name: "Ciemny Las",
    short: "szyszki, żołędzie, grzyby, piórka",
    open: 10,
    boss: "Królowa Bielinków",
  }),
  grota: Object.freeze({
    name: "Górska Grota",
    short: "kryształy, rudy, górskie zioła",
    open: 20,
    boss: "Turkuć Olbrzym",
  }),
  lochy: Object.freeze({
    name: "Lochy pod starym zamkiem",
    short: "dawne monety, skrzynie, ozdoby z zamku",
    open: 30,
    boss: "Królowa Mszyc",
  }),
  // Neonowo (Sowie Eventy, „Bunt Tostera 3000” — Analiza 19): miejsce eventu — otwarte tylko wtedy, gdy trwa event
  // `event` i gracz przyjął zlecenie (sim/mine.js `setEventPlace`), także przed otwarciem kopalni. Zjeżdża się tam windą
  // z ulicy Sowiogrodu.
  neonowo: Object.freeze({
    name: "Neonowo",
    short: "kable, srebro, kolorowe szkło",
    open: 0,
    boss: "Prezes Toster",
    event: "cyberpunk",
  }),
});
export const PLACE_IDS = Object.freeze(Object.keys(PLACES));

// Strefy Neonowa (event „Bunt Tostera 3000”, co 10 poziomów): kartony zamiast kamieni, a w elektronice to samo, co
// w kopalni — miedź w kablach, srebro w serwerach, kolorowe szkło w neonach.
export const NEON_ZONES = Object.freeze([
  Object.freeze({
    id: "aleja",
    name: "Aleja Neonów",
    rocks: Object.freeze({ karton: 45, kable: 30, "neon-rozowy": 15, serwer: 10 }),
  }),
  Object.freeze({
    id: "serwerownia",
    name: "Serwerownia",
    rocks: Object.freeze({ karton: 35, kable: 20, serwer: 25, "neon-blekitny": 20 }),
  }),
  Object.freeze({
    id: "dachy",
    name: "Dachy nad smogiem",
    rocks: Object.freeze({ karton: 30, serwer: 20, "neon-rozowy": 10, "neon-blekitny": 15, antena: 25 }),
  }),
]);
// Przeciwnicy każdego poziomu Neonowa (zawsze ten sam skład, dalsi — losowo): żeby zadań eventu nie blokował pech.
export const NEON_CREW = Object.freeze(["reklama", "reklama", "ciasteczko", "odkurzacz", "dron"]);

// Strefy Ciemnego Lasu (co 10 poziomów, potem od nowa z „II”): przeszkody zamiast kamieni (krzaki, pniaki…).
export const FOREST_ZONES = Object.freeze([
  Object.freeze({
    id: "paprocie",
    name: "Paprociowy gąszcz",
    rocks: Object.freeze({ krzak: 45, pniak: 25, swierczyna: 20, dziupla: 10 }),
  }),
  Object.freeze({
    id: "swietliki",
    name: "Polana świetlików",
    rocks: Object.freeze({ krzak: 35, pniak: 20, swierczyna: 20, "pniak-opienki": 15, dziupla: 10 }),
  }),
  Object.freeze({
    id: "mglisty",
    name: "Mglisty bór",
    rocks: Object.freeze({ krzak: 30, pniak: 25, swierczyna: 15, "pniak-opienki": 15, dziupla: 15 }),
  }),
]);
// Grzyby leśne do zebrania na każdym poziomie lasu (0–2, w Polanie świetlików 1–3).
export const FOREST_MUSHROOMS = Object.freeze(["grzyb:prawdziwek", "grzyb:maslak", "grzyb:kurka"]);

// Strefy Górskiej Groty (K5b, co 10 poziomów): kamienie i kryształy jak w kopalni, a do tego skałki z górskimi ziołami.
export const GROTTO_ZONES = Object.freeze([
  Object.freeze({
    id: "polki",
    name: "Skalne półki",
    rocks: Object.freeze({ kamien: 40, miedz: 20, "krysztal-blekitny": 15, "ziola-szarotka": 15, srebro: 10 }),
  }),
  Object.freeze({
    id: "wodospady",
    name: "Grota wodospadów",
    rocks: Object.freeze({ kamien: 35, srebro: 20, "krysztal-blekitny": 15, "ziola-arnika": 15, "krysztal-kozi": 15 }),
  }),
  Object.freeze({
    id: "stalaktyty",
    name: "Sala stalaktytów",
    rocks: Object.freeze({
      kamien: 30,
      srebro: 20,
      zloto: 15,
      "ziola-macierzanka": 15,
      "krysztal-ksiezycowy": 10,
      "krysztal-kozi": 10,
    }),
  }),
]);
// Górskie zioła do zebrania na każdym poziomie groty (0–2).
export const GROTTO_HERBS = Object.freeze(["ziele:szarotka", "ziele:arnika", "ziele:macierzanka"]);

// Strefy Lochów pod starym zamkiem (K5b, co 10 poziomów): zamiast zwykłych kamieni — gruz, do tego beczki, stare kufry
// i zbroje z zamkowymi skarbami (dawne monety, srebrne kielichy, tarcze z herbem), a w głębszych salach rudy.
export const DUNGEON_ZONES = Object.freeze([
  Object.freeze({
    id: "piwnice",
    name: "Zamkowe piwnice",
    rocks: Object.freeze({ gruz: 45, beczka: 30, kufer: 15, miedz: 10 }),
  }),
  Object.freeze({
    id: "zbrojownia",
    name: "Zbrojownia",
    rocks: Object.freeze({ gruz: 40, beczka: 15, kufer: 15, zbroja: 20, srebro: 10 }),
  }),
  Object.freeze({
    id: "skarbiec",
    name: "Skarbiec",
    rocks: Object.freeze({ gruz: 35, beczka: 15, kufer: 20, zbroja: 15, zloto: 15 }),
  }),
]);
// Dawne monety do zebrania z posadzki lochów (0–2 na poziomie) i mnożnik szansy na skrzynkę (lochy pełne skrzyń).
export const DUNGEON_COIN = "zamek:moneta";
export const DUNGEON_CHEST = 1.5;

// Kamienie (rozdz. 7.4): `hits` — uderzenia kilofem na starcie (lepszy kilof — mniej), `pick` — najsłabszy kilof, który
// go rozbije (0 — stary kilof Wujka), `drop` — klucz przedmiotu do plecaka (rudy i kryształy po 1 sztuce, „głębiej —
// więcej”: +1 od strefy Grzybowej). Zwykły kamień: czasem bryłka Dziupaków, rzadko skamieniałość albo nasiona.
export const ROCKS = Object.freeze({
  kamien: Object.freeze({ name: "Kamień", hits: 2, pick: 0, drop: null }),
  miedz: Object.freeze({ name: "Kamień z miedzią", hits: 3, pick: 0, drop: "ruda:miedz" }),
  srebro: Object.freeze({ name: "Kamień ze srebrem", hits: 3, pick: 0, drop: "ruda:srebro" }),
  zloto: Object.freeze({ name: "Kamień ze złotem", hits: 4, pick: 1, drop: "ruda:zloto" }),
  teczowa: Object.freeze({ name: "Tęczowy kamień", hits: 4, pick: 2, drop: "ruda:teczowa" }),
  "krysztal-rozowy": Object.freeze({ name: "Różowy kryształ", hits: 3, pick: 0, drop: "krysztal:rozowy" }),
  "krysztal-blekitny": Object.freeze({ name: "Błękitny kryształ", hits: 3, pick: 0, drop: "krysztal:blekitny" }),
  "krysztal-kozi": Object.freeze({ name: "Kozi kryształ", hits: 3, pick: 1, drop: "krysztal:kozi" }),
  "krysztal-ksiezycowy": Object.freeze({ name: "Księżycowy kryształ", hits: 4, pick: 1, drop: "krysztal:ksiezycowy" }),
  // Ciemny Las (K5b): przeszkody — Sówka rozgarnia je tym samym narzędziem (kilof liczy się tak samo).
  krzak: Object.freeze({ name: "Krzak", hits: 2, pick: 0, drop: null, place: "las" }),
  pniak: Object.freeze({ name: "Pniak z żołędziami", hits: 3, pick: 0, drop: "las:zoladz", place: "las" }),
  swierczyna: Object.freeze({ name: "Świerczek z szyszkami", hits: 3, pick: 0, drop: "las:szyszka", place: "las" }),
  dziupla: Object.freeze({ name: "Pień z dziuplą", hits: 3, pick: 0, drop: "las:piorko", place: "las" }),
  "pniak-opienki": Object.freeze({ name: "Pniak z opieńkami", hits: 3, pick: 1, drop: "grzyb:opienka", place: "las" }),
  // Górska Grota (K5b): skałki porośnięte górskimi ziołami (reszta — kamienie i kryształy kopalni).
  "ziola-szarotka": Object.freeze({
    name: "Skałka z szarotkami",
    hits: 3,
    pick: 0,
    drop: "ziele:szarotka",
    place: "grota",
  }),
  "ziola-arnika": Object.freeze({ name: "Skałka z arniką", hits: 3, pick: 0, drop: "ziele:arnika", place: "grota" }),
  "ziola-macierzanka": Object.freeze({
    name: "Skałka z macierzanką",
    hits: 3,
    pick: 1,
    drop: "ziele:macierzanka",
    place: "grota",
  }),
  // Lochy pod starym zamkiem (K5b): gruz (zwykła przeszkoda), beczki, stare kufry i zbroje ze skarbami zamku.
  gruz: Object.freeze({ name: "Gruz", hits: 2, pick: 0, drop: null, place: "lochy" }),
  beczka: Object.freeze({ name: "Beczka", hits: 2, pick: 0, drop: "zamek:moneta", place: "lochy" }),
  kufer: Object.freeze({ name: "Stary kufer", hits: 3, pick: 1, drop: "zamek:kielich", place: "lochy" }),
  zbroja: Object.freeze({ name: "Stara zbroja", hits: 4, pick: 1, drop: "zamek:herb", place: "lochy" }),
  // Neonowo (event „Bunt Tostera 3000”): karton (zwykła przeszkoda) i elektronika z rudą i kolorowym szkłem.
  karton: Object.freeze({ name: "Karton po kartonach", hits: 2, pick: 0, drop: null, place: "neonowo" }),
  kable: Object.freeze({ name: "Kłębek kabli", hits: 3, pick: 0, drop: "ruda:miedz", place: "neonowo" }),
  serwer: Object.freeze({ name: "Stary serwer", hits: 3, pick: 0, drop: "ruda:srebro", place: "neonowo" }),
  "neon-rozowy": Object.freeze({ name: "Różowy neon", hits: 3, pick: 0, drop: "krysztal:rozowy", place: "neonowo" }),
  "neon-blekitny": Object.freeze({
    name: "Błękitny neon",
    hits: 3,
    pick: 0,
    drop: "krysztal:blekitny",
    place: "neonowo",
  }),
  antena: Object.freeze({ name: "Złota antena", hits: 4, pick: 1, drop: "ruda:zloto", place: "neonowo" }),
});

// Zwykły kamień i skrzynki (rozdz. 7.4): bryłki Dziupaków (niewiele — kopalnia nie zastępuje farmy), skamieniałości
// (do gabloty — każda raz; powtórka zamienia się w kryształ) i nasiona roślin z kopalni (gdy roślina jest już
// w katalogu Farmy — do tego czasu ich nie ma w łupach).
// W lesie (K5b) zwykły krzak zamiast skamieniałości daje czasem grzyb leśny, a nasiona częściej; w lochach gruz zamiast
// skamieniałości kryje czasem dawną monetę (`dungeonCoin`).
export const PLAIN_DROPS = Object.freeze({
  nugget: 0.07,
  fossil: 0.015,
  fossilAmber: 0.05,
  seed: 0.03,
  forestMushroom: 0.12,
  forestSeed: 0.06,
  grottoHerb: 0.06,
  dungeonCoin: 0.12,
});
export const NUGGET = Object.freeze({ min: 2, max: 5 }); // × numer strefy (1, 2, …)

// Kilof (rozdz. 3.1 i 7.2): stary kilof Wujka Romana → miedziany → srebrny → złoty → tęczowy (Kuźnia). Lepszy kilof:
// mniej uderzeń (−1 od srebrnego, −2 od tęczowego, najmniej 1) i twardsze kamienie.
export const PICK_NAMES = Object.freeze([
  "Stary kilof Wujka Romana",
  "Miedziany kilof",
  "Srebrny kilof",
  "Złoty kilof",
  "Tęczowy kilof",
]);

// Ulepszenie kilofa w Kuźni Kozy Bogny (etap K6; rozdz. 7.2 — „jak narzędzia w Warsztacie + ruda”): koszt poziomu
// 1…4 (Dziupaki jak motyka w Warsztacie Pójdźki + ruda danego rodzaju). Gotowe od razu (bez czekania do rana).
export const PICK_COSTS = Object.freeze([
  null,
  Object.freeze({ money: 400, ore: Object.freeze({ "ruda:miedz": 5 }) }),
  Object.freeze({ money: 1800, ore: Object.freeze({ "ruda:srebro": 8 }) }),
  Object.freeze({ money: 5500, ore: Object.freeze({ "ruda:zloto": 10 }) }),
  Object.freeze({ money: 14000, ore: Object.freeze({ "ruda:teczowa": 12 }) }),
]);
// Co daje kilof (opis w Kuźni) — zgodnie z `rockHits` i `PICK_LUCK`.
export const PICK_TEXTS = Object.freeze([
  "Rozbija zwykłe kamienie, miedź, srebro i dwa kryształy.",
  "Rozbija też kamienie ze złotem, kozie i księżycowe kryształy.",
  "Rozbija tęczowe kamienie; o jedno uderzenie mniej.",
  "Czasem jedna ruda albo kryształ więcej.",
  "O dwa uderzenia mniej i czasem jedna ruda albo kryształ więcej.",
]);
// Złoty i tęczowy kilof: szansa na +1 rudy albo kryształu z kamienia z rudą / kryształu (sim/mine.js `breakRock`).
export const PICK_LUCK = Object.freeze([0, 0, 0, 0.3, 0.3]);

/** Ile uderzeń kilofem poziomu `pick` trzeba na kamień `rockId` (Infinity — za twardy na ten kilof). */
export function rockHits(rockId, pick = 0) {
  const rock = ROCKS[rockId];
  if (!rock) return Infinity;
  if (pick < rock.pick) return Infinity;
  const easier = pick >= 4 ? 2 : pick >= 2 ? 1 : 0;
  return Math.max(1, rock.hits - easier);
}

// Skamieniałości (rozdz. 7.4) — kolekcja do gabloty w domu; każda trafia się raz.
export const FOSSILS = Object.freeze({
  "muszla-humbaka": Object.freeze({ name: "Muszla humbaka" }),
  "odcisk-sowiej-lapki": Object.freeze({ name: "Odcisk sowiej łapki" }),
  "prakoza-w-bursztynie": Object.freeze({ name: "Prakoza w bursztynie", amber: true }),
  "lisc-paproci": Object.freeze({ name: "Liść paproci sprzed lat" }),
  "pioro-w-bursztynie": Object.freeze({ name: "Piórko w bursztynie", amber: true }),
  "slimak-amonit": Object.freeze({ name: "Ślimak-amonit" }),
  "kamienna-szyszka": Object.freeze({ name: "Kamienna szyszka" }),
  "cma-w-bursztynie": Object.freeze({ name: "Ćma w bursztynie", amber: true }),
});
export const FOSSIL_IDS = Object.freeze(Object.keys(FOSSILS));

// Rośliny, które rosną tylko z nasion z kopalni (rozdz. 7.4) — pojawią się w łupach, gdy trafią do katalogu roślin.
export const MINE_SEEDS = Object.freeze(["grzyb-lampka", "krysztalowy-kwiat", "ksiezycowa-paproc", "sowia-rzodkiewka"]);

// Grzyby (strefa Grzybowa i Grzybowy deszcz) — zbierane z podłogi poziomu.
export const MUSHROOMS = Object.freeze(["grzyb:kurka-lampka", "grzyb:boczniak-swietlik", "grzyb:podgrzybek"]);

// Przeciwnicy (rozdz. 4.3–4.5): ćmy (decyzja z 2026-11-30) i pająki (wydarzenie z kózką, strefa Grzybowa). `hp` —
// zdrowie na poziomie 1 (rośnie o 10% na poziom), `damage` — obrażenia w połówkach serduszka (+1 co 15 poziomów),
// `speed` — kafelki na sekundę, `from` — od którego poziomu, `weight` — jak często. Przeciwnicy nie giną: przepędzona
// ćma odlatuje w chmurce pyłku do domu.
export const FOES = Object.freeze({
  pylek: Object.freeze({ name: "Ćma-pyłek", hp: 2, damage: 1, speed: 1.6, from: 1, weight: 50, group: true }),
  lampion: Object.freeze({ name: "Ćma lampionowa", hp: 4, damage: 1, speed: 1, from: 1, weight: 30, dims: true }),
  pancerna: Object.freeze({ name: "Ćma pancerna", hp: 8, damage: 2, speed: 0.6, from: 10, weight: 20, armor: "front" }),
  usypiajaca: Object.freeze({ name: "Ćma usypiająca", hp: 5, damage: 1, speed: 1, from: 20, weight: 15, sleep: 3 }),
  cienia: Object.freeze({ name: "Ćma cienia", hp: 6, damage: 2, speed: 1.2, from: 30, weight: 15, blink: true }),
  pajak: Object.freeze({ name: "Pająk", hp: 2, damage: 1, speed: 0.8, from: 1, weight: 0, goat: true }),
  "zlota-cma": Object.freeze({ name: "Złota ćma", hp: 3, damage: 0, speed: 2.2, from: 3, weight: 0, flees: 20 }),
  // Szkodniki Ciemnego Lasu (K5b, rozdz. 4.8 — styl „cute”, nikt nie ginie: przepędzony ucieka do norki / na liść).
  // `breed` — mszyca po tylu sekundach przyprowadza siostrę (raz), `shell` — ślimak po trafieniu chowa się w muszelkę
  // (tyle sekund połowa obrażeń), `slime` — zostawia śluz (spowalnia Sówkę), `wave` — gąsienica pełznie falami.
  mszyca: Object.freeze({
    name: "Mszyca",
    hp: 1,
    damage: 1,
    speed: 1.8,
    from: 1,
    weight: 35,
    group: true,
    breed: 6,
    place: "las",
    tip: "Mszyca przyprowadziła siostrę! Przepędzaj mszyce szybko, zanim ich przybędzie.",
  }),
  slimak: Object.freeze({
    name: "Ślimak",
    hp: 6,
    damage: 1,
    speed: 0.45,
    from: 1,
    weight: 20,
    shell: 1.5,
    slime: true,
    place: "las",
  }),
  gasienica: Object.freeze({
    name: "Gąsienica bielinka",
    hp: 3,
    damage: 1,
    speed: 1,
    from: 1,
    weight: 30,
    wave: true,
    place: "las",
  }),
  "cma-bukszpanowa": Object.freeze({
    name: "Ćma bukszpanowa",
    hp: 4,
    damage: 1,
    speed: 1.2,
    from: 5,
    weight: 20,
    place: "las",
  }),
  // Szkodniki Górskiej Groty (K5b): `burrow` — turkuć ryje pod ziemią (widać tylko kopczyk, nie da się go trafić)
  // i wyskakuje obok Sówki; `tough` — opuchlak dostaje połowę obrażeń z dystansu (gwiazdki); `rush` — chrabąszcz
  // w pościgu rozpędza się (aż do ×2,2), po uderzeniu zwalnia.
  turkuc: Object.freeze({
    name: "Turkuć podjadek",
    hp: 4,
    damage: 1,
    speed: 1.1,
    from: 1,
    weight: 30,
    burrow: true,
    place: "grota",
  }),
  opuchlak: Object.freeze({
    name: "Opuchlak",
    hp: 5,
    damage: 1,
    speed: 0.5,
    from: 1,
    weight: 30,
    tough: true,
    place: "grota",
  }),
  chrabaszcz: Object.freeze({
    name: "Chrabąszcz majowy",
    hp: 4,
    damage: 1,
    speed: 0.7,
    from: 3,
    weight: 25,
    rush: true,
    place: "grota",
  }),
  // Szkodniki Lochów pod starym zamkiem (K5b): `dash` — stonka celuje (świecąca strzałka) i szarżuje prosto na Sówkę,
  // `web` — przędziorek w ruchu zostawia pajęczynki (spowalniają Sówkę jak śluz), `circle` — mączliki krążą wokół
  // Sówki białą chmurką, `scurry` — wciornastek po swoim ataku na chwilę ucieka (trudno go dogonić).
  stonka: Object.freeze({
    name: "Stonka",
    hp: 6,
    damage: 1,
    speed: 0.8,
    from: 1,
    weight: 30,
    dash: true,
    place: "lochy",
    tip: "Stonka celuje — świecąca strzałka pokazuje, którędy zaraz pobiegnie. Odleć w bok!",
  }),
  przedziorek: Object.freeze({
    name: "Przędziorek",
    hp: 2,
    damage: 1,
    speed: 1.3,
    from: 1,
    weight: 30,
    web: true,
    place: "lochy",
  }),
  maczlik: Object.freeze({
    name: "Mączlik",
    hp: 1,
    damage: 1,
    speed: 1.6,
    from: 1,
    weight: 25,
    group: true,
    circle: true,
    place: "lochy",
  }),
  wciornastek: Object.freeze({
    name: "Wciornastek",
    hp: 2,
    damage: 1,
    speed: 2.2,
    from: 3,
    weight: 20,
    scurry: true,
    place: "lochy",
  }),
  // Mieszkańcy Neonowa (event „Bunt Tostera 3000”): reklama lata grupkami jak mszyca, ciasteczko „akceptuj wszystkie”
  // przyprowadza drugie (`breed`), odkurzacz celuje i rusza prosto (`dash`), dron z paczką krąży dookoła (`circle`).
  reklama: Object.freeze({
    name: "Latająca reklama",
    hp: 1,
    damage: 1,
    speed: 1.5,
    from: 1,
    weight: 35,
    place: "neonowo",
    bye: "Pominięto reklamę!",
  }),
  ciasteczko: Object.freeze({
    name: "Natrętne ciasteczko",
    hp: 2,
    damage: 1,
    speed: 1.1,
    from: 1,
    weight: 25,
    breed: 7,
    place: "neonowo",
    tip: "Ciasteczko przyprowadziło drugie ciasteczko! Odrzucaj szybko, zanim ich przybędzie.",
    bye: "Ciasteczko odrzucone. Zapytało, czy na pewno.",
  }),
  odkurzacz: Object.freeze({
    name: "Zbuntowany odkurzacz",
    hp: 4,
    damage: 1,
    speed: 0.8,
    from: 1,
    weight: 20,
    dash: true,
    place: "neonowo",
    tip: "Odkurzacz celuje — świecąca strzałka pokazuje, którędy zaraz ruszy. Odleć w bok!",
    bye: "Odkurzacz oddał skarpetkę i pojechał się ładować.",
  }),
  dron: Object.freeze({
    name: "Dron z paczką",
    hp: 2,
    damage: 1,
    speed: 1.4,
    from: 1,
    weight: 20,
    circle: true,
    place: "neonowo",
    bye: "Dron zostawił awizo i odleciał.",
  }),
});
/** Miejsce przeciwnika (`place` — domyślnie kopalnia). */
export const foePlace = (id) => FOES[id]?.place || "kopalnia";
// Zwykli przeciwnicy kopalni (ćmy) i każdego miejsca — z wagą > 0.
export const MOTH_IDS = Object.freeze(
  Object.keys(FOES).filter((id) => FOES[id].weight > 0 && foePlace(id) === "kopalnia"),
);
export const PLACE_FOES = Object.freeze(
  Object.fromEntries(
    PLACE_IDS.map((place) => [
      place,
      Object.freeze(Object.keys(FOES).filter((id) => FOES[id].weight > 0 && foePlace(id) === place)),
    ]),
  ),
);
export const FOE_GROWTH = 0.1;
// Obrażenia ciem rosną o ½ serduszka co 15 poziomów (strojenie symulatorem; w Analizie na start — co 10).
export const DAMAGE_STEP = 15;
export const MAX_FOES = 12;

// Boss (rozdz. 4.4 i 5.1): Ćma Księżycowa — 60 punktów zdrowia na poziomie 5 (+10% za każdy poziom dalej), trzy fazy
// (zmiana przy 66% i 33%): pyłek, wezwanie ćm-pyłków, szarża. Szansa 40% na poziomach 5, 10, 15…, a po dwóch takich
// poziomach bez bossa — na pewno („licznik pecha”, decyzja z 2026-12-02). Co 3. pokonanie — nowy kolor.
export const BOSS = Object.freeze({
  name: "Ćma Księżycowa",
  hp: 40,
  damage: 2,
  every: 5,
  chance: 0.4,
  pity: 2,
  phases: Object.freeze([0.66, 0.33]),
  summon: Object.freeze({ min: 3, max: 5 }),
  variants: Object.freeze(["Ćma Księżycowa", "Ćma Słoneczna", "Ćma Tęczowa", "Ćma Gwiezdna"]),
});

// Bossowie miejsc (K5b, rozdz. 3.7): ta sama walka w trzech fazach (siły, pyłek/listki, wezwanie pomocników, szarża),
// inny wygląd, pomocnicy i kolory. Królowa Bielinków to wielka gąsienica, która w fazie 3 zamienia się w motyla; zamiast
// pyłku rzuca listki, w fazie 2 woła gąsieniczki.
export const PLACE_BOSS = Object.freeze({
  kopalnia: Object.freeze({ summon: "pylek", variants: BOSS.variants }),
  las: Object.freeze({
    summon: "gasienica",
    variants: Object.freeze(["Królowa Bielinków", "Królowa Cytrynków", "Królowa Modraszków", "Królowa Pawików"]),
  }),
  // Turkuć Olbrzym (grota): rzuca grudkami ziemi, w fazie 2 woła małe turkucie, w fazie 3 ryje i szarżuje.
  grota: Object.freeze({
    summon: "turkuc",
    variants: Object.freeze(["Turkuć Olbrzym", "Turkuć Miedziany", "Turkuć Srebrny", "Turkuć Złoty"]),
  }),
  // Królowa Mszyc (lochy): pulchna mszyca w koronie i gronostajowym płaszczu — rzuca kroplami spadzi, w fazie 2 woła
  // mszyce-dworzanki, w fazie 3 rozkłada skrzydełka i szarżuje.
  lochy: Object.freeze({
    summon: "mszyca",
    variants: Object.freeze(["Królowa Mszyc", "Królowa Mszyc Różana", "Królowa Mszyc Fiołkowa", "Królowa Mszyc Złota"]),
  }),
  // Prezes Toster (Neonowo): strzela grzankami, w fazie 2 woła natrętne ciasteczka, w fazie 3 szarżuje na kółkach.
  // Czeka na każdym poziomie podzielnym przez 5 (`always`) i ma trochę mniej sił (`hp` — mnożnik), bo do Neonowa
  // schodzi się także na młodej farmie.
  neonowo: Object.freeze({
    summon: "ciasteczko",
    variants: Object.freeze([
      "Prezes Toster",
      "Prezes Toster Plus",
      "Prezes Toster Premium",
      "Prezes Toster Na Zawsze",
    ]),
    always: true,
    hp: 0.6,
  }),
});

// Wydarzenia (rozdz. 5): na poziomach od 3. szansa ok. 1 na 3 (nigdy dwa razy z rzędu to samo). `zones` — tylko
// w tych strefach, `places` — tylko w tych miejscach wypraw, `weight` — jak często, `spark` — po wydarzeniu Sówka
// wybiera Iskierkę wyprawy, `las`, `grota`, `lochy` — inna nazwa / napis w tym miejscu (K5b; `eventInfo`).
// `EARTH` — wszystkie miejsca oprócz Neonowa (tam nie ma pająków, ciem ani tuneli, a Prezesa Tostera nie da się ominąć).
const EARTH = Object.freeze(["kopalnia", "las", "grota", "lochy"]);
export const EVENT_FROM = 3;
export const EVENT_CHANCE = 1 / 3;
export const EVENTS = Object.freeze({
  boss: Object.freeze({
    name: "Ćma Księżycowa",
    text: "Coś wielkiego trzepocze w ciemności…",
    weight: 0,
    spark: true,
    las: Object.freeze({ name: "Królowa Bielinków", text: "Liście szeleszczą… coś wielkiego pełznie!" }),
    grota: Object.freeze({ name: "Turkuć Olbrzym", text: "Ziemia drży… ktoś wielki ryje tunel!" }),
    lochy: Object.freeze({ name: "Królowa Mszyc", text: "Z ciemnego korytarza słychać dworskie trąbki…" }),
    neonowo: Object.freeze({ name: "Prezes Toster", text: "Ding! Ktoś wielki właśnie opiekł grzankę…" }),
  }),
  kozka: Object.freeze({
    name: "Obroń kózkę przed pająkami",
    text: "Słychać szelest… pająki!",
    weight: 20,
    seconds: 45,
    places: EARTH,
  }),
  komnata: Object.freeze({
    name: "Kryształowa komnata",
    text: "Wszystko tu lśni!",
    weight: 10,
    spark: true,
    places: Object.freeze(["kopalnia", "grota"]),
  }),
  kupiec: Object.freeze({ name: "Wędrowny kupiec — Kret Wiesław", text: "Kret Wiesław rozstawił wózek.", weight: 10 }),
  zrodelko: Object.freeze({
    name: "Źródełko",
    text: "Ciepłe źródełko — łyk leczy serduszka.",
    weight: 10,
    spark: true,
    las: Object.freeze({ name: "Leśne źródełko", text: "Leśne źródełko — łyk leczy serduszka." }),
    grota: Object.freeze({ name: "Górskie źródełko", text: "Górskie źródełko — łyk leczy serduszka." }),
    lochy: Object.freeze({ name: "Zamkowa studnia", text: "Zamkowa studnia — łyk leczy serduszka." }),
    neonowo: Object.freeze({ name: "Fontanna z napojem", text: "Fontanna z darmową dolewką — łyk leczy serduszka." }),
  }),
  golab: Object.freeze({
    name: "Zgubiony gołąb pocztowy",
    text: "Gołąb z listem zabłądził w kopalni.",
    weight: 8,
    las: Object.freeze({ text: "Gołąb z listem zabłądził w lesie." }),
    grota: Object.freeze({ text: "Gołąb z listem zabłądził w grocie." }),
    lochy: Object.freeze({ text: "Gołąb z listem zabłądził w lochach." }),
    neonowo: Object.freeze({ text: "Gołąb z listem zabłądził. Nawigacja kazała mu zawrócić." }),
  }),
  zagadka: Object.freeze({
    name: "Skrzynia-zagadka",
    text: "Na ścianie są cztery znaki…",
    weight: 10,
    las: Object.freeze({ text: "Na starym pniu są cztery znaki…" }),
    grota: Object.freeze({ text: "Na skalnej ścianie są cztery znaki…" }),
    lochy: Object.freeze({ text: "Na zamkowym murze są cztery znaki…" }),
    neonowo: Object.freeze({ text: "Na ekranie są cztery znaki. „Udowodnij, że nie jesteś robotem”…" }),
  }),
  "zlota-cma": Object.freeze({ name: "Złota ćma", text: "Złota ćma! Szybko, zanim odleci!", weight: 6, places: EARTH }),
  "grzybowy-deszcz": Object.freeze({
    name: "Grzybowy deszcz",
    text: "Z sufitu sypią się świecące grzyby!",
    weight: 12,
    zones: Object.freeze(["grzybowa", "swietliki"]),
    las: Object.freeze({ name: "Grzybowy wysyp", text: "Pod liśćmi wyrosło mnóstwo grzybów!" }),
  }),
  tunel: Object.freeze({
    name: "Zawalony tunel",
    text: "Drabina za kamieniami — prowadzi niżej!",
    weight: 8,
    skip: 2,
    places: EARTH,
    las: Object.freeze({ name: "Zarośnięta ścieżka", text: "Drabina za krzakami — prowadzi niżej!" }),
    lochy: Object.freeze({ name: "Tajne przejście", text: "Za gruzem jest tajne przejście — prowadzi niżej!" }),
  }),
  ciemny: Object.freeze({
    name: "Ciemny poziom",
    text: "Tu jest bardzo ciemno… ale kamienie dają więcej.",
    weight: 8,
    las: Object.freeze({ name: "Mroczny gąszcz", text: "Tu jest bardzo ciemno… ale krzaki i pniaki dają więcej." }),
    grota: Object.freeze({ name: "Ciemna grota", text: "Tu jest bardzo ciemno… ale skałki dają więcej." }),
    lochy: Object.freeze({ name: "Zgasłe pochodnie", text: "Pochodnie zgasły… ale beczki i kufry dają więcej." }),
    neonowo: Object.freeze({
      name: "Awaria prądu",
      text: "Ktoś włączył czajnik i wysadził korki… ale śmieci dają więcej.",
    }),
  }),
});
export const EVENT_IDS = Object.freeze(Object.keys(EVENTS));

/** Nazwa i napis wydarzenia `id` w miejscu `place` (Ciemny Las — własne, gdy są). */
export function eventInfo(id, place = "kopalnia") {
  const entry = EVENTS[id];
  if (!entry) return null;
  return { ...entry, ...(entry[place] || {}) };
}

// Skrzynia-zagadka: cztery znaki z rysunku na ścianie.
export const PUZZLE_SYMBOLS = Object.freeze(["ksiezyc", "gwiazda", "lisc", "krysztal"]);

// Wędrowny kupiec Kret Wiesław (rozdz. 5.3, etap K5): za Dziupaki z sakiewki farmy, `limit` sztuk na jedno spotkanie.
// Herbatka trafia do Skrzyni górniczej (i na wolne miejsce pasa — od razu do wypicia), latarka — do Skrzyni
// górniczej (pusta druga ręka klasy, która może ją nosić — od razu w łapce). Rzadkie nasiona z kopalni — gdy ich
// rośliny będą w grze (`MINE_SEEDS` z `plantById`), do łupów wyprawy.
export const MERCHANT = Object.freeze({
  herbatka: Object.freeze({ id: "mikstura:herbatka", price: 60, limit: 3 }),
  latarka: Object.freeze({ id: "reka:latarka", price: 360, limit: 1 }),
  nasiona: Object.freeze({ price: 120, limit: 1 }),
});

// Klasy (rozdz. 4.5 i 6; formy żeńskie — decyzja z 2026-12-02). `hearts` — serduszka, `damage` — mnożnik obrażeń
// broni, `loot` — mnożnik łupów, `chest` — mnożnik szansy na skrzynkę, `ability` i `cooldown` (sekundy; `perLevel` —
// raz na poziom). Strój klasy (`outfit`) Sówka zakłada od razu po wyborze klasy (rozdz. 6.4).
export const CLASSES = Object.freeze({
  wojowniczka: Object.freeze({
    name: "Wojowniczka",
    short: "więcej serduszek",
    hearts: 6,
    damage: 1,
    loot: 1,
    chest: 1,
    ability: "huragan",
    outfit: "helm-garnek",
  }),
  czarodziejka: Object.freeze({
    name: "Czarodziejka",
    short: "mocne gwiazdki z dystansu",
    hearts: 3,
    damage: 1.5,
    loot: 1,
    chest: 1,
    ability: "gwiezdny-deszcz",
    outfit: "czapka-czarodziejki",
  }),
  poszukiwaczka: Object.freeze({
    name: "Poszukiwaczka skarbów",
    short: "więcej nagród · bicz",
    hearts: 4,
    damage: 0.8,
    loot: 1.5,
    chest: 1.25,
    ability: "nosek",
    outfit: "kapelusz-poszukiwaczki",
  }),
  // Klasy premium za Wypluffki (rozdz. 6.5 — prośba właściciela z 2026-12-03: „Wprowadź wszystkie trzy klasy premium”).
  // `premium: true` — każda wyprawa tą klasą zużywa jedną sztukę zapasu `klasa:<id>` (mine.premium — odbiór
  // z Sowiego Banku, `classKey`); moc jak zwykłe klasy (zasada „ciekawiej, nie dużo mocniej” z Analizy 7b): podobne
  // serduszka i obrażenia, własna broń z dystansu (siła — najlepsza broń z Kuźni, `forged`), umiejętność i Iskierka.
  astronautka: Object.freeze({
    name: "Sowa-Astronautka",
    short: "gwiezdny pył · Orbita",
    hearts: 4,
    damage: 1.2,
    loot: 1,
    chest: 1,
    ability: "orbita",
    outfit: "helm-banka",
    premium: true,
  }),
  piratka: Object.freeze({
    name: "Sowa-Piratka",
    short: "armatka z konfetti · Abordaż",
    hearts: 5,
    damage: 1,
    loot: 1,
    chest: 1.1,
    ability: "abordaz",
    outfit: "kapelusz-piratki",
    premium: true,
  }),
  ogrodniczka: Object.freeze({
    name: "Sowa-Ogrodniczka-Ninja",
    short: "konewka-wyrzutnia · Deszczyk",
    hearts: 4,
    damage: 1.1,
    loot: 1,
    chest: 1,
    ability: "deszczyk",
    outfit: "opaska-ninja",
    premium: true,
  }),
  // Klasa-nagroda Sowiego Eventu „Ostatnia czysta skarpetka” (Analiza 20, K30): `nagroda: true` — kto ją zdobył
  // (`klasa:postapo` w nagrodach profilu), ma ją na zawsze i bez licznika wypraw; bez nagrody nie widać jej w grze.
  // Broń, strój i sloty jak w klasach premium.
  postapo: Object.freeze({
    name: "Sowa z Pustkowia",
    short: "trzy skarpetki naraz · Wirowanie",
    hearts: 5,
    damage: 0.9,
    loot: 1,
    chest: 1.1,
    ability: "wirowanie",
    outfit: "kurtka-bez-rekawa",
    nagroda: true,
  }),
});
export const CLASS_IDS = Object.freeze(Object.keys(CLASSES));
/** Klasa z własną bronią i strojem, bez rzeczy z Kuźni: premium albo zdobyta w evencie. */
export const isSpecialClass = (cls) => Boolean(CLASSES[cls]?.premium || CLASSES[cls]?.nagroda);
// Trzy klasy podstawowe (zawsze dostępne), klasy premium (karty ze złotą ramką i licznikiem wypraw) i klasy-nagrody.
export const BASIC_CLASS_IDS = Object.freeze(CLASS_IDS.filter((cls) => !isSpecialClass(cls)));
export const PREMIUM_CLASS_IDS = Object.freeze(CLASS_IDS.filter((cls) => CLASSES[cls].premium));
export const REWARD_CLASS_IDS = Object.freeze(CLASS_IDS.filter((cls) => CLASSES[cls].nagroda));
/** Klucz zapasu wypraw klasy premium w `mine.premium` (w Sowim Banku: `farma:klasa-<id>`) i klasy w nagrodach eventów. */
export const classKey = (cls) => `klasa:${cls}`;

export const ABILITIES = Object.freeze({
  huragan: Object.freeze({ name: "Huragan skrzydeł", text: "Atak dookoła Sówki.", cooldown: 12, radius: 1.5 }),
  "gwiezdny-deszcz": Object.freeze({
    name: "Gwiezdny deszcz",
    text: "Sześć gwiazdek w ćmy na ekranie.",
    cooldown: 15,
    stars: 6,
  }),
  nosek: Object.freeze({ name: "Nosek do skarbów", text: "Pokazuje drabinę i skrzynki.", perLevel: 1 }),
  // Klasy premium (rozdz. 6.5): Orbita — Sówka okrąża pole walki (obrażenia × `power` w promieniu `radius`, ćmy
  // odlatują o `push` kafelków, przez `shield` s nic jej nie zrani); Abordaż — raz na poziom przyciąga i otwiera
  // wszystkie skrzynki poziomu; Deszczyk — chmurka usypia przeciwników w promieniu `radius` na `sleep` s (boss — krócej,
  // `bossSleep`).
  orbita: Object.freeze({
    name: "Orbita",
    text: "Sówka okrąża pole walki i odpycha ćmy.",
    cooldown: 14,
    radius: 2.5,
    power: 1.5,
    push: 2,
    shield: 1.2,
  }),
  abordaz: Object.freeze({ name: "Abordaż", text: "Przyciąga i otwiera skrzynki na poziomie.", perLevel: 1 }),
  deszczyk: Object.freeze({
    name: "Deszczyk",
    text: "Usypia szkodniki i ćmy dookoła.",
    cooldown: 15,
    radius: 3.5,
    sleep: 4,
    bossSleep: 1.5,
  }),
  // Sowa z Pustkowia: przeciwnicy z promienia `radius` lecą do Sówki (na `keep` kafelka od niej) i przez `sleep` s
  // kręci im się w głowach; boss stoi w miejscu i kręci mu się krócej (`bossSleep`).
  wirowanie: Object.freeze({
    name: "Wirowanie MAX",
    text: "Wciąga wszystkich dookoła. Kręci im się w głowach.",
    cooldown: 14,
    radius: 3.5,
    keep: 1.1,
    sleep: 2.5,
    bossSleep: 1,
  }),
});

// Sloty ekwipunku (rozdz. 3.2) i pas z miksturami (3 miejsca).
export const SLOTS = Object.freeze(["bron", "reka", "stroj", "amulet"]);
export const BELT_SIZE = 3;

const ALL = Object.freeze([...CLASS_IDS]);
const W = Object.freeze(["wojowniczka"]);
const C = Object.freeze(["czarodziejka"]);
const P = Object.freeze(["poszukiwaczka"]);
const A = Object.freeze(["astronautka"]);
const R = Object.freeze(["piratka"]);
const O = Object.freeze(["ogrodniczka"]);
const Z = Object.freeze(["postapo"]);
const WP = Object.freeze(["wojowniczka", "poszukiwaczka"]);
const CP = Object.freeze(["czarodziejka", "poszukiwaczka"]);
const TIER_NAMES = Object.freeze(["", "Miedziany", "Srebrny", "Złoty", "Tęczowy"]);
const TIER_ORES = Object.freeze(["", "ruda:miedz", "ruda:srebro", "ruda:zloto", "ruda:teczowa"]);
const TIER_PRICE = Object.freeze([0, 300, 900, 2500, 6000]);
const TIER_ORE_COUNT = Object.freeze([0, 5, 8, 10, 12]);

// Katalog broni: sześć broni startowych (każda klasa ma co najmniej jedną) i z Kuźni miecze, różdżki i bicze
// w czterech gatunkach (miedziany → tęczowy: moc gatunek + 1, cena w Dziupakach i ruda).
function weapons() {
  const result = {
    "bron:patyk": { slot: "bron", kind: "miecz", name: "Patyk z gałęzi", classes: WP, power: 1, range: 1, start: true },
    "bron:rozdzka-galazka": {
      slot: "bron",
      kind: "rozdzka",
      name: "Różdżka z gałązki",
      classes: C,
      power: 1,
      range: 4,
      ranged: true,
      start: true,
    },
    "bron:bicz-skorzany": {
      slot: "bron",
      kind: "bicz",
      name: "Skórzany bicz",
      classes: P,
      power: 1,
      range: 2,
      pull: 3,
      start: true,
    },
    // Bronie klas premium (rozdz. 6.5): z dystansu (`ranged` — pocisk w locie jak gwiazdka z różdżki), siła jak
    // najlepsza broń z Kuźni, którą Sówka ma (`forged` — sim/mine.js `forgedPower`), bez poziomów w Kuźni.
    "bron:gwiezdny-pyl": {
      slot: "bron",
      kind: "pyl",
      name: "Pistolet na gwiezdny pył",
      classes: A,
      range: 4,
      ranged: true,
      forged: true,
      start: true,
    },
    "bron:armatka-konfetti": {
      slot: "bron",
      kind: "armatka",
      name: "Armatka z konfetti",
      classes: R,
      range: 3,
      ranged: true,
      forged: true,
      start: true,
    },
    "bron:konewka-wyrzutnia": {
      slot: "bron",
      kind: "konewka",
      name: "Konewka-wyrzutnia",
      classes: O,
      range: 3,
      ranged: true,
      forged: true,
      start: true,
    },
    // Sowa z Pustkowia: trzy zwinięte skarpetki naraz, w wachlarz (`effect` — sim/combat.js); boczne trafiają z siłą
    // `side`, więc najmocniej działa z bliska.
    "bron:strzelba": {
      slot: "bron",
      kind: "strzelba",
      name: "Strzelba na skarpetki",
      classes: Z,
      range: 3,
      ranged: true,
      forged: true,
      effect: "wachlarz",
      side: 0.35,
      extra: 2,
      start: true,
    },
  };
  const kinds = [
    ["miecz", "miecz", W, 1, (tier) => `${TIER_NAMES[tier]} miecz`],
    ["rozdzka", "rozdzka", C, 4, (tier) => `${TIER_NAMES[tier].replace(/y$/, "a")} różdżka`],
    ["bicz", "bicz", P, 2, (tier) => `${TIER_NAMES[tier]} bicz`],
  ];
  const suffix = ["", "miedziany", "srebrny", "zloty", "teczowy"];
  for (const [prefix, kind, classes, range, name] of kinds) {
    for (let tier = 1; tier <= 4; tier += 1) {
      result[`bron:${prefix}-${suffix[tier]}`] = {
        slot: "bron",
        kind,
        name: name(tier),
        classes,
        power: tier + 1,
        range,
        ...(kind === "bicz" ? { pull: 3 } : {}),
        ...(kind === "rozdzka" ? { ranged: true } : {}),
        tier,
        price: TIER_PRICE[tier],
        ore: { [TIER_ORES[tier]]: TIER_ORE_COUNT[tier] },
      };
    }
  }
  return result;
}

// Ekwipunek kopalni (rozdz. 6.2, 7.2 i 7.3). `classes` — kto może go założyć (rzecz innej klasy jest w Skrzyni
// górniczej wyszarzona — także rzeczy za Wypluffki), `price` i `ore` — Kuźnia (Dziupaki + ruda), `premium` — rzecz
// za Wypluffki na `runs` wypraw albo `hits` uderzeń / rzutów (Packa na muchy — decyzja z 2026-12-01, Kapeć —
// 2026-12-03), `uses` i `dziupaki` — broń za Dziupaki z półki „Bronie na wyprawę” (paczka użyć, punkt 6.13),
// `boss` — może wypaść ze skrzyni bossa. Działanie: `power` (obrażenia broni; `forged` — jak najlepsza broń z Kuźni,
// `strength` — tyle razy najlepsza broń z Kuźni tej klasy), `range` i `pull` (kafelki), `ranged` (pocisk w locie),
// `effect` (drugie trafienie broni za Dziupaki), `block` (część obrażeń z przodu), `hearts` (+serduszka), `cooldown`
// (krótsze odnowienie), `loot` (+łupy), `light` (+kafelki widzenia).
export const GEAR = Object.freeze(
  Object.fromEntries(
    Object.entries({
      ...weapons(),
      "bron:packa": {
        slot: "bron",
        kind: "packa",
        name: "Packa na muchy",
        classes: WP,
        range: 1,
        premium: "hits",
        hits: 10,
        strength: 3,
      },
      // Kapeć (prośba właściciela z 2026-12-03: „Obok Packi za Wypluffki dodaj też przedmiot "Kapeć". Też ma służyć do
      // walk i być zużywalny.”): rzucany na 3 kafelki (wraca do łapki), każda klasa, × 2,5 najlepszej broni z Kuźni
      // tej klasy, 10 rzutów z zapasu; po ostatnim — zwykła broń.
      "bron:kapec": {
        slot: "bron",
        kind: "kapec",
        name: "Kapeć",
        classes: ALL,
        range: 3,
        ranged: true,
        premium: "hits",
        hits: 10,
        strength: 2.5,
      },
      "bron:miecz-swietlika": {
        slot: "bron",
        kind: "miecz",
        name: "Miecz Świetlika",
        classes: W,
        power: 4,
        range: 1,
        light: 2,
        premium: "runs",
        runs: 5,
      },
      "bron:rozdzka-kometa": {
        slot: "bron",
        kind: "rozdzka",
        name: "Różdżka z kometą",
        classes: C,
        power: 4,
        range: 4,
        ranged: true,
        pierce: 2,
        premium: "runs",
        runs: 5,
      },
      "bron:bicz-kometa": {
        slot: "bron",
        kind: "bicz",
        name: "Bicz z kometą",
        classes: P,
        power: 4,
        range: 2,
        pull: 3,
        pierce: 2,
        premium: "runs",
        runs: 5,
      },
      // Bronie za Dziupaki (STAN_PRAC, punkt 6.13 — prośba właściciela z 2026-12-20, N14; propozycja zaakceptowana tego
      // samego dnia): po jednej dla każdej klasy, z półki „Bronie na wyprawę” w Kuźni Kozy Bogny (od pierwszej wykutej
      // broni). Paczka `uses` użyć za `dziupaki` (dokupienie dolicza użycia, licznik `mine.uses`; jedno użycie = jedno
      // uderzenie, rzut albo czar), siła — `strength` razy najlepsza broń z Kuźni tej klasy (mniej niż Packa i Kapeć za
      // Wypluffki), do tego `effect` (sim/combat.js): "luk" — zamach trafia też ćmy tuż obok celu przed Sówką, "petla"
      // — sznurek smaga też najbliższą ćmę przy celu i przyciąga obie do Sówki, "ochlapanie" — bańka pęka, a piana leci
      // w najbliższą inną ćmę, "kolko" — brokat wybucha kółkiem (`radius` kafelka) wokół celu, "ziarenka" — z kuli
      // wyskakują `extra` ziarenka w najbliższe ćmy, "bumerang" — liść wraca przez najbliższą ćmę (albo do Sówki).
      // `side` — siła drugiego trafienia (× obrażenia broni), `joke` — żart w Kuźni, `gone` — po ostatnim użyciu.
      "bron:walek": {
        slot: "bron",
        kind: "walek",
        name: "Wałek do ciasta Klementyny",
        classes: W,
        range: 1,
        strength: 1.3,
        effect: "luk",
        side: 0.7,
        uses: 40,
        dziupaki: 200,
        joke: "Klementyna pożycza, ale prosi o zwrot przed pieczeniem.",
        gone: "Wałek wrócił do Klementyny — akurat na pieczenie.",
      },
      "bron:bankownica": {
        slot: "bron",
        kind: "bankownica",
        name: "Różdżka-bańkownica",
        classes: C,
        range: 4,
        ranged: true,
        strength: 1.3,
        effect: "ochlapanie",
        side: 0.5,
        uses: 40,
        dziupaki: 200,
        joke: "Z Pralni pod Bąbelkiem. Pachnie lawendą. Ćmy — mniej.",
        gone: "Płyn do baniek się skończył — różdżka wróciła do Pralni pod Bąbelkiem.",
      },
      "bron:sznurek": {
        slot: "bron",
        kind: "sznurek",
        name: "Sznurek od prania",
        classes: P,
        range: 2,
        pull: 3,
        strength: 1.25,
        effect: "petla",
        side: 1,
        uses: 40,
        dziupaki: 200,
        joke: "Z Pralni pod Bąbelkiem. Klamerki policzone.",
        gone: "Sznurek wrócił na podwórko Pralni — klamerki policzone, wszystkie są.",
      },
      "bron:brokat": {
        slot: "bron",
        kind: "brokat",
        name: "Pistolet na brokat",
        classes: A,
        range: 4,
        ranged: true,
        strength: 1.2,
        effect: "kolko",
        side: 0.6,
        radius: 1,
        uses: 40,
        dziupaki: 200,
        joke: "Brokat znajdziesz w piórach jeszcze przez tydzień.",
        gone: "Brokat się skończył. W piórach zostanie jeszcze przez tydzień.",
      },
      "bron:popcorn": {
        slot: "bron",
        kind: "popcorn",
        name: "Armatka na popcorn",
        classes: R,
        range: 3,
        ranged: true,
        strength: 1.3,
        effect: "ziarenka",
        side: 0.4,
        extra: 2,
        uses: 40,
        dziupaki: 200,
        joke: "Ćmy uwielbiają popcorn — dlatego tak się dziwią.",
        gone: "Popcorn się skończył — ćmy liczyły na dokładkę.",
      },
      "bron:shuriken": {
        slot: "bron",
        kind: "shuriken",
        name: "Shuriken z liścia Monstery",
        classes: O,
        range: 3,
        ranged: true,
        strength: 1.25,
        effect: "bumerang",
        side: 0.6,
        uses: 40,
        dziupaki: 200,
        joke: "Liść odrośnie. Godność ćmy — niekoniecznie.",
        gone: "Liść Monstery zwiędł — ale w doniczce już rośnie nowy.",
      },
      "reka:tarcza-lisc": {
        slot: "reka",
        name: "Tarcza z liścia",
        classes: W,
        block: 0.25,
        price: 400,
        ore: { "ruda:miedz": 4 },
      },
      "reka:tarcza-kora": {
        slot: "reka",
        name: "Tarcza z kory",
        classes: W,
        block: 0.4,
        price: 1200,
        ore: { "ruda:srebro": 6 },
      },
      "reka:tarcza-krysztal": {
        slot: "reka",
        name: "Tarcza z kryształu",
        classes: W,
        block: 0.55,
        price: 3000,
        ore: { "ruda:zloto": 8, "krysztal:blekitny": 3 },
      },
      "reka:ksiega": {
        slot: "reka",
        name: "Księga zaklęć",
        classes: C,
        stars: 1,
        price: 1200,
        ore: { "krysztal:rozowy": 5 },
      },
      "reka:latarka": { slot: "reka", name: "Latarka", classes: CP, light: 2, price: 300, ore: { "ruda:miedz": 3 } },
      "reka:kompas": { slot: "reka", name: "Kompas", classes: P, compass: true, price: 700, ore: { "ruda:srebro": 3 } },
      "stroj:pancerz-kora": {
        slot: "stroj",
        name: "Pancerz z kory",
        classes: W,
        hearts: 1,
        price: 500,
        ore: { "ruda:miedz": 5 },
      },
      "stroj:kolczuga": {
        slot: "stroj",
        name: "Kolczuga z łusek",
        classes: W,
        hearts: 2,
        price: 1500,
        ore: { "ruda:srebro": 8 },
      },
      "stroj:zbroja-krysztalowa": {
        slot: "stroj",
        name: "Zbroja kryształowa",
        classes: W,
        hearts: 3,
        price: 4000,
        ore: { "ruda:zloto": 10, "krysztal:kozi": 3 },
      },
      "stroj:szata-mech": {
        slot: "stroj",
        name: "Szata z mchu",
        classes: C,
        cooldown: 0.1,
        price: 500,
        ore: { "ruda:miedz": 5 },
      },
      "stroj:szata-pajeczyna": {
        slot: "stroj",
        name: "Szata z pajęczyny",
        classes: C,
        cooldown: 0.2,
        price: 1500,
        ore: { "ruda:srebro": 8 },
      },
      "stroj:szata-gwiezdna": {
        slot: "stroj",
        name: "Szata gwiezdna",
        classes: C,
        cooldown: 0.3,
        price: 4000,
        ore: { "ruda:zloto": 10, "krysztal:ksiezycowy": 3 },
      },
      "stroj:kamizelka": {
        slot: "stroj",
        name: "Kamizelka z kieszeniami",
        classes: P,
        loot: 0.1,
        price: 500,
        ore: { "ruda:miedz": 5 },
      },
      "stroj:kamizelka-kieszonki": {
        slot: "stroj",
        name: "Kamizelka z kieszonkami w kieszeniach",
        classes: P,
        loot: 0.2,
        price: 1500,
        ore: { "ruda:srebro": 8 },
      },
      "amulet:kawowe-ziarenko": {
        slot: "amulet",
        name: "Kawowe ziarenko",
        classes: ALL,
        noSleep: true,
        price: 800,
        ore: { "krysztal:blekitny": 2 },
        boss: true,
      },
      "amulet:piorko": {
        slot: "amulet",
        name: "Piórko",
        classes: ALL,
        speed: 0.2,
        price: 800,
        ore: { "krysztal:rozowy": 2 },
        boss: true,
      },
      "amulet:kozi-dzwoneczek": {
        slot: "amulet",
        name: "Kozi dzwoneczek",
        classes: ALL,
        goat: 2,
        price: 800,
        ore: { "krysztal:kozi": 2 },
        boss: true,
      },
      // Nagroda Kozy Bogny za 10 kwiatków przyjaźni (etap 3, P4b-2): +1 do obrażeń, dla każdej klasy. Bez ceny —
      // nie ma go w Kuźni ani w skrzyniach bossów; przychodzi listem do Skrzyni górniczej.
      "amulet:kowadelko": {
        slot: "amulet",
        name: "Kowadełko",
        classes: ALL,
        damage: 1,
        friend: "bogna",
      },
    }).map(([id, entry]) => [id, Object.freeze({ id, ...entry })]),
  ),
);
export const GEAR_IDS = Object.freeze(Object.keys(GEAR));
export const START_GEAR = Object.freeze(GEAR_IDS.filter((id) => GEAR[id].start));
// Bronie za Dziupaki (punkt 6.13): półka „Bronie na wyprawę” w Kuźni; najwięcej użyć jednej broni w Skrzyni górniczej.
export const PACK_GEAR = Object.freeze(GEAR_IDS.filter((id) => GEAR[id].uses > 0));

// Co robi drugie trafienie broni za Dziupaki (`effect` — sim/combat.js) — do Kuźni i Skrzyni górniczej.
export const EFFECT_TEXTS = Object.freeze({
  luk: "zamach łukiem — dostają też ćmy tuż obok celu",
  ochlapanie: "bańka pęka i ochlapuje najbliższą ćmę",
  petla: "smaga cel i najbliższą ćmę obok, przyciąga obie",
  kolko: "brokat wybucha kółkiem wokół celu",
  ziarenka: "kula w cel, dwa ziarenka w najbliższe ćmy",
  bumerang: "liść wraca jak bumerang przez najbliższą ćmę",
});
export const USES_MAX = 400;

// Mikstury (pas — 3 miejsca; rozdz. 4.1 i 7): herbatka z Kuźni (Dziupaki) i mikstury za Wypluffki (zapasy Sowiego
// Banku, decyzja z 2026-11-29). `heal` — połówki serduszka (Infinity — wszystkie).
export const POTIONS = Object.freeze({
  "mikstura:herbatka": Object.freeze({ name: "Herbatka z rumianku", heal: 2, price: 60 }),
  "mikstura:serduszek": Object.freeze({ name: "Mikstura serduszek", heal: 4, premium: true }),
  "mikstura:wielka": Object.freeze({ name: "Wielka mikstura", heal: Infinity, premium: true }),
});

// Wygląd z Sowiego Butiku (etap K8, Analiza 9 rozdz. 7.3 — „tylko wygląd”): jednorazowy zakup, odbierany z dziennika
// `kupione` Sowiego Banku (`butik` — identyfikator rzeczy w shared/meta/wypluffki.js), zakładany i zdejmowany
// w Przedsionku. Nie zmienia działania: czapki zastępują rysunek nakrycia głowy klasy (`classes`), Lampa-humbak świeci
// przy Sówce na każdej wyprawie, Wagonik-rakieta zwozi Sówkę na pierwszy poziom wyprawy.
export const LOOKS = Object.freeze(
  Object.fromEntries(
    Object.entries({
      "wyglad:lampa-humbak": {
        name: "Lampa-humbak",
        kind: "lampa",
        classes: null,
        butik: "farma:lampa-humbak",
        note: "Tylko wygląd · każda klasa",
      },
      "wyglad:helm-czajniczek": {
        name: "Hełm-czajniczek",
        kind: "czapka",
        classes: W,
        butik: "farma:helm-czajniczek",
        note: "Tylko wygląd · Wojowniczka",
      },
      "wyglad:kapelusz-galaktyka": {
        name: "Kapelusz-galaktyka",
        kind: "czapka",
        classes: C,
        butik: "farma:kapelusz-galaktyka",
        note: "Tylko wygląd · Czarodziejka",
      },
      "wyglad:kapelusz-humbak": {
        name: "Kapelusz poszukiwaczki z piórem humbaka",
        kind: "czapka",
        classes: P,
        butik: "farma:kapelusz-humbak",
        note: "Tylko wygląd · Poszukiwaczka",
      },
      "wyglad:wagonik-rakieta": {
        name: "Wagonik-rakieta",
        kind: "zjazd",
        classes: null,
        butik: "farma:wagonik-rakieta",
        note: "Tylko wygląd · zjazd na 1. poziom",
      },
    }).map(([id, entry]) => [id, Object.freeze({ id, ...entry })]),
  ),
);
export const LOOK_IDS = Object.freeze(Object.keys(LOOKS));
/** Identyfikator rzeczy z Sowiego Butiku → klucz wyglądu kopalni. */
export const LOOK_BUTIK = Object.freeze(Object.fromEntries(LOOK_IDS.map((id) => [LOOKS[id].butik, id])));
// Zjazd Wagonikiem-rakietą: `seconds` — cały przejazd, `land` — część czasu na opadanie (potem lądowanie i znikanie
// wagonika), `height` — z ilu kafelków nad miejscem startu zjeżdża.
export const ROCKET_RIDE = Object.freeze({ seconds: 1.6, land: 0.75, height: 7 });

// Iskierki wyprawy (rozdz. 3.6 — przyjęte 2026-12-02): po bossie, w kryształowej komnacie i przy źródełku Sówka wybiera
// 1 z 3; działają do końca wyprawy i znikają po powrocie. Nie na sprzedaż. `classes` — tylko dla tych klas.
export const SPARK_CHOICES = 3;
export const SPARKS = Object.freeze({
  serduszko: Object.freeze({ name: "Serduszko", text: "+1 serduszko do końca wyprawy.", classes: ALL }),
  sila: Object.freeze({ name: "Siła", text: "Obrażenia +20%.", classes: ALL }),
  ruda: Object.freeze({ name: "Bogata żyła", text: "Kamienie z rudą dają +1 rudy.", classes: ALL }),
  mikstura: Object.freeze({ name: "Słodka mikstura", text: "Mikstury leczą o ½ serduszka więcej.", classes: ALL }),
  skrzydla: Object.freeze({ name: "Lekkie skrzydła", text: "Szybszy lot.", classes: ALL }),
  odnowienie: Object.freeze({ name: "Świeży oddech", text: "Umiejętność odnawia się o 20% szybciej.", classes: ALL }),
  skrzynki: Object.freeze({ name: "Szczęście", text: "Częściej skrzynki.", classes: ALL }),
  oczy: Object.freeze({ name: "Sowie oczy", text: "Widać o 2 kafelki dalej.", classes: ALL }),
  tarcza: Object.freeze({ name: "Twarda skorupka", text: "Pierwszy cios na każdym poziomie nie boli.", classes: W }),
  odbicie: Object.freeze({ name: "Odbita gwiazdka", text: "Gwiazdka odbija się raz od ściany.", classes: C }),
  lasso: Object.freeze({ name: "Długi bicz", text: "Bicz przyciąga łupy z 4 kafelków.", classes: P }),
  // Iskierki klas premium (rozdz. 6.5 — „własne Iskierki”).
  pyl: Object.freeze({ name: "Gęsty pył", text: "Gwiezdny pył przelatuje przez dwie ćmy.", classes: A }),
  armata: Object.freeze({ name: "Większa armatka", text: "Armatka strzela o 1 kafelek dalej.", classes: R }),
  ulewa: Object.freeze({ name: "Ulewa", text: "Deszczyk usypia o 2 sekundy dłużej.", classes: O }),
  // Iskierka Sowy z Pustkowia (nagroda eventu).
  "druga-para": Object.freeze({ name: "Druga para", text: "Strzelba strzela pięcioma skarpetkami.", classes: Z }),
});

// Wynik zwykłej skrzynki na poziomie (rozdz. 7.4): szansa na poziom (× mnożnik klasy), 2–4 rudy strefy, czasem
// kryształ albo sakiewka Dziupaków.
export const CHEST = Object.freeze({ chance: 0.2, ore: Object.freeze({ min: 2, max: 4 }), crystal: 0.5, pouch: 0.2 });

// Skrzynia bossa (rozdz. 7.4): 5–8 najlepszej rudy strefy, 2–4 kryształy, sakiewka Dziupaków (40 × numer strefy),
// a do tego rzecz kopalni (amulet, którego Sówka jeszcze nie ma) albo — gdy ma wszystkie — dodatkowe kryształy;
// 30% na skamieniałość.
export const BOSS_CHEST = Object.freeze({
  ore: Object.freeze({ min: 5, max: 8 }),
  crystals: Object.freeze({ min: 2, max: 4 }),
  pouch: 40,
  fossil: 0.3,
});

// Uratowana kózka (rozdz. 5.2): prezent — rzadka ruda albo kozi przysmak; od `helperFrom` uratowanych kózek na wyprawę
// może pójść (szansa `helperChance` przy zejściu) kózka-górniczka, która niesie część łupów — przy omdleniu zostaje
// `helperKeep` łupów zamiast `FAINT_KEEP` (etap K5).
export const GOAT = Object.freeze({ hearts: 3, helperFrom: 5, helperChance: 0.5, helperKeep: 0.75 });

// Omdlenie (rozdz. 3.4, decyzja z 2026-12-02): zostaje połowa łupów z wyprawy (w górę), w Trybie Przytulnym — wszystkie.
export const FAINT_KEEP = 0.5;

// Strefy każdego miejsca wypraw.
const PLACE_ZONES = Object.freeze({
  kopalnia: ZONES,
  las: FOREST_ZONES,
  grota: GROTTO_ZONES,
  lochy: DUNGEON_ZONES,
  neonowo: NEON_ZONES,
});

/**
 * Strefa poziomu `level` (1, 2, …) miejsca `place`: { id, name, index, round, place } — „Kamienna II” od poziomu 60,
 * w Ciemnym Lesie strefy co 10 poziomów z `FOREST_ZONES`.
 */
export function zoneOf(level, place = "kopalnia") {
  const list = PLACE_ZONES[place] || ZONES;
  const block = Math.max(0, Math.floor(Math.max(1, level) / ZONE_LEVELS));
  const zone = list[block % list.length];
  const round = Math.floor(block / list.length) + 1;
  const roman = ["", "", " II", " III", " IV", " V", " VI", " VII", " VIII", " IX", " X"];
  return { ...zone, index: block, round, place, label: `${zone.name}${roman[round] ?? ` ${round}`}` };
}

/**
 * Teksty miejsc wypraw: `go` — przycisk zejścia w Przedsionku, `ladder` — komunikat, gdy po przepędzeniu wszystkich
 * wysunęła się ukryta drabina, `phase2` i `phase3` — boss („{boss}” to jego nazwa), `away` — co robi pokonany boss,
 * `hint` — podpowiedź na dole ekranu.
 */
export const PLACE_TEXTS = Object.freeze({
  kopalnia: Object.freeze({
    go: "Schodzę! ↓",
    ladder: "Wszystkie ćmy przepędzone — drabina w dół wysunęła się z ziemi!",
    phase2: "{boss} woła na pomoc ćmy-pyłki!",
    phase3: "{boss} świeci coraz mocniej — gdy pokaże świecącą strzałkę, zaraz szarżuje. Odleć w bok!",
    away: "odlatuje do księżyca",
    hint: "Stuknij ćmę — Sówka atakuje. Świecąca ćma zaraz uderzy — odleć! Kamień — kilof. Drabina w dół — dalej.",
  }),
  las: Object.freeze({
    go: "Idę do lasu! ↓",
    ladder: "Wszystkie szkodniki przepędzone — drabina w dół wysunęła się spod liści!",
    phase2: "{boss} woła na pomoc gąsieniczki!",
    phase3: "{boss} zamienia się w motyla! Gdy pokaże świecącą strzałkę, zaraz szarżuje. Odleć w bok!",
    away: "odfruwa w korony drzew",
    hint: "Stuknij szkodnika — Sówka atakuje. Świecący zaraz uderzy — odleć! Krzak, pniak — kilof. Drabina w dół — dalej.",
  }),
  grota: Object.freeze({
    go: "Idę do groty! ↓",
    ladder: "Wszystkie szkodniki przepędzone — drabina w dół wysunęła się zza skałki!",
    phase2: "{boss} woła na pomoc małe turkucie — patrz na kopczyki!",
    phase3: "{boss} ryje coraz szybciej — gdy pokaże świecącą strzałkę, zaraz przekopie się do Sówki. Odleć w bok!",
    away: "zakopuje się głęboko pod górą",
    hint: "Stuknij szkodnika — Sówka atakuje. Kopczyk to turkuć pod ziemią — zaraz wyskoczy. Kamień — kilof. Drabina w dół — dalej.",
  }),
  lochy: Object.freeze({
    go: "Schodzę do lochów! ↓",
    ladder: "Wszystkie szkodniki przepędzone — drabina w dół wysunęła się zza beczki!",
    phase2: "{boss} woła na pomoc mszyce-dworzanki!",
    phase3: "{boss} rozkłada skrzydełka! Gdy pokaże świecącą strzałkę, zaraz szarżuje. Odleć w bok!",
    away: "wraca na tron w zamkowej wieży",
    hint: "Stuknij szkodnika — Sówka atakuje. Strzałka stonki — zaraz szarża, odleć w bok! Gruz, beczka, kufer — kilof. Drabina w dół — dalej.",
  }),
  neonowo: Object.freeze({
    go: "Zjeżdżam do Neonowa! ↓",
    ladder: "Wszyscy przegonieni — drabina w dół wysunęła się zza kartonu!",
    phase2: "{boss} woła na pomoc ciasteczka. Nie akceptuj!",
    phase3: "{boss} się przegrzewa! Gdy pokaże świecącą strzałkę, zaraz ruszy na kółkach. Odleć w bok!",
    away: "wypada z gniazdka",
    hint: "Stuknij przeciwnika — Sówka atakuje. Strzałka odkurzacza — zaraz ruszy, odleć w bok! Karton, kable — kilof. Drabina w dół — dalej.",
  }),
});

/** Zdrowie przeciwnika `kind` na poziomie `level` (Tryb Przytulny — boss ma mniej; Neonowo — boss × `PLACE_BOSS.hp`). */
export function foeHp(kind, level, { cozy = false, place = "kopalnia" } = {}) {
  if (kind === "boss") {
    const share = PLACE_BOSS[place]?.hp || 1;
    const hp = Math.round(BOSS.hp * share * (1 + FOE_GROWTH * Math.max(0, level - BOSS.every)));
    return cozy ? Math.round(hp * 0.75) : hp;
  }
  const base = FOES[kind]?.hp ?? 1;
  return Math.max(1, Math.round(base * (1 + FOE_GROWTH * Math.max(0, level - 1))));
}

/** Obrażenia przeciwnika `kind` na poziomie `level` w połówkach serduszka (Tryb Przytulny — mniej, najmniej ½). */
export function foeDamage(kind, level, { cozy = false } = {}) {
  const base = kind === "boss" ? BOSS.damage : (FOES[kind]?.damage ?? 0);
  if (!base) return 0;
  const damage = base + Math.floor(Math.max(1, level) / DAMAGE_STEP);
  return cozy ? Math.max(1, Math.floor(damage / 2)) : damage;
}

/** Czy klasa `cls` może założyć rzecz `id` (broń, strój, amulet; mikstury — każda klasa). */
export function canUse(cls, id) {
  if (POTIONS[id]) return CLASS_IDS.includes(cls);
  return Boolean(GEAR[id]?.classes.includes(cls));
}

/** Nazwa klasy, dla której jest rzecz — do dopisku „Tylko dla …” w Skrzyni górniczej. */
export function onlyFor(id) {
  const classes = GEAR[id]?.classes || [];
  if (!classes.length || classes.length === CLASS_IDS.length) return null;
  const names = {
    wojowniczka: "Wojowniczki",
    czarodziejka: "Czarodziejki",
    poszukiwaczka: "Poszukiwaczki",
    astronautka: "Sowy-Astronautki",
    piratka: "Sowy-Piratki",
    ogrodniczka: "Sowy-Ogrodniczki-Ninja",
    postapo: "Sowy z Pustkowia",
  };
  return `Tylko dla ${classes.map((cls) => names[cls]).join(" i ")}`;
}
