// Sowie Fiolki — strona gry (Analiza 16, rozdz. 5, 6 i 8): Pracownia (poziomy, „Graj dalej”, „Własna mieszanka”),
// plansza ze stojakiem (render.js), cofanie bez limitu, podpowiedzi (solver.js), wygrana, samouczek z ręką, pauza,
// zapis w chmurze i haki testowe `window.SowieFiolki`.
//
// Gra jest nagrodą za event Sowa Alchemik: bez `profil.eventy.nagrody["gra:fiolki"]` strona pokazuje zamknięte drzwi.
// Podgląd bez bazy (`?cloud=memory`) otwiera ją od razu, nie zapisując niczego na stałe.
import { connectAudioSettings, createAudio } from "../shared/engine/audio.js";
import { createAtlas } from "../shared/engine/sprites.js";
import { guideFor } from "../shared/meta/guides-data.js";
import { EVENTS, progress } from "../shared/meta/progress.js";
import { linkSpecies } from "../shared/meta/shop.js";
import { createPauseMenu, createToasts, ICONS, openModal, renderGuide } from "../shared/ui/index.js";
import { SPRITES, SVG_BASE } from "../shared/world/catalog.js";
import { createTropy } from "../SowieEventy/silnik/gra.js";
import { isComplete, isSolved, legalMoves, pour, replay } from "./board.js";
import {
  CUSTOM_ID,
  GAME_ID,
  GAME_SOUNDS,
  LEVELS,
  LIMITS,
  MUSIC,
  PRIZE_ID,
  SAVE_VERSION,
  describeOptions,
  difficultyOf,
  fixOptions,
  levelById,
  maxColors,
  optionsKey,
  paletteFor,
  plural,
} from "./config.js";
import { createBoard } from "./generator.js";
import { BUTTON_ICONS, DOOR, LEVEL_ICONS } from "./ikony.js";
import { FIOLKI_SPRITES, createOwl } from "./owl-view.js";
import { createRack, tubeSvg } from "./render.js";
import { createHints, stepsBack } from "./solver.js";
import { defaultState, loadState, mergeStates, optionsFor, recordSolved, summaryOf } from "./state.js";
import { createTutorial } from "./tutorial.js";
import { ZLECENIA, ruchyZlecenia, zlecenieHtml } from "./zlecenie.js";

const AUDIO_BASE = new URL("../assets/audio/", import.meta.url).href;
const GUIDE = guideFor(GAME_ID);

const root = document.querySelector("[data-fiolki]");
const find = (name) => root.querySelector(`[data-${name}]`);
const titleNode = find("tytul");
const menuLink = find("menu-link");
const toLab = find("do-pracowni");
const pauseButton = find("pauza");
const labNode = find("pracownia");
const gameNode = find("gra");
const lockedNode = find("zamkniete");
const orderNode = find("zlecenie");
const continueButton = find("dalej");
const levelsNode = find("poziomy");
const optionsNode = find("opcje");
const previewNode = find("podglad");
const captionNode = find("podpis");
const fixNode = find("poprawka");
const mixButton = find("mieszaj");
const bubbleNode = find("dymek");
const bubbleButton = find("dymek-przycisk");
const undoButton = find("cofnij");
const hintButton = find("podpowiedz");
const restartButton = find("od-poczatku");
const liveNode = find("live");

const cloud = window.SowieCloud || null;
const platform = window.SowiePlatform || null;
const params = new URLSearchParams(location.search);
const DEMO = document.documentElement.classList.contains("sowie-demo");
// Zapis w chmurze dopiero, gdy gra jest w rejestrze (i na liście gier w regułach Firestore).
const SAVE_ENABLED = Boolean(platform?.GAME_REGISTRY?.some?.((entry) => entry.id === GAME_ID));

const settings = () => cloud?.profile?.()?.settings || {};
const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
const reducedMotion = () =>
  Boolean(motionQuery?.matches) || document.documentElement.classList.contains("sowie-reduced-effects");
// Czy gracz zdobył grę (nagroda eventu w profilu) albo ogląda podgląd bez bazy.
const unlocked = () =>
  !DEMO && (cloud?.mode?.() === "memory" || Boolean(platform?.hasPrize?.(cloud?.profile?.(), PRIZE_ID)));

