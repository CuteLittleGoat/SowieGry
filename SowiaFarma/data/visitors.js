// Sowia Farma — wędrowni goście Sowiogrodu (etap 3, P5; Analiza 9, rozdz. 10.7, decyzja 7): Kret Wiesław, Borsuk
// Bazyli (pszczelarz), Sowa-podróżniczka Aurora, Świerszcz Fryderyk (grajek) i Sroka Gabrysia (handlarka ozdób).
// Goście nie mieszkają w Sowiogrodzie: co 3–5 dni na Plac wędrowców (między Kuźnią a portem — data/town.js)
// przyjeżdża jeden gość i zostaje 2 dni, nigdy w festyn. Kalendarz wizyt liczy się z ziarnem zapisu (sim/visitors.js)
// — ten sam na dwóch telefonach.
//
// Przyjaźń z gośćmi jest taka sama jak z mieszkańcami (płatki i kwiatki, rozmowa i prezent raz dziennie — tylko gdy
// gość jest w mieście, ulubione / lubiane / nielubiane), ale bez urodzin i **bez spadku** (goście bywają rzadko).
// Wpisy mają ten sam kształt co katalog przyjaciół (data/friends.js — `FRIENDS` zawiera też gości, `visitor: true`).
// Identyfikatory gości są w zapisie (`state.friends`) — nigdy się nie zmieniają.
//
// Nagrody za progi (rozdz. 10.7): 2 — list z prezentem (od P5a), 4 — zniżka na kramie gościa, 6 — gość odkłada dla
// Sówki wyjątkową ozdobę, 8 — przyjeżdża częściej, 10 — wyjątkowa ozdoba tylko dla przyjaciół. Nagrody, których
// jeszcze nie ma w grze, czekają „z zaległością” (sim/friends.js, `rewardsDue`) — nic nie przepada.

// Ile dni gość zostaje w Sowiogrodzie.
export const VISITOR_STAY = 2;
// Co ile dni przyjeżdża następny gość (od pierwszego dnia poprzedniej wizyty; zawsze co najmniej dzień przerwy).
export const VISITOR_GAP = Object.freeze({ min: 3, max: 5 });
// Pierwszy gość przyjeżdża w dniu VISITORS_FROM + 0…2 (Sówka zdąży poznać Sowiogród).
export const VISITORS_FROM = 3;
// Częstsze wizyty (P5c-1, nagroda za 8 kwiatków): gość „na dodatek” wpada na 1 dzień w przerwę, która ma co najmniej
// `gap` wolnych dni (sim/visitors.js, `extraVisits`).
export const VISITOR_EXTRA = Object.freeze({ gap: 3 });

/** Nagrody gościa za progi 2 / 4 / 6 / 8 / 10 kwiatków (`items` — prezent w liście, `unique` — ozdoba za 10). */
const visitorRewards = (items, unique) =>
  Object.freeze({
    2: Object.freeze({ kind: "list", items: Object.freeze(items) }),
    4: Object.freeze({ kind: "znizka-kram", percent: 10 }),
    6: Object.freeze({ kind: "odklada" }),
    8: Object.freeze({ kind: "czesciej" }),
    10: Object.freeze({ kind: "wyjatkowa", unique }),
  });

/**
 * Goście. Pola jak w katalogu przyjaciół (data/friends.js) i dodatkowo: `visitor: true`, `kram` — wóz gościa na Placu
 * wędrowców (`name` — nazwa w oknie, `color` — kolor daszka, `sign` — napis na szyldzie). `birthday: null` — goście
 * nie obchodzą urodzin w Sowiogrodzie.
 */
