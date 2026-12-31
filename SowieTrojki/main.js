// Sowie Trójki — strona gry (Analiza 5, rozdz. 4, 8, 10, 13 i 14.4; od M5 karta w menu i zapis w chmurze):
// mapa poziomów, karta startu, plansza z gestami (przesunięcie palcem albo dwa stuknięcia, klawiatura), animacje osi
// czasu ruchu, Sówka z boku planszy (reżyser reakcji, dymki, Radość i Sowia pomoc), podpowiedź po 5 s, wygrana
// z Humbaczym Finałem i gwiazdkami, przegrana z prezentem od Sówki, pauza i ustawienia (wspólne menu pauzy),
// automat płynności (Analiza 6) i haki testowe `window.SowieTrojki`.
//
// Zapis (M5, 2026-11-23): gra jest w rejestrze SowiePlatform i w regułach Firestore — postęp w dokumencie gry
// `sowiegry_gry/trojki` (po końcu poziomu i przy zejściu do tła; zapisy z dwóch telefonów łączy mergeStates). Bez
// rejestru (strona bez platformy) działa podgląd: wszystkie poziomy otwarte, postęp tylko w pamięci strony.
//
// Drugi etap (2026-12-01, Analiza 5, rozdz. 9.6): 90 poziomów w 6 rozdziałach (Dymek Pracu od rozdziału 4) i tryb bez
// końca (endless.js — losowane etapy, ruchy przechodzą dalej, rekord punktów, bez gwiazdek). Gdy w trybie bez końca
// skończą się ruchy, okno „Koniec ruchów” pozwala wziąć 5 ruchów z zapasu albo kupić je za Wypluffki (zapas w portfelu
// Sowiego Banku — `cloud.bank.useStock` / `buyStock`; portfel czytany dopiero w tym oknie) albo zakończyć wędrówkę.
// To jedyne miejsce w grach, gdzie widać Wypluffki — i tylko w trybie bez końca (decyzja właściciela z 2026-12-01).
import { connectAudioSettings, createAudio } from "../shared/engine/audio.js";
import { createPerfMeter } from "../shared/engine/perf-meter.js";
import { createFrameLimiter, createQuality } from "../shared/engine/quality.js";
import { createSlowBanner } from "../shared/engine/shell.js";
import { createAtlas } from "../shared/engine/sprites.js";
import { guideFor } from "../shared/meta/guides-data.js";
import { EVENTS, progress } from "../shared/meta/progress.js";
import { linkSpecies } from "../shared/meta/shop.js";
import { buyItem, stockItems, stockOf, useStock } from "../shared/meta/wypluffki.js";
import { createPauseMenu, createToasts, ICONS, openModal, renderGuide } from "../shared/ui/index.js";
import { SVG_BASE } from "../shared/world/catalog.js";
import { createTropy } from "../SowieEventy/silnik/gra.js";
import { adjacent, boardToText, setLayout, swappable } from "./board.js";
import { GAME_ID, JOY, KIND_INFO, SAVE_VERSION, comboWord, formatPl, goalText, plural } from "./config.js";
import { ENDLESS, endlessOpen, endlessSeed, stageLevel } from "./endless.js";
import { createLevelRun } from "./game.js";
import { LEVELS, levelById } from "./levels.js";
import { renderMap } from "./map.js";
import { createOwlDirector } from "./owl-director.js";
import { createOwlView } from "./owl-view.js";
import { createBoardRenderer } from "./render.js";
import { defaultState, loadState, mergeStates, openUnlocked, recordEndless, recordResult, summaryOf } from "./state.js";
import { TROJKI_SPRITES } from "./tiles.js";
import { showHand, showIntro } from "./tutorial.js";

const AUDIO_BASE = new URL("../assets/audio/", import.meta.url).href;
// Instrukcja „Jak grać?” ze wspólnego katalogu (ta sama w menu i w grze).
const GUIDE = guideFor(GAME_ID);
const MUSIC = "ogrod";
const FINALE_MUSIC = "humbak";
// „zakup” — od 2026-12-01: ruchy kupione w oknie końca ruchów trybu bez końca.
const GAME_SOUNDS = [
  "klik",
  "polaczenie",
  "hu-hu",
  "rekord",
  "koniec-gry",
  "humbak-plusk",
  "lisc-teczowy",
  "dzwonek",
  "zakup",
];
// Podpowiedź po 5 s bez ruchu (w Trybie Przytulnym po 3 s), sen Sówki po 40 s.
const HINT_AFTER = 5;
const HINT_AFTER_COZY = 3;
const SLEEP_AFTER = 40;
// Tryb bez końca: wspólny zapas ruchów w portfelu Sowiego Banku i ile ruchów bierze się naraz (najmniejsza paczka).
const MOVES_STOCK = "trojki:ruchy";
const MOVES_PACK = stockItems(MOVES_STOCK)[0];
const MOVES_TAKE = MOVES_PACK?.paczka || 5;
// Ile czekamy na portfel w oknie „Koniec ruchów” (bez sieci — okno i tak się otwiera, bez zakupu).
const WALLET_WAIT_MS = 2500;

const root = document.querySelector("[data-trojki]");
const mapScreen = root.querySelector("[data-map-screen]");
const mapNode = root.querySelector("[data-map]");
const gameNode = root.querySelector("[data-game]");
const boardCanvas = root.querySelector("[data-board]");
const owlCanvas = root.querySelector("[data-owl]");
const owlButton = root.querySelector("[data-owl-button]");
const owlArea = root.querySelector("[data-owl-area]");
const boardWrap = root.querySelector("[data-board-wrap]");
const bubbleNode = root.querySelector("[data-bubble]");
const comboNode = root.querySelector("[data-combo]");
const handNode = root.querySelector("[data-hand]");
const movesNode = root.querySelector("[data-moves]");
const goalsNode = root.querySelector("[data-goals]");
const scoreNode = root.querySelector("[data-score]");
const starFill = root.querySelector("[data-star-fill]");
const joyFill = root.querySelector("[data-joy]");
const helpButton = root.querySelector("[data-help]");
const titleNode = root.querySelector("[data-level-title]");
const liveNode = root.querySelector("[data-live]");
const previewNote = root.querySelector("[data-preview]");

const cloud = window.SowieCloud || null;
const platform = window.SowiePlatform || null;
const params = new URLSearchParams(location.search);
// Zapis w chmurze dopiero, gdy gra jest w rejestrze (i w regułach Firestore) — Analiza 5, rozdz. 13.1a.
const SAVE_ENABLED = Boolean(platform?.GAME_REGISTRY?.some?.((entry) => entry.id === GAME_ID));
const PREVIEW = !SAVE_ENABLED;

// Ustawienia z profilu gracza (Tryb Przytulny, „Komentarze sowy”…).
const settings = () => cloud?.profile?.()?.settings || {};
const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
// Ograniczony ruch: ustawienie systemu albo wyłączone „Efekty” (klasa `sowie-reduced-effects`).
const reducedMotion = () =>
  Boolean(motionQuery?.matches) || document.documentElement.classList.contains("sowie-reduced-effects");
// Czas w sekundach dla Sówki (reakcje, dymki).
const clock = () => performance.now() / 1000;

// ---------- Płynność, atlas, plansza, Sówka ----------

const quality = createQuality();
const limiter = createFrameLimiter(quality.fps());
// Ostrość płótna z automatu płynności.
const getDpr = () => quality.dpr(window.devicePixelRatio || 1);
const atlas = createAtlas({ catalog: TROJKI_SPRITES, baseUrl: SVG_BASE });
const renderer = createBoardRenderer({
  canvas: boardCanvas,
  atlas,
  getDpr,
  particleScale: () => quality.particleScale(),
  reducedMotion,
});
const owlView = createOwlView({
  canvas: owlCanvas,
  atlas,
  getDpr,
  cosmetic: () => cloud?.profile?.()?.cosmetics?.selected || "none",
  reducedMotion,
  particleScale: () => quality.particleScale(),
});
// Gatunek sowy z Sowiego Butiku (przekolorowanie części sowy w atlasie) — po zmianie obrazki kafelków od nowa.
linkSpecies(atlas, { onChange: () => renderer.clearCaches() });
const director = createOwlDirector({ quips: () => settings().quips !== false, reducedMotion });
const meter = createPerfMeter({ quality, canvas: boardCanvas });
const slowBanner = createSlowBanner({ stage: root, page: true, onEnable: () => quality.setMode("saver") });
quality.onStruggle(() => {
  if (quality.mode() !== "saver") slowBanner.show();
});
quality.onChange(() => resize());

