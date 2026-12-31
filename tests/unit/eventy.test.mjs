// Testy jednostkowe Sowich Eventów (Analiza 15): dane eventu, edycje i powtarzanie, liczniki od startu edycji, ulga po
// nieudanych biegach, nagroda na zawsze, sterowanie z panelu admina (`cloud.eventy`) i strona gry (`createTropy`).
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import fs from "node:fs";
import { EVENTY, eventById } from "../../SowieEventy/rejestr.js";
import { scenyEventu } from "../../SowieEventy/sceny.js";
import { akcjeEventow, eventyHtml } from "../../SowieEventy/silnik/panel.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import {
  brakujaceNagrody,
  czasNagrody,
  czyPowtorka,
  dopiszNagrode,
  dopiszProbe,
  dopiszWskazowke,
  dzialajacyEvent,
  ileRozwiazanych,
  moznaWlaczyc,
  postepEdycji,
  postepZbioru,
  progBiegu,
  przelicz,
  przyjmij,
  rozwiaz,
  stanSprawy,
} from "../../SowieEventy/silnik/stan.js";

const require = createRequire(import.meta.url);
const {
  MemoryBackend,
  createCloud,
  normalizeEvents,
  lastEventEdition,
  DEVICE_KEY,
  GAME_IDS,
  PATHS,
} = require("../../shared/sowie-cloud.js");

const NOIR = eventById("noir");
const wskazowka = (id) => NOIR.wskazowki.find((entry) => entry.id === id);
const tick = () => new Promise((resolve) => setImmediate(resolve));

// Chmura na wspólnej bazie w pamięci (kilka „telefonów” i panel admina na jednym `backend`).
async function phone(backend = new MemoryBackend(), { admin = false, mode = "firestore", ...rest } = {}) {
  const items = new Map([[DEVICE_KEY, JSON.stringify({ unlocked: true, admin, deviceId: `d-${Math.random()}` })]]);
  const cloud = createCloud({
    platform: {
      GAME_REGISTRY: GAME_IDS.map((id) => ({ id })),
      COSMETICS: { none: {}, bow: {} },
      DEFAULT_SETTINGS: {},
      DEFAULT_MISSIONS: {},
      DEFAULT_STATS: {},
    },
    storage: {
      getItem: (key) => items.get(key) ?? null,
      setItem: (key, value) => items.set(key, value),
      removeItem: (key) => items.delete(key),
    },
    connect: async () => backend,
    logError: (...args) => {
      throw new Error(args.map(String).join(" "));
    },
    ...rest,
  });
  await cloud.ready;
  return { ...cloud, mode: () => mode };
}

// Gotowy wariant eventu niepotrzebny: poza prawdziwą bazą niegotowy event też działa (`mode: "memory"`).
const TEST = { mode: "memory" };

test("dane eventu Noir: 7 wskazówek, po jednej w każdej grze, progi i teksty", () => {
  assert.equal(EVENTY.length, new Set(EVENTY.map((event) => event.id)).size);
  assert.deepEqual(
    NOIR.wskazowki.map((entry) => entry.gra).sort(),
    GAME_IDS.filter((id) => !["fiolki", "pupil"].includes(id)).sort(),
  );
  assert.equal(new Set(NOIR.wskazowki.map((entry) => entry.id)).size, 7);
  for (const entry of NOIR.wskazowki) {
    for (const field of ["tytul", "tresc", "podpowiedz"]) assert.ok(entry[field].length > 5, `${entry.id}: ${field}`);
    if (entry.typ === "bieg") {
      assert.ok(entry.co > 0 && entry.ulga.min < entry.od && entry.przypomnienie, entry.id);
      // Pierwsza próba, która liczy się do ulgi, jest krótsza niż najniższy próg — ulga nie „przeskakuje” wskazówki.
      assert.ok(entry.ulga.odWyniku < entry.ulga.min, entry.id);
    } else {
      assert.equal(entry.typ, "licznik");
      assert.ok(entry.cel >= 2, entry.id);
    }
    // Teksty nie zdradzają winnego.
    assert.doesNotMatch(`${entry.tytul} ${entry.tresc} ${entry.podpowiedz}`, /kamerdyner/i);
  }
  assert.doesNotMatch(NOIR.znajdzka.svg, /<(text|image|style)/);
});