let state = defaultState();
let screen = "start";
// Plansza: { poziom, options, start, moves, boards (ustawienie po każdym ruchu), before (ruchy sprzed „Od początku”),
// zlecenie ({ id, tytul } eliksiru Sowiego Eventu albo null) }.
let run = null;
let selected = -1;
let hints = null;
let hinted = null;
let resultModal = null;
let winTimer = 0;
let counter = 0;
let ready = false;
let audio = null;

const toasts = createToasts({ root, isInGame: () => screen === "gra" });
window.SowieNotifications ||= {
  toast({ title = "", detail = "", reward = "" } = {}) {
    toasts.show([title, detail, reward].filter(Boolean).join(" · "), { kind: "reward", duration: 3200 });
  },
};

function play(name, options) {
  try {
    return audio?.play(name, options) || null;
  } catch {
    return null;
  }
}

const announce = (text) => {
  liveNode.textContent = text;
};

// ---------- Sówka ----------

const atlas = createAtlas({ catalog: FIOLKI_SPRITES, baseUrl: SVG_BASE });
const cosmetic = () => cloud?.profile?.()?.cosmetics?.selected || "none";
const owls = [find("sowa-polka"), find("sowa-gra")].map((button) => {
  const owl = createOwl({ canvas: button.querySelector("canvas"), atlas, cosmetic });
  button.addEventListener("click", () => {
    owl.mood("radosc", 1);
    play("hu-hu");
  });
  return owl;
});
const drawOwls = () => owls.forEach((owl) => owl.draw());
const mood = (name, seconds) => owls[screen === "gra" ? 1 : 0].mood(name, seconds);
linkSpecies(atlas, { onChange: drawOwls });
function loadAtlas() {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  atlas
    .ensure((150 / 1.2) * ratio)
    .then(drawOwls)
    .catch(() => {});
}

// ---------- Zapis ----------

// Kopia bieżącej planszy w stanie (początek i ruchy) — tylko, gdy coś już przelano albo plansza jest nowa. Plansza
// zlecenia ma własne pole, więc zaczęta zwykła plansza czeka nietknięta.
function keepBoard() {
  if (run?.zlecenie) {
    state.zlecenie = run.done ? null : { id: run.zlecenie.id, ruchy: run.moves.slice() };
    return;
  }
  state.plansza =
    run && !run.done ? { poziom: run.poziom, ...run.options, start: run.start, ruchy: run.moves.slice() } : null;
}

// `now` — ważna chwila (wygrana, nowa plansza, zejście do tła); w trakcie układania zapis idzie najwyżej co 30 s.
function save({ now = false } = {}) {
  keepBoard();
  if (!SAVE_ENABLED || !cloud?.saveGameState) return;
  state.savedAt = Date.now();
  cloud.saveGameState(GAME_ID, state, { immediate: now, saveVersion: SAVE_VERSION, summary: summaryOf(state) });
}

async function loadProgress() {
  if (!SAVE_ENABLED || !cloud?.loadGameState) return;
  try {
    const saved = await cloud.loadGameState(GAME_ID);
    if (saved) state = loadState(saved);
  } catch {
    // brak zapisu — zaczynamy od nowa
  }
  if (cloud.game?.(GAME_ID)?.tutorialDone === false) {
    state.tutorial = { ...state.tutorial, done: false };
    cloud.updateGame?.(GAME_ID, { tutorialDone: true });
  }
  cloud.setMergeHandler?.(GAME_ID, mergeRemote);
}

// Zapis z innego telefonu: liczniki — większe z dwóch, a plansza, którą gracz właśnie układa, zostaje.
function mergeRemote(doc) {
  let remote = null;
  try {
    remote = typeof doc?.state === "string" ? loadState(JSON.parse(doc.state)) : null;
  } catch {
    remote = null;
  }
  if (!remote) return;
  keepBoard();
  const { plansza, zlecenie } = state;
  state = mergeStates(state, remote);
  if (screen === "gra" && run && !run.done) Object.assign(state, run.zlecenie ? { zlecenie } : { plansza });
  else if (screen === "start") showLab();
  reportProgress();
}

// Sowia Akademia: ułożone plansze razem, najwyższy poziom, liczba kolorów ostatniej planszy, różne mieszanki.
function reportProgress(extra = {}) {
  if (!SAVE_ENABLED) return;
  progress.emit(EVENTS.IDLE, { gameId: GAME_ID, ...summaryOf(state), ...extra });
}