let audio = null;
let progressState = defaultState();
let screen = "map";
let level = null;
let run = null;
let attempt = 0;
// "level" — poziom z mapy, "endless" — wędrówka trybu bez końca.
let mode = "level";
// Rekord trybu bez końca sprzed bieżącej wędrówki („Nowy rekord!” na końcu).
let endlessBestBefore = 0;
let locked = false;
let selected = -1;
let cursor = -1;
let press = null;
let idle = 0;
let hintShown = false;
let sleeping = false;
let handMove = null;
let ready = false;
let testHold = false;
let helpAnnounced = false;
let bubbleTimer = null;
let lastInteraction = 0;
// Komunikaty (jeden naraz w grze) — po zmiennych stanu (createToasts od razu pyta o ekran).
const toasts = createToasts({ root, isInGame: () => screen === "game" });
// Sowie Eventy (Analiza 15): po kilku wygranych lupa wystaje spod jednego kafelka; bez eventu nic nie robi.
const tropy = createTropy({ gameId: GAME_ID, cloud, toasts, play: (name) => play(name) });
const clueNode = root.querySelector("[data-clue]");
// Pole planszy z lupą albo −1.
let clueCell = -1;
// Komunikaty Sowiej Akademii i Galerii Sów (wołają toast({ title, detail, reward })) — od M5, jak w innych grach.
// Po wygranej przychodzą razem z oknem wyniku, więc w style.css są nad oknem (arkusz od dołu ich nie zasłania).
window.SowieNotifications ||= {
  toast({ title = "", detail = "", reward = "" } = {}) {
    toasts.show([title, detail, reward].filter(Boolean).join(" · "), { kind: "reward", duration: 3200 });
  },
};

// Efekt dźwiękowy; bez silnika dźwięku albo przy błędzie — po cichu nic.
function play(name, options) {
  try {
    return audio?.play(name, options) || null;
  } catch {
    return null;
  }
}

// Komunikat dla czytnika ekranu (pole `aria-live`).
function announce(text) {
  if (liveNode) liveNode.textContent = text;
}

// ---------- Rozmiar ----------

// Pion: wiersz planszy ma dokładnie jej wysokość (--board-h), resztę zajmuje Sówka; kolumna Sówki rośnie
// z wysokością jej pola (--owl-w). Dymek stoi obok głowy Sówki (--bubble-x/--bubble-y). W poziomie te zmienne
// nie są używane (style.css ma własną siatkę kolumn).
function fitLayout(board = run?.board) {
  if (board) {
    const cell = Math.floor(boardWrap.clientWidth / board.cols);
    gameNode.style.setProperty("--board-h", `${cell * board.rows + 12}px`);
  }
  const area = owlArea.getBoundingClientRect();
  const owlWidth = Math.round(Math.max(96, Math.min(area.height * 0.8, area.width * 0.5)));
  owlArea.style.setProperty("--owl-w", `${owlWidth}px`);
}

// Ostrość atlasu (px CSS na jednostkę świata): pole planszy i Sówka tak duża, jak naprawdę jest rysowana (1,2 jednostki).
const drawnDensity = () => Math.max(64, renderer.cellSize() * 0.8, owlView.head().size / 1.2);

// Niższa z plansz (8 × 8) — zostawia Sówce najwięcej miejsca, więc atlas z niej policzony wystarcza na każdy poziom.
const LOWEST_BOARD = Object.freeze({ cols: 8, rows: 8 });
let planned = { key: "", density: 64 };

/**
 * Ostrość atlasu potrzebna na planszy, policzona już na mapie: ekran gry pokazuje się na chwilę do zmierzenia (w jednym
 * kroku skryptu — gracz tego nie widzi). Dzięki temu atlas powstaje raz, na mapie, a „Graj” nie przebudowuje go
 * na oczach gracza (zacięcie telefonu przy pierwszej planszy po otwarciu gry). Pomiar raz na rozmiar okna.
 */
function plannedDensity() {
  const key = `${window.innerWidth}x${window.innerHeight}`;
  if (planned.key === key) return planned.density;
  const scroll = mapScreen.scrollTop;
  gameNode.hidden = false;
  mapScreen.hidden = true;
  fitLayout(LOWEST_BOARD);
  renderer.resize();
  owlView.resize();
  const density = drawnDensity();
  const visible = boardWrap.clientWidth > 0;
  gameNode.hidden = true;
  mapScreen.hidden = false;
  mapScreen.scrollTop = scroll;
  // Strona niewidoczna (np. zasłonięta przy starcie) — pomiar do powtórzenia przy następnej okazji.
  if (visible) planned = { key, density };
  return density;
}

// Dymek Sówki obok jej głowy (zmienne --bubble-x / --bubble-y).
function placeBubble() {
  const area = owlArea.getBoundingClientRect();
  const box = owlCanvas.getBoundingClientRect();
  const head = owlView.head();
  owlArea.style.setProperty("--bubble-x", `${Math.round(box.left - area.left + head.right + 10)}px`);
  owlArea.style.setProperty("--bubble-y", `${Math.round(box.top - area.top + head.top + head.size * 0.2)}px`);
}

// Nowy układ: wysokość planszy, płótna planszy i Sówki, dymek, atlas w potrzebnej ostrości, ręka samouczka.
function resize() {
  const onMap = screen === "map" ? plannedDensity() : 0;
  fitLayout();
  renderer.resize();
  owlView.resize();
  placeBubble();
  const needed = (onMap || drawnDensity()) * getDpr();
  if (!atlas.ready() || needed > atlas.pixelsPerUnit() * 1.15) {
    atlas
      .ensure(needed)
      .then(() => renderer.clearCaches())
      .catch(() => {});
  }
  if (handMove) placeHand(handMove);
  placeClue();
}
window.addEventListener("resize", resize);
new ResizeObserver(() => resize()).observe(gameNode);

// ---------- Mapa i start poziomu ----------

const menuLink = root.querySelector("[data-menu-link]");
const mapButton = root.querySelector("[data-to-map]");
const pauseButton = root.querySelector("[data-pause]");

// Przełącza ekran „map” / „game”: widoczne części i przyciski w nagłówku.
function showScreen(next) {
  screen = next;
  gameNode.hidden = next !== "game";
  mapScreen.hidden = next !== "map";
  // W grze w lewym górnym rogu „Mapa” (powrót do poziomów), na mapie — „Menu” (powrót do Sowiej Dziupli, `../`).
  menuLink.hidden = next === "game";
  mapButton.hidden = next !== "game";
  // Pauza tylko w grze (na mapie nie ma czego wstrzymywać).
  pauseButton.hidden = next !== "game";
  if (next === "map") titleNode.textContent = "Sowie Trójki";
}

// Mapa poziomów z kartą trybu bez końca (w podglądzie wszystko otwarte).
function showMap() {
  showScreen("map");
  previewNote.hidden = !PREVIEW;
  renderMap(mapNode, {
    state: progressState,
    current: Math.min(LEVELS.length, progressState.unlocked),
    open: PREVIEW,
    onPick: (id) => openStartCard(id),
    endless: {
      open: PREVIEW || endlessOpen(progressState),
      unlockLevel: ENDLESS.unlockLevel,
      best: progressState.endless.best,
      bestStage: progressState.endless.bestStage,
      onStart: () => {
        play("klik");
        startEndless();
      },
    },
  });
}

// Lista celów poziomu słowami (karta startu).
function goalsList(target) {
  const list = document.createElement("ul");
  list.className = "trojki-goal-list";
  for (const goal of target.goals) {
    const item = document.createElement("li");
    item.textContent = goalText(goal);
    list.append(item);
  }
  return list;
}

// Karta startu poziomu: cele, liczba ruchów, zdobyte gwiazdki i „Graj”.
function openStartCard(id) {
  const target = levelById(id);
  if (!target) return;
  play("klik");
  const content = document.createElement("div");
  content.className = "trojki-start";
  const moves = document.createElement("p");
  moves.innerHTML = `Ruchy: <strong>${target.moves}</strong>`;
  const stars = progressState.levels[id]?.stars || 0;
  const earned = document.createElement("p");
  earned.className = "trojki-start-stars";
  earned.textContent = [0, 1, 2].map((index) => (index < stars ? "★" : "☆")).join(" ");
  earned.setAttribute("aria-label", `Gwiazdki: ${stars} z 3`);
  content.append(goalsList(target), moves, earned);
  openModal({
    title: `Poziom ${id}`,
    content,
    className: "trojki-start-modal",
    actions: [
      {
        label: "Graj",
        primary: true,
        onClick: (close) => {
          close();
          startLevel(id);
        },
      },
    ],
  });
}