const PIECZATKI = {
  noir: "ROZWIĄZANE",
  alchemik: "ELIKSIR GOTOWY",
  czarodziej: "LISTY DORĘCZONE",
  cyberpunk: "TOSTER ODŁĄCZONY",
  postapo: "WSZYSTKO CZYSTE",
  sowiedzmin: "HU. ROZWIĄZANE",
  duszki: "STRYCH ŚWIECI",
  zombie: "POLE WYSPANE",
  mistrz: "MAMY TERMIN",
};

test("sceny: każdy event ma fabułę i rysunki do wszystkich zadań, a śledztwo — podejrzanych z jednym winnym", () => {
  for (const event of EVENTY) {
    const { fabula, grafiki } = scenyEventu(event.id);
    assert.deepEqual(Object.keys(grafiki.DOWODY).sort(), event.wskazowki.map((entry) => entry.id).sort());
    if (event.id === "noir") {
      assert.deepEqual(Object.keys(grafiki.PODEJRZANI).sort(), fabula.podejrzani.map((entry) => entry.id).sort());
      assert.equal(fabula.podejrzani.filter((entry) => entry.winny).length, 1);
      assert.ok(fabula.podejrzani.every((entry) => entry.winny || entry.odpowiedz));
    } else assert.equal(fabula.podejrzani, undefined);
    // Każda kwestia ma własny rysunek (nieznana nazwa sceny dałaby scenę zlecenia).
    for (const { scena, kto, tekst } of [...fabula.zlecenie, fabula.powrot, ...fabula.final]) {
      assert.ok(kto && tekst);
      assert.match(grafiki.scena(scena), /^<svg viewBox="0 0 320 168"/);
      if (scena !== "zlecenie") assert.ok(!grafiki.scena(scena).includes("NaN"));
    }
    for (const svg of [grafiki.oknoGoscia(), grafiki.portret(), grafiki.pieczatka(2)])
      assert.doesNotMatch(svg, /undefined|NaN/);
    assert.match(grafiki.pieczatka(2), new RegExp(`${PIECZATKI[event.id]} ×2`));
    assert.doesNotMatch(grafiki.pieczatka(1), /×/);
  }
  assert.equal(scenyEventu("constructor"), null);
});

test("gry nie wczytują fabuły ani dużych rysunków (tylko rejestr i silnik gry)", () => {
  for (const file of [
    "rejestr.js",
    ...EVENTY.map((event) => `${event.id}/event.js`),
    "silnik/gra.js",
    "silnik/stan.js",
    "silnik/znajdzka.js",
  ])
    assert.doesNotMatch(
      fs.readFileSync(`SowieEventy/${file}`, "utf8"),
      /from ".*(sceny|fabula|grafiki|dziupla|zbiory|final)\.js"/,
    );
});