// ---------- Pracownia ----------

const levelName = (id) => levelById(id)?.nazwa || "Własna mieszanka";
const runName = () => run.zlecenie?.tytul || levelName(run.poziom);

function showScreen(next) {
  screen = next;
  labNode.hidden = next !== "start";
  gameNode.hidden = next !== "gra";
  lockedNode.hidden = next !== "zamkniete";
  menuLink.hidden = next === "gra";
  toLab.hidden = next !== "gra";
  pauseButton.hidden = next !== "gra";
  find("jak").hidden = next === "zamkniete";
  titleNode.textContent = next === "gra" ? runName() : "Sowie Fiolki";
  drawOwls();
}

const GREETINGS = [
  "Fiolki umyte. No, prawie wszystkie.",
  "Pamiętaj: fiolki to nie fiołki. Kózka już próbowała.",
  "Nikt nas nie goni. Przelewaj spokojnie.",
  "Każdy kolor ma swój dom. Trochę tu tylko nabałaganiono.",
];

function showLab() {
  rack.settle();
  resultModal = null;
  showScreen("start");
  const solved = state.ulozone.razem;
  find("powitanie").textContent = GREETINGS[(solved + new Date().getDate()) % GREETINGS.length];
  renderOrder();
  const board = state.plansza;
  continueButton.hidden = !board;
  if (board) {
    const now = replay(board.start, board.ruchy, board.pojemnosc);
    const done = now.filter((tube) => isComplete(tube, board.pojemnosc)).length;
    continueButton.innerHTML = `Graj dalej<small></small>`;
    continueButton.querySelector("small").textContent =
      `${levelName(board.poziom)} — gotowe kolory: ${done} z ${board.kolory}`;
  }
  levelsNode.replaceChildren(
    ...LEVELS.map((level) => {
      const item = document.createElement("li");
      const count = state.ulozone.poziomy[level.id] || 0;
      const tubes = level.kolory + level.puste;
      item.innerHTML = `<button type="button" class="fiolki-poziom" data-poziom="${level.id}">${LEVEL_ICONS[level.id]}<span><strong>${level.nazwa}</strong><small>${level.opis}</small><small>${level.kolory} ${plural(level.kolory, "kolor", "kolory", "kolorów")}, ${tubes} ${plural(tubes, "fiolka", "fiolki", "fiolek")}</small></span>${count ? `<span class="fiolki-licznik"><b>${count}</b>${plural(count, "ułożona", "ułożone", "ułożonych")}</span>` : "<span></span>"}</button>`;
      item.firstChild.addEventListener("click", () => pickLevel(level.id));
      return item;
    }),
  );
  renderOptions();
}

// ---------- Zlecenie Sowiego Eventu ----------

// Eliksiry eventu (Analiza 21): zadania rodzaju `eliksir` w tej grze. Bez eventu karty nie ma.
const tropy = createTropy({ gameId: GAME_ID, cloud, toasts, play: (name) => play(name) });
// Rysunki eliksirów z eventu: { id eventu, rzeczy } — wczytywane raz, gdy karta jest potrzebna.
let orderArt = null;

function renderOrder() {
  const zadania = tropy.zadania("eliksir");
  const event = tropy.portal()?.event;
  orderNode.hidden = !zadania || !event || zadania.every((entry) => entry.gotowe);
  if (orderNode.hidden) {
    orderNode.replaceChildren();
    return;
  }
  if (orderArt?.id !== event.id) {
    orderArt = { id: event.id, rzeczy: {} };
    Promise.resolve(event.swiat?.())
      .then((modul) => {
        orderArt.rzeczy = modul?.SWIAT.rzeczy || {};
        if (screen === "start") renderOrder();
      })
      .catch(() => {
        // Bez sieci karta zostaje z samymi napisami.
      });
  }
  orderNode.setAttribute("aria-label", event.karta);
  orderNode.innerHTML = zlecenieHtml({
    tytul: event.karta,
    znaczek: event.znajdzka.svg,
    zadania,
    rysunki: orderArt.rzeczy,
    zapis: state.zlecenie,
  });
  for (const button of orderNode.querySelectorAll("[data-eliksir]"))
    button.addEventListener("click", () => {
      play("klik");
      startOrder(button.dataset.eliksir);
    });
}
tropy.onZmiana(() => {
  if (screen === "start" && ready) renderOrder();
});