// Wspólny początek planszy (poziom albo wędrówka bez końca): ekran gry, czyste zaznaczenia, plansza, HUD.
function beginRun() {
  showScreen("game");
  titleNode.textContent = runTitle();
  selected = -1;
  cursor = -1;
  locked = false;
  idle = 0;
  hintShown = false;
  sleeping = false;
  helpAnnounced = false;
  resize();
  renderer.setBoard(run.board);
  renderer.select(-1);
  renderer.setHint(null);
  updateHud();
  hideClue();
  dropClue();
  hideBubble();
  audio?.playMusic(MUSIC)?.catch?.(() => {});
}

// Tytuł nad planszą: „Poziom 12” albo „Bez końca · etap 3”.
function runTitle() {
  if (!run) return "Sowie Trójki";
  return run.state.endless ? `Bez końca · etap ${run.state.stage}` : `Poziom ${level.id}`;
}

// Start poziomu z mapy: przebieg, karty „Nowość” (gdy niewidziane), Sówka zapowiada pierwszy cel, ręka na poziomach
// 1–2.
async function startLevel(id, { skipIntro = false } = {}) {
  // Wędrówka bez końca przerwana wyborem poziomu — wynik się liczy (rekord), zanim zacznie się poziom.
  if (mode === "endless") finishEndless({ quiet: true });
  level = levelById(id);
  if (!level) return;
  mode = "level";
  attempt += 1;
  progressState.attempt += 1;
  run = createLevelRun(level, { attempt: progressState.attempt, cozy: () => Boolean(settings().cozy) });
  beginRun();
  if (!skipIntro) {
    await showIntro(level, {
      seen: progressState.tutorial.seen,
      onSeen: (key) => progressState.tutorial.seen.push(key),
    });
  }
  const first = level.goals[0];
  react({ type: "start", text: first ? `${goalText(first).replace(/^Zbierz/, "Zbierzmy")}!` : null });
  announce(`Poziom ${level.id}. ${level.goals.map(goalText).join(". ")}. Ruchy: ${run.state.moves}.`);
  // Ręka samouczka na pierwszych poziomach (z kartą „Nowość”) — do pierwszego ruchu.
  if (level.id <= 2 || level.intro === "zamiana") showHint(true);
}

/**
 * Tryb bez końca (endless.js): nowa wędrówka z ziarnem z licznika podejść — etap 1, 20 ruchów. Karty „Nowość”
 * przeszkód etapu, których gracz jeszcze nie widział (np. kanister, jeśli nie doszedł do poziomu 19).
 */
async function startEndless({ skipIntro = false } = {}) {
  if (mode === "endless") finishEndless({ quiet: true });
  mode = "endless";
  attempt += 1;
  progressState.attempt += 1;
  const seed = endlessSeed(progressState.attempt);
  level = stageLevel(seed, 1);
  endlessBestBefore = progressState.endless.best;
  run = createLevelRun(level, {
    seed,
    cozy: () => Boolean(settings().cozy),
    endless: { next: (stage) => stageLevel(seed, stage) },
  });
  beginRun();
  if (!skipIntro) await stageIntro();
  react({ type: "start", text: "Wędrujemy bez końca!" });
  announceStage();
}

// Karty „Nowość” przeszkód bieżącego etapu (tylko niewidziane — jak przed poziomem).
function stageIntro() {
  return showIntro(level, {
    seen: progressState.tutorial.seen,
    onSeen: (key) => progressState.tutorial.seen.push(key),
  });
}

// Komunikat dla czytnika ekranu o etapie trybu bez końca: cele, ruchy, punkty.
function announceStage() {
  announce(
    `Bez końca, etap ${run.state.stage}. ${level.goals.map(goalText).join(". ")}. Ruchy: ${run.state.moves}. Punkty: ${run.state.score}.`,
  );
}

// Rekord trybu bez końca zapisywany na bieżąco (po każdym etapie) — zamknięta aplikacja nie zabiera wyniku.
function noteEndlessBest() {
  if (!run?.state.endless) return;
  const endless = progressState.endless;
  endless.best = Math.max(endless.best, run.state.score);
  endless.bestStage = Math.max(endless.bestStage, run.state.stage);
  save();
}

// Czekanie `ms` milisekund.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Etap ukończony: radość Sówki, napis „Etap N ✓”, rekord na bieżąco, potem nowa plansza i dodatkowe ruchy. */
async function advanceStage() {
  const current = run;
  const done = run.state.stage;
  countWins();
  const bonus = level.bonus || 0;
  locked = true;
  react({ type: "stage" });
  play("rekord", { volume: 0.6 });
  showBanner(`Etap ${done} ✓ +${bonus} ${movesWord(bonus)}`);
  announce(`Etap ${done} ukończony! Dodatkowe ruchy: ${bonus}.`);
  await wait(testHold || reducedMotion() ? 300 : 1100);
  if (run !== current || current.state.phase !== "stage") return;
  current.nextStage();
  level = current.level;
  noteEndlessBest();
  renderer.setBoard(current.board);
  goalsKey = "";
  titleNode.textContent = runTitle();
  hideClue();
  resize();
  updateHud();
  dropClue();
  await stageIntro();
  if (run !== current) return;
  locked = false;
  idle = 0;
  hintShown = false;
  announceStage();
}

// ---------- HUD ----------