test("karta w panelu admina: przyciski zależą od stanu, niegotowego eventu nie da się włączyć na prawdziwej bazie", async () => {
  const chmura = (eventy, mode, profil = {}) => ({
    mode: () => mode,
    profile: () => profil,
    eventy: {
      stan: () => ({ aktywny: null, edycje: {}, od: {}, ...eventy }),
      powtorz: async () => ({ ok: true, edycja: 2 }),
    },
  });
  const wiersz = (html, id = "noir") =>
    html.split("<li ").find((part) => part.includes(`data-event-wiersz="${id}"`)) || "";
  const akcje = (html, id) => [...wiersz(html, id).matchAll(/data-action="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(akcje(eventyHtml(chmura({}, "emulator"))), ["event-wlacz"]);
  assert.deepEqual(akcje(eventyHtml(chmura({ aktywny: "noir", edycje: { noir: 1 } }, "emulator"))), [
    "event-wylacz",
    "event-powtorz",
  ]);
  assert.deepEqual(akcje(eventyHtml(chmura({ edycje: { noir: 1 } }, "emulator"))), ["event-wlacz", "event-powtorz"]);
  // Naraz trwa jeden event (K23): przyciski drugiego są zablokowane, a zdanie mówi, co najpierw wyłączyć.
  const zablokowane = (html, id) => (wiersz(html, id).match(/<button[^>]* disabled>/g) || []).length;
  for (const [trwa, drugi, nazwa] of [
    ["noir", "alchemik", "Kto liże cukierki?"],
    ["alchemik", "noir", "Eliksir Dobrego Hu-hu"],
  ]) {
    const karta = eventyHtml(chmura({ aktywny: trwa, edycje: { noir: 1, alchemik: 1 } }, "emulator"));
    assert.deepEqual(akcje(karta, drugi), ["event-wlacz", "event-powtorz"]);
    assert.equal(zablokowane(karta, drugi), 2);
    assert.ok(wiersz(karta, drugi).includes(`data-event-blokada>Najpierw wyłącz „${nazwa}”.<`));
    assert.equal(zablokowane(karta, trwa), 0);
    assert.doesNotMatch(wiersz(karta, trwa), /data-event-blokada/);
  }
  assert.doesNotMatch(eventyHtml(chmura({ edycje: { noir: 1, alchemik: 1 } }, "emulator")), /disabled|blokada/);
  const produkcja = eventyHtml(chmura({}, "firestore"));
  if (NOIR.gotowy) assert.deepEqual(akcje(produkcja), ["event-wlacz"]);
  else {
    assert.deepEqual(akcje(produkcja), []);
    assert.match(produkcja, /w przygotowaniu/);
  }
  // Powtórka pyta dokładnie tak, jak chciał właściciel: wskazówki od zera, strój zostaje.
  let pytanie = null;
  const cloud = chmura({ aktywny: "noir", edycje: { noir: 1 } }, "emulator");
  akcjeEventow({ cloud, askConfirm: (options) => (pytanie = options) })["event-powtorz"]({
    dataset: { event: "noir" },
  });
  assert.equal(pytanie.text, "Gracz zacznie zbierać wskazówki od zera. Zdobyty strój zostaje. Na pewno?");
  const { result, success } = await pytanie.run();
  assert.equal(success(result), "„Kto liże cukierki?” zaczyna się od nowa (edycja 2).");
});

test("postęp edycji: uszkodzony albo brakujący zapis daje pusty postęp", () => {
  const empty = { start: 0, wskazowki: {}, liczniki: {}, proby: {}, wyniki: {}, stoly: {}, final: 0 };
  for (const profil of [
    undefined,
    null,
    {},
    { eventy: 5 },
    { eventy: { postep: [] } },
    { eventy: { postep: { noir: { e1: "x" } } } },
  ])
    assert.deepEqual(postepEdycji(profil, "noir", 1), empty);
});

test("„Powtórz od nowa”: nowa edycja zaczyna od zera, a strój i stara edycja zostają", () => {
  const profil = { inne: { pole: 1 } };
  przyjmij(profil, "noir", 1, 100);
  for (const entry of NOIR.wskazowki) dopiszWskazowke(profil, "noir", 1, entry.id, 200);
  assert.equal(stanSprawy(NOIR, profil, 1).komplet, true);
  rozwiaz(profil, NOIR, 1, 300);
  assert.equal(czasNagrody(profil, "skorka:noir"), 300);

  const nowa = stanSprawy(NOIR, profil, 2);
  assert.deepEqual([nowa.start, nowa.ile, nowa.final, nowa.wszystkie], [0, 0, 0, 7]);
  assert.equal(czasNagrody(profil, "skorka:noir"), 300);
  assert.equal(ileRozwiazanych(profil, "noir"), 1);

  // Druga wygrana: nagroda ma dalej pierwszy czas, licznik rozwiązań rośnie.
  przyjmij(profil, "noir", 2, 400);
  rozwiaz(profil, NOIR, 2, 500);
  assert.equal(czasNagrody(profil, "skorka:noir"), 300);
  assert.equal(ileRozwiazanych(profil, "noir"), 2);
  assert.equal(stanSprawy(NOIR, profil, 1).ile, 7);
  assert.deepEqual(profil.inne, { pole: 1 });
});

test("zapisy powtórzone nie zmieniają pierwszego czasu, a brakująca nagroda się dopisuje", () => {
  const profil = {};
  przyjmij(profil, "noir", 1, 100);
  przyjmij(profil, "noir", 1, 900);
  dopiszWskazowke(profil, "noir", 1, "papierek", 200);
  dopiszWskazowke(profil, "noir", 1, "papierek", 900);
  assert.equal(postepEdycji(profil, "noir", 1).start, 100);
  assert.equal(postepEdycji(profil, "noir", 1).wskazowki.papierek, 200);
  dopiszNagrode(profil, NOIR, 950);
  dopiszNagrode(profil, NOIR, 990);
  assert.equal(czasNagrody(profil, "skorka:noir"), 950);
});

test("event z kilkoma nagrodami: dopisuje brakujące, a powtórka jest dopiero wtedy, gdy gracz miał wszystkie", () => {
  const event = { id: "proba", nagrody: ["gra:proba", "skorka:proba"], wskazowki: [] };
  const profil = {};
  rozwiaz(profil, event, 1, 1000);
  assert.deepEqual(profil.eventy.nagrody, { "gra:proba": 1000, "skorka:proba": 1000 });
  assert.equal(czyPowtorka(profil, event, 1000), false, "pierwsze rozwiązanie");
  assert.equal(czyPowtorka(profil, event, 2000), true);
  // Zapis przerwany w połowie: jednej nagrody brakuje.
  delete profil.eventy.nagrody["skorka:proba"];
  assert.deepEqual(brakujaceNagrody(profil, event), ["skorka:proba"]);
  assert.equal(czyPowtorka(profil, event, 2000), false);
  dopiszNagrode(profil, event, 3000);
  assert.deepEqual(profil.eventy.nagrody, { "gra:proba": 1000, "skorka:proba": 3000 });
  assert.deepEqual(brakujaceNagrody(profil, event), []);
});

test("zadanie „zbior”: postęp nie przekracza celu, zapisane zadanie jest pełne, zły licznik to zero", () => {
  const zadanie = { id: "zielona", typ: "zbior", cel: 12 };
  const stan = (liczniki, wskazowki = {}) => postepZbioru(zadanie, { liczniki, wskazowki });
  assert.deepEqual(stan({}), { zrobione: 0, cel: 12, gotowe: false });
  assert.deepEqual(stan({ zielona: { baza: 40, zrobione: 7 } }), { zrobione: 7, cel: 12, gotowe: false });
  assert.deepEqual(stan({ zielona: { baza: 40, zrobione: 30 } }), { zrobione: 12, cel: 12, gotowe: false });
  assert.deepEqual(stan({ zielona: "zepsute" }), { zrobione: 0, cel: 12, gotowe: false });
  assert.deepEqual(stan({ zielona: { zrobione: 3 } }, { zielona: 5 }), { zrobione: 12, cel: 12, gotowe: true });
});

test("licznik od startu edycji: liczy tylko nowe rzeczy i nigdy nie maleje", () => {
  let licznik = przelicz(undefined, 41);
  assert.deepEqual(licznik, { baza: 41, zrobione: 0 });
  licznik = przelicz(licznik, 42);
  assert.deepEqual(licznik, { baza: 41, zrobione: 1 });
  // „Zacznij od nowa” na Farmie: wartość wraca do zera, a zrobione zostaje i rośnie dalej.
  licznik = przelicz(licznik, 0);
  assert.equal(licznik.zrobione, 1);
  licznik = przelicz(licznik, 2);
  assert.equal(licznik.zrobione, 3);
  // Nowy gracz od zera po cofnięciu do zera.
  assert.equal(przelicz({ baza: 0, zrobione: 2 }, 0).zrobione, 2);
  assert.equal(przelicz(przelicz({ baza: 0, zrobione: 2 }, 0), 1).zrobione, 3);
  assert.deepEqual(przelicz({ baza: 5, zrobione: 1 }, 6), { baza: 5, zrobione: 1 });
});

test("ulga: próg spada po próbach, ale nie niżej niż do drugiej planszy", () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 9].map((proby) => progBiegu(wskazowka("papierek"), proby)),
    [2100, 1850, 1600, 1350, 1100, 1100],
  );
  assert.deepEqual(
    [0, 1, 2, 3].map((proby) => progBiegu(wskazowka("dziki"), proby)),
    [2800, 2200, 1600, 1600],
  );
  assert.deepEqual(
    [0, 1, 4, 9].map((proby) => progBiegu(wskazowka("rekawiczka"), proby)),
    [450, 375, 200, 200],
  );
  const profil = {};
  dopiszProbe(profil, "noir", 1, "papierek");
  dopiszProbe(profil, "noir", 1, "papierek");
  assert.equal(postepEdycji(profil, "noir", 1).proby.papierek, 2);
});