// Plansza eliksiru `id`: nowa albo od miejsca, w którym gracz przerwał.
function startOrder(id) {
  const zadanie = tropy.zadania("eliksir")?.find((entry) => entry.id === id);
  if (!zadanie?.otwarte || zadanie.gotowe) return;
  const { start, options } = ZLECENIA[id];
  begin({
    zlecenie: { id, tytul: zadanie.tytul },
    options: { ...options },
    start: [...start],
    moves: ruchyZlecenia(state.zlecenie, id),
  });
  save({ now: true });
}

// ---------- „Własna mieszanka” ----------

const OPTION_ROWS = [
  ["kolory", "Kolory", "Mniej kolorów", "Więcej kolorów"],
  ["puste", "Puste fiolki", "Mniej pustych fiolek", "Więcej pustych fiolek"],
  ["pojemnosc", "Porcji w fiolce", "Mniej porcji w fiolce", "Więcej porcji w fiolce"],
];

// Liczniki „Własnej mieszanki”: przyciski są tworzone raz, potem zmieniają się tylko liczby (fokus zostaje).
function buildOptions() {
  for (const [key, label, less, more] of OPTION_ROWS) {
    const row = document.createElement("div");
    row.className = "fiolki-opcja";
    row.innerHTML = `<span>${label}</span><button type="button" class="fiolki-krok" data-mniej="${key}" aria-label="${less}">−</button><output data-wartosc="${key}"></output><button type="button" class="fiolki-krok" data-wiecej="${key}" aria-label="${more}">+</button>`;
    row.querySelector("[data-mniej]").addEventListener("click", () => changeOption(key, -1));
    row.querySelector("[data-wiecej]").addEventListener("click", () => changeOption(key, 1));
    optionsNode.append(row);
  }
}

// Zmiana opcji: wybrana zostaje, a sąsiednia poprawia się sama — z wyjaśnieniem.
function changeOption(key, step) {
  const { poprawka, ...options } = fixOptions({ ...state.wlasna, [key]: state.wlasna[key] + step }, key);
  state.wlasna = { ...state.wlasna, ...options };
  play("klik");
  renderOptions(poprawka);
}

function renderOptions(note = "") {
  const options = optionsFor(CUSTOM_ID, state.wlasna);
  for (const [key] of OPTION_ROWS) {
    const [min, max] = LIMITS[key];
    optionsNode.querySelector(`[data-wartosc="${key}"]`).textContent = options[key];
    optionsNode.querySelector(`[data-mniej="${key}"]`).disabled = options[key] <= min;
    optionsNode.querySelector(`[data-wiecej="${key}"]`).disabled = options[key] >= max;
  }
  const palette = paletteFor(options.kolory);
  const tubes = [
    ...Object.keys(palette).map((letter) => letter.repeat(options.pojemnosc)),
    ...Array(options.puste).fill(""),
  ];
  previewNode.innerHTML = tubes
    .map((tube, index) =>
      tubeSvg(tube, { palette, capacity: options.pojemnosc, patterns: false, id: `podglad-${index}` }),
    )
    .join("");
  captionNode.textContent = `${describeOptions(options)}. Trudność: ${difficultyOf(options)}.`;
  fixNode.textContent = note;
  fixNode.hidden = !note;
}

// Nowa plansza zamiast zaczętej — pytamy tylko wtedy, gdy gracz zrobił już jakiś ruch.
function askIfStarted(go) {
  const mine = run && screen === "gra" && !run.zlecenie;
  const started = mine ? run.moves.length > 0 && !run.done : Boolean(state.plansza?.ruchy?.length);
  if (!started) {
    go();
    return;
  }
  openModal({
    title: "Zostawić zaczętą planszę?",
    content: "Masz już coś przelane. Nowa plansza ją zastąpi.",
    actions: [
      { label: "Wróć", onClick: (close) => close() },
      {
        label: "Nowa plansza",
        primary: true,
        onClick: (close) => {
          close();
          go();
        },
      },
    ],
  });
}

function pickLevel(id) {
  play("klik");
  askIfStarted(() => startNew(id));
}

// ---------- Losowanie plansz ----------