// Ikonka celu w pasku (płótno 56 × 56): kafelek rodzaju, jajko, dymek, telefon, skrzynia, karteczka albo gwiazdka
// punktów.
function goalIcon(goal) {
  const icon = document.createElement("canvas");
  icon.className = "trojki-goal-icon";
  icon.width = 56;
  icon.height = 56;
  icon.setAttribute("aria-hidden", "true");
  const context = icon.getContext("2d");
  const draw = () => {
    context.clearRect(0, 0, 56, 56);
    if (goal.type === "collect") {
      context.fillStyle = KIND_INFO[goal.kind].color;
      context.beginPath();
      context.arc(28, 28, 24, 0, Math.PI * 2);
      context.fill();
      atlas.draw(context, KIND_INFO[goal.kind].sprite, 28, 29, { width: 36 });
    } else if (goal.type === "eggs") atlas.draw(context, "trojki-jajko", 28, 28, { width: 44 });
    else if (goal.type === "fogs") atlas.draw(context, "pracu-dymek", 28, 30, { width: 46 });
    else if (goal.type === "phones") atlas.draw(context, "pracu-telefon", 28, 28, { width: 46 });
    else if (goal.type === "crates") {
      context.fillStyle = "#c9a47e";
      context.fillRect(8, 8, 40, 40);
      context.fillStyle = "#d9303e";
      context.fillRect(24, 8, 8, 40);
    } else if (goal.type === "notes") {
      context.fillStyle = "#ffe680";
      context.fillRect(8, 8, 40, 40);
      context.fillStyle = "#e8465a";
      context.beginPath();
      context.arc(36, 20, 7, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillStyle = "#f4c542";
      context.font = '700 40px "Fredoka", system-ui';
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("★", 28, 30);
    }
  };
  if (atlas.ready()) draw();
  else
    atlas
      .ensure(64)
      .then(draw)
      .catch(() => {});
  return icon;
}

let goalsKey = "";
// Pasek gry: ruchy (mało — wyróżnione), punkty, pasek gwiazdek, cele z licznikami, Radość Sówki i Sowia pomoc.
function updateHud() {
  if (!run) return;
  const state = run.state;
  movesNode.textContent = String(state.moves);
  movesNode.parentElement.classList.toggle("is-low", state.moves <= 3);
  scoreNode.textContent = new Intl.NumberFormat("pl-PL").format(state.score);
  // Tryb bez końca nie ma gwiazdek — pasek gwiazdek znika.
  starFill.parentElement.hidden = state.endless;
  if (!state.endless) {
    const top = level.stars[2] || 1;
    starFill.style.transform = `scaleX(${Math.min(1, state.score / top)})`;
    starFill.parentElement.dataset.stars = String(
      state.score >= level.stars[2] ? 3 : state.score >= level.stars[1] ? 2 : state.score > 0 ? 1 : 0,
    );
  }
  const key = `${level.id}:${attempt}:${state.stage}`;
  if (goalsKey !== key) {
    goalsKey = key;
    goalsNode.replaceChildren(
      ...state.goals.map((goal, at) => {
        const item = document.createElement("li");
        item.dataset.goal = String(at);
        item.title = goalText(goal);
        const count = document.createElement("span");
        count.dataset.goalCount = "";
        item.append(goalIcon(goal), count);
        return item;
      }),
    );
  }
  state.goals.forEach((goal, at) => {
    const item = goalsNode.children[at];
    if (!item) return;
    const done = goal.done >= goal.count;
    item.classList.toggle("is-done", done);
    const text =
      goal.type === "score" ? `${Math.min(goal.done, goal.count)}` : `${Math.max(0, goal.count - goal.done)}`;
    item.lastChild.textContent = done ? "✓" : text;
    item.setAttribute("aria-label", `${goalText(goal)}: ${done ? "zrobione" : `zostało ${text}`}`);
  });
  joyFill.style.transform = `scaleX(${Math.min(1, state.joy / JOY.max)})`;
  const full = state.joy >= JOY.max && state.phase === "play";
  helpButton.disabled = !full;
  root.classList.toggle("is-help-ready", full);
  if (full && !helpAnnounced) {
    helpAnnounced = true;
    react({ type: "helpReady" });
  }
  if (!full) helpAnnounced = false;
}

// ---------- Sówka ----------

// Chowa dymek Sówki.
function hideBubble() {
  bubbleNode.hidden = true;
  if (bubbleTimer) clearTimeout(bubbleTimer);
  bubbleTimer = null;
}

// Dymek Sówki z tekstem: wyskakuje i znika po 1,8 s.
function showBubble(text) {
  if (!text) return;
  bubbleNode.textContent = text;
  bubbleNode.hidden = false;
  bubbleNode.animate?.(
    [
      { transform: "scale(0.6)", opacity: 0 },
      { transform: "scale(1.05)", opacity: 1, offset: 0.6 },
      { transform: "scale(1)", opacity: 1 },
    ],
    { duration: 220, easing: "ease-out" },
  );
  if (bubbleTimer) clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(hideBubble, 1800);
}

const OWL_SOUNDS = Object.freeze({
  hu: ["hu-hu", { volume: 0.35, pitch: 1.25 }],
  huhu: ["hu-hu", { volume: 0.6 }],
  huhuhu: ["hu-hu", { volume: 0.75, pitch: 1.1 }],
  trel: ["hu-hu", { volume: 0.85, pitch: 1.35 }],
  hura: ["rekord", { volume: 0.7 }],
  ojej: ["hu-hu", { volume: 0.5, pitch: 0.75 }],
  chichot: ["hu-hu", { volume: 0.5, pitch: 1.6 }],
  chrr: ["hu-hu", { volume: 0.25, pitch: 0.6 }],
});

// Zdarzenie gry → reakcja Sówki: dźwięk, dymek, lot nad planszę.
function react(event) {
  const command = director.handle(event, clock());
  if (!command) return null;
  if (command.sound && OWL_SOUNDS[command.sound]) play(...OWL_SOUNDS[command.sound]);
  showBubble(command.bubble);
  if (command.reaction === "fly") {
    const box = boardCanvas.getBoundingClientRect();
    owlView.fly({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
  }
  return command;
}

// Ruch gracza budzi śpiącą Sówkę (chichot) i zeruje licznik bezczynności.
function wake() {
  idle = 0;
  if (sleeping) {
    sleeping = false;
    director.stop();
    react({ type: "giggle" });
  }
}

// ---------- Ruchy ----------

// Czy gracz może teraz ruszać: plansza w grze, bez animacji i bez otwartej pauzy.
function canAct() {
  return Boolean(run) && screen === "game" && run.state.phase === "play" && !locked && !pause.isOpen();
}

// Dotyk gracza: pełna płynność na chwilę, pobudka Sówki, podpowiedź znika.
function noteInteraction() {
  lastInteraction = performance.now();
  wake();
  if (hintShown) {
    hintShown = false;
    renderer.setHint(null);
  }
}

// Ręka samouczka nad polami ruchu (współrzędne względem planszy).
function placeHand(move) {
  const box = boardCanvas.getBoundingClientRect();
  const wrap = handNode.parentElement.getBoundingClientRect();
  const from = renderer.cellCenter(move.a);
  const to = renderer.cellCenter(move.b ?? move.a);
  showHand(handNode, {
    from: { x: from.x + box.left - wrap.left, y: from.y + box.top - wrap.top },
    to: { x: to.x + box.left - wrap.left, y: to.y + box.top - wrap.top },
  });
}

// ---------- Wskazówka Sowiego Eventu ----------

// Licznik śledztwa: wygrane poziomy i ukończone etapy trybu bez końca (trwająca wędrówka jeszcze nie jest w stanie).
function countWins() {
  const live = run?.state.endless && run.state.phase !== "over" ? run.state.stagesDone : 0;
  tropy.licznik(progressState.stats.wins + progressState.endless.stages + live);
}

// Lupa na nowej planszy, gdy wskazówka czeka: przy zwykłym kafelku, w środku planszy, jeśli się da. Losowanie nie
// rusza generatora planszy.
function dropClue() {
  if (!run || clueCell >= 0 || !tropy.czeka()) return;
  const { board } = run;
  const plain = board.cells.map((_, at) => at).filter((at) => swappable(board, at) && !board.cells[at].item.special);
  const middle = plain.filter((at) => {
    const col = at % board.cols;
    const row = Math.floor(at / board.cols);
    return col > 0 && col < board.cols - 1 && row > 1 && row < board.rows - 1;
  });
  const from = middle.length ? middle : plain;
  if (!from.length) return;
  clueCell = from[Math.floor(Math.random() * from.length)];
  clueNode.innerHTML = tropy.rysunek();
  clueNode.hidden = false;
  placeClue();
}

// Lupa w prawym dolnym rogu swojego pola (współrzędne względem planszy).
function placeClue() {
  if (clueCell < 0) return;
  const box = boardCanvas.getBoundingClientRect();
  const wrap = clueNode.parentElement.getBoundingClientRect();
  const center = renderer.cellCenter(clueCell);
  const size = renderer.cellSize();
  clueNode.style.setProperty("--x", `${center.x + box.left - wrap.left + size * 0.24}px`);
  clueNode.style.setProperty("--y", `${center.y + box.top - wrap.top + size * 0.24}px`);
  clueNode.style.setProperty("--size", `${Math.round(size * 0.62)}px`);
}

// Zdejmuje lupę z planszy (zebrana, nowa plansza).
function hideClue() {
  clueCell = -1;
  clueNode.hidden = true;
}

// Zbity kafelek z lupą (układem, mocą albo w finale; także moc odpalona albo zrobiona na tym polu) — wskazówka jest
// gracza.
const CLUE_STEPS = new Set(["clear", "create", "fire", "combo"]);
function collectClue(steps) {
  if (clueCell < 0 || !steps.some((step) => CLUE_STEPS.has(step.type) && step.at === clueCell)) return;
  hideClue();
  tropy.podnies();
}

// Podpowiedź ruchu (kołysanie kafelków), na życzenie z ręką samouczka.
function showHint(withHand = false) {
  if (!run || run.state.phase !== "play") return;
  const move = run.hint();
  if (!move) return;
  hintShown = true;
  renderer.setHint(move);
  if (withHand) {
    handMove = move;
    placeHand(move);
  }
}

// Chowa rękę samouczka.
function hideHand() {
  handMove = null;
  showHand(handNode, null);
}

// Wynik ruchu: niedozwolony — cofnięcie i reakcja; dozwolony — dźwięki, combo, reakcje Sówki, animacja i HUD po niej.
function handleResult(result, { source = "move" } = {}) {
  if (!result) return;
  if (!result.valid) {
    renderer.play(result.steps);
    if (result.steps.some((step) => step.type === "swapBack")) play("klik", { pitch: 0.6, volume: 0.5 });
    for (const event of result.events || []) react(event);
    return;
  }
  locked = true;
  hideHand();
  renderer.select(-1);
  renderer.setHint(null);
  selected = -1;
  hintShown = false;
  const move = result.events.find((event) => event.type === "move" || event.type === "help");
  if (move) {
    if (move.combo >= 2) showCombo(move.combo);
    if (move.created.length) play("lisc-teczowy", { volume: 0.5, pitch: 1.2 });
    if (move.fired.length) play("humbak-plusk", { volume: 0.55 });
    if (move.eggs) react({ type: "egg" });
    if (move.goalsDone.length) {
      react({ type: "goal" });
      announce(`Cel zrobiony: ${move.goalsDone.map((at) => goalText(run.state.goals[at])).join(", ")}.`);
    }
    if (move.shuffled) react({ type: "shuffle" });
  }
  const waves = new Set(result.steps.filter((step) => step.type === "clear").map((step) => step.wave));
  [...waves].forEach((wave, index) =>
    setTimeout(() => play("polaczenie", { pitch: 1 + index * 0.08, volume: 0.6 }), index * 260),
  );
  for (const event of result.events) {
    if (event.type === "move" || event.type === "help") react(event);
    else if (["lowMoves", "half", "gift", "cozy"].includes(event.type)) react(event);
  }
  if (source === "help") react({ type: "help" });
  collectClue(result.steps);
  renderer.play(result.steps, {
    onDone: () => {
      renderer.sync(run.board);
      locked = false;
      updateHud();
      afterAnimation();
    },
  });
  updateHud();
}

// Napis combo nad planszą („Super! ×3”).
function showCombo(count) {
  const word = comboWord(count);
  if (!word) return;
  showBanner(`${word} ×${count}`);
}

// Napis nad planszą (combo, „Etap 3 ✓ +8 ruchów”, „+5 ruchów”) — rośnie, unosi się i znika.
function showBanner(text) {
  comboNode.textContent = text;
  comboNode.hidden = false;
  comboNode
    .animate?.(
      [
        { transform: "translate(-50%, -50%) scale(0.4)", opacity: 0 },
        { transform: "translate(-50%, -50%) scale(1.15)", opacity: 1, offset: 0.25 },
        { transform: "translate(-50%, -60%) scale(1)", opacity: 1, offset: 0.75 },
        { transform: "translate(-50%, -75%) scale(0.95)", opacity: 0 },
      ],
      { duration: 1100, easing: "ease-out" },
    )
    .finished?.then?.(() => {
      comboNode.hidden = true;
    });
}

// Po animacji ruchu: finał, przegrana, następny etap albo koniec ruchów w trybie bez końca.
function afterAnimation() {
  if (!run) return;
  if (run.state.phase === "finale") startFinale();
  else if (run.state.phase === "lost") showLose();
  else if (run.state.phase === "stage") advanceStage();
  else if (run.state.phase === "out") showEndlessOut();
}

// Próba zamiany dwóch pól (przeciągnięcie albo dwa stuknięcia).
function attemptSwap(a, b) {
  if (!canAct()) return;
  noteInteraction();
  play("klik", { volume: 0.4 });
  handleResult(run.swap(a, b));
}

// Stuknięcie w pole: odpalenie mocy, zamiana z zaznaczonym sąsiadem albo zaznaczenie / odznaczenie.
function tapCell(cell) {
  if (!canAct()) return;
  noteInteraction();
  const item = run.board.cells[cell]?.item;
  if (item?.special && (selected === -1 || selected === cell)) {
    handleResult(run.tap(cell));
    return;
  }
  if (selected >= 0 && selected !== cell && adjacent(run.board, selected, cell)) {
    const from = selected;
    selected = -1;
    renderer.select(-1);
    attemptSwap(from, cell);
    return;
  }
  if (selected === cell || !swappable(run.board, cell)) {
    selected = -1;
  } else {
    selected = cell;
    play("klik", { volume: 0.3, pitch: 1.3 });
  }
  renderer.select(selected);
}

// Sowia pomoc przy pełnej Radości Sówki.
function useHelp() {
  if (!canAct() || run.state.joy < JOY.max) return;
  noteInteraction();
  handleResult(run.help(), { source: "help" });
}

// Finał wygranej: muzyka finału, pozostałe ruchy jako Pióra, potem okno wygranej.
function startFinale() {
  locked = true;
  react({ type: "finale" });
  audio?.playMusic(FINALE_MUSIC)?.catch?.(() => {});
  const finale = run.finale();
  if (finale.feathers) play("humbak-plusk", { volume: 0.7 });
  collectClue(finale.steps);
  renderer.play(finale.steps, {
    onDone: () => {
      renderer.sync(run.board);
      updateHud();
      showWin(finale);
    },
  });
  updateHud();
}

// Wynik poziomu do zapisu (gwiazdki, rekord, statystyki), zapis i metryki Akademii.
function finishRecord(won) {
  recordResult(progressState, level.id, {
    won,
    stars: run.state.stars,
    score: run.state.score,
    stats: run.state.stats,
    totalLevels: LEVELS.length,
  });
  save();
  countWins();
  reportProgress({ combo: run.state.stats.bestCombo });
}

// Okno wygranej: gwiazdki, punkty, „Mapa” i „Dalej” (następny poziom).
function showWin() {
  finishRecord(true);
  const stars = run.state.stars;
  react({ type: "won", stars });
  play("rekord");
  announce(`Wygrana! Gwiazdki: ${stars} z 3. Punkty: ${run.state.score}.`);
  const content = document.createElement("div");
  content.className = "trojki-result";
  const starRow = document.createElement("p");
  starRow.className = "trojki-result-stars";
  starRow.setAttribute("aria-label", `Gwiazdki: ${stars} z 3`);
  [0, 1, 2].forEach((index) => {
    const star = document.createElement("span");
    star.textContent = index < stars ? "★" : "☆";
    star.className = index < stars ? "is-earned" : "";
    star.style.animationDelay = `${index * 0.25}s`;
    starRow.append(star);
  });
  const score = document.createElement("p");
  score.innerHTML = `Punkty: <strong data-result-score>${new Intl.NumberFormat("pl-PL").format(run.state.score)}</strong>`;
  content.append(starRow, score);
  const next = levelById(level.id + 1);
  locked = true;
  openModal({
    title: stars >= 3 ? "Trzy gwiazdki!" : "Brawo!",
    content,
    className: "trojki-result-modal is-win",
    actions: [
      { label: "Mapa", onClick: (close) => close() || showMap() },
      ...(next
        ? [
            {
              label: "Dalej",
              primary: true,
              onClick: (close) => {
                close();
                openStartCard(next.id);
              },
            },
          ]
        : []),
    ],
    onClose: () => {
      locked = false;
      if (screen === "game" && run?.state.phase !== "play") showMap();
    },
  });
}

// Czego zabrakło do pierwszego niezrobionego celu („Brakowało: 4 truskawek.”).
function missingText() {
  const left = run.state.goals.filter((goal) => goal.done < goal.count);
  if (!left.length) return "";
  const goal = left[0];
  const rest = goal.count - goal.done;
  return `Brakowało: ${goalText({ ...goal, count: rest }).replace(/^\S+\s/, "")}.`;
}

// Okno przegranej: czego zabrakło, „Mapa” i „Spróbuj jeszcze raz”.
function showLose() {
  finishRecord(false);
  react({ type: "lose" });
  play("koniec-gry");
  announce(`Koniec ruchów. ${missingText()}`);
  const content = document.createElement("div");
  content.className = "trojki-result";
  const text = document.createElement("p");
  text.textContent = missingText();
  content.append(text);
  locked = true;
  openModal({
    title: "Ojej, zabrakło ruchów",
    content,
    className: "trojki-result-modal is-lose",
    actions: [
      { label: "Mapa", onClick: (close) => close() || showMap() },
      {
        label: "Spróbuj jeszcze raz",
        primary: true,
        onClick: (close) => {
          close();
          startLevel(level.id, { skipIntro: true });
        },
      },
    ],
    onClose: () => {
      locked = false;
      if (screen === "game" && run?.state.phase !== "play") showMap();
    },
  });
}

// ---------- Tryb bez końca: koniec ruchów, zapas ruchów za Wypluffki, koniec wędrówki ----------

// „1 ruch”, „3 ruchy”, „5 ruchów”.
const MOVE_FORMS = Object.freeze(["ruch", "ruchy", "ruchów"]);
const movesWord = (count) => plural(count, MOVE_FORMS);

/**
 * Stan Sowiego Banku dla okna „Koniec ruchów”: portfel czytany dopiero teraz (gry na co dzień go nie potrzebują).
 * → { status: "online" | "offline" | "brak-portfela" | "podglad", stock, saldo }
 */
async function bankInfo() {
  const bank = cloud?.bank;
  // Podgląd i wersja demo (`html.sowie-demo` — w demo nie ma Dziupli ani Wypluffków): bez Sowiego Banku.
  const demo = document.documentElement.classList.contains("sowie-demo");
  if (!SAVE_ENABLED || demo || !bank?.useStock) return { status: "podglad", stock: 0, saldo: 0 };
  try {
    // Świeży odczyt z serwera: w grze nie ma nasłuchu portfela, a pamięć telefonu po transakcji bywa nieaktualna.
    await Promise.race([bank.load?.({ fresh: true }), wait(WALLET_WAIT_MS)]);
  } catch {
    // bez portfela — niżej „offline” albo „brak-portfela”
  }
  const wallet = bank.known?.() ? bank.wallet() : null;
  if (bank.available?.() !== "online") return { status: "offline", stock: stockOf(wallet, MOVES_STOCK), saldo: 0 };
  if (!wallet) return { status: "brak-portfela", stock: 0, saldo: 0 };
  return { status: "online", stock: stockOf(wallet, MOVES_STOCK), saldo: wallet.saldo };
}

// Ruchy z zapasu albo z zakupu trafiają do wędrówki — gra toczy się dalej.
function resumeWithMoves(count, text) {
  const result = run.addMoves(count, { source: "zapas" });
  if (!result.valid) return;
  locked = false;
  idle = 0;
  react({ type: "moreMoves" });
  play("lisc-teczowy", { volume: 0.6 });
  showBanner(`+${count} ${movesWord(count)}`);
  toasts.show(text, { duration: 2600 });
  announce(`${text} Ruchy: ${run.state.moves}.`);
  updateHud();
}

/**
 * Koniec ruchów w trybie bez końca: „Weź 5 ruchów z zapasu” (gdy w zapasie są ruchy), „Kup 5 ruchów” za Wypluffki
 * (zakup i zużycie w jednej transakcji — `use`) albo „Zakończ wędrówkę”. Bez sieci, bez portfela i w podglądzie —
 * tylko zakończenie (z krótką informacją). Zamknięcie okna to też zakończenie.
 */
async function showEndlessOut() {
  const current = run;
  locked = true;
  react({ type: "out" });
  play("koniec-gry", { volume: 0.5 });
  const info = await bankInfo();
  if (run !== current || current.state.phase !== "out") return;
  const content = document.createElement("div");
  content.className = "trojki-result trojki-out";
  const summary = document.createElement("p");
  summary.innerHTML = `Etap <strong>${current.state.stage}</strong> · Punkty: <strong data-result-score>${formatPl(current.state.score)}</strong>`;
  const record = document.createElement("p");
  record.className = "trojki-out-record";
  record.textContent = `Rekord: ${formatPl(Math.max(endlessBestBefore, current.state.score))}`;
  const stock = document.createElement("p");
  stock.className = "trojki-out-stock";
  stock.dataset.outStock = String(info.stock);
  const notes = {
    online: `Zapas ruchów: ${formatPl(info.stock)}. Ruchy kupisz za Wypluffki — tutaj albo w Sowim Butiku w Dziupli.`,
    offline: "Sowi Bank jest offline — ruchów z zapasu nie da się teraz wziąć.",
    "brak-portfela": "Sowi Bank nie ma jeszcze Twojego konta — zapasu ruchów na razie nie ma.",
    podglad: "W podglądzie i w wersji demo nie ma zapasu ruchów.",
  };
  stock.textContent = notes[info.status];
  content.append(summary, record, stock);
  const take = Math.min(MOVES_TAKE, info.stock);
  const price = MOVES_PACK?.cena || 0;
  let chosen = false;
  const actions = [
    {
      label: "Zakończ wędrówkę",
      onClick: (close) => {
        chosen = true;
        close();
        finishEndless();
      },
    },
  ];
  if (info.status === "online" && take > 0) {
    actions.push({
      label: `Weź ${take} ${movesWord(take)} z zapasu`,
      primary: true,
      onClick: async (close) => {
        chosen = true;
        close();
        const result = await useStock(MOVES_STOCK, take, { cloud });
        if (run !== current) return;
        if (!result.ok) return outFailed(result.reason);
        resumeWithMoves(take, `Z zapasu: +${take} ${movesWord(take)}. W zapasie: ${formatPl(result.zapas)}.`);
      },
    });
  } else if (info.status === "online" && MOVES_PACK) {
    actions.push({
      label: `Kup ${MOVES_TAKE} ${movesWord(MOVES_TAKE)} · ${formatPl(price)} Wypluffków`,
      primary: info.saldo >= price,
      onClick: async (close) => {
        chosen = true;
        close();
        const result = await buyItem(MOVES_PACK.id, { cloud, use: MOVES_TAKE });
        if (run !== current) return;
        if (!result.ok) return outFailed(result.reason);
        play("zakup");
        resumeWithMoves(
          MOVES_TAKE,
          `Kupione: +${MOVES_TAKE} ${movesWord(MOVES_TAKE)} za ${formatPl(result.cena)} Wypluffków. Saldo: ${formatPl(result.saldo)}.`,
        );
      },
    });
  }
  openModal({
    title: "Ojej, koniec ruchów",
    content,
    className: "trojki-result-modal is-lose is-endless",
    actions,
    onClose: () => {
      if (!chosen && run === current && current.state.phase === "out") finishEndless();
    },
  });
}

// Zakup albo zapas się nie udał (np. za mało Wypluffków) — komunikat i to samo okno jeszcze raz.
function outFailed(reason) {
  const texts = {
    saldo: "Za mało Wypluffków. Doładujesz je w Sowiej Dziupli (zielony „+”).",
    zapas: "W zapasie nie ma już tylu ruchów.",
    offline: "Sowi Bank jest offline — spróbuj, gdy wróci zasięg.",
    "brak-portfela": "Sowi Bank nie ma jeszcze Twojego konta.",
  };
  toasts.show(texts[reason] || "Coś poszło nie tak w Sowim Banku. Spróbuj jeszcze raz.", { duration: 3200 });
  showEndlessOut();
}

/**
 * Koniec wędrówki: zapis (rekord punktów i etapu, liczniki, statystyki), Akademia, podsumowanie z „Nowy rekord!”.
 * `quiet` — bez okna (wyjście na mapę albo nowy poziom w trakcie wędrówki; wynik i tak się liczy).
 */
function finishEndless({ quiet = false } = {}) {
  if (!run?.state.endless || run.state.phase === "over") return;
  const ended = run;
  ended.end();
  const { record } = recordEndless(progressState, {
    score: ended.state.score,
    stage: ended.state.stage,
    stagesDone: ended.state.stagesDone,
    bought: ended.state.bought,
    stats: ended.state.stats,
  });
  const fresh = record && ended.state.score > endlessBestBefore;
  save();
  countWins();
  reportProgress({ combo: ended.state.stats.bestCombo });
  if (quiet) return;
  react({ type: "won", stars: fresh ? 3 : 1 });
  play(fresh ? "rekord" : "klik");
  announce(`Koniec wędrówki. Etap ${ended.state.stage}. Punkty: ${ended.state.score}.${fresh ? " Nowy rekord!" : ""}`);
  const content = document.createElement("div");
  content.className = "trojki-result";
  const score = document.createElement("p");
  score.innerHTML = `Punkty: <strong data-result-score>${formatPl(ended.state.score)}</strong>`;
  const stage = document.createElement("p");
  stage.textContent = `Doszło Ci się do etapu ${ended.state.stage} (ukończone: ${ended.state.stagesDone}).`;
  const best = document.createElement("p");
  best.className = "trojki-out-record";
  best.textContent = fresh ? "Nowy rekord!" : `Rekord: ${formatPl(progressState.endless.best)}`;
  content.append(score, stage, best);
  locked = true;
  openModal({
    title: fresh ? "Nowy rekord!" : "Koniec wędrówki",
    content,
    className: "trojki-result-modal is-win is-endless",
    actions: [
      { label: "Mapa", onClick: (close) => close() || showMap() },
      {
        label: "Jeszcze raz",
        primary: true,
        onClick: (close) => {
          close();
          startEndless({ skipIntro: true });
        },
      },
    ],
    onClose: () => {
      locked = false;
      if (screen === "game" && run === ended) showMap();
    },
  });
}

// ---------- Zapis ----------

// Stan do porównań: bez znacznika czasu, klucze i obejrzane karty w stałej kolejności — zapis tylko po zmianie
// i łączenie zapisów dwóch telefonów bez „odbijania” zapisów między nimi.
const sortKeys = (value) =>
  Array.isArray(value)
    ? value.map(sortKeys)
    : value && typeof value === "object"
      ? Object.fromEntries(
          Object.keys(value)
            .sort()
            .map((key) => [key, sortKeys(value[key])]),
        )
      : value;
// Klucz stanu do porównań (klucze posortowane, bez czasu zapisu) — zapis tylko po zmianie.
const stateKey = (state) =>
  JSON.stringify(
    sortKeys({ ...state, savedAt: 0, tutorial: { ...state.tutorial, seen: [...(state.tutorial?.seen || [])].sort() } }),
  );
let savedKey = "";

// Zapis po każdym końcu poziomu i przy zejściu do tła (Analiza 5, rozdz. 13.1) — tylko gdy stan się zmienił.
function save({ force = false } = {}) {
  if (!SAVE_ENABLED || !cloud?.saveGameState) return;
  const key = stateKey(progressState);
  if (!force && key === savedKey) return;
  savedKey = key;
  progressState.savedAt = Date.now();
  cloud.saveGameState(GAME_ID, progressState, {
    immediate: true,
    saveVersion: SAVE_VERSION,
    summary: summaryOf(progressState),
  });
}

// Wczytanie zapisu z chmury, „Powtórz samouczki”, otwarcie nowych poziomów i łączenie z nowszym zapisem z innego
// telefonu.
async function loadProgress() {
  if (!SAVE_ENABLED || !cloud?.loadGameState) return;
  try {
    const saved = await cloud.loadGameState(GAME_ID);
    if (saved) progressState = loadState(saved);
  } catch {
    // brak zapisu — zaczynamy od nowa
  }
  // „Powtórz samouczki we wszystkich grach” (menu → Sowa): karty „Nowość” pokażą się znowu.
  if (cloud?.game?.(GAME_ID)?.tutorialDone === false) {
    progressState.tutorial = { ...progressState.tutorial, done: false, seen: [] };
    cloud.updateGame?.(GAME_ID, { tutorialDone: true });
  }
  // Nowe rozdziały (2026-12-01): kto wygrał poziom 45, gdy był ostatni, ma otwarty poziom 46. Bez osobnego zapisu
  // przy wejściu — wyższe `unlocked` trafi do bazy z najbliższym zapisem (koniec poziomu albo wędrówki).
  openUnlocked(progressState, LEVELS.length);
  savedKey = stateKey(progressState);
  // Nowszy zapis z innego telefonu: łączymy oba (więcej gwiazdek, wyższe odblokowanie — nic się nie cofa).
  cloud?.setMergeHandler?.(GAME_ID, mergeRemote);
}

// Zapis z innego urządzenia (dokument gry z bazy) → połączenie ze stanem tej strony.
function mergeRemote(doc) {
  let remote = null;
  try {
    remote = typeof doc?.state === "string" ? loadState(JSON.parse(doc.state)) : null;
  } catch {
    remote = null;
  }
  if (!remote) return;
  const merged = openUnlocked(mergeStates(progressState, remote), LEVELS.length);
  const changed = stateKey(merged) !== stateKey(progressState);
  progressState = merged;
  // Zapis tylko, gdy ten telefon ma coś, czego w bazie nie ma.
  if (stateKey(merged) !== stateKey(remote)) save({ force: true });
  else savedKey = stateKey(merged);
  if (!changed) return;
  countWins();
  if (screen === "map") showMap();
  reportProgress();
}

// Sowia Akademia (rozdz. 13.2): poziomy, gwiazdki, poziomy na 3 gwiazdki, wygrane, pisklęta i combo poziomu.
function reportProgress({ combo = 0 } = {}) {
  if (!SAVE_ENABLED) return;
  const summary = summaryOf(progressState);
  progress.emit(EVENTS.IDLE, {
    gameId: GAME_ID,
    levels: summary.level,
    stars: summary.stars,
    three: summary.three,
    wins: progressState.stats.wins,
    owlets: progressState.stats.owlets,
    combo,
  });
}

// ---------- Gesty i klawiatura ----------

// Położenie wskaźnika w pikselach CSS płótna planszy.
function canvasPoint(event) {
  const box = boardCanvas.getBoundingClientRect();
  return { x: event.clientX - box.left, y: event.clientY - box.top };
}

boardCanvas.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (run && locked && renderer.busy()) {
    // Stuknięcie w trakcie spadania przyspiesza animację (rozdz. 6.1).
    renderer.skip();
    return;
  }
  if (!canAct()) return;
  const point = canvasPoint(event);
  const cell = renderer.cellAt(point.x, point.y);
  noteInteraction();
  if (cell < 0) return;
  press = { id: event.pointerId, cell, x: point.x, y: point.y, moved: false };
  try {
    boardCanvas.setPointerCapture(event.pointerId);
  } catch {
    // syntetyczny wskaźnik (testy)
  }
});

boardCanvas.addEventListener("pointermove", (event) => {
  if (!press || press.id !== event.pointerId) return;
  const point = canvasPoint(event);
  const dx = point.x - press.x;
  const dy = point.y - press.y;
  const cell = renderer.cellSize();
  const threshold = cell / 3;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) {
    renderer.setDrag({
      cell: press.cell,
      dx: Math.max(-0.2, Math.min(0.2, dx / cell)),
      dy: Math.max(-0.2, Math.min(0.2, dy / cell)),
    });
    return;
  }
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const cols = run.board.cols;
  const row = Math.floor(press.cell / cols);
  const col = press.cell % cols;
  let target = -1;
  if (horizontal && dx > 0 && col < cols - 1) target = press.cell + 1;
  else if (horizontal && dx < 0 && col > 0) target = press.cell - 1;
  else if (!horizontal && dy > 0 && row < run.board.rows - 1) target = press.cell + cols;
  else if (!horizontal && dy < 0 && row > 0) target = press.cell - cols;
  const from = press.cell;
  press = null;
  renderer.setDrag(null);
  selected = -1;
  renderer.select(-1);
  if (target >= 0) attemptSwap(from, target);
});