test("sterowanie z meta: złe wartości są pomijane, włączony może być tylko event z numerem edycji", () => {
  const nic = { aktywny: null, edycje: {}, od: {} };
  for (const raw of [null, 5, [], { aktywny: "noir" }, { aktywny: "constructor", edycje: {} }])
    assert.deepEqual(normalizeEvents(raw), nic);
  assert.deepEqual(normalizeEvents({ aktywny: "noir", edycje: { noir: 2, "Zły id": 3, zero: 0 }, od: { noir: 5 } }), {
    aktywny: "noir",
    edycje: { noir: 2 },
    od: { noir: 5 },
  });
  assert.equal(lastEventEdition({ eventy: { postep: { noir: { e1: {}, e12: {}, inne: {} } } } }, "noir"), 12);
  assert.equal(lastEventEdition({}, "noir"), 0);
});

test("panel admina: włącz, wyłącz, włącz (ta sama edycja), powtórz (nowa edycja); gracz widzi zmianę od razu", async () => {
  const backend = new MemoryBackend();
  const admin = await phone(backend, { admin: true });
  const player = await phone(backend);
  const seen = [];
  player.eventy.onZmiana((aktywny) => seen.push(aktywny));
  assert.equal(player.eventy.aktywny(), null);

  assert.deepEqual(await admin.eventy.wlacz("noir"), { ok: true, id: "noir", edycja: 1 });
  assert.deepEqual(player.eventy.aktywny(), { id: "noir", edycja: 1 });
  assert.equal((await admin.eventy.wylacz()).ok, true);
  assert.equal(player.eventy.aktywny(), null);
  assert.equal((await admin.eventy.wlacz("noir")).edycja, 1);
  assert.equal((await admin.eventy.powtorz("noir")).edycja, 2);
  // Odbiorca dostaje także ponowne włączenie z nowym czasem „od”.
  assert.deepEqual(seen.at(-1), { id: "noir", edycja: 2 });
  assert.ok(player.eventy.stan().od.noir > 0);

  // Inne pola meta zostają, a dokument zachowuje numer schematu (wymagany przez reguły).
  const meta = await backend.getDoc(PATHS.meta);
  assert.equal(meta.schemaVersion, 1);
  assert.deepEqual(meta.games, GAME_IDS);

  // Bez zalogowania do panelu i ze złym identyfikatorem — nic.
  assert.deepEqual(await player.eventy.powtorz("noir"), { ok: false, reason: "admin" });
  assert.deepEqual(await admin.eventy.wlacz("Zły id"), { ok: false, reason: "unknown" });
});