// Następna plansza losuje się zawczasu, gdy gracz układa bieżącą — na wolnym telefonie nic się nie przycina.
const prepared = new Map();
let prepareTimer = 0;

const newSeed = () => `${params.get("seed") || Date.now()}-${(counter += 1)}`;

function prepare(options) {
  clearTimeout(prepareTimer);
  prepareTimer = setTimeout(() => {
    const key = optionsKey(options);
    if (!prepared.has(key)) prepared.set(key, createBoard(options, newSeed()));
  }, 1200);
}

function takeBoard(options) {
  const key = optionsKey(options);
  const board = prepared.get(key) || createBoard(options, newSeed());
  prepared.delete(key);
  return board;
}

// ---------- Plansza ----------

const rack = createRack({
  root: find("stojak"),
  onTap: (index) => tap(index),
  onPour: () => play("przelanie"),
  reducedMotion,
});

const now = () => run.boards[run.boards.length - 1];

// Zdanie Sówki pod stojakiem, opcjonalnie z przyciskiem.
function say(text, action = null) {
  bubbleNode.textContent = text;
  bubbleButton.hidden = !action;
  bubbleButton.textContent = action?.label || "";
  bubbleButton.onclick = action ? () => action.onClick() : null;
}

function sayProgress() {
  const done = now().filter((tube) => isComplete(tube, run.options.pojemnosc)).length;
  say(
    run.moves.length || done
      ? `Gotowe kolory: ${done} z ${run.options.kolory}`
      : "Zbierz każdy kolor w osobnej fiolce.",
  );
}

function updateButtons() {
  undoButton.disabled = run.done || !(run.moves.length || run.before);
  restartButton.disabled = run.done || !run.moves.length;
  hintButton.disabled = run.done;
}

// Wspólny początek: nowa plansza, powrót do zapisanej (`moves` — ruchy już zrobione) albo eliksir na zlecenie.
function begin({ poziom = "", options, start, moves = [], path = null, zlecenie = null }) {
  clearTimeout(winTimer);
  const boards = [start];
  for (const [from, to] of moves) boards.push(pour(boards[boards.length - 1], from, to, options.pojemnosc));
  run = { poziom, options, start, moves: moves.map((move) => [...move]), boards, before: null, done: false, zlecenie };
  hints = createHints(options.pojemnosc);
  if (path) hints.remember(start, path);
  hinted = null;
  selected = -1;
  if (!zlecenie) state.poziom = poziom;
  showScreen("gra");
  rack.setBoard(now(), {
    capacity: options.pojemnosc,
    palette: paletteFor(options.kolory),
    patterns: state.ustawienia.wzorki,
  });
  sayProgress();
  updateButtons();
  announce(`${runName()}. ${describeOptions(options)}.`);
  audio?.playMusic(MUSIC)?.catch?.(() => {});
  tutorial.start();
  if (!zlecenie) prepare(options);
}

function startNew(id) {
  const options = optionsFor(id, state.wlasna);
  const { start, path } = takeBoard(options);
  begin({ poziom: id, options, start, path });
  save({ now: true });
}

function resume() {
  const board = state.plansza;
  if (!board) return;
  const { poziom, kolory, puste, pojemnosc, start, ruchy } = board;
  play("klik");
  begin({ poziom, options: { kolory, puste, pojemnosc }, start, moves: ruchy });
}

function clearHint() {
  hinted = null;
  rack.hint(null);
}

function setSelected(index) {
  selected = index;
  rack.select(index);
}