export const VISITORS = Object.freeze({
  wieslaw: Object.freeze({
    name: "Kret Wiesław",
    short: "Wiesław",
    species: "kret",
    visitor: true,
    shop: null,
    place: "Plac wędrowców",
    birthday: null,
    kram: Object.freeze({ name: "Wózek Kreta Wiesława", color: "#8f88a3", sign: "Wiesław" }),
    loved: Object.freeze(["plon:ziemniak", "plon:marchew", "grzyb:prawdziwek", "danie:grzybowaZapiekanka"]),
    liked: Object.freeze(["kategoria:warzywo", "grzyb:*", "ruda:*"]),
    disliked: Object.freeze(["kategoria:kwiat"]),
    hints: Object.freeze([
      "Pod ziemią najbardziej tęsknię za ziemniakami. Pieczone, gotowane — wszystko jedno!",
      "Marchewki rosną mi czasem prosto nad głową. Aż kusi, żeby skubnąć…",
      "W lesie przy kopalni rośnie prawdziwek. Dla kreta nie ma lepszego przysmaku!",
    ]),
    lines: Object.freeze({
      loved: "Ojej, ojej! Moje ulubione! Okularki mi zaparowały ze wzruszenia!",
      liked: "Smakowite! Dziękuję, Sówko.",
      neutral: "Dziękuję! Schowam to na wózku.",
      disliked: "Kwiaty? Pyłek łaskocze mnie w nosek… a-psik!",
    }),
    rewards: visitorRewards({ "ruda:miedz": 3 }, "wieslaw-wozek"),
  }),
  bazyli: Object.freeze({
    name: "Borsuk Bazyli",
    short: "Bazyli",
    species: "borsuk",
    visitor: true,
    shop: null,
    place: "Plac wędrowców",
    birthday: null,
    kram: Object.freeze({ name: "Kram Pszczelarza Bazylego", color: "#f4c542", sign: "Bazyli" }),
    loved: Object.freeze(["plon:lawenda", "plon:wrzos", "plon:slonecznik", "pylek:zloty", "danie:miodownik"]),
    liked: Object.freeze(["kategoria:kwiat", "kategoria:owoc"]),
    disliked: Object.freeze(["plon:czosnek"]),
    hints: Object.freeze([
      "Moje pszczoły szaleją za lawendą. Fioletowe grządki to dla nich raj!",
      "Jesienią pszczoły szukają wrzosu — wrzosowy miód jest najciemniejszy.",
      "Podobno w kopalni świeci złoty pyłek… Moje pszczoły zrobiłyby z niego złoty miód!",
    ]),
    lines: Object.freeze({
      loved: "Bzzz! Cudowne! Pszczoły w kapeluszu tańczą z radości!",
      liked: "Słodko! Dziękuję, Sówko.",
      neutral: "Dziękuję! Pszczoły już ciekawie zaglądają.",
      disliked: "Czosnek? Pszczoły uciekły mi z kapelusza!",
    }),
    rewards: visitorRewards({ "nasiona:lawenda": 3 }, "bazyli-ul"),
  }),
  aurora: Object.freeze({
    name: "Sowa-podróżniczka Aurora",
    short: "Aurora",
    species: "sniezna",
    visitor: true,
    shop: null,
    place: "Plac wędrowców",
    birthday: null,
    kram: Object.freeze({ name: "Kram Sowy-podróżniczki Aurory", color: "#4d9de0", sign: "Aurora" }),
    loved: Object.freeze([
      "plon:ananas",
      "plon:pitaja",
      "krysztal:ksiezycowy",
      "plon:ciemiernik",
      "danie:curryZDalekichStron",
    ]),
    liked: Object.freeze(["kategoria:egzotyczna", "krysztal:*", "ziele:szarotka"]),
    disliked: Object.freeze(["plon:chili"]),
    hints: Object.freeze([
      "W dalekich krajach jadłam ananasa prosto z grządki. Ach, co za smak!",
      "Pitaja to smoczy owoc z gorących krajów — różowy jak zachód słońca.",
      "Najpiękniejszy kryształ widziałam w kopalni — srebrny jak księżyc.",
      "Zimą kwitnie ciemiernik — biały jak moje piórka.",
    ]),
    lines: Object.freeze({
      loved: "Ach! To jak pamiątka z najpiękniejszej podróży!",
      liked: "Jak egzotycznie! Dziękuję, Sówko.",
      neutral: "Dziękuję! Jakoś zmieszczę to w torbie.",
      disliked: "Chili? Za gorące dla śnieżnej sowy — uff!",
    }),
    rewards: visitorRewards({ "nasiona:pitaja": 2 }, "aurora-balon"),
  }),
  fryderyk: Object.freeze({
    name: "Świerszcz Fryderyk",
    short: "Fryderyk",
    species: "swierszcz",
    visitor: true,
    shop: null,
    place: "Plac wędrowców",
    birthday: null,
    kram: Object.freeze({ name: "Scenka Świerszcza Fryderyka", color: "#3fae6a", sign: "Fryderyk" }),
    loved: Object.freeze(["plon:groszek", "plon:mak", "plon:cukinia", "danie:pralinkiKakaowe"]),
    liked: Object.freeze(["kategoria:warzywo", "miejsce:ogrod", "las:*"]),
    disliked: Object.freeze(["ruda:*"]),
    hints: Object.freeze([
      "Groszek w strączku stuka jak bębenek — to muzyka dla moich uszu!",
      "Latem gram serenady przy makach. Czerwone płatki tańczą do taktu.",
      "Z cukinii wyszedłby piękny zielony kontrabas… ale chyba wolę ją zjeść!",
    ]),
    lines: Object.freeze({
      loved: "Cyk-cyk! Zagram Ci za to najpiękniejszą melodię!",
      liked: "Pięknie! Dziękuję, Sówko.",
      neutral: "Dziękuję! Położę to obok futerału.",
      disliked: "Kamień? Za ciężki — nie zmieszczę go do futerału!",
    }),
    rewards: visitorRewards({ "nawoz:zloty": 1 }, "fryderyk-pozytywka"),
  }),
  gabrysia: Object.freeze({
    name: "Sroka Gabrysia",
    short: "Gabrysia",
    species: "sroka",
    visitor: true,
    shop: null,
    place: "Plac wędrowców",
    birthday: null,
    kram: Object.freeze({ name: "Kram Sroki Gabrysi", color: "#9b6ddb", sign: "Gabrysia" }),
    loved: Object.freeze([
      "krysztal:rozowy",
      "krysztal:blekitny",
      "zamek:moneta",
      "ruda:zloto",
      "danie:kandyzowanaZurawina",
    ]),
    liked: Object.freeze(["krysztal:*", "ruda:*", "zamek:*"]),
    disliked: Object.freeze(["grzyb:*"]),
    hints: Object.freeze([
      "Różowy kryształ błyszczy jak poranek. Mam do niego słabość!",
      "Niebieskie kryształy… ach, jak niebo w słoneczny dzień.",
      "Słyszałam, że w zamku pod kopalnią leżą stare monety. Błyszczą?",
      "Złoto! Nic tak pięknie nie błyszczy jak złoto.",
    ]),
    lines: Object.freeze({
      loved: "Błyszczy! Błyszczy! To najpiękniejszy skarb w mojej kolekcji!",
      liked: "Ładne! Dziękuję, Sówko.",
      neutral: "Dziękuję! Położę to w gniazdku.",
      disliked: "Grzyb? Nie błyszczy ani troszkę…",
    }),
    rewards: visitorRewards({ "krysztal:rozowy": 2 }, "gabrysia-gniazdo"),
  }),
});
export const VISITOR_IDS = Object.freeze(Object.keys(VISITORS));
// Imiona gości w dopełniaczu („List od Bazylego”, „Prezent dla Gabrysi”).
export const VISITOR_GENITIVE = Object.freeze({
  wieslaw: "Wiesława",
  bazyli: "Bazylego",
  aurora: "Aurory",
  fryderyk: "Fryderyka",
  gabrysia: "Gabrysi",
});
// Opisy nagród gości do księgi „Przyjaciele” (rodzaje spoza mieszkańców) i wyjątkowe ozdoby za 10 kwiatków.
export const VISITOR_REWARD_TEXT = Object.freeze({
  "znizka-kram": "Zniżka 10% na kramie",
  odklada: "Odkłada dla Ciebie wyjątkową ozdobę",
  czesciej: "Przyjeżdża do Sowiogrodu częściej",
});
export const VISITOR_UNIQUE_REWARDS = Object.freeze({
  "wieslaw-wozek": "Wózek Kreta z kryształami",
  "bazyli-ul": "Złoty ul-domek z pszczołami",
  "aurora-balon": "Balon podróżniczki nad farmą",
  "fryderyk-pozytywka": "Pozytywka z tańczącą sówką",
  "gabrysia-gniazdo": "Błyszczące gniazdo sroki",
});