test("naraz trwa jeden event (K23): drugiego nie da się włączyć ani powtórzyć, dopóki pierwszy trwa", async () => {
  const backend = new MemoryBackend();
  const admin = await phone(backend, { admin: true });
  const odmowa = { ok: false, reason: "inny-event" };
  for (const [pierwszy, drugi] of [
    ["noir", "alchemik"],
    ["alchemik", "noir"],
  ]) {
    assert.equal((await admin.eventy.wlacz(pierwszy)).ok, true);
    const przed = await backend.getDoc(PATHS.meta);
    assert.deepEqual(await admin.eventy.wlacz(drugi), odmowa);
    assert.deepEqual(await admin.eventy.powtorz(drugi), odmowa);
    assert.deepEqual(await backend.getDoc(PATHS.meta), przed);
    assert.equal(admin.eventy.aktywny().id, pierwszy);
    // Ten, który trwa, można włączyć jeszcze raz (np. drugi panel) i powtórzyć.
    assert.equal((await admin.eventy.wlacz(pierwszy)).ok, true);
    assert.equal((await admin.eventy.powtorz(pierwszy)).ok, true);
    await admin.eventy.wylacz();
  }
  assert.equal(admin.eventy.aktywny(), null);
});

test("powtórka po przywróceniu starszej kopii: numer edycji jest nowy, nie wraca do rozegranej", async () => {
  const backend = new MemoryBackend();
  backend.docs.set(PATHS.meta, { schemaVersion: 1, eventy: { aktywny: "noir", edycje: { noir: 1 } } });
  backend.docs.set(PATHS.profile, { schemaVersion: 1, eventy: { postep: { noir: { e1: {}, e3: { start: 5 } } } } });
  const admin = await phone(backend, { admin: true });
  assert.equal((await admin.eventy.powtorz("noir")).edycja, 4);
});