function tap(index) {
  if (!run || run.done) return;
  const tubes = now();
  const capacity = run.options.pojemnosc;
  if (selected < 0) {
    if (!tubes[index]) {
      say("Ta fiolka jest pusta. Najpierw podnieś taką z kolorem.");
      rack.shake(index);
      return;
    }
    if (isComplete(tubes[index], capacity)) {
      say("Ten kolor jest już gotowy.");
      rack.shake(index);
      return;
    }
    setSelected(index);
    play("klik", { pitch: 1.2 });
    tutorial.picked(index);
    return;
  }
  if (selected === index) {
    setSelected(-1);
    tutorial.dropped();
    return;
  }
  const from = selected;
  const next = pour(tubes, from, index, capacity);
  if (!next) {
    // Niedozwolony ruch: fiolka zostaje podniesiona, bez kary.
    rack.shake(index);
    say(
      tubes[index].length >= capacity
        ? "Ta fiolka jest pełna."
        : "Przelejesz tylko na ten sam kolor albo do pustej fiolki.",
    );
    return;
  }
  selected = -1;
  clearHint();
  run.moves.push([from, index]);
  run.boards.push(next);
  run.before = null;
  rack.pour(next, from, index);
  const completed = isComplete(next[index], capacity);
  if (completed) {
    setTimeout(() => play("korek"), reducedMotion() ? 0 : 430);
    mood("radosc", 1.2);
  }
  updateButtons();
  const taught = tutorial.poured();
  if (isSolved(next, capacity)) {
    win();
    return;
  }
  if (!taught) sayProgress();
  if (!legalMoves(next, capacity).some(([source]) => !isComplete(next[source], capacity))) {
    mood("smutek", 2.4);
    say("Nie ma już ruchu. Cofnij?", { label: "Cofnij", onClick: () => undo() });
  }
  save();
}

// Cofa `count` ruchów. Po „Od początku” cofnięcie oddaje wszystko, co było przelane.
function undo(count = 1) {
  if (!run || run.done) return;
  if (!run.moves.length) {
    if (!run.before) return;
    run.moves = run.before;
    run.before = null;
    run.boards = [run.start];
    for (const [from, to] of run.moves) run.boards.push(pour(now(), from, to, run.options.pojemnosc));
  } else {
    const steps = Math.min(count, run.moves.length);
    run.moves.length -= steps;
    run.boards.length -= steps;
  }
  afterJump("Cofnięte.");
}

function restart() {
  if (!run || run.done || !run.moves.length) return;
  run.before = run.moves;
  run.moves = [];
  run.boards = [run.start];
  afterJump("Od początku. Cofnij przywróci poprzednie ustawienie.");
}

function afterJump(text) {
  selected = -1;
  clearHint();
  rack.show(now());
  play("klik", { pitch: 0.9 });
  updateButtons();
  tutorial.stop();
  sayProgress();
  announce(text);
  save();
}

function hint() {
  if (!run || run.done) return;
  tutorial.stop();
  const tubes = now();
  const result = hints.next(tubes);
  setSelected(-1);
  if (result.move) {
    const [from, to] = result.move;
    hinted = { from, to };
    rack.hint(hinted);
    play("klik", { pitch: 1.4 });
    say(`Przelej z fiolki ${from + 1} do fiolki ${to + 1}.`);
    return;
  }
  clearHint();
  mood("smutek", 2.4);
  const back = result.cut ? null : stepsBack(run.start, run.moves, run.options.pojemnosc);
  if (!back) {
    say("Tu zrobił się spory bałagan. Cofnij kilka ruchów i spróbuj jeszcze raz.");
    return;
  }
  say(`Stąd się nie uda. Cofnij ${back} ${plural(back, "ruch", "ruchy", "ruchów")}?`, {
    label: `Cofnij ${back}`,
    onClick: () => undo(back),
  });
}

// ---------- Wygrana ----------

function win() {
  run.done = true;
  const first = !run.zlecenie && !state.ulozone.poziomy[run.poziom];
  // Eliksir na zlecenie zalicza zadanie eventu, a liczników gry nie rusza.
  if (run.zlecenie) run.wynik = tropy.zrobione(run.zlecenie.id, { pelny: false });
  else recordSolved(state, { poziom: run.poziom, ...run.options });
  if (!state.tutorial.done) state.tutorial.done = true;
  tutorial.stop();
  save({ now: true });
  if (!run.zlecenie) reportProgress({ colors: run.options.kolory });
  updateButtons();
  say("Wszystko na swoim miejscu!");
  announce("Plansza ułożona!");
  mood("zachwyt", 4);
  winTimer = setTimeout(() => showResult(first), reducedMotion() ? 250 : 1050);
}

// Po eliksirze: na Farmę (albo tam, gdzie wskazuje event — pole `poEliksirze`) albo od razu następny otwarty eliksir.
function orderActions() {
  const next = tropy.zadania("eliksir")?.find((entry) => entry.otwarte && !entry.gotowe);
  const { tekst, adres } = tropy.portal()?.event.poEliksirze || { tekst: "Na Farmę", adres: "../SowiaFarma/" };
  const farm = {
    label: tekst,
    primary: !next,
    data: { wynik: "farma" },
    onClick: () => {
      cloud?.flush?.();
      location.assign(adres);
    },
  };
  if (!next) return [farm];
  return [
    farm,
    {
      label: "Następny eliksir",
      primary: true,
      data: { wynik: "eliksir" },
      onClick: (close) => close(startOrder(next.id)),
    },
  ];
}