// Puszczenie palca bez przeciągnięcia — stuknięcie w pole.
function endPress(event, cancelled) {
  if (!press || press.id !== event.pointerId) return;
  const cell = press.cell;
  press = null;
  renderer.setDrag(null);
  if (!cancelled) tapCell(cell);
}
boardCanvas.addEventListener("pointerup", (event) => endPress(event, false));
boardCanvas.addEventListener("pointercancel", (event) => endPress(event, true));

boardCanvas.addEventListener("keydown", (event) => {
  if (!run || event.altKey || event.ctrlKey || event.metaKey) return;
  const cols = run.board.cols;
  const rows = run.board.rows;
  const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (moves[event.key]) {
    event.preventDefault();
    noteInteraction();
    const [dx, dy] = moves[event.key];
    if (selected >= 0) {
      const col = (selected % cols) + dx;
      const row = Math.floor(selected / cols) + dy;
      if (col >= 0 && col < cols && row >= 0 && row < rows) {
        const from = selected;
        selected = -1;
        renderer.select(-1);
        attemptSwap(from, row * cols + col);
      }
      return;
    }
    const start = cursor >= 0 ? cursor : Math.floor(rows / 2) * cols + Math.floor(cols / 2);
    const col = Math.max(0, Math.min(cols - 1, (start % cols) + dx));
    const row = Math.max(0, Math.min(rows - 1, Math.floor(start / cols) + dy));
    cursor = row * cols + col;
    renderer.select(cursor);
    announce(`Kolumna ${col + 1}, rząd ${row + 1}`);
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (cursor < 0) return;
    tapCell(cursor);
    if (selected < 0) renderer.select(cursor);
  } else if (event.key === "Escape") {
    selected = -1;
    renderer.select(cursor);
  }
});