// Kramy gości (etap P5b-1; sim/kram.js). Towar losuje się z ziarnem wizyty — w każdej wizycie trochę inny. `greeting`
// — dymek gościa w oknie kramu.
// - `rudy` (Wiesław): `pick` pozycji z `goods` ({ key, price, stock }) — rudy do Kuźni i kryształy, po `stock` sztuk
//   na wizytę; ceny ok. 2× wartość z próśb przyjaciół (data/friends.js, REQUEST_VALUE), drożej niż u Flory.
// - `miod` (Bazyli): miód (`honey`, zawsze) i `pick` torebek nasion kwiatów miododajnych tej pory roku (`seeds`) po
//   cenie z Koziego Sklepiku, `stock` torebek każdej — także kwiatów, których Kozi Sklepik jeszcze nie sprzedaje.
// - `nasiona` (Aurora): `pick` nasion roślin szklarni (`plants`) — najpierw tych, których Kozi Sklepik jeszcze nie ma;
//   cena × `markup` (w pełnych piątkach), `stock` torebek każdej; od etapu R6 (Analiza 12) do tego `magicPick` torebek
//   nasion roślin niezwykłych i fantazyjnych (`magic`) — też najpierw tych, których sklepy jeszcze nie mają.
// - `koncert` (Fryderyk): raz na wizytę za `price` Dziupaków najwyżej `tiles` rosnących roślin pola i ogrodu dostaje
//   „muzykę” (+1 dzień wzrostu najbliższej podlanej nocy).
// - `skup` (Gabrysia): kupuje rzeczy rodzajów `kinds` z plecaka za cenę Flory / targu × `markup` (w górę); od P5b-2
//   ma też co wizytę `decorPick` ozdób innych gości („ozdoby na zmianę”).
// Ozdoby wędrownych kupców (P5b-2) są w katalogu ozdób (data/items.js, `source: "wedrowiec"`, `visitor`, `kram`) —
// każdy gość sprzedaje swoje na kramie, obok towaru.
export const STALLS = Object.freeze({
  wieslaw: Object.freeze({
    kind: "rudy",
    greeting: "Ruda prosto spod ziemi i kryształy, które same mrugają! Bierz, póki są — dużo nie mam.",
    pick: 4,
    goods: Object.freeze([
      Object.freeze({ key: "ruda:miedz", price: 40, stock: 5 }),
      Object.freeze({ key: "ruda:srebro", price: 70, stock: 4 }),
      Object.freeze({ key: "ruda:zloto", price: 120, stock: 3 }),
      Object.freeze({ key: "krysztal:rozowy", price: 30, stock: 4 }),
      Object.freeze({ key: "krysztal:blekitny", price: 40, stock: 4 }),
      Object.freeze({ key: "krysztal:kozi", price: 70, stock: 3 }),
      Object.freeze({ key: "krysztal:ksiezycowy", price: 110, stock: 2 }),
    ]),
  }),
  bazyli: Object.freeze({
    kind: "miod",
    greeting: "Świeży miód od moich pszczół i nasiona kwiatów, które pszczoły kochają najbardziej. Bzzz!",
    honey: Object.freeze({ key: "miod", price: 70, stock: 5 }),
    pick: 2,
    stock: 10,
    seeds: Object.freeze([
      "tulipan",
      "zonkil",
      "mak",
      "chaber",
      "lawenda",
      "slonecznik",
      "dalia",
      "wrzos",
      "ciemiernik",
    ]),
  }),
  aurora: Object.freeze({
    kind: "nasiona",
    greeting:
      "Nasiona z dalekich krajów! W Sowiogrodzie jeszcze ich nie sprzedają — rosną w szklarni. A ta jedna torebka… to nasiona niezwykłe!",
    pick: 2,
    stock: 3,
    markup: 1.5,
    plants: Object.freeze(["ananas", "kawa", "kakao", "wanilia", "pitaja", "chili", "bazylia"]),
    magicPick: 1,
    magic: Object.freeze([
      "swietlikowyDzwonek",
      "gwiezdnaFasola",
      "sowiPuchowiec",
      "teczowaMarchew",
      "ksiezycowaDynia",
      "szronowaRoza",
      "chmurkowiec",
      "lampionowiec",
      "kozirozek",
      "sowieOczka",
      "humbaczaTykwa",
      "liliaHumbaczka",
    ]),
  }),
  fryderyk: Object.freeze({
    kind: "koncert",
    greeting: "Zagram Twoim roślinom koncert! Przy muzyce rosną szybciej — sprawdzone, cyk-cyk!",
    name: "Koncert na polu",
    price: 120,
    tiles: 8,
  }),
  gabrysia: Object.freeze({
    kind: "skup",
    greeting:
      "Masz coś błyszczącego? Kryształy i zamkowe skarby kupię drożej niż ktokolwiek w Sowiogrodzie! A ozdoby mam co wizytę inne.",
    kinds: Object.freeze(["krysztal", "zamek"]),
    markup: 1.5,
    decorPick: 2,
  }),
});