function showResult(first) {
  if (!run?.done || screen !== "gra") return;
  if (!run.zlecenie) play("rekord");
  const content = document.createElement("div");
  content.className = "fiolki-wygrana";
  const picture = document.createElement("div");
  picture.className = "fiolki-wygrana-sowa is-mieni";
  const canvas = document.createElement("canvas");
  canvas.className = "fiolki-sowa";
  picture.append(canvas);
  const colors = Object.values(paletteFor(run.options.kolory));
  for (let index = 0; index < 9; index += 1) {
    const bubble = document.createElement("i");
    bubble.className = "fiolki-babelek";
    bubble.style.cssText = `--x:${6 + index * 10}%;--r:${8 + ((index * 5) % 9)}px;--po:${(index * 0.17).toFixed(2)}s;--kolor:${colors[index % colors.length].hex}`;
    picture.append(bubble);
  }
  const text = document.createElement("p");
  text.textContent = first
    ? `${levelName(run.poziom)} — ułożone pierwszy raz!`
    : `${runName()} — każdy kolor w swojej fiolce.`;
  const total = document.createElement("p");
  const solved = state.ulozone.razem;
  total.textContent = run.zlecenie
    ? [run.wynik?.tresc, run.wynik?.dalej].filter(Boolean).join(" ")
    : `Ułożone plansze: ${solved}`;
  content.append(picture, text, total);
  const poziom = run.poziom;
  const harder = LEVELS[LEVELS.findIndex((level) => level.id === poziom) + 1];
  const actions = [{ label: "Pracownia", data: { wynik: "pracownia" }, onClick: (close) => close() }];
  if (levelById(poziom) && harder)
    actions.push({
      label: "Trudniejsza",
      data: { wynik: "trudniejsza" },
      onClick: (close) => close(startNew(harder.id)),
    });
  if (run.zlecenie) actions.push(...orderActions());
  else
    actions.push({
      label: "Następna",
      primary: true,
      data: { wynik: "nastepna" },
      onClick: (close) => close(startNew(poziom)),
    });
  const finished = run;
  resultModal = openModal({
    title: "Eliksir gotowy!",
    content,
    className: "fiolki-wynik",
    actions,
    // Zamknięcie okna bez wyboru następnej planszy → Pracownia.
    onClose: () => {
      owl.destroy();
      resultModal = null;
      if (run === finished) showLab();
    },
  });
  const owl = createOwl({ canvas, atlas, cosmetic });
  owl.mood("radosc", 6);
}

// ---------- Samouczek, pauza, przyciski ----------

const tutorial = createTutorial({
  isDone: () => state.tutorial.done,
  setDone: () => {
    state.tutorial.done = true;
  },
  next: () => hints.next(now()).move || null,
  showHand: (index) => rack.hand(index),
  say: (text) => say(text),
});

const pause = createPauseMenu({
  root,
  gameId: GAME_ID,
  guide: GUIDE,
  audio: () => audio,
  atlas,
  sprites: { ...SPRITES, ...FIOLKI_SPRITES },
  extraToggles: [
    {
      key: "wzorki",
      label: "Wzorki na kolorach",
      get: () => state.ustawienia.wzorki,
      set: (on) => {
        state.ustawienia.wzorki = on;
        rack.setPatterns(on);
        save();
      },
    },
  ],
  onRestart: () => restart(),
  onExit: () => {
    save({ now: true });
    cloud?.flush?.();
    location.assign("../");
  },
  endAction: {
    label: "Inna plansza",
    visible: () => Boolean(run && !run.done && !run.zlecenie),
    onClick: () => askIfStarted(() => startNew(run.poziom)),
  },
});

function openGuide() {
  openModal({
    title: "Jak grać — Sowie Fiolki",
    content: renderGuide(GUIDE, { atlas, sprites: { ...SPRITES, ...FIOLKI_SPRITES } }),
    className: "is-guide",
    actions: [{ label: "Rozumiem", primary: true, onClick: (close) => close() }],
  });
}