test("event niegotowy: na prawdziwej bazie nie działa, w pamięci i na emulatorze tak", async () => {
  const backend = new MemoryBackend();
  await (await phone(backend, { admin: true })).eventy.wlacz("noir");
  const wPrzygotowaniu = { ...NOIR, gotowy: false };
  assert.equal(moznaWlaczyc(wPrzygotowaniu, { mode: () => "firestore" }), false);
  assert.equal(moznaWlaczyc(wPrzygotowaniu, { mode: () => "emulator" }), true);
  assert.equal(moznaWlaczyc({ ...NOIR, gotowy: true }, { mode: () => "firestore" }), true);
  assert.equal(dzialajacyEvent(await phone(backend, TEST)).edycja, 1);
  assert.equal(dzialajacyEvent({ eventy: { aktywny: () => ({ id: "nieznany", edycja: 1 }) } }), null);
  assert.equal(dzialajacyEvent({}), null);
  assert.equal(dzialajacyEvent(null), null);
});

// Atrapa komunikatów i dźwięku gry.
function game() {
  const shown = [];
  const sounds = [];
  return { shown, sounds, toasts: { show: (text) => shown.push(text) }, play: (name) => sounds.push(name) };
}

test("gra bez eventu, przed przyjęciem sprawy i po znalezieniu wskazówki działa jak zwykle", async () => {
  const backend = new MemoryBackend();
  const admin = await phone(backend, { admin: true });
  const cloud = await phone(backend, TEST);
  const runner = createTropy({ gameId: "runner", cloud, ...game() });
  assert.equal(runner.nowyBieg(), null);
  assert.equal(runner.zlapana(), null);
  assert.equal(runner.koniecBiegu(9000), null);
  assert.equal(runner.przypomnienie(), "");
  assert.equal(runner.rysunek(), null);
  // Włączony, ale gracz nie rozmawiał jeszcze z Sową Noir.
  await admin.eventy.wlacz("noir");
  assert.equal(runner.nowyBieg(), null);
  assert.equal(createTropy({ gameId: "trojki", cloud, ...game() }).licznik(50), false);
  assert.equal(cloud.profile().eventy, undefined);
  // Chmura ze starszej wersji strony (bez `eventy`) i brak chmury.
  assert.equal(createTropy({ gameId: "runner", cloud: { isReady: () => true, profile: () => ({}) } }).nowyBieg(), null);
  assert.equal(createTropy({ gameId: "runner", cloud: null }).nowyBieg(), null);
});