owlButton.addEventListener("click", () => {
  wake();
  if (run?.state.joy >= JOY.max && canAct()) useHelp();
  else react({ type: "giggle" });
});
helpButton.addEventListener("click", () => useHelp());

// ---------- Pauza, instrukcja, tło ----------

const pause = createPauseMenu({
  root,
  shell: null,
  gameId: GAME_ID,
  guide: GUIDE,
  audio: () => audio,
  atlas,
  sprites: TROJKI_SPRITES,
  onResume: () => {
    lastInteraction = performance.now();
  },
  onRestart: () => {
    if (mode === "endless") startEndless({ skipIntro: true });
    else if (level) startLevel(level.id, { skipIntro: true });
  },
  onExit: () => {
    // Wyjście w trakcie wędrówki bez końca — wynik się liczy (zapis od razu).
    if (mode === "endless") {
      finishEndless({ quiet: true });
      cloud?.flush?.();
    }
    location.assign("../");
  },
});

pauseButton.addEventListener("click", () => {
  if (screen === "game") pause.open("gracz");
});
root.querySelectorAll("[data-guide]").forEach((button) =>
  button.addEventListener("click", () => {
    const content = renderGuide(GUIDE, { atlas, sprites: TROJKI_SPRITES });
    openModal({
      title: "Jak grać — Sowie Trójki",
      content,
      className: "is-guide",
      actions: [{ label: "Rozumiem", primary: true, onClick: (close) => close() }],
    });
  }),
);
mapButton.addEventListener("click", () => {
  if (screen !== "game") return;
  // Wędrówka bez końca kończy się wyjściem na mapę — wynik i rekord się liczą.
  if (mode === "endless") finishEndless({ quiet: true });
  showMap();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    if (screen === "game" && run?.state.phase === "play" && !pause.isOpen()) pause.open("tlo");
    save();
  }
  lastRaf = 0;
  lastFrame = 0;
  limiter.reset();
});

