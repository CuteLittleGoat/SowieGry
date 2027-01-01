// SowiePlatform — pierwszy skrypt każdej strony SowieGry (klasyczny, nie moduł ES; ładowany przed
// shared/sowie-cloud.js). Udostępnia `window.SowiePlatform`: rejestr gier (GAME_REGISTRY — karty w menu i Dziupli,
// rozpoznanie bieżącej gry po folderze strony, rodzaj zapisu „arcade” / „idle”), stroje Sówki (COSMETICS) i wartości
// domyślne profilu (ustawienia, misje, liczniki), z których SowieCloud buduje nowy profil. Mówi też, czy gracz ma już
// nagrodę eventu (hasPrize) i czy gra jest odkryta (gameUnlocked). Do testów obsługuje też
// parametry adresu: ?seed= (powtarzalne Math.random) i ?testNow= (przesunięty zegar Date.now).
(() => {
  "use strict";

  // Rejestr gier. Identyfikatory (id) są stałe — są wpisane w opublikowane reguły Firestore.
  // kind: "arcade" (rozgrywki z wynikiem) albo "idle" (pełny stan gry); dailyMetric: wartość rekordu wyzwania dnia;
  // rebuilt: gra przebudowana (karta w menu ma znaczek „Nowe!”);
  // preview: nowa wersja gry w osobnym folderze przed podmianą (Analiza 3, „Podgląd przed podmianą”);
  // modes: tryby gry z osobnymi rekordami (pierwszy — domyślny, rekordy pod samym poziomem; SowieCloud.recordKey);
  // nagroda: gra do zdobycia w evencie — do tej chwili nie ma jej na kartach, w Rekordach, instrukcjach ani zadaniach.
  const GAME_REGISTRY = Object.freeze([
    // Sowia Ucieczka (E4) zastąpiła SowaRunner: ten sam identyfikator i te same rekordy (stary adres usunięty w 9.5).
    {
      id: "runner",
      name: "Sowia Ucieczka",
      path: "SowiaUcieczka/",
      kind: "arcade",
      dailyMetric: "distance",
      rebuilt: true,
    },
    // Sowa w Chmurach (E6) zastąpiła SowaJumper: ten sam identyfikator i te same rekordy (stary adres usunięty w 9.5).
    {
      id: "jumper",
      name: "Sowa w Chmurach",
      path: "SowaWChmurach/",
      kind: "arcade",
      dailyMetric: "height",
      rebuilt: true,
    },
    // Sowie Tory (E5) zastąpiły Sowa3: ten sam identyfikator i te same rekordy (stary adres usunięty w 9.5).
    {
      id: "sowa3",
      name: "Sowie Tory",
      path: "SowieTory/",
      kind: "arcade",
      dailyMetric: "score",
      rebuilt: true,
      // Kampania i tryb Nieskończony (po kampanii) mają osobne rekordy i top 10.
      modes: Object.freeze([
        Object.freeze({ id: "kampania", label: "Kampania" }),
        Object.freeze({ id: "nieskonczony", label: "Nieskończony" }),
      ]),
    },
    // Nowa odsłona Sowich Ogrodów (E7) zastąpiła dawną grę w tym samym folderze (adres podglądu nowa.html usunięty w 9.5).
    {
      id: "ogrody",
      name: "Sowie Ogrody",
      path: "SowieOgrody/",
      kind: "idle",
      saveVersion: 3,
      rebuilt: true,
    },
    // Łącz i Hoduj (E8) zastąpiła Sowią Szklarnię: ten sam identyfikator i dokument gry (stary adres usunięty w 9.5).
    {
      id: "szklarnia",
      name: "Łącz i Hoduj",
      path: "LaczIHoduj/",
      kind: "idle",
      saveVersion: 2,
      rebuilt: true,
    },
    // Sowie Trójki (Analiza 5): gra logiczna „match 3” z Sówką — od M5 (2026-11-23, reguły z „trojki” opublikowane)
    // w menu i z zapisem postępu (stan w polu `state` dokumentu gry, jak w grach idle).
    {
      id: "trojki",
      name: "Sowie Trójki",
      path: "SowieTrojki/",
      kind: "idle",
      saveVersion: 1,
      rebuilt: true,
    },
    // Sowia Farma (Analiza 8, etap F9): przytulna farma Sówki — od F9a w menu, Rekordach i Akademii (podsumowanie
    // w profilu `records.farma`); sam stan farmy w dokumencie gry `farma` od F9b (po publikacji reguł z „farma”).
    {
      id: "farma",
      name: "Sowia Farma",
      path: "SowiaFarma/",
      kind: "idle",
      saveVersion: 1,
      rebuilt: true,
      // Bez wersji demo — decyzja właściciela z 2026-12-15: „Farmy nie będzie w demo.” (wcześniej, 2026-12-01:
      // „na samym końcu”). Menu demo pomija gry z `demo: false`.
      demo: false,
    },
    // Sowi Pupil (Analiza 17): opieka nad zwierzątkiem, które rośnie. Przed Sowimi Fiolkami, żeby numery przystanków nie
    // zdradzały, że jest jeszcze jedna gra do zdobycia.
    {
      id: "pupil",
      name: "Sowi Pupil",
      path: "SowiPupil/",
      kind: "idle",
      saveVersion: 1,
      rebuilt: true,
      // Bez wersji demo — decyzja właściciela z 2026-12-29.
      demo: false,
    },
    // Sowie Fiolki (Analiza 16): przelewanie kolorowych eliksirów — nagroda za event Sowa Alchemik (SowieEventy/).
    {
      id: "fiolki",
      name: "Sowie Fiolki",
      path: "SowieFiolki/",
      kind: "idle",
      saveVersion: 1,
      rebuilt: true,
      // W wersji demo otwarte od razu, bez nagrody (decyzja właściciela z 2027-01-01).
      nagroda: "gra:fiolki",
    },
  ]);

  // Nagrody eventów są w profilu na zawsze: `eventy.nagrody["gra:fiolki"]` = czas zdobycia (SowieEventy/silnik/stan.js).
  const hasPrize = (profile, prize) => Boolean(profile?.eventy?.nagrody?.[prize]);

  // Czy gracz ma tę grę: zwykłą — zawsze, grę do zdobycia (`nagroda`) — dopiero z nagrodą w profilu.
  const gameUnlocked = (game, profile) => !game?.nagroda || hasPrize(profile, game.nagroda);

  // Stroje i dodatki Sówki: klucz zapisu → nazwa (od zadania 6.12 I5 bez nieużywanych emoji; ikonki rysuje
  // shared/dziupla/butik-icons.js — `shopIcon("outfit:<klucz>")`). Klucze są stałe (profil `cosmetics.unlocked`);
  // profil zachowuje tylko klucze z tej listy (normalizeProfile w sowie-cloud.js).
  const COSMETICS = Object.freeze({
    none: { label: "Bez dodatku" },
    bow: { label: "Kokardka" },
    glasses: { label: "Okulary" },
    flowerCrown: { label: "Wianek" },
    gardenerHat: { label: "Kapelusz ogrodnika" },
    cap: { label: "Czapka z daszkiem" },
    scarf: { label: "Szalik" },
    backpack: { label: "Plecak" },
    bubbleTrail: { label: "Ślad bąbelków" },
    // Nowe stroje z Sowiego Butiku (E9c) — tylko za piórka.
    crown: { label: "Korona" },
    bowTie: { label: "Muszka" },
    headphones: { label: "Słuchawki" },
    beanie: { label: "Czapka z pomponem" },
  });

  // Ustawienia nowego profilu (muzyka, efekty dźwiękowe, komentarze Sówki, ograniczone efekty).
  const DEFAULT_SETTINGS = Object.freeze({
    music: true,
    sfx: true,
    quips: true,
    reducedEffects: false,
  });

  // Misje strojów (zakładka „Sówka” w menu, shared/meta/missions.js): postęp, cel i strój w nagrodę.
  const DEFAULT_MISSIONS = Object.freeze({
    leaves20: { progress: 0, target: 20, done: false, reward: "glasses" },
    extraLife: { progress: 0, target: 1, done: false, reward: "flowerCrown" },
    nearMiss3: { progress: 0, target: 3, done: false, reward: "scarf" },
    chaosFinish: { progress: 0, target: 1, done: false, reward: "gardenerHat" },
    combo4: { progress: 0, target: 1, done: false, reward: "bubbleTrail" },
    runner1000: { progress: 0, target: 1000, done: false, reward: "cap" },
    jumper250: { progress: 0, target: 250, done: false, reward: "backpack" },
  });

  // Liczniki ogólne profilu. Rekordy gier są w profil.records (SowieCloud).
  const DEFAULT_STATS = Object.freeze({
    leaves: 0,
    nearMisses: 0,
    extraLives: 0,
    finishes: 0,
    maxCombo: 1,
  });

  // Skrót FNV-1a tekstu ziarna → 32-bitowa liczba różna od zera (stan początkowy generatora).
  function hashSeed(value) {
    let hash = 2166136261;
    for (const character of String(value)) {
      hash ^= character.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0 || 1;
  }

  // Generator xorshift32 z ziarnem — ten sam algorytm co createRng w shared/engine/rng.js (wyzwanie dnia i ?seed=
  // dają ten sam układ na stronie i w module silnika).
  function createRng(seed) {
    let state = hashSeed(seed);
    return () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  }

  // Tryb testów: ?seed= podmienia Math.random na generator z ziarnem, ?testNow= ustawia zegar Date.now na podaną
  // chwilę (milisekundy) i dalej odmierza go od wejścia na stronę.
  const params = new URLSearchParams(location.search);
  const seed = params.get("seed");
  const seededRandom = seed ? createRng(seed) : null;
  const testNow = Number(params.get("testNow"));
  if (seededRandom) Math.random = seededRandom;
  if (Number.isFinite(testNow) && testNow > 0) {
    const startedAt = performance.now();
    Date.now = () => Math.floor(testNow + performance.now() - startedAt);
  }

  const platform = Object.freeze({
    GAME_REGISTRY,
    hasPrize,
    gameUnlocked,
    COSMETICS,
    DEFAULT_SETTINGS,
    DEFAULT_MISSIONS,
    DEFAULT_STATS,
  });

  window.SowiePlatform = platform;
})();