test("bieg: próg, zapis w chwili złapania, treść na ekran wyników, potem już nic", async () => {
  const backend = new MemoryBackend();
  await (await phone(backend, { admin: true })).eventy.wlacz("noir");
  const cloud = await phone(backend, TEST);
  cloud.updateProfile((profil) => przyjmij(profil, "noir", 1, 5));
  const ui = game();
  const runner = createTropy({ gameId: "runner", cloud, ...ui });
  assert.match(runner.przypomnienie(), /^Śledztwo: /);
  assert.deepEqual(runner.nowyBieg(), { od: 2100, co: 300 });
  // Bieg bez wskazówki — ulga dopiero od 500 m.
  assert.equal(runner.koniecBiegu(300), null);
  assert.equal(runner.nowyBieg().od, 2100);
  assert.equal(runner.koniecBiegu(700), null);
  assert.equal(runner.nowyBieg().od, 1850);

  assert.equal(runner.zlapana().id, "papierek");
  assert.equal(runner.zlapana(), null);
  await cloud.flush();
  assert.deepEqual(ui.shown, ["Wskazówka!"]);
  assert.deepEqual(ui.sounds, ["rekord"]);
  const saved = await backend.getDoc(PATHS.profile);
  assert.ok(saved.eventy.postep.noir.e1.wskazowki.papierek > 0);
  assert.match(runner.koniecBiegu(2150), /^Wskazówka! Papierek po krówce\. /);
  assert.equal(postepEdycji(cloud.profile(), "noir", 1).proby.papierek, 1);
  assert.equal(runner.nowyBieg(), null);
  assert.equal(runner.przypomnienie(), "");
});

test("bieg zaczęty przed „Powtórz” zapisuje wskazówkę w starej edycji; nowa zostaje pusta", async () => {
  const backend = new MemoryBackend();
  const admin = await phone(backend, { admin: true });
  await admin.eventy.wlacz("noir");
  const cloud = await phone(backend, TEST);
  cloud.updateProfile((profil) => przyjmij(profil, "noir", 1, 5));
  const jumper = createTropy({ gameId: "jumper", cloud, ...game() });
  assert.equal(jumper.nowyBieg().od, 450);
  await admin.eventy.powtorz("noir");
  jumper.zlapana();
  assert.equal(stanSprawy(NOIR, cloud.profile(), 1).ile, 1);
  assert.equal(stanSprawy(NOIR, cloud.profile(), 2).ile, 0);
});

test("licznik w grze: baza przy pierwszym wejściu, wskazówka po osiągnięciu celu, podniesienie raz", async () => {
  const backend = new MemoryBackend();
  await (await phone(backend, { admin: true })).eventy.wlacz("noir");
  const cloud = await phone(backend, TEST);
  cloud.updateProfile((profil) => przyjmij(profil, "noir", 1, 5));
  const ui = game();
  const trojki = createTropy({ gameId: "trojki", cloud, ...ui });
  let zmiany = 0;
  trojki.onZmiana(() => (zmiany += 1));
  assert.equal(trojki.nowyBieg(), null);
  assert.equal(trojki.licznik(41), false);
  assert.equal(trojki.licznik(41), false);
  assert.equal(trojki.podnies(), null);
  assert.equal(trojki.licznik(42), false);
  assert.equal(trojki.licznik(43), true);
  assert.equal(trojki.czeka(), true);
  assert.ok(zmiany >= 3);
  assert.equal(trojki.podnies().id, "truskawka");
  assert.equal(trojki.podnies(), null);
  assert.equal(trojki.czeka(), false);
  assert.equal(trojki.licznik(60), false);
  assert.equal(ui.shown.length, 1);
  assert.match(ui.shown[0], /^Wskazówka! Polizana truskawka\. /);
});