// ---------- Pętla ----------

// Czy coś się dzieje (dotyk, animacja, reakcja Sówki, podpowiedź, ręka) — wtedy pełna płynność, w spoczynku 30
// klatek/s.
function busy() {
  return (
    Boolean(press) ||
    performance.now() - lastInteraction < 1500 ||
    renderer.animating() ||
    owlView.animating() ||
    Boolean(director.current(clock())) ||
    hintShown ||
    Boolean(handMove)
  );
}

let lastRaf = 0;
let lastFrame = 0;

// Klatka pętli: limit klatek, animacja i rysowanie planszy i Sówki, podpowiedź po 5 s (Tryb Przytulny — 3 s), sen Sówki
// po 40 s.
function frame(time) {
  requestAnimationFrame(frame);
  const rafDelta = lastRaf ? (time - lastRaf) / 1000 : 0;
  lastRaf = time;
  const target = busy() ? quality.fps() : Math.min(30, quality.fps());
  if (limiter.rate() !== target) limiter.setRate(target);
  if (lastFrame && !limiter.tick(rafDelta)) return;
  const dt = lastFrame ? Math.min(0.1, (time - lastFrame) / 1000) : 0;
  lastFrame = time;
  quality.sample(dt, target);
  meter.frame();
  if (screen !== "game" || !run) return;
  if (!testHold) renderer.update(dt);
  renderer.draw(dt);
  owlView.draw(dt, director.current(clock()), clock());
  // Podpowiedź po kilku sekundach bez ruchu, sen Sówki po 40 s.
  if (canAct()) {
    idle += dt;
    const after = settings().cozy ? HINT_AFTER_COZY : HINT_AFTER;
    if (!hintShown && idle >= after) {
      showHint();
      react({ type: "think" });
    }
    if (!sleeping && idle >= SLEEP_AFTER) {
      sleeping = true;
      react({ type: "sleep" });
    }
  }
}