pauseButton.innerHTML = ICONS.pause;
undoButton.innerHTML = `${BUTTON_ICONS.cofnij}<span>Cofnij</span>`;
hintButton.innerHTML = `${BUTTON_ICONS.podpowiedz}<span>Podpowiedź</span>`;
restartButton.innerHTML = `${BUTTON_ICONS.odPoczatku}<span>Od początku</span>`;
undoButton.addEventListener("click", () => undo());
hintButton.addEventListener("click", hint);
restartButton.addEventListener("click", restart);
continueButton.addEventListener("click", resume);
mixButton.addEventListener("click", () => pickLevel(CUSTOM_ID));
pauseButton.addEventListener("click", () => {
  if (screen === "gra") pause.open("gracz");
});
find("jak").addEventListener("click", openGuide);
toLab.addEventListener("click", () => {
  save({ now: true });
  showLab();
});

document.addEventListener("keydown", (event) => {
  if (screen !== "gra" || pause.isOpen() || event.altKey || event.ctrlKey || event.metaKey) return;
  if (document.querySelector(".sowie-ui-backdrop")) return;
  const action = { z: () => undo(), r: restart, p: hint, escape: () => selected >= 0 && setSelected(-1) }[
    event.key.toLowerCase()
  ];
  if (!action) return;
  event.preventDefault();
  action();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden" && screen !== "zamkniete" && ready) save({ now: true });
});
window.addEventListener("resize", drawOwls);

// ---------- Start ----------

(async function start() {
  buildOptions();
  try {
    await cloud?.ready;
  } catch {
    // bez chmury — gra działa w pamięci
  }
  if (!unlocked()) {
    find("zamkniete-obraz").innerHTML = DOOR;
    showScreen("zamkniete");
    ready = true;
    // Nagroda mogła dopiero dojść z chmury (np. zdobyta na drugim telefonie).
    cloud?.onProfileReload?.(() => {
      if (screen === "zamkniete" && unlocked()) location.reload();
    });
    return;
  }
  await loadProgress();
  if (SAVE_ENABLED) {
    progress.emit(EVENTS.VISIT, { gameId: GAME_ID });
    reportProgress();
  }
  const wanted = params.get("poziom");
  if (levelById(wanted) || wanted === CUSTOM_ID) startNew(wanted);
  else showLab();
  loadAtlas();
  ready = true;
})();

fetch(new URL("audio.json", AUDIO_BASE))
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`audio.json: ${response.status}`))))
  .then((manifest) => {
    audio = createAudio({ manifest, baseUrl: AUDIO_BASE, preloadOnUnlock: GAME_SOUNDS });
    if (cloud) connectAudioSettings(audio, cloud);
    audio.bindUnlock(window, { ignore: (event) => Boolean(event.target?.closest?.("a[href]")) });
    if (screen === "gra") audio.playMusic(MUSIC)?.catch?.(() => {});
  })
  .catch(() => {});

// ---------- Haki testowe ----------

window.SowieFiolki = Object.freeze({
  ready: () => ready,
  atlasReady: () => atlas.ready(),
  screen: () => screen,
  // Bieżąca plansza: { poziom, options, start, tubes, moves, done } albo null.
  board: () =>
    run
      ? {
          poziom: run.poziom,
          options: { ...run.options },
          start: [...run.start],
          tubes: [...now()],
          moves: run.moves.map((move) => [...move]),
          done: run.done,
          zlecenie: run.zlecenie?.id || null,
        }
      : null,
  progress: () => JSON.parse(JSON.stringify(state)),
  start: (id, options = null) => {
    if (options) state.wlasna = { ...state.wlasna, ...options };
    startNew(id);
  },
  // Plansza o podanym początku (testy: znany układ).
  setBoard: (start, options) => begin({ poziom: CUSTOM_ID, options, start: [...start] }),
  tap,
  undo,
  hint: () => {
    hint();
    return hinted;
  },
  nextMove: () => hints?.next(now()) ?? null,
  selected: () => selected,
  settle: () => rack.settle(),
  busy: () => rack.busy(),
  layout: () => rack.layout(),
  bubble: () => bubbleNode.textContent,
  result: () => Boolean(resultModal),
  mood: () => owls[1].mood(),
  music: () => audio?.currentMusic?.() ?? null,
  maxColors,
  settings,
});