test("dwa telefony: wskazówki z obu się sumują; komplet woła do Dziupli", async () => {
  const backend = new MemoryBackend();
  await (await phone(backend, { admin: true })).eventy.wlacz("noir");
  const first = await phone(backend, TEST);
  first.updateProfile((profil) => przyjmij(profil, "noir", 1, 5));
  await first.flush();
  const second = await phone(backend, TEST);
  first.updateProfile((profil) => {
    for (const id of ["dziki", "rekawiczka", "siersc"]) dopiszWskazowke(profil, "noir", 1, id, 10);
  });
  second.updateProfile((profil) => {
    for (const id of ["mlask", "truskawka", "paragon"]) dopiszWskazowke(profil, "noir", 1, id, 11);
  });
  await Promise.all([first.flush(), second.flush()]);
  const third = await phone(backend, TEST);
  assert.equal(stanSprawy(NOIR, third.profile(), 1).ile, 6);
  const runner = createTropy({ gameId: "runner", cloud: third, ...game() });
  runner.nowyBieg();
  const result = runner.zlapana();
  assert.equal(result.komplet, true);
  assert.match(result.tekst, /Sowa Noir czeka w Dziupli\.$/);
});

test("podgląd bez bazy: „wskazowki” ustawia przyjętą sprawę i pierwsze dowody", async () => {
  const backend = new MemoryBackend();
  backend.docs.set(PATHS.meta, { schemaVersion: 1, eventy: { aktywny: "noir", edycje: { noir: 1 } } });
  const cloud = await phone(backend, { ...TEST, eventPreview: { id: "noir", wskazowki: 3 } });
  createTropy({ gameId: "runner", cloud, ...game() });
  await tick();
  const stan = stanSprawy(NOIR, cloud.profile(), 1);
  assert.ok(stan.start > 0);
  assert.equal(stan.ile, 3);
  const zwykla = await phone(backend, TEST);
  assert.equal(zwykla.eventy.podglad(), null);
});

test("Farma: kafelek z lupą na ulicy Sowiogrodu jest wolny, zajęty przez lupę i dostępny z boku", async () => {
  const { TOWN, townWithClue } = await import("../../SowiaFarma/data/town.js");
  const { spotAt, standTile, walkable } = await import("../../SowiaFarma/world/tilemap.js");
  const { defaultState } = await import("../../SowiaFarma/state.js");
  const state = defaultState("lupa");
  const zLupa = townWithClue();
  const extra = zLupa.objects.filter((object) => !TOWN.objects.includes(object));
  assert.deepEqual(
    extra.map((object) => object.kind),
    ["clue"],
  );
  const [{ x, y }] = extra;
  // Przez cały rok nikt tam nie stoi: ani mieszkańcy, ani kózki dnia, ani wędrowny gość.
  for (let day = 1; day <= 112; day += 1) {
    assert.equal(walkable(TOWN, { ...state, day }, x, y), true, `dzień ${day}`);
    assert.equal(spotAt(zLupa, { ...state, day }, x, y).object.kind, "clue");
  }
  const stand = standTile(zLupa, state, x, y);
  assert.equal(Math.max(Math.abs(stand.x - x), Math.abs(stand.y - y)), 1);
  // Inna nazwa rzeczy — ten sam kafelek; ta sama nazwa — ten sam obiekt ulicy (świat nie rysuje się od nowa).
  const skrzynka = townWithClue("Skrzynka");
  assert.equal(townWithClue("Skrzynka"), skrzynka);
  assert.deepEqual(
    skrzynka.objects
      .filter((object) => !TOWN.objects.includes(object))
      .map((object) => [object.name, object.x, object.y]),
    [["Skrzynka", x, y]],
  );
});