// ---------- Start ----------

(async function start() {
  if (previewNote) previewNote.hidden = !PREVIEW;
  try {
    await cloud?.ready;
  } catch {
    // bez chmury — gra działa w pamięci
  }
  await loadProgress();
  if (SAVE_ENABLED) {
    progress.emit(EVENTS.VISIT, { gameId: GAME_ID });
    reportProgress();
  }
  ready = true;
  countWins();
  tropy.onZmiana(countWins);
  if (params.get("poziom")) {
    await startLevel(Number(params.get("poziom")) || 1, { skipIntro: params.get("nowosc") !== "1" });
  } else showMap();
  resize();
})();
requestAnimationFrame(frame);

fetch(new URL("audio.json", AUDIO_BASE))
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`audio.json: ${response.status}`))))
  .then((manifest) => {
    audio = createAudio({ manifest, baseUrl: AUDIO_BASE, preloadOnUnlock: GAME_SOUNDS });
    if (cloud) connectAudioSettings(audio, cloud);
    audio.bindUnlock(window, { ignore: (event) => Boolean(event.target?.closest?.("a[href]")) });
    if (screen === "game") audio.playMusic(MUSIC)?.catch?.(() => {});
  })
  .catch(() => {});

pauseButton.innerHTML = ICONS.pause;

// ---------- Haki testowe ----------

// Testy: dokończenie wszystkich animacji od razu.
function settle() {
  for (let round = 0; round < 30 && (renderer.busy() || locked); round += 1) {
    renderer.skip();
    if (!renderer.busy() && locked && run?.state.phase === "play") locked = false;
  }
}

window.SowieTrojki = Object.freeze({
  ready: () => ready,
  atlasReady: () => atlas.ready(),
  screen: () => screen,
  preview: () => PREVIEW,
  level: () => level?.id ?? null,
  state: () =>
    run
      ? JSON.parse(
          JSON.stringify({
            phase: run.state.phase,
            moves: run.state.moves,
            score: run.state.score,
            joy: run.state.joy,
            stars: run.state.stars,
            goals: run.state.goals,
            giftUsed: run.state.giftUsed,
            stats: run.state.stats,
          }),
        )
      : null,
  progress: () => JSON.parse(JSON.stringify(progressState)),
  board: () => (run ? boardToText(run.board) : null),
  start: (id = 1, options = {}) => startLevel(id, { skipIntro: true, ...options }),
  // Tryb bez końca (od 2026-12-01): start wędrówki, stan (etap, faza, ruchy), etap ukończony od razu (cele zrobione).
  mode: () => mode,
  startEndless: (options = {}) => startEndless({ skipIntro: true, ...options }),
  endless: () =>
    run?.state.endless
      ? {
          stage: run.state.stage,
          phase: run.state.phase,
          moves: run.state.moves,
          score: run.state.score,
          stagesDone: run.state.stagesDone,
          bought: run.state.bought,
          goals: JSON.parse(JSON.stringify(run.state.goals)),
          board: [...run.level.board],
        }
      : null,
  finishEndless: () => finishEndless(),
  map: () => showMap(),
  setLayout: (rows) => {
    setLayout(run.board, rows);
    renderer.sync(run.board);
  },
  setGoalDone: (at, done) => {
    run.state.goals[at].done = done;
    updateHud();
  },
  // Liczba w celu (testy trybu bez końca: cel nie do zrobienia jednym ruchem).
  setGoalCount: (at, count) => {
    run.state.goals[at].count = count;
    updateHud();
  },
  setMoves: (moves) => {
    run.state.moves = moves;
    updateHud();
  },
  setJoy: (value) => {
    run.state.joy = value;
    updateHud();
  },
  swap: (a, b) => attemptSwap(a, b),
  tap: (cell) => tapCell(cell),
  help: () => useHelp(),
  // Wskazówka Sowiego Eventu: pole z lupą (−1 — brak).
  clue: () => clueCell,
  hint: () => run?.hint() ?? null,
  cellCenter: (cell) => renderer.cellCenter(cell),
  cellSize: () => renderer.cellSize(),
  busy: () => locked || renderer.busy(),
  settle,
  hold: (on = true) => {
    testHold = Boolean(on);
  },
  owl: () => ({ last: director.last(), current: director.current(clock()), view: owlView.state() }),
  bubble: () => (bubbleNode.hidden ? null : bubbleNode.textContent),
  music: () => audio?.currentMusic?.() ?? null,
  renderStats: () => renderer.stats(),
  quality: () => ({
    level: quality.level(),
    mode: quality.mode(),
    dpr: renderer.size().ratio,
    canvasWidth: boardCanvas.width,
    fps: limiter.rate(),
    busy: busy(),
  }),
  setQualityLevel: (value) => quality.setAutoLevel(value),
});
