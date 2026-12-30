// Sowia Farma — strona gry (Analiza 8, etapy F2–F9: świat i sterowanie, zapis w chmurze). Mapa farmy z kafelków,
// Sówka (przelot po stuknięciu, kolejka przy przeciąganiu palcem, kroki klawiaturą), kamera za Sówką, pasek narzędzi
// w strefie kciuka, HUD (dzień i pora roku, pogoda, Dziupaki, mapa, pauza), podpowiedź w jednej linijce, arkusze
// (Poranek, Kończysz dzień?, plecak, prognoza, mapa, dom, szklarnia, miasteczko ze sklepami, opis kafelka), sen z nocą
// i karta „Poranek”, dźwięk, automat płynności (Analiza 6), licznik `?perf=1` i haki testowe `window.SowiaFarma`.
//
// Zapis i SowieGry (etap F9, Analiza 8 rozdz. 15): gra jest w rejestrze SowiePlatform (karta w Dziupli, Rekordy,
// Akademia, Galeria) — podsumowanie farmy i postęp Akademii idą do profilu. Sam stan farmy trafia do dokumentu gry
// `farma` dopiero, gdy „farma” jest w GAME_IDS SowieCloud (F9b — po publikacji reguł przez właściciela; bezpieczeństwo
// produkcji: Analiza 5, rozdz. 13.1a). Do tego czasu farma żyje w pamięci strony (notka „Podgląd”).
import { connectAudioSettings, createAudio } from "../shared/engine/audio.js";
import { createCamera } from "../shared/engine/camera.js";
import { createPerfMeter } from "../shared/engine/perf-meter.js";
import { createFrameLimiter, createQuality } from "../shared/engine/quality.js";
import { createSlowBanner } from "../shared/engine/shell.js";
import { createAtlas } from "../shared/engine/sprites.js";
import { createView } from "../shared/engine/view.js";
import { guideFor } from "../shared/meta/guides-data.js";
import { linkSpecies } from "../shared/meta/shop.js";
import { ownedIds, stockOf, useStock } from "../shared/meta/wypluffki.js";
import { createPauseMenu, createToasts, ICONS, openModal } from "../shared/ui/index.js";
import { SPRITES, SVG_BASE } from "../shared/world/catalog.js";
import { createOwlAnimator } from "../shared/world/owl.js";
import {
  GAME_ID,
  GAME_SOUNDS,
  MINE_MUSIC,
  MINE_MUSIC_CALM,
  MINE_MUSIC_FADE,
  MINE_SOUNDS,
  SAVE_VERSION,
  SCENE_MUSIC,
  dziupaki,
  plural,
  reasonText,
} from "./config.js";
import {
  CLASSES,
  FOES,
  FOSSILS,
  GEAR,
  LOOKS,
  PLACES,
  PLACE_BOSS,
  PLACE_TEXTS,
  REWARD_CLASS_IDS,
  ROCKET_RIDE,
  classKey,
  eventInfo,
  rockHits,
} from "./data/mine.js";
import {
  activeLook,
  breakRock,
  choosePlace,
  chooseSpark,
  claimButikLooks,
  drinkPotion,
  hurt as mineHurt,
  bossVariant,
  buyFromMerchant,
  countEventFoe,
  defeatBoss,
  deliverPigeon,
  descend,
  drinkSpring,
  finishChamber,
  finishRun,
  goatFled,
  goatSaved,
  lootTotals,
  mineOf,
  mineOpen,
  openChest,
  openPlaces,
  pickUp as minePickUp,
  classReady,
  grantMineItem,
  runStats,
  setEventPlace,
  setRewardClasses,
  shooFoe,
  solvePuzzle,
  spendHit,
  startRun,
  unlockMine,
} from "./sim/mine.js";
import { LOBBY, bossAt, foeAt, levelScene, lobbyScene, mineSpotAt } from "./world/mine-scene.js";
import {
  BOSS_INDEX,
  COMBAT,
  abilityLeft,
  createCombat,
  fightMood,
  foeNear,
  foeOf,
  inReach,
  owlAttack,
  stepCombat,
  useAbility,
} from "./sim/combat.js";
import { ABILITIES, POTIONS } from "./data/mine.js";
import { createMineSheets } from "./ui/mine-sheets.js";
import { createForgeSheets } from "./ui/forge-sheets.js";
import { createForestSheets } from "./ui/forest-sheets.js";
import { createKitchenSheets } from "./ui/kitchen.js";
import { createFriendSheets, thresholdNote } from "./ui/friends.js";
import { createTreeSheets } from "./ui/tree.js";
import { createExpansionSheets } from "./ui/expansion.js";
import { createEventPlace } from "./ui/event-place.js";
import { createPenSheets } from "./ui/pen.js";
import { clientGenitive, createLaundrySheets, robotEventText } from "./ui/laundry.js";
import { laundryAnimated } from "./render/laundry.js";
import { createClinicSheets } from "./ui/clinic.js";
import { clinicOf, clinicOpen, openClinic } from "./sim/clinic.js";
import { todayBoosts } from "./sim/cures.js";
import {
  basketById,
  basketPlace,
  blowSock,
  catchSock,
  claimButikLine,
  laundryOpen,
  laundryTick,
  sockAt,
} from "./sim/laundry.js";
import { treeView } from "./sim/tree.js";
import { befriend, farmVisitors, streetMarks, streetPeople, uniqueActive, wagonActive } from "./sim/friends.js";
import { visitorOn, visitsFor } from "./sim/visitors.js";
import { DECOR, PREMIUM_STOCKS, PREMIUM_TOOLS, REWARD_SCARECROWS, itemInfo } from "./data/items.js";
import { mealEffectsText } from "./data/recipes.js";
import { FARM } from "./data/maps.js";
import { FOREST_SCENE } from "./data/forest-map.js";
import { gladeById } from "./data/forest.js";
import { FRIENDS } from "./data/friends.js";
import {
  feedBoars,
  forestMorning,
  forestOf,
  forestOpen,
  gladeOpen,
  hangLantern,
  hitPile,
  lanternHung,
  nextGlade,
  openForest,
  pickSpot,
  pickTruffle,
  searchBush,
  shooImp,
} from "./sim/forest.js";
import { crateAt, cratePlace, cratesOn } from "./world/event-crates.js";
import { PORTAL } from "./world/event-portal.js";
import { forageAt, forageTileOf, impTile, impsNear, truffleTile } from "./world/forest-scene.js";
import { ROOM_W, sceneFor } from "./data/scenes.js";
import { TOWN, TOWN_THING, clinicBuilding, laundryBuilding, townWithClue, townWithKettle } from "./data/town.js";
import { plantById } from "./data/plants.js";
import { createCropPainter } from "./render/crops.js";
import { createItemPainter } from "./render/items.js";
import { createWeatherLayer } from "./render/weather.js";
import { createWorldRenderer } from "./render/world.js";
import {
  autoTool,
  claimStock,
  collectCompost,
  coverPlant,
  deviceCoverage,
  fertilize,
  grantPremium,
  grantPremiumSeeds,
  moveDevice,
  pickForage,
  place,
  readyCount,
  refill,
  thirstyCount,
  useTool,
} from "./sim/actions.js";
import { syncAreas, tileAt, tilesOf } from "./sim/areas.js";
import { bagFree, bagStatus, deliver, ownsDevice } from "./sim/bag.js";
import { advanceDay } from "./sim/day.js";
import { boxCrops, claimButikDecor, festivalToday, refillOrders, shopOpen } from "./sim/economy.js";
import { LODGER } from "./data/lodger.js";
import { SHOPS } from "./data/npcs.js";
import { hasLodger, setLodger } from "./sim/lodger.js";
import { shoo } from "./sim/pests.js";
import { GOALS, checkGoals, currentGoal } from "./sim/tutorial.js";
import { WEATHERS } from "./sim/weather.js";
import { defaultState, loadState, newSeed, newerOf, summaryOf } from "./state.js";
import { EVENTS, progress } from "../shared/meta/progress.js";
import { createTropy } from "../SowieEventy/silnik/gra.js";
import { createZnajdzka } from "../SowieEventy/silnik/znajdzka.js";
import { CLINIC_SOON, hintFor, dayLabel, laundrySoonText } from "./ui/texts.js";
import { iconElement, iconRatio } from "./ui/icons.js";
import { abilityIcon, gemIcon, heartsRow, mapIcon } from "./ui/svg-icons.js";
import { createLodger } from "./ui/lodger.js";
import { createSheets } from "./ui/sheets.js";
import { renderToolbar } from "./ui/toolbar.js";
import { bindGestures } from "./world/gestures.js";
import { createOwlController } from "./world/owl-controller.js";
import {
  areaTileWorld,
  boarTiles,
  dragRoute,
  forageTile,
  nearestLandable,
  pestAt,
  pigeonTile,
  spotAt,
  standTile,
  walkable,
} from "./world/tilemap.js";

const AUDIO_BASE = new URL("../assets/audio/", import.meta.url).href;
// Atlas: Sówka (pozy), dodatki z Garderoby, humbak (instrukcja) i kózki stojące (kózka w kopalni, kózka-górniczka,
// od etapu 3 — kózki z tablicy zamówień na ulicy Sowiogrodu). Gołębie, dziki i rośliny rysuje kod (render/).
export const FARMA_SPRITES = Object.freeze(
  Object.fromEntries(
    Object.entries(SPRITES).filter(
      ([name]) =>
        name.startsWith("sowa-") ||
        name.startsWith("garderoba-") ||
        name === "humbak" ||
        (name.startsWith("kozka-") && !name.endsWith("-skok")),
    ),
  ),
);
// Widok: co najmniej 7,5 × 9 kafelków — na 320 × 568 kafelek ma ≥ 40 px (rozdz. 6.4). Poziomo (mało wysokości)
// co najmniej 7 rzędów — kafelek dalej ≥ 40 px, a w bok widać dużo więcej mapy.
const MIN_WORLD = Object.freeze({ width: 7.5, height: 9 });
const MIN_WORLD_LANDSCAPE = Object.freeze({ width: 7.5, height: 7 });
const minWorld = { ...MIN_WORLD };
const NIGHT_MS = 1800;
const AMBIENT_FPS = 12;

const root = document.querySelector("[data-farma]");
const stage = root.querySelector("[data-stage]");
const canvas = root.querySelector("[data-world]");
const dayNode = root.querySelector("[data-day]");
const weatherButton = root.querySelector("[data-weather]");
const weatherIcon = root.querySelector("[data-weather-icon]");
const moneyNode = root.querySelector("[data-money]");
const mapButton = root.querySelector("[data-map]");
const pauseButton = root.querySelector("[data-pause]");
const hintNode = root.querySelector("[data-hint]");
const barNode = root.querySelector("[data-bar]");
const liveNode = root.querySelector("[data-live]");
const nightNode = root.querySelector("[data-night]");
const previewNote = root.querySelector("[data-preview]");
const mineHud = root.querySelector("[data-mine-hud]");
const mineUpButton = root.querySelector("[data-mine-up]");
const mineHeartsNode = root.querySelector("[data-mine-hearts]");
const mineFoodButton = root.querySelector("[data-mine-food]");
const mineLevelNode = root.querySelector("[data-mine-level] span");
const mineLootNode = root.querySelector("[data-mine-loot]");
// Rysowane ikonki nagłówka (etap P9 — bez emoji): mapa i klejnot łupów (liczba łupów w `b`).
mapButton.innerHTML = mapIcon({ big: true });
mineLootNode.innerHTML = `${gemIcon()}<b data-mine-loot-count>0</b>`;
const mineLootCount = mineLootNode.querySelector("[data-mine-loot-count]");

const cloud = window.SowieCloud || null;
const platform = window.SowiePlatform || null;
const params = new URLSearchParams(location.search);
// Etap F9: Farma w rejestrze SowieGry (karta w Dziupli, Rekordy, Akademia) — podsumowanie i postęp Akademii trafiają do
// profilu. Sam stan farmy trafia do bazy dopiero, gdy „farma” jest na liście gier z zapisem (SowieCloud GAME_IDS = lista
// w regułach Firestore, które publikuje właściciel — F9b); do tego czasu stan żyje w pamięci strony (notka „Podgląd”).
const REGISTERED = Boolean(platform?.GAME_REGISTRY?.some?.((entry) => entry.id === GAME_ID));
const SAVE_ENABLED = REGISTERED && Boolean(cloud?.savesGame?.(GAME_ID));
const PREVIEW = !SAVE_ENABLED;

// Ustawienia gracza z profilu (głośność, Tryb Przytulny…) i „Mniej ruchu” (system albo ustawienie Sowiego Świata).
const settings = () => cloud?.profile?.()?.settings || {};
const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
const reducedMotion = () =>
  Boolean(motionQuery?.matches) || document.documentElement.classList.contains("sowie-reduced-effects");

// ---------- Płynność, widok, atlas, rysowanie ----------

const quality = createQuality();
const limiter = createFrameLimiter(quality.fps());
// Gęstość pikseli płótna według automatu płynności.
const getDpr = () => quality.dpr(window.devicePixelRatio || 1);
const view = createView({
  canvas,
  minWorld,
  getSize: () => {
    const box = stage.getBoundingClientRect();
    return { width: box.width, height: box.height };
  },
  getDpr,
});
const camera = createCamera();
const atlas = createAtlas({ catalog: FARMA_SPRITES, baseUrl: SVG_BASE });
linkSpecies(atlas, { onChange: () => markDirty() });
const crops = createCropPainter();
// Ikony ekwipunku (pasek, plecak, skrzynia, sklepy) — rysowane raz do płócien z pamięci (etap F6).
const items = createItemPainter({ crops });
const weatherLayer = createWeatherLayer();
const clueArt = createZnajdzka({ rysunek: () => tropy.rysunek(), gotowe: () => markDirty() });
const kettleArt = createZnajdzka({ rysunek: () => tropy.przedmiot()?.svg || null, gotowe: () => markDirty() });
// Koza Kamerdyner, która mieszka w domu po evencie „Noc Żywych Warzyw” (ui/lodger.js); bez tej nagrody nic nie robi.
const lodger = createLodger({
  sheets: { show: (options) => sheets.show(options) },
  state: () => state,
  play: (name, options) => play(name, options),
  save: () => {
    markDirty();
    save();
  },
  markDirty: () => markDirty(),
});
const renderer = createWorldRenderer({
  clue: clueArt,
  kettle: kettleArt,
  lodger,
  canvas,
  view,
  camera,
  atlas,
  crops,
  weather: weatherLayer,
  reducedMotion,
  particleScale: () => quality.particleScale(),
});
const meter = createPerfMeter({ quality, canvas });
const slowBanner = createSlowBanner({ stage: root, page: true, onEnable: () => quality.setMode("saver") });
quality.onStruggle(() => {
  if (quality.mode() !== "saver") slowBanner.show();
});

// ---------- Stan ----------

let state = defaultState(params.get("ziarno") || newSeed());
const owl = createOwlController(FARM.start);
// Bieżąca scena: farma (data/maps.js) albo wnętrze domu / szklarni (data/scenes.js — etap F4).
let scene = FARM;
// Wnętrza (dom, szklarnia, od PR3 Pralnia pod Bąbelkiem, Przychodnia „Anty-Bul”) — ściany, bez pogody i szkodników; ulica Sowiogrodu (F5) jest
// „na zewnątrz” (pada deszcz).
const indoors = () => ["dom", "szklarnia", "pralnia", "przychodnia"].includes(scene.kind);
// Czy Sówka jest w kopalni (Przedsionek albo poziom wyprawy).
const inMine = () => Boolean(scene.mine);
// Kopalnia: uderzenia w kamienie bieżącego poziomu (indeks → liczba; nie zapisujemy — po wczytaniu kamień jest cały)
// i przepędzane właśnie ćmy / boss (indeks albo "boss" → 0–1, chmurka pyłku).
const mineUi = { hits: new Map(), scared: new Map() };
// Walka na bieżącym poziomie (sim/combat.js; etap K4) — null w Przedsionku i poza kopalnią. `noseUntil` — do kiedy
// Nosek do skarbów pokazuje drabinę i skrzynki; `approachAt` — kiedy Sówka ostatnio podlatywała do celu.
let fight = null;
let noseUntil = 0;
// Kózka-górniczka (K5): idzie za Sówką po poziomie ({ x, y, facing } — punkt na ziemi) albo null.
let helperPos = null;
let approachAt = 0;
let lastTapWorld = null;
const animator = createOwlAnimator();
// `move` — przestawiane urządzenie { areaId, index, key } (okno urządzenia → „Przestaw”; następne stuknięcie kafelka
// — nowe miejsce).
const ui = { tool: "auto", seedKey: "nasiona:rzodkiewka", item: null, move: null, recent: [] };
let audio = null;
let ready = false;
let dirty = true;
let testHold = false;
let target = null;
let drag = null;
let escapes = [];
let actionsToday = 0;
let yawned = false;
let joyUntil = 0;
// Zegar gry (sekundy): płynie tylko poza pauzą — animacje (kiwanie gołębi, „Zzz”, motyle, radość Sówki) stoją w pauzie.
let gameTime = 0;
// Zegar gry w sekundach — płynie tylko poza pauzą (krok w `frame`).
const gameClock = () => gameTime;

/**
 * Pauza (menu pauzy otwarte): świat stoi — Sówka, zwierzęta, ćmy i inni przeciwnicy na wyprawie, cząsteczki, pogoda,
 * kamera i zegar gry — a stuknięcia, przeciąganie i klawiatura nic nie robią (prośba właściciela z 2026-12-01).
 */
const paused = () => Boolean(pause?.isOpen());
let lastDraw = 0;
let sleeping = false;

// Kolejka komunikatów: najwyżej 3; przy nadmiarze odpada najstarszy o najniższym priorytecie (`overflow: "oldest"` —
// najnowszy to zwykle odpowiedź na ruch gracza, np. „…— na pasie” po zakupie u Kreta).
const toasts = createToasts({ root, isInGame: () => true, overflow: "oldest" });
// Sowie Eventy: Sowa Noir (Analiza 15) — po kilku nocach na ulicy w Sowiogrodzie leży lupa; Sowa Czarodziej (Analiza 18)
// — w tym samym miejscu staje skrzynka na listy; Sowa Alchemik (Analiza 16) — esencje napełniają się z tego, co gracz
// i tak robi, a na ulicy stoi kociołek z postępem; Sowa Cyberpunk (Analiza 19) — na ulicy stoi winda do Neonowa, a liczą się
// przegonieni tam przeciwnicy; Sowa Postapo (Analiza 20) — na farmie, ulicy i w Lesie leżą skrzynki z zapasami, a na
// ulicy stoi wanna, w której gracz pierze ubrania. Bez eventu nic nie robi.
const tropy = createTropy({ gameId: GAME_ID, cloud, toasts, play: (name) => play(name) });
// Skrzynki eventu, które już spadły (lista z `tropy.skrzynki()`, odświeża ją `countForEvents`).
let eventCrates = [];
const cratesHere = () =>
  eventCrates.length ? cratesOn(scene, eventCrates, { forest: forestOpen(state), krok: portal.krok() }) : [];
// Portal Sowiedźmina (pierwsza scena, rzeczy z własnymi rysunkami, ślady i amulet) albo namiot „Anty-Bul” (event z zombie);
// bez eventu nic nie robi.
const portal = createEventPlace({
  tropy,
  owl,
  stage,
  scene: () => scene,
  state: () => state,
  crates: () => cratesHere(),
  skrzynki: () => eventCrates,
  forestOpen: () => forestOpen(state),
  show: (options) => sheets.show(options),
  sheetOpen: () => sheets.isOpen(),
  play,
  toast: (text, options) => toast(text, options),
  burst: (kind, x, y) => renderer.burst(kind, x, y),
  joy: () => joy(),
  setTarget: (tile) => {
    target = tile;
    markDirty();
  },
  przejdz: (id) => {
    save({ immediate: true, force: true });
    const path = id === "dziupla" ? "" : platform?.GAME_REGISTRY?.find((game) => game.id === id)?.path;
    location.assign(`../${path || ""}`);
  },
  refresh: () => refresh(),
  markDirty: () => markDirty(),
  reducedMotion,
});
const townScene = () => {
  if (tropy.czeka()) return townWithClue(tropy.napisy().nazwa);
  const thing = tropy.przedmiot();
  return thing ? townWithKettle(thing.nazwa) : TOWN;
};
// Liczniki dla eventów (każdy event wybiera swoje): przespane noce, warzywa i owoce, kwiaty, skarby lasu, sprzedane
// rzeczy, przegonieni mieszkańcy Neonowa. Ulica, na której właśnie jest Sówka, dostaje rzecz eventu albo ją traci,
// a miejsce wypraw eventu otwiera się i zamyka razem z nim. Woła to też każdy `save()`.
function countForEvents() {
  if (!ready) return;
  const { sleeps, greens, flowers, soldTotal } = state.stats;
  const shooed = mineOf(state).shooed || {};
  setEventPlace(tropy.przedmiot()?.miejsce);
  setRewardClasses(REWARD_CLASS_IDS.filter((cls) => cloud?.profile?.()?.eventy?.nagrody?.[classKey(cls)]));
  setLodger(Boolean(cloud?.profile?.()?.eventy?.nagrody?.[LODGER.reward]));
  tropy.licznik({
    noce: sleeps,
    plony: greens,
    kwiaty: flowers,
    las: state.las?.stats?.foraged || 0,
    sprzedaz: soldTotal,
    reklamy: shooed.reklama || 0,
    ciasteczka: shooed.ciasteczko || 0,
    odkurzacze: shooed.odkurzacz || 0,
    drony: shooed.dron || 0,
    toster: shooed.boss || 0,
    kosze: state.stats.washed || 0,
  });
  eventCrates = tropy.skrzynki();
  portal.odswiez();
  giveRewardScarecrows();
  if (scene.kind === "miasto") scene = townScene();
  // Event włączony albo wyłączony, gdy Sówka stoi w Przedsionku: drogowskaz ma inne deseczki.
  else if (scene.kind === "przedsionek" && scene.open.join() !== openPlaces(state).join()) scene = lobbyScene(state);
}
// Strach z nagrody eventu (Leszy): czeka w plecaku (pełny — w skrzyni), dopóki gracz go nie ma — także po „Zacznij od
// nowa”. `rewardMail` — listy do pokazania, gdy żadne okno nie jest otwarte.
const rewardMail = [];
function giveRewardScarecrows() {
  const prizes = cloud?.profile?.()?.eventy?.nagrody || {};
  for (const { key, nagroda } of REWARD_SCARECROWS)
    if (prizes[nagroda] && !ownsDevice(state, key)) {
      rewardMail.push([key, deliver(state, key, 1)]);
      markDirty();
    }
}
function showRewardMail() {
  if (!rewardMail.length || sheets.isOpen() || inMine()) return;
  const [key, where] = rewardMail.shift();
  play("polaczenie");
  sheets.rewardLetter(key, where);
  refresh();
  save({ immediate: true });
}
// Raz na otwarcie strony: Koza Kamerdyner już mieszka w domu, a Sówka jeszcze z nią nie rozmawiała.
let lodgerNews = false;
function announceLodger() {
  if (lodgerNews || !hasLodger() || state.lokator.od || scene.kind !== "farma" || sheets.isOpen()) return;
  lodgerNews = true;
  toast("Koza Kamerdyner rozpakowała walizkę w Twoim domu. Stoi obok drzewka!", { priority: 1 });
}
tropy.onZmiana(() => {
  countForEvents();
  markDirty();
});
// Nagrody Akademii i Galerii (K9: kopalnia daje ich dużo naraz) mają niższy priorytet (−1) niż komunikaty gry (0):
// przy nadmiarze odpadają najpierw one, a nie np. „Boss odlatuje… Skrzynia bossa”.
window.SowieNotifications ||= {
  toast({ title = "", detail = "", reward = "" } = {}) {
    toasts.show([title, detail, reward].filter(Boolean).join(" · "), { kind: "reward", duration: 3200, priority: -1 });
  },
};

// Dźwięk bez ryzyka (brak dźwięku albo błąd — null); `preloadMineSounds` — dźwięki kopalni raz, przy pierwszym zejściu.
function play(name, options) {
  try {
    return audio?.play(name, options) || null;
  } catch {
    return null;
  }
}

// Muzyka kopalni (K7): ostatnia chwila walki (czas gry) — do zwiedzania wraca dopiero po `MINE_MUSIC_CALM` s spokoju.
let fightMusicAt = -Infinity;

/** Nastrój muzyki na poziomie kopalni: "boss", "walka" albo "spokoj" (`fightMood` + chwila spokoju po walce). */
function mineMood() {
  const mood = fightMood(fight);
  if (mood === "boss") return mood;
  if (mood === "walka") fightMusicAt = gameClock();
  return gameClock() - fightMusicAt < MINE_MUSIC_CALM ? "walka" : "spokoj";
}

/** Nazwa melodii bieżącego miejsca: farma, dom, Sowiogród; w kopalni — Przedsionek albo nastrój poziomu (K7). */
function musicName() {
  if (scene.kind === "przedsionek") return MINE_MUSIC.przedsionek;
  if (scene.kind === "kopalnia") return MINE_MUSIC[mineMood()];
  return SCENE_MUSIC[scene.kind] || SCENE_MUSIC.farma;
}

/** Muzyka bieżącego miejsca (przenikanie przy zmianie sceny; w kopalni dłuższe — `MINE_MUSIC_FADE`). */
function syncMusic() {
  try {
    audio?.playMusic(musicName(), { fade: inMine() ? MINE_MUSIC_FADE : 0.8 })?.catch?.(() => {});
  } catch {
    // brak manifestu albo muzyki — gra działa bez dźwięku
  }
}

// Odgłosy kopalni (K7) wczytują się raz, przy pierwszym wejściu do kopalni.
let mineSoundsLoaded = false;
function preloadMineSounds() {
  if (mineSoundsLoaded || !audio?.preload) return;
  mineSoundsLoaded = true;
  try {
    audio.preload(MINE_SOUNDS)?.catch?.(() => {});
  } catch {
    // bez dźwięku
  }
}

/** Dżingiel (K7): efekt i na chwilę ściszona muzyka (wygrana z bossem, skrzynia-zagadka). */
let jingleTimer = 0;
// Krótka melodyjka: na `seconds` s ścisza muzykę w tle (`duck`), potem ją przywraca.
function jingle(name, seconds = 2, options = {}) {
  play(name, options);
  try {
    audio?.duck?.(0.3, { attack: 0.15 });
    clearTimeout(jingleTimer);
    jingleTimer = setTimeout(() => audio?.unduck?.({ release: 0.8 }), seconds * 1000);
  } catch {
    // bez dźwięku
  }
}

/** Odgłosy kilofa (K7): materiał kamienia z kopalni, lasu, groty, lochów i Neonowa → [uderzenie, rozbicie, wysokość dźwięku]. */
function rockSounds(kind) {
  if (kind.startsWith("krysztal")) return ["kilof", "krysztal", 1.3];
  if (["pniak", "swierczyna", "dziupla", "pniak-opienki", "beczka", "kufer"].includes(kind))
    return ["drewno", "drewno", kind === "beczka" || kind === "kufer" ? 0.85 : 1];
  if (kind === "krzak" || kind.startsWith("ziola")) return ["siew", "siew", 0.7];
  if (kind === "zbroja") return ["kilof", "kamien", 1.5];
  // Neonowo: karton szeleści, neon brzęczy jak kryształ, a elektronika dzwoni blachą.
  if (kind === "karton") return ["szelest", "drewno", 1.3];
  if (kind.startsWith("neon-")) return ["kilof", "krysztal", 1.5];
  if (["kable", "serwer", "antena"].includes(kind)) return ["kilof", "kamien", 1.6];
  return ["kilof", "kamien", 1];
}

// Odgłosy otoczenia (F8): pętla deszczu na farmie i na ulicy w deszcz i burzę (we wnętrzach cisza), co kilka sekund
// gruchanie gołębia, gdy siedzi na grządce. Sprawdzane raz na sekundę w pętli klatek.
let rainVoice = null;
let lastAmbience = 0;
let nextCoo = 0;

// Szum deszczu na zewnątrz w deszcz i burzę (raz na sekundę sprawdza pogodę i miejsce).
function syncAmbience(now) {
  if (now - lastAmbience < 1) return;
  lastAmbience = now;
  const rainy = !indoors() && !sleeping && (state.weather.today === "deszcz" || state.weather.today === "burza");
  if (rainy && !rainVoice) rainVoice = play("deszcz", { volume: 0.5, variation: false });
  else if (!rainy && rainVoice) {
    rainVoice.stop?.(0.6);
    rainVoice = null;
  }
  if (scene.kind === "farma" && state.pests.pigeons.length && now >= nextCoo) {
    play("gruchanie", { volume: 0.35 });
    nextCoo = now + 5 + Math.random() * 6;
  }
  // Las za farmą: dzwoneczek zabłąkanej kózki (L4) i cichy dzwonek Chochlika-Telefonu (L3).
  if (scene.kind === "las" && now >= nextCoo) {
    const lost = state.las?.lostGoat?.day === state.day;
    const phone = (state.las?.imps || []).some((imp) => imp.kind === "telefon");
    if (lost) play("dzwonek", { volume: 0.2, pitch: 1.7 });
    else if (phone) play("dzwonek", { volume: 0.12, pitch: 2.2 });
    nextCoo = now + 6 + Math.random() * 6;
  }
}

// Nagłówek wydarzenia kopalni (wygrana z bossem, kózka bezpieczna / uciekła, skrzynia-zagadka) — priorytet 1: pierwszy
// w kolejce przed starszymi komunikatami (łupy, ozdoby), żeby nigdy nie wypadł z niej przy nadmiarze.
const HEADLINE = Object.freeze({ priority: 1 });

// Komunikat na ekranie i ten sam tekst dla czytników ekranu; `markDirty` — narysuj następną klatkę.
function toast(text, options = {}) {
  if (text) toasts.show(text, { duration: 2400, ...options });
  if (liveNode) liveNode.textContent = text || "";
}

function markDirty() {
  dirty = true;
}

/** Wybrane nasiona (identyfikator rośliny) z paska. */
const selectedSeed = () => (ui.seedKey ? ui.seedKey.split(":")[1] : null);

// ---------- HUD, pasek, podpowiedź ----------

// Ikony paska: 34 px CSS (przycisk ma 44–52 px), płótna w pikselach urządzenia (do ×2).
const ICON_PX = 34;

// Obrazki do paska: przedmiot, narzędzie (poziom, za Wypluffki), plecak (stan zapełnienia).
function itemPicture(key) {
  const node = iconElement(items.canvasFor(key, ICON_PX * iconRatio()), ICON_PX);
  node.dataset.icon = key;
  return node;
}

const toolIcon = (tool, level, premiumId) =>
  iconElement(items.toolCanvas(tool, level, premiumId, ICON_PX * iconRatio()), ICON_PX);
const bagIcon = (status) => iconElement(items.bagCanvas(status, ICON_PX * iconRatio()), ICON_PX);

// Ostrzeżenie „Plecak pełny!” z przyciskiem „Otwórz plecak” (rozdz. 12, decyzja 2026-11-24): nad paskiem, znika po
// 5 s albo po stuknięciu (otwiera plecak). Zbieranie się zatrzymuje — dojrzała roślina czeka na grządce.
const bagAlert = document.createElement("button");
bagAlert.type = "button";
bagAlert.className = "farma-bag-alert";
bagAlert.dataset.bagAlert = "";
bagAlert.hidden = true;
bagAlert.append(
  Object.assign(document.createElement("span"), { textContent: reasonText("pelny") }),
  Object.assign(document.createElement("strong"), { textContent: "Otwórz plecak" }),
);
stage.append(bagAlert);
let bagAlertTimer = 0;
// Ostatni stan plecaka ("ok" / "prawie" / "pelny") — „Plecak prawie pełny” mówimy raz, przy przejściu z "ok".
let lastBagStatus = null;

// Pokazuje ostrzeżenie „Plecak pełny!” na 5 s.
function showBagAlert() {
  bagAlert.hidden = false;
  if (liveNode) liveNode.textContent = reasonText("pelny");
  clearTimeout(bagAlertTimer);
  bagAlertTimer = setTimeout(() => {
    bagAlert.hidden = true;
  }, 5000);
}

bagAlert.addEventListener("click", () => {
  bagAlert.hidden = true;
  sheets.bag();
});

// Po każdej zmianie: komunikat „prawie pełny” przy przejściu z wolnego, chowa ostrzeżenie, gdy jest miejsce.
function watchBag() {
  const status = bagStatus(state);
  if (status === "prawie" && lastBagStatus === "ok")
    toast(`Plecak prawie pełny — wolne miejsca: ${bagFree(state)}. Sprzedaj plony albo odłóż je do skrzyni.`);
  if (status !== "pelny") bagAlert.hidden = true;
  lastBagStatus = status;
}

/**
 * Wejście do domu albo szklarni (drzwi na farmie, mapa): scena wnętrza z data/scenes.js, Sówka staje przy drzwiach
 * wyjściowych, krótkie ściemnienie. Szklarnia w ruinie — tylko arkusz z opisem naprawy.
 */
function enterScene(kind) {
  if (kind === "szklarnia" && !((state.levels.szklarnia || 0) >= 1)) {
    sheets.greenhouse();
    return;
  }
  // Pralnia pod Bąbelkiem (etap 4, PR3) — do środka dopiero po odnowieniu w Stolarni.
  if (kind === "pralnia" && !laundryOpen(state)) {
    toast(laundrySoonText(state));
    return;
  }
  // Przychodnia „Anty-Bul” (2026-12-23) — dopiero po liście Wujka Romana.
  if (kind === "przychodnia" && !clinicOpen(state)) {
    toast(CLINIC_SOON);
    return;
  }
  // Las za farmą (Analiza 13, L2) — dopiero po liście Wujka Romana (3. dzień gry).
  if (kind === "las" && !forestOpen(state)) {
    toast(FOREST_SOON);
    return;
  }
  scene = kind === "miasto" ? townScene() : kind === "las" ? FOREST_SCENE : sceneFor(kind, state);
  owl.warp(scene.entry.x, scene.entry.y);
  target = null;
  drag = null;
  resize();
  fade();
  refresh();
  syncMusic();
}

/** Budynek ulicy, którego cała fasada prowadzi do drzwi: sklepy, Pralnia pod Bąbelkiem (PR2), Przychodnia „Anty-Bul”. */
const streetDoor = (building) => Boolean(building.shop) || ["laundry", "clinic"].includes(building.kind);

/**
 * Drzwi Pralni pod Bąbelkiem (etap 4): przed odnowieniem — komunikat (zabite deskami, list Wujka, odnowienie
 * w Stolarni), po odnowieniu (PR3) — Sówka wchodzi do środka.
 */
function openLaundry() {
  if (!laundryOpen(state)) {
    toast(laundrySoonText(state));
    return;
  }
  play("dzwonek", { volume: 0.3, pitch: 1.2 });
  enterScene("pralnia");
}

/** Drzwi Przychodni „Anty-Bul” (2026-12-23): przed listem Wujka — komunikat (zabite deskami), potem — do środka. */
function openClinicDoor() {
  if (clinicOpen(state)) play("dzwonek", { volume: 0.3, pitch: 1.35 });
  enterScene("przychodnia");
}

/** Sklep na ulicy Sowiogrodu: arkusz sklepu (kwiaciarnia — skup i sadzonki), zamknięty — kiedy się otworzy. */
function openShop(shopId) {
  if (!shopOpen(state, shopId)) {
    // Kuźnia Kozy Bogny (K6) otwiera się razem z kopalnią — list Wujka Romana (dzień 29) albo Ranga 2.
    toast(
      SHOPS[shopId].mine
        ? `${SHOPS[shopId].name} otworzy się razem z kopalnią — gdy przyjdzie list od Wujka Romana (po pierwszej porze roku) albo przy Randze Miasteczka ${SHOPS[shopId].rank}.`
        : `${SHOPS[shopId].name} otworzy się przy Randze Miasteczka ${SHOPS[shopId].rank}.`,
    );
    return;
  }
  if (shopId === "kwiaciarnia") sheets.florist();
  else if (shopId === "kuznia") forgeSheets.forge();
  else sheets.store(shopId);
}

/**
 * Wyjście z wnętrza (albo z miasteczka) na farmę — Sówka staje przed drzwiami budynku (albo drogowskazem). Z pralni
 * (`exitTo: "miasto"`, PR3) — na ulicę Sowiogrodu, przed drzwi pralni.
 */
function leaveScene() {
  if (scene.exitTo === "miasto") {
    const [doorX, doorY] = scene.door;
    scene = townScene();
    owl.warp(doorX, doorY + 1);
    target = null;
    drag = null;
    resize();
    fade();
    refresh();
    syncMusic();
    return;
  }
  const [doorX, doorY] = scene.door || [FARM.start.x, FARM.start.y - 1];
  scene = FARM;
  const stand = standTile(FARM, state, doorX, doorY);
  owl.warp(stand.x, stand.y);
  target = null;
  drag = null;
  resize();
  fade();
  refresh();
  syncMusic();
}

// ---------- Las za farmą (Analiza 13, etapy L2–L4) ----------

const FOREST_SOON = "Za bramą jest Las i stara kopalnia Wujka Romana — Wujek Roman napisze, kiedy można tam wejść.";

/**
 * Brama w płocie farmy: wyprawa w toku — od razu na jej poziom (na skróty); Las otwarty — Las za farmą (Sówka staje
 * nad furtką); przed listem Wujka o Lesie — kopalnia jak dotąd, a gdy i ona zamknięta — komunikat.
 */
function openGate() {
  if (mineOf(state).run) {
    enterMine();
    return;
  }
  if (!forestOpen(state)) {
    if (mineOpen(state)) enterMine();
    else toast(FOREST_SOON);
    return;
  }
  play("dzwonek", { volume: 0.3, pitch: 0.9 });
  enterScene("las");
}

/** Furtka „Na farmę” w Lesie: Sówka staje przed bramą w płocie farmy. */
function leaveForest() {
  scene = FARM;
  const stand = standTile(FARM, state, FARM.gateX, FARM.fenceY);
  owl.warp(stand.x, stand.y);
  sceneChanged();
}

/** Rzecz Sowiego Eventu na kafelku (x, y): podnosi ją (ślad — ogląda) → czy tam była. */
function takeCrate(x, y) {
  const options = { forest: forestOpen(state), krok: portal.krok() };
  const crate = eventCrates.length ? crateAt(scene, eventCrates, x, y, options) : null;
  if (crate && portal.rysujeRzeczy()) return portal.wez(crate);
  if (!crate || !tropy.znajdz(crate.id)) return false;
  renderer.burst("harvest", x, y);
  joy();
  refresh();
  return true;
}

/** Stuknięcie kafelka Lasu (po szkodnikach): runo, trufla, polana za mgiełką, stos maili albo obiekt. */
function woodsAct(x, y) {
  const found = forageAt(scene, state, x, y);
  if (found) {
    pickWoods(found, { x, y });
    return;
  }
  const truffle = truffleTile(scene, state);
  if (truffle && truffle.x === x && truffle.y === y) {
    const result = pickTruffle(state);
    if (result.ok) {
      actionsToday += 1;
      play("krysztal", { volume: 0.5, pitch: 0.8 });
      renderer.burst("harvest", x, y);
      joy();
      toast("Trufla! Dziki zostawiły ją w podzięce za żołędzie.");
    } else if (result.reason === "pelny") showBagAlert();
    else toast(reasonText(result.reason));
    refresh();
    return;
  }
  const spot = spotAt(scene, state, x, y);
  if (spot?.kind === "closed") {
    const name = gladeById(spot.glade)?.name || "Polana";
    toast(
      settings().cozy
        ? `${name} jest za mgiełką. W Trybie Przytulnym polany otwierają się same — jedna co rano.`
        : `${name} jest za mgiełką. Przegoń chochliki spod stosu maili na ścieżce i huknij w stos — polana wróci.`,
    );
  } else if (spot?.kind === "pile") pileAct(spot.glade, { x, y });
  else if (spot?.kind === "object") useObject(spot.object);
}

/** Zebranie runa z kafelka (stuknięcie albo przeciągnięcie palcem): do plecaka; pełny — rzecz zostaje. */
function pickWoods(found, tile) {
  const result = pickSpot(state, found.glade, found.slot);
  if (!result.ok) {
    if (result.reason === "pelny") showBagAlert();
    else toast(reasonText(result.reason));
    play("klik", { pitch: 0.7, volume: 0.3 });
    return;
  }
  actionsToday += 1;
  play("lisc", { volume: 0.5, pitch: 1.3 });
  renderer.burst("harvest", tile.x, tile.y);
  toast(`Runo: +1 ${itemInfo(result.key).name}`);
  refresh();
}

/**
 * Stos zaległych maili na ścieżce do polany `glade`: pilnowany — „najpierw przegoń chochliki”; potem 3 huknięcia
 * (kartki fruwają jak liście) i polana jest odzyskana na zawsze. Stos, przy którym nie ma jeszcze chochlików —
 * komunikat, kiedy przyjdą (Tryb Przytulny — polany otwierają się same).
 */
function pileAct(glade, tile) {
  const name = gladeById(glade)?.name || "Polana";
  if (state.las?.pile?.glade !== glade) {
    toast(
      settings().cozy
        ? `Za stosem maili jest ${name}. W Trybie Przytulnym polany otwierają się same — jedna co rano.`
        : nextGlade(state)?.id === glade
          ? `Stos zaległych maili zastawia ścieżkę: ${name}. Rano zbiorą się przy nim chochliki — przegoń je i huknij w stos.`
          : `Za stosem maili jest ${name} — najpierw odzyskaj polanę bliżej bramy.`,
    );
    return;
  }
  const result = hitPile(state);
  if (!result.ok) {
    toast(reasonText(result.reason));
    play("klik", { pitch: 0.7, volume: 0.3 });
    return;
  }
  actionsToday += 1;
  play("hu-hu", { volume: 0.7, pitch: 0.9 });
  setTimeout(() => play("lisc", { volume: 0.6, pitch: 0.8 }), 200);
  renderer.burst("kartki", tile.x, tile.y);
  joy();
  if (result.opened) {
    play("rekord", { volume: 0.4 });
    toast(`Kartki rozfrunęły się jak liście! ${name} znowu jest Twoja — leży tam świeże runo.`);
  } else {
    const left = result.need - result.hits;
    toast(
      `„Hu-hu!” — kartki fruwają jak liście. Jeszcze ${left} ${plural(left, ["huknięcie", "huknięcia", "huknięć"])}.`,
    );
  }
  refresh();
}

/** „Hu-hu!” na chochlika Pracu Pracu: ucieka z dymkiem (z ulepszonym hu-hu — także te dookoła), runo jest wolne. */
function shooImpAt(imp, tile) {
  const before = (state.las?.imps || []).map((one) => ({ one, at: impTile(scene, state, one) }));
  const result = shooImp(state, imp.id, { near: impsNear(scene, state) });
  if (!result.ok) return;
  actionsToday += 1;
  play("hu-hu", { volume: 0.7 });
  joy();
  renderer.burst("shoo", tile.x, tile.y);
  for (const { one, at } of before)
    if (at && result.imps.includes(one))
      escapes.push({
        kind: "imp",
        imp: one.kind,
        x: at.x + 0.5,
        y: at.y + 0.9,
        dir: at.x < scene.w / 2 ? -1 : 1,
        t: 0,
        duration: 1,
      });
  const more = result.imps.length > 1 ? ` Uciekło ${result.imps.length} chochlików!` : "";
  toast(`„${result.line}” — „${result.flees}”${more}`);
  refresh();
}

/** Krzak w Lesie (L4): zabłąkana kózka — „Meee!” przy właściwym, inaczej szyszki i liście. */
function bushAct(object) {
  const result = searchBush(state, object.glade, object.bush);
  play("lisc", { volume: 0.45, pitch: 1.1 });
  if (!result.ok || !result.found) {
    toast(
      result.ok
        ? "Szur, szur… Tu tylko szyszki i liście. Dzwoneczek słychać gdzie indziej!"
        : reasonText(result.reason),
    );
    return;
  }
  actionsToday += 1;
  setTimeout(() => play("koza-meee", { volume: 0.5, pitch: 1.3 }), 150);
  renderer.burst("petals", object.x, object.y - 0.3);
  joy();
  const name = FRIENDS[result.goat]?.short || "Kózka";
  const gift = result.gift ? ` Na pożegnanie: ${result.gift.count} × ${itemInfo(result.gift.key).name}.` : "";
  toast(`„Meee!” — kózka ${name} się znalazła i wraca do Klementyny. +2 płatki przyjaźni z obiema!${gift}`);
}

/** Korytko w Dziczym zakątku (L4): 3 żołędzie, raz dziennie — tej nocy dziki nie przyjdą na farmę, rano może trufla. */
function troughAct(object) {
  const result = feedBoars(state);
  if (!result.ok) {
    toast(reasonText(result.reason));
    play("klik", { pitch: 0.7, volume: 0.3 });
    return;
  }
  actionsToday += 1;
  play("zbior", { volume: 0.4, pitch: 0.9 });
  setTimeout(() => play("chrumkanie", { volume: 0.4 }), 300);
  renderer.burst("sow", object.x, object.y);
  toast(
    `Do korytka: ${result.acorns} żołędzie. Dziki zjedzą je w nocy — dziś nie przyjdą ryć na farmie, a rano może coś zostawią…`,
  );
}

/**
 * Gałąź na latarenkę na Ćmiej polance (L5): pierwsze stuknięcie danego dnia — Sówka wiesza latarenkę (w nocy przylecą
 * ćmy, rano Sówka je policzy — karta „Poranek”); gdy latarenka już wisi — Album ciem.
 */
function lanternAct(object) {
  if (lanternHung(state)) {
    play("klik", { volume: 0.4, pitch: 1.2 });
    forestSheets.album();
    return;
  }
  const result = hangLantern(state);
  if (!result.ok) {
    toast(reasonText(result.reason));
    play("klik", { pitch: 0.7, volume: 0.3 });
    return;
  }
  actionsToday += 1;
  play("dzwonek", { volume: 0.35, pitch: 1.4 });
  renderer.burst("latarenka", object.x + 0.3, object.y);
  joy();
  toast("Latarenka wisi na gałęzi. W nocy przylecą do niej ćmy — rano Sówka je policzy. Album ciem — stuknij gałąź.");
}

/** Krótkie ściemnienie przy zmianie sceny (0,3 s; bez animacji przy ograniczonym ruchu). */
function fade() {
  if (reducedMotion()) return;
  stage.classList.remove("is-fading");
  void stage.offsetWidth;
  stage.classList.add("is-fading");
  setTimeout(() => stage.classList.remove("is-fading"), 320);
}

// Po każdej zmianie stanu: zadania Wujka Romana, HUD, pasek, podpowiedź, plecak, zapis i nowa klatka.
function refresh() {
  // Zadania od Wujka Romana (samouczek, etap F8): spełnione — nagroda i następne zadanie w komunikacie.
  for (const goal of checkGoals(state)) {
    const reward = [
      goal.reward.money ? `+${dziupaki(goal.reward.money)}` : "",
      ...Object.entries(goal.reward.items || {}).map(([key, count]) => `${count} × ${itemInfo(key).name}`),
    ].filter(Boolean);
    toast(`Zadanie od Wujka Romana zrobione: ${goal.text}! ${reward.join(", ")}`);
    play("rekord", { volume: 0.35 });
    const next = currentGoal(state);
    if (next) toast(`Następne zadanie: ${next.text}.`);
  }
  // Scena wnętrza zależy od poziomów (rozbudowa domu, szklarni) — po zmianie stanu bierzemy aktualną (z pamięci).
  if (indoors()) scene = sceneFor(scene.kind, state);
  const [dayPart, ...seasonPart] = dayLabel(state.day).split(" · ");
  dayNode.replaceChildren(
    Object.assign(document.createElement("strong"), { textContent: dayPart }),
    Object.assign(document.createElement("span"), { textContent: seasonPart.join(" · ") }),
  );
  const weather = WEATHERS[state.weather.today];
  // Ikona pogody rysowana (F7) — ta sama co w oknie domu i w telewizorze; `data-pogoda` — rodzaj pogody.
  if (weatherIcon.dataset.pogoda !== state.weather.today) {
    weatherIcon.replaceChildren(iconElement(items.weatherCanvas(state.weather.today, 26 * iconRatio()), 26));
    weatherIcon.dataset.pogoda = state.weather.today;
  }
  weatherButton.setAttribute("aria-label", `${dayLabel(state.day)}. Pogoda: ${weather.name}. Stuknij — prognoza.`);
  moneyNode.textContent = new Intl.NumberFormat("pl-PL").format(state.money);
  moneyNode.parentElement.setAttribute("aria-label", dziupaki(state.money));
  renderToolbar(
    barNode,
    state,
    ui,
    { onTool, onItem, onBag: () => sheets.bag() },
    { picture: itemPicture, toolIcon, bagIcon },
  );
  watchBag();
  hintNode.textContent = ui.move
    ? `Przestawiasz: ${itemInfo(ui.move.key).name} — stuknij nowe miejsce.`
    : ui.item
      ? deviceInHand()
        ? `${itemInfo(ui.item).name}: stuknij grządkę. ${deviceInHand() === "zraszacz" ? "Niebieskie pola już podlewa zraszacz." : "Fioletowych pól pilnuje strach."}`
        : `${itemInfo(ui.item).name}: stuknij grządkę, żeby dać nawóz. Stuknij jeszcze raz na pasku, żeby odłożyć.`
      : ui.tool !== "auto"
        ? ui.tool === "motyka"
          ? "Motyka: stuknij trawę — przekop, stuknij roślinę — wykop. Stuknij motykę jeszcze raz — znowu automat."
          : `Wybrane narzędzie: ${barToolName(ui.tool)}. Stuknij je jeszcze raz — znowu automatyczne.`
        : hintFor(state, { seed: selectedSeed(), place: scene.kind });
  refreshMineHud();
  markDirty();
  maybeYawn();
  save();
}

// Nazwa narzędzia w komunikacie; `onTool` — wybór narzędzia z paska (drugie stuknięcie — znowu automatyczne).
const barToolName = (tool) => ({ konewka: "konewka", motyka: "motyka", sierp: "sierp" })[tool] || tool;

function onTool(tool) {
  play("klik", { volume: 0.35 });
  ui.item = null;
  ui.move = null;
  ui.tool = ui.tool === tool ? "auto" : tool;
  if (ui.tool === "auto") toast("Automatyczne narzędzie");
  refresh();
}

// Przedmiot z paska (z kliknięciem).
function onItem(key) {
  play("klik", { volume: 0.35, pitch: 1.2 });
  pickItem(key);
}

/** Wybór przedmiotu z paska albo plecaka: nasiona / sadzonka → do siewu, nawóz i urządzenie → stuknij grządkę. */
function pickItem(key) {
  const kind = key.split(":")[0];
  ui.move = null;
  if (kind === "nasiona" || kind === "sadzonka") {
    ui.seedKey = key;
    ui.item = null;
    if (ui.tool !== "auto" && ui.tool !== "worek") ui.tool = "auto";
  } else ui.item = ui.item === key ? null : key;
  ui.recent = [key, ...ui.recent.filter((entry) => entry !== key)].slice(0, 6);
  refresh();
}

// Pora dnia jako dekoracja (rozdz. 5.1, decyzja 3): wieczór w miarę zrobionych czynności, bez żadnego limitu.
function eveningShare() {
  const tiles = tilesOf(state.areas.pole).length + tilesOf(state.areas.ogrod).length;
  return Math.max(0, Math.min(1, (actionsToday - 6) / Math.max(24, tiles * 2)));
}

// Po 10 czynnościach, gdy nic już nie czeka (podlewanie, zbiór, gołębie) — Sówka ziewa raz dziennie.
function maybeYawn() {
  if (yawned || actionsToday < 10 || thirstyCount(state) || readyCount(state) || state.pests.pigeons.length) return;
  yawned = true;
  const bed = DECOR[state.decor.spanie]?.name.toLowerCase() || "łóżko";
  setTimeout(() => {
    toast(`Sówka ziewa: „Chyba czas na drzemkę (${bed})…”`);
    play("ziewniecie", { volume: 0.5 });
  }, 600);
}

// ---------- Czynności ----------

// Radosny podskok Sówki przez 0,6 s.
function joy() {
  joyUntil = gameClock() + 0.6;
}

// Głosy roślinek-zwierzątek przy zbiorze (etap 4, Z2 — dźwięki z scripts/make-audio.mjs).
const ANIMAL_VOICES = Object.freeze({
  krowka: "muu",
  kurka: "koko",
  swinka: "chrumkanie",
  owieczka: "bee",
  kaczuszka: "kwa",
});

// Skutek czynności na ekranie: powód porażki albo dźwięk, cząsteczki i komunikat udanej czynności.
function feedback(result, tile) {
  if (!result.ok) {
    if (result.reason === "pelny") {
      showBagAlert();
      play("klik", { pitch: 0.5, volume: 0.5 });
    } else {
      toast(reasonText(result.reason));
      play("klik", { pitch: 0.7, volume: 0.3 });
    }
    return;
  }
  actionsToday += 1;
  const first = result.results?.[0] || result;
  const kind = {
    water: "water",
    hoe: "hoe",
    harvest: "harvest",
    sow: "sow",
    fertilize: "sow",
    cover: "sow",
    place: "sow",
    pet: "pet",
  }[first.type];
  for (const entry of result.results || [result]) {
    const at = entry.areaId ? areaTileWorld(scene, state, entry.areaId, entry.index) : tile;
    if (at && kind) renderer.burst(kind, at.x, at.y);
    // Sowi puchowiec (etap R6): po zbiorze odlatują nasionka-sówki.
    if (at && first.type === "harvest" && plantById(entry.plant)?.magic?.kind === "puch")
      renderer.burst("puch", at.x, at.y);
  }
  if (kind === "water") play("humbak-plusk", { volume: 0.35, pitch: 1.5 });
  else if (kind === "hoe") play("przekop", { volume: 0.6 });
  else if (kind === "pet") play("glaskanie", { volume: 0.5 });
  else if (kind === "harvest") {
    play("zbior", { volume: 0.6 });
    play("lisc-zloty", { volume: 0.35 });
    // Zagroda (etap 4, Z2): roślinka-zwierzątko odzywa się przy zbiorze („muu”, „ko-ko”, chrumknięcie, „bee”, „kwa”).
    const voice = ANIMAL_VOICES[first.plant];
    if (voice) setTimeout(() => play(voice, { volume: 0.45 }), 120);
    joy();
    const best = Math.max(...(result.results || [result]).map((entry) => entry.quality || 1));
    if (best >= 2) toast(best === 3 ? "Złoty plon ★★★!" : "Srebrny plon ★★!");
    // Etap 3 (P4b-2c): dodatek przy zbiorze — Kryształowy kwiat czasem daje Różowy kryształ.
    const bonus = (result.results || [result]).find((entry) => entry.bonus)?.bonus;
    if (bonus) {
      toast(`Przy zbiorze: +1 ${itemInfo(bonus).name}!`);
      // Kłębek wełny z Wełnianki (Z2) — miękki szelest; kryształ — „dzyń”.
      if (bonus === "welna") play("lisc", { volume: 0.5, pitch: 1.2 });
      else play("krysztal", { volume: 0.5 });
    }
  } else if (kind === "sow") play("siew", { volume: 0.5 });
  if (result.premium?.warn) toast(`${PREMIUM_TOOLS[result.premium.id].name}: zostało ${result.premium.left} użyć.`);
  if (result.premium?.usedUp) toast("Narzędzie za Wypluffki się zużyło — wraca Twoje własne.");
}

// „Hu-hu!” na gołębia albo dziki: przepędzenie, animacja ucieczki, łup (piórko, trufla); w Lesie — na chochlika.
function shooAt(pest, tile) {
  if (pest.kind === "imp") {
    shooImpAt(pest.imp, tile);
    return;
  }
  // Kafelki zwierzaków przed „Hu-hu!” (potem znikają ze stanu) — do animacji ucieczki.
  const pigeonsBefore = state.pests.pigeons.map((pigeon) => pigeonTile(FARM, state, pigeon)).filter(Boolean);
  const family = boarTiles(FARM, state);
  const result = shoo(state, pest.kind === "pigeon" ? { kind: "pigeon", ...pest.pigeon } : { kind: "boar" });
  if (!result.ok) return;
  actionsToday += 1;
  play("hu-hu", { volume: 0.7 });
  if (pest.kind !== "pigeon") setTimeout(() => play("chrumkanie", { volume: 0.5 }), 350);
  joy();
  renderer.burst("shoo", tile.x, tile.y);
  const stillHere = (at) =>
    state.pests.pigeons.some((pigeon) => {
      const now = pigeonTile(FARM, state, pigeon);
      return now && now.x === at.x && now.y === at.y;
    });
  for (const at of pigeonsBefore) {
    if (!stillHere(at)) escapes.push({ kind: "pigeon", x: at.x + 0.5, y: at.y + 0.85, t: 0, duration: 0.9 });
  }
  if (result.boars) {
    for (const at of family)
      escapes.push({ kind: "boar", x: at.x + 0.5, y: at.y + 0.9, t: 0, duration: 1.2, piglet: at.piglet });
  }
  const drops = result.drops.map((key) => itemInfo(key).name);
  toast(
    pest.kind === "pigeon"
      ? `„Hu-hu!” — „Gru?!”${drops.length ? ` Zostało: ${drops.join(", ")}.` : ""}`
      : `„Hu-hu!” — dziki truchtają do lasu.${drops.length ? ` Zostało: ${drops.join(", ")}!` : ""}`,
  );
  refresh();
}

// Czynność na grządce albo miejscu nazwanym: przestawianie urządzenia, przedmiot z paska, narzędzie (wybrane albo
// automatyczne).
function actOnArea(areaId, index, forcedTool = null, { dragging = false } = {}) {
  const tile = areaTileWorld(scene, state, areaId, index);
  // Przestawianie urządzenia: stuknięty kafelek to nowe miejsce (przeciąganie palcem niczego nie przestawia).
  if (ui.move && !forcedTool) {
    if (dragging) return { ok: false, tool: null };
    return moveDeviceTo(areaId, index, tile);
  }
  if (ui.item && !forcedTool) {
    const key = ui.item;
    // Mrozy (Analiza 14, M1): Słomiany kapturek na roślinę.
    const result = key.startsWith("nawoz:")
      ? fertilize(state, areaId, index, key.slice(6))
      : key.startsWith("okrycie:")
        ? coverPlant(state, areaId, index, key)
        : place(state, areaId, index, key);
    if (!result.ok && deviceInHand() && result.reason !== "pelny") {
      toast(deviceProblem(result.reason, key));
      play("klik", { pitch: 0.7, volume: 0.3 });
    } else feedback(result, tile);
    if (!state.bag[key]) ui.item = null;
    refresh();
    return { ...result, tool: "item" };
  }
  // Zraszacz albo strach na kafelku: stuknięcie otwiera okno urządzenia („Przestaw”, „Zabierz do plecaka”) —
  // narzędzia nic tu nie robią (uwaga użytkownika z 2026-12-13: „nie można potem usunąć ani przesunąć”). Przy
  // przeciąganiu palcem po grządkach okno się nie otwiera.
  if (!forcedTool && tileAt(state, areaId, index)?.obj) {
    if (!dragging) sheets.device(areaId, index);
    return { ok: false, tool: null, device: true };
  }
  const seed = selectedSeed();
  let tool = forcedTool;
  if (!tool) {
    if (ui.tool !== "auto") tool = ui.tool;
    else if (state.prefs.autoTool !== false) tool = autoTool(state, areaId, index, { seed });
  }
  if (!tool) {
    if (state.prefs.autoTool === false && ui.tool === "auto")
      toast("Wybierz narzędzie na pasku (automatyczne jest wyłączone na mapie).");
    return { ok: false, tool: null };
  }
  // Motyka wybrana na pasku + stuknięcie rośliny = „wykopać?” — opis rośliny z przyciskiem „Wykop” (uwaga testera
  // z 2026-12-01: „nie można wykopać roślinek z grządek”). Przy przeciąganiu palcem nic nie wykopuje się hurtem.
  if (tool === "motyka" && ui.tool === "motyka" && tileAt(state, areaId, index)?.plant) {
    if (!dragging) sheets.info(areaId, index);
    return { ok: false, tool, dig: true };
  }
  const result = useTool(state, tool, areaId, index, { seed });
  feedback(result, tile);
  refresh();
  return result;
}

/** Okno urządzenia → „Przestaw”: urządzenie zostaje na miejscu, aż gracz stuknie nowe (`moveDeviceTo`). */
function startMove(areaId, index) {
  const key = tileAt(state, areaId, index)?.obj;
  if (!key) return;
  ui.item = null;
  ui.move = { areaId, index, key };
  play("klik", { volume: 0.35, pitch: 1.2 });
  refresh();
}

/** Komunikat, gdy urządzenie nie może stanąć na kafelku. */
function deviceProblem(reason, key) {
  const name = itemInfo(key).name;
  if (reason === "zajete") return "Tu jest zajęte — wybierz kafelek bez rośliny, kamienia, pieńka i innego urządzenia.";
  if (reason === "nie-tu")
    return key.startsWith("strach:")
      ? `${name} pilnuje przed gołębiami — postaw go na polu albo w ogrodzie kwiatowym.`
      : `${name} podlewa tylko pole, ogród kwiatowy i szklarnię.`;
  return reasonText(reason);
}

/** Drugie stuknięcie przy przestawianiu: nowe miejsce urządzenia (to samo miejsce — urządzenie zostaje). */
function moveDeviceTo(areaId, index, tile) {
  const { areaId: fromArea, index: fromIndex, key } = ui.move;
  const name = itemInfo(key).name;
  if (tileAt(state, fromArea, fromIndex)?.obj !== key) {
    ui.move = null;
    refresh();
    return { ok: false, tool: null };
  }
  if (fromArea === areaId && fromIndex === index) {
    ui.move = null;
    toast(`${name} zostaje, gdzie stoi.`);
    refresh();
    return { ok: false, tool: null };
  }
  const result = moveDevice(state, fromArea, fromIndex, areaId, index);
  if (result.ok) {
    ui.move = null;
    actionsToday += 1;
    if (tile) renderer.burst("sow", tile.x, tile.y);
    play("siew", { volume: 0.5 });
    toast(`${name} stoi w nowym miejscu.`);
  } else {
    toast(deviceProblem(result.reason, key));
    play("klik", { pitch: 0.7, volume: 0.3 });
  }
  refresh();
  return { ...result, tool: "move" };
}

/** Stuknięcie (albo Spacja) na kafelku świata: grządka, szkodnik, drzwi, obiekt, drogowskaz, brama, dzikie nasiona. */
function actAt(x, y) {
  const pest = pestAt(scene, state, x, y);
  if (pest) {
    shooAt(pest, { x, y });
    return;
  }
  if (portal.akcja(x, y) || takeCrate(x, y)) return;
  // Las za farmą (Analiza 13, L2–L4): runo, trufla, stos maili, polana za mgiełką i obiekty Lasu.
  if (scene.kind === "las") {
    woodsAct(x, y);
    return;
  }
  // Pralnia (PR4): porwana przez wiatr skarpetka na podwórku — Sówka ją łapie, wraca do kosza.
  if (scene.kind === "pralnia" && sockAt(state, x, y)) {
    const caught = catchSock(state);
    if (caught.ok) {
      play("zbior", { volume: 0.4, pitch: 1.3 });
      toast(`Złapana! Skarpetka wraca do kosza ${clientGenitive(basketById(state, caught.id)?.who)}.`);
      joy();
      laundrySheets.update(true);
      markDirty();
      save();
      refresh();
    }
    return;
  }
  const forage = state.forage.findIndex((_, at) => {
    const tile = forageTile(scene, at);
    return tile && tile.x === x && tile.y === y;
  });
  if (forage >= 0) {
    const item = state.forage[forage];
    const result = pickForage(state, forage);
    toast(result.ok ? `Dzikie nasiona: ${item.count} × ${itemInfo(item.key).name}` : reasonText(result.reason));
    if (result.ok) play("lisc", { volume: 0.5, pitch: 1.3 });
    refresh();
    return;
  }
  const spot = spotAt(scene, state, x, y);
  if (!spot) return;
  if (spot.kind === "area") actOnArea(spot.areaId, spot.index);
  else if (spot.kind === "door" || (spot.kind === "building" && streetDoor(spot.building))) {
    play("dzwonek", { volume: 0.4 });
    if (spot.building.shop) openShop(spot.building.shop);
    else if (spot.building.kind === "laundry") openLaundry();
    else if (spot.building.kind === "clinic") openClinicDoor();
    else enterScene(spot.building.id);
  } else if (spot.kind === "object") useObject(spot.object);
  // Przyjaciel na ulicy Sowiogrodu (etap 3, P2) albo gość na farmie (P4b) — rozmowa.
  else if (spot.kind === "npc") friendSheets.talkTo(spot.id);
  // Brama do Lasu: od listu Wujka (Analiza 13, L2) — Las za farmą, wcześniej kopalnia (Analiza 9, etap K3).
  else if (spot.kind === "gate") openGate();
}

// Stuknięcie obiektu sceny: studnia i beczka, drogowskazy, tablice, skrzynia, kompostownik, kuchenka, wyjście, łóżko,
// sklep…
function useObject(object) {
  if (object.kind === "well" || object.kind === "barrel") {
    refill(state);
    play("humbak-plusk", { volume: 0.5 });
    toast("Konewka pełna!");
  } else if (object.kind === "townSign") {
    play("dzwonek", { volume: 0.3 });
    enterScene("miasto");
  } else if (object.kind === "expandSign") {
    // Przy polu — pole i ogród; w szklarni (R2) — tylko szklarnia.
    play("dzwonek", { volume: 0.3, pitch: 1.2 });
    expansionSheets.open({ only: object.only || null });
  } else if (object.kind === "penSign") {
    // Tabliczka Zagrody (etap 4, Z2): przed budową — co trzeba; potem roślinki i „Pogłaszcz wszystkie”.
    play("dzwonek", { volume: 0.3, pitch: 1.3 });
    penSheets.open();
  } else if (object.kind === "clue") {
    tropy.podnies();
  } else if (object.kind === "kettle") {
    // Kociołek, winda albo wanna: okno eventu (postęp zadań); winda ma w nim przycisk zjazdu do Przedsionka, a wanna —
    // pranie ubrań.
    const lift = Boolean(tropy.przedmiot()?.miejsce);
    play(lift ? "dzwonek" : "humbak-plusk", { volume: 0.4, pitch: 1.3 });
    import("../SowieEventy/silnik/zbiory.js")
      .then(({ pokazZbiory }) =>
        pokazZbiory(tropy.zbiory(), {
          show: sheets.show,
          zjazd: lift ? () => enterMine({ lift: true }) : null,
          tropy,
          play,
          // Miejsca skrzynek, które już spadły (podpowiedź w oknie wanny).
          skrzynki: () => tropy.skrzynki().map((crate) => cratePlace(crate, { forest: forestOpen(state) })),
        }),
      )
      .catch((error) => console.warn("Sowia Farma: rzecz eventu", error));
  } else if (object.kind === "farmSign") {
    leaveScene();
  } else if (object.kind === "board") {
    sheets.board();
  } else if (object.kind === "stall") {
    // W dzień festynu (raz na porę roku) stragan zamienia się w stoisko festynu — z przejściem do targu.
    openMarket();
  } else if (object.kind === "kram") {
    // Wóz wędrownego gościa na Placu wędrowców (etap P5a): kram gościa.
    const guest = visitorOn(state);
    if (guest) friendSheets.kram(guest);
  } else if (object.kind === "whale") {
    // Etap 3 (P2): stuknięcie Henia w wodzie — rozmowa (z przyciskiem „Targ”); stragan — targ jak dotąd.
    friendSheets.talkTo("henio");
  } else if (object.kind === "mailbox") {
    // Listy od Wujka Romana i od przyjaciół (etap 3, P4a) z dzisiejszego Poranka.
    const letters = (state.report?.events || []).filter((event) =>
      ["letter", "friendLetter", "familyRecipe"].includes(event.type),
    );
    if (letters.length) sheets.morning(state.report.events);
    else toast("Skrzynka na listy jest pusta. Listy od Wujka Romana i od przyjaciół przychodzą rano.");
  } else if (object.kind === "shipbox") {
    // Okno z potwierdzeniem (uwaga użytkownika z 2026-12-06: przy przeciąganiu palcem plony sprzedawały się
    // przypadkiem) — nic nie trafia do skrzynki bez stuknięcia przycisku w oknie.
    if (boxCrops(state).length || Object.keys(state.box).length) sheets.shipBox();
    else toast("Nie masz plonów do odłożenia.");
  } else if (object.kind === "sleep") {
    sheets.sleep();
  } else if (object.kind === "chest") {
    sheets.chest();
  } else if (object.kind === "tv") {
    sheets.forecast();
  } else if (object.kind === "calendar") {
    sheets.calendar();
  } else if (object.kind === "tree") {
    // Sowie Drzewko w doniczce (P8): arkusz drzewka — listki z przyjaźni, pąki, „Przesadź”.
    play("lisc", { volume: 0.4, pitch: 1.1 });
    treeSheets.tree();
  } else if (object.kind === "showcase") {
    // Gablota na skamieniałości (K6) — arkusz kolekcji.
    forgeSheets.showcase();
  } else if (object.kind === "exit") {
    play("dzwonek", { volume: 0.3, pitch: 0.8 });
    leaveScene();
  } else if (object.kind === "stove" || object.kind === "table" || object.kind === "oven") {
    // Kuchnia (etap 4, KU2): kuchenka, stół i piekarnik (KU3) otwierają arkusz „Kuchnia” (przepisy, gotowanie).
    play("klik", { volume: 0.4, pitch: 0.9 });
    kitchenSheets.kitchen();
  } else if (object.kind === "robot") {
    // Sowa-robot (PR6): stuknięcie — nakręcenie rano albo naprawa zaciętego.
    laundrySheets.robot(object.robot);
  } else if (["counter", "washer", "line", "ironing", "dryer", "sewing"].includes(object.kind)) {
    // Pralnia pod Bąbelkiem (etap 4, PR3): lada, balia (pralki), sznurek, deska — arkusz z koszami i „Dalej”.
    play("klik", { volume: 0.4, pitch: 1.1 });
    laundrySheets.open();
  } else if (object.kind === "doctor") {
    // Przychodnia „Anty-Bul” (2026-12-23): lekarz na swoim stanowisku — rozmowa, sprawa pacjenta, zabieg dnia.
    play(object.doctor === "niekciej" ? "klik" : "hu-hu", { volume: 0.25, pitch: 1.3 });
    clinicSheets.doctor(object.doctor);
  } else if (object.kind === "reception") {
    play("dzwonek", { volume: 0.35, pitch: 1.6 });
    clinicSheets.card();
  } else if (object.kind === "waiting") {
    toast(
      object.id === "lawka-2"
        ? "Ktoś zostawił tu skarpetkę. Wisi kartka: „Leczyć czy prać?”."
        : "Na ławce leży gazetka „Sowie Wieści” sprzed trzech zim. Krzyżówka rozwiązana, wszędzie wpisane „huhu”.",
    );
  } else if (object.kind === "armchair") {
    toast("Ulubiony fotel Wujka Romana — trochę za mały na humbaka, ale wujek go uwielbiał. Pachnie morską bryzą.");
  } else if (object.kind === "wagon") {
    // Wózek dostawczy Bartka (etap 3, P4b-2): tablica zamówień prosto z farmy — póki Bartek ma 10 kwiatków.
    if (wagonActive(state)) {
      play("dzwonek", { volume: 0.4, pitch: 0.9 });
      sheets.board({ wagon: true });
    } else
      toast("Wózek Bartka czeka — Bartek znów będzie rozwozić zamówienia, gdy wasza przyjaźń urośnie do 10 kwiatków.");
  } else if (object.kind === "lodger") {
    play("koza-meee", { volume: 0.4, pitch: 0.8 });
    lodger.talk();
  } else if (object.kind === "helperGoat") {
    // Kózka-pomocnica od Klementyny (P4b-2): co zebrała dziś rano (karta „Poranek”).
    const picked = (state.report?.events || []).find((event) => event.type === "helperGoat");
    play("koza-meee", { volume: 0.4, pitch: 1.3 });
    if (!uniqueActive(state, "kozka-pomocnica"))
      toast("Kózka-pomocnica tęskni za Klementyną — wróci do pracy, gdy przyjaźń z Klementyną urośnie do 10 kwiatków.");
    else if (picked && state.report?.day === state.day)
      toast(
        `Mee! Dziś rano zebrałam plony z ${picked.beds} ${picked.beds === 1 ? "grządki" : "grządek"} — leżą w skrzyni w domu.`,
      );
    else toast("Mee! Jutro rano zbiorę dojrzałe plony z pola i zaniosę je do skrzyni w domu.");
  } else if (object.kind === "mineEntrance") {
    // Las za farmą (Analiza 13, L2): wejście do starej kopalni na Polanie przy bramie — Przedsionek albo wyprawa.
    enterMine();
  } else if (object.kind === "farmGate") {
    play("dzwonek", { volume: 0.3, pitch: 0.8 });
    leaveForest();
  } else if (object.kind === "bush") {
    bushAct(object);
  } else if (object.kind === "den") {
    // Dziczy zakątek (L4): rodzinka dzików śpi pod korzeniami starego dębu.
    play("chrumkanie", { volume: 0.4, pitch: 1.2 });
    renderer.burst("pet", object.x + 1.3, object.y + 1.1);
    toast("„Chrrr…” — rodzinka dzików śpi pod korzeniami starego dębu. Warchlak uśmiecha się przez sen.");
  } else if (object.kind === "boarTrough") {
    troughAct(object);
  } else if (object.kind === "lanternBranch") {
    lanternAct(object);
  } else if (object.kind === "composter") {
    const result = collectCompost(state);
    toast(
      result.ok
        ? `Kompost: ${result.count} worki do plecaka.`
        : "Kompost jeszcze dojrzewa (resztki po zbiorach → kompost po 3 dniach).",
    );
  }
  refresh();
}

/**
 * Stuknięcie: przelot i czynność po wylądowaniu. Drzwi, obiekty i brama — Sówka staje przed nimi; ściana domu
 * i szklarni, drzewo, las, płot — ląduje na najbliższym wolnym kafelku (po stronie, z której przyleciała), bez czynności.
 */
function tapTile(x, y) {
  if (sleeping || sheets.isOpen() || paused()) return;
  if (inMine()) {
    mineTap(x, y);
    return;
  }
  if (portal.stuknij(x, y)) return;
  const spot = spotAt(scene, state, x, y);
  if (!spot) return;
  target = { x, y };
  const pest = pestAt(scene, state, x, y);
  const here = { x: owl.state().tx, y: owl.state().ty };
  const stand =
    pest || walkable(scene, state, x, y)
      ? { x, y }
      : spot.kind === "door" || spot.kind === "object" || spot.kind === "gate" || spot.kind === "npc" || spot.slot
        ? standTile(scene, state, x, y)
        : nearestLandable(scene, state, x, y, here) || here;
  // Sklep (i pralnia — PR2) na ulicy: Sówka podlatuje przed drzwi i otwiera sklep (stuknięcie w dowolne miejsce
  // fasady).
  if (spot.kind === "building" && streetDoor(spot.building)) {
    const [doorX, doorY] = spot.building.door;
    const front = standTile(scene, state, doorX, doorY);
    owl.flyTo(front.x, front.y, () => {
      target = null;
      actAt(doorX, doorY);
    });
    markDirty();
    return;
  }
  if (spot.kind === "building") {
    target = null;
    owl.flyTo(stand.x, stand.y);
    markDirty();
    return;
  }
  owl.flyTo(stand.x, stand.y, () => {
    target = null;
    actAt(x, y);
  });
  markDirty();
}

// ---------- Gesty ----------

// Kafelek świata pod punktem ekranu.
function worldTile(point) {
  const world = view.toWorld(camera, point.x, point.y);
  return { x: Math.floor(world.x), y: Math.floor(world.y) };
}

/** Początek przeciągnięcia: przelot na kafelek pod palcem (zajęty — na najbliższy wolny, bez czynności). */
function dragBegin(tile) {
  drag = { tool: null, done: 0, last: `${tile.x},${tile.y}`, active: true };
  if (walkable(scene, state, tile.x, tile.y) || pestAt(scene, state, tile.x, tile.y)) {
    owl.flyTo(tile.x, tile.y, () => dragStep(tile));
    return;
  }
  const here = { x: owl.state().tx, y: owl.state().ty };
  const stand = nearestLandable(scene, state, tile.x, tile.y, here);
  if (stand) owl.flyTo(stand.x, stand.y);
}

/**
 * Palec na kolejnym kafelku: Sówka dolatuje za nim — prosto albo dookoła przeszkody (`dragRoute`; punkty po drodze bez
 * czynności, czynność tylko na kafelku pod palcem). Palec nad ścianą, studnią itp. — Sówka czeka na wolny kafelek.
 */
function dragOver(tile) {
  const route = dragRoute(scene, state, owl.tail(), tile);
  route.forEach((point, at) => owl.enqueue(point.x, point.y, at === route.length - 1 ? () => dragStep(tile) : null));
  if (route.length) markDirty();
}

// Kolejny kafelek przeciągnięcia: szkodnik — przegonienie, grządka — ta sama czynność co na pierwszej udanej.
function dragStep(tile) {
  if (!drag) drag = { tool: null, done: 0 };
  const pest = pestAt(scene, state, tile.x, tile.y);
  if (pest) {
    shooAt(pest, tile);
    return;
  }
  if (takeCrate(tile.x, tile.y)) return;
  // Las za farmą: przeciągnięcie palcem po ściółce zbiera runo po drodze.
  if (scene.kind === "las") {
    const found = forageAt(scene, state, tile.x, tile.y);
    if (found) pickWoods(found, tile);
    return;
  }
  const spot = spotAt(scene, state, tile.x, tile.y);
  if (spot?.kind !== "area" || spot.slot) return;
  // Przeciągnięcie robi wszędzie TO SAMO co na pierwszej grządce, na której coś się udało (np. tylko podlewa).
  const result = actOnArea(spot.areaId, spot.index, drag.tool, { dragging: true });
  if (result.ok && !drag.tool && result.tool !== "item") drag.tool = result.tool;
  if (result.ok) drag.done += 1;
}

// Gesty na planszy na cały czas gry: stuknięcie, przytrzymanie (dymek), przeciąganie.
bindGestures(canvas, {
  onTap(point) {
    const tile = worldTile(point);
    // Kopalnia: ćmy latają poza siatką kafelków — stuknięcie liczy się w punkcie świata (etap K4).
    lastTapWorld = view.toWorld(camera, point.x, point.y);
    tapTile(tile.x, tile.y);
    lastTapWorld = null;
  },
  onHold(point) {
    if (paused()) return;
    const tile = worldTile(point);
    const spot = spotAt(scene, state, tile.x, tile.y);
    if (spot?.kind === "area") sheets.info(spot.areaId, spot.index);
  },
  onDragStart(point) {
    if (sleeping || sheets.isOpen() || paused()) return;
    // Przeciągnięcie w kopalni to ruch (i unik) — Sówka przestaje gonić cel.
    if (fight) fight.target = -1;
    dragBegin(worldTile(point));
    markDirty();
  },
  onDrag(point) {
    if (!drag?.active) return;
    if (paused()) {
      drag.active = false;
      return;
    }
    const tile = worldTile(point);
    const key = `${tile.x},${tile.y}`;
    if (key === drag.last) return;
    drag.last = key;
    dragOver(tile);
  },
  onDragEnd() {
    if (drag) drag.active = false;
  },
});

// ---------- Klawiatura (komputer) ----------

const KEYS = Object.freeze({
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
});

window.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target?.closest?.("input, textarea, select")) return;
  if (pause.isOpen()) return;
  if (sheets.isOpen()) return;
  if (KEYS[event.code]) {
    event.preventDefault();
    const [dx, dy] = KEYS[event.code];
    owl.walk(dx, dy, (x, y) => walkable(scene, state, x, y));
    markDirty();
  } else if (event.code === "Space" || event.code === "KeyE") {
    event.preventDefault();
    if (event.repeat) return;
    const ahead = owl.ahead();
    if (inMine()) {
      const here = owl.state();
      // Walka: najbliższa ćma w zasięgu broni (z zapasem kafelka) — cel i atak.
      if (fight) {
        const stats = runStats(state);
        const near = fight.foes
          .filter((foe) => !foe.gone && !foe.under && foe.kind !== "pajak")
          .map((foe) => [foe, Math.hypot(foe.x - here.x, foe.y - here.y)])
          .filter(([, distance]) => distance <= stats.range + 1.2)
          .sort((a, b) => a[1] - b[1])[0];
        if (near) {
          engage(near[0].index);
          return;
        }
      }
      const front = mineSpotAt(scene, ahead.x, ahead.y);
      const useFront = foeAt(scene, ahead.x, ahead.y) >= 0 || (front && !["ground", "wall"].includes(front.kind));
      mineTap(useFront ? ahead.x : here.tx, useFront ? ahead.y : here.ty);
      return;
    }
    const spot = spotAt(scene, state, ahead.x, ahead.y);
    const here = owl.state();
    const useAhead =
      pestAt(scene, state, ahead.x, ahead.y) || (spot && ["area", "door", "object", "gate"].includes(spot.kind));
    actAt(useAhead ? ahead.x : here.tx, useAhead ? ahead.y : here.ty);
  } else if (inMine() && /^Digit[1-3]$/.test(event.code)) minePotion(Number(event.code.slice(5)) - 1);
  else if (inMine() && event.code === "KeyQ") mineAbility();
  else if (/^Digit[1-8]$/.test(event.code)) {
    const button = barNode.querySelectorAll("button")[Number(event.code.slice(5)) - 1];
    if (button && !button.disabled) button.click();
  } else if (event.code === "KeyI") sheets.bag();
  else if (event.code === "KeyM") sheets.map();
  else if (event.code === "KeyH" && !indoors()) {
    const pigeon = state.pests.pigeons[0];
    const tile = pigeon ? pigeonTile(FARM, state, pigeon) : boarTiles(FARM, state)[0];
    if (tile) tapTile(tile.x, tile.y);
  } else if (event.code === "KeyP" || event.code === "Escape") {
    event.preventDefault();
    openPause();
  }
});

// ---------- Arkusze, sen, mapa ----------

const sheets = createSheets({
  root,
  state: () => state,
  crops,
  items,
  refresh,
  toast,
  play,
  pick: (key) => pickItem(key),
  act: (areaId, index) => actOnArea(areaId, index),
  move: (areaId, index) => startMove(areaId, index),
  // Analiza 12, R1: przycisk „Zadanie” w Stolarni — okno „Powiększ” (ui/expansion.js).
  expansion: (options) => expansionSheets.open(options),
  // Etap 4 (KU3): lista „Przepisy do kuchni” w sklepach (ui/kitchen.js).
  recipeShop: (place, options) => kitchenSheets.recipeShop(place, options),
  // Etap 4 (PR7): gotowe kosze z pralni na wózku Bartka (ui/laundry.js).
  wagonLaundry: (again) => laundrySheets.wagonList(again),
  // Las za farmą (L5): Album ciem (z plecaka) i blok ciem na karcie „Poranek” (ui/forest-sheets.js).
  forest: {
    album: (options) => forestSheets.album(options),
    mothsCard: (event, options) => forestSheets.mothsCard(event, options),
  },
  onSleep: () => goToSleep(),
  // Mrozy (Analiza 14, M1): Tryb Przytulny wyłącza mróz — arkusze milczą wtedy o nim.
  cozy: () => Boolean(settings().cozy),
  friends: () => friendSheets.book(),
  go(place) {
    if (place === "dom" || place === "szklarnia") enterScene(place);
    else if (place === "miasteczko") enterScene("miasto");
    // Etap 4: Pralnia pod Bąbelkiem z mapy — po odnowieniu (PR3) do środka, wcześniej Sówka staje na ulicy przed jej
    // drzwiami (PR2).
    else if (place === "pralnia" && laundryOpen(state)) enterScene("pralnia");
    // Przychodnia „Anty-Bul” z mapy: po liście Wujka do środka, wcześniej Sówka staje na ulicy przed jej drzwiami.
    else if (place === "przychodnia" && clinicOpen(state)) enterScene("przychodnia");
    // Las za farmą (L6): z mapy do Lasu (przy furtce); przed listem Wujka — komunikat i Sówka zostaje, gdzie jest.
    else if (place === "las") enterScene("las");
    else if (place === "pralnia" || place === "przychodnia") {
      enterScene("miasto");
      const [doorX, doorY] = (place === "pralnia" ? laundryBuilding() : clinicBuilding()).door;
      owl.warp(doorX, doorY + 1);
      resize();
    } else {
      scene = FARM;
      owl.warp(FARM.start.x, FARM.start.y);
      resize();
      fade();
      refresh();
      syncMusic();
    }
  },
});

// ---------- Kopalnia (Analiza 9, etap K3) ----------

const mineSheets = createMineSheets({
  sheets,
  state: () => state,
  items,
  toast,
  play,
  refresh,
  onStart: (cls) => mineStart(cls),
  onLeave: () => leaveMine(),
  byLift: () => byLift,
  onSurface: () => mineSurface(),
  onSpark: (id) => {
    const result = chooseSpark(state, id);
    if (result.ok) toast(`Iskierka: ${result.spark === "serduszko" ? "+1 serduszko" : "działa do końca wyprawy"}.`);
    refresh();
  },
  onEquip: () => markDirty(),
  onBuy: (key) => merchantBuy(key),
  onPuzzle: (order) => puzzleTry(order),
  // Sowie Drzewko (P8): przycisk w Przedsionku — arkusz drzewka z „Wróć” do Przedsionka.
  onTree: () => treeSheets.tree({ onBack: () => mineSheets.lobby() }),
});

// Sowie Drzewko (etap 3, P8) — arkusz drzewka (ui/tree.js): z chatki i z Przedsionka.
const treeSheets = createTreeSheets({
  sheets,
  state: () => state,
  toast,
  play,
  refresh,
  onChange: () => markDirty(),
});

// Kuźnia Kozy Bogny i gablota na skamieniałości (etap K6) — ui/forge-sheets.js.
const forgeSheets = createForgeSheets({
  sheets,
  state: () => state,
  items,
  toast,
  play,
  refresh,
  recipeShop: (place, options) => kitchenSheets.recipeShop(place, options),
});

// Las za farmą (Analiza 13, L5) — ui/forest-sheets.js: Album ciem i ćmy na karcie „Poranek”.
const forestSheets = createForestSheets({ sheets, state: () => state, items, play });

// Kuchnia (etap 4, KU2) — ui/kitchen.js: arkusz „Kuchnia” i Książka kucharska (kuchenka i stół w pokoju Kuchnia).
const kitchenSheets = createKitchenSheets({ sheets, state: () => state, items, toast, play, refresh });

// Pralnia pod Bąbelkiem (etap 4, PR3): arkusz z koszami i „Dalej” (ui/laundry.js); po kroku — dźwięk i radość Sówki,
// po wydaniu kosza — płatki.
const laundrySheets = createLaundrySheets({
  sheets,
  state: () => state,
  items,
  atlas,
  toast,
  play,
  refresh,
  reducedMotion,
  onDone: (step, basket) => {
    actionsToday += 1;
    if (step === "deliver") {
      play("zakup", { volume: 0.45 });
      renderer.burst("petals", owl.state().x - 0.5, owl.state().y - 0.5);
      joy();
      return;
    }
    // PR7: odgłosy pralni — bąbelki prania, szum bębna suszarki, „psss” żelazka (dla sznurka i reszty — klik).
    const sound = laundrySound(step, basket);
    if (sound) play(sound, { volume: 0.5 });
    else play("klik", { volume: 0.4, pitch: 1.1 });
  },
  // PR6: sowa-robot nakręcony albo naprawiony — radość Sówki i zapis od razu.
  onRobot: () => {
    actionsToday += 1;
    joy();
    markDirty();
    save();
  },
});

// Przychodnia „Anty-Bul” (2026-12-23): lekarze, Karta Pacjenta, lekarstwo dla chorego (ui/clinic.js).
const clinicSheets = createClinicSheets({
  sheets,
  state: () => state,
  toast,
  play,
  refresh,
  save: () => {
    markDirty();
    save();
  },
  joy: () => joy(),
  onCured: (id) => {
    actionsToday += 1;
    petalsOver(id);
    joy();
  },
  thresholdNote,
});

/**
 * Odgłos kroku kosza w pralni (PR7): "wash" — `babelki`, "move" i "hang" do suszarki — `beben`, "iron" — `psss`;
 * inaczej null (klik).
 */
function laundrySound(step, basket) {
  if (step === "wash") return "babelki";
  if (step === "iron") return "psss";
  if (step === "move" || (step === "hang" && basketPlace(state, basket?.id)?.machine === "suszarka")) return "beben";
  return null;
}

// Licznik pralni (PR3): pranie i suszenie trwają sekundy gry — także poza pralnią; w pauzie i po zamknięciu gry stoi.
let laundrySecond = 0;
function laundryStep(dt) {
  if (!state.pralnia || !laundryOpen(state)) return;
  const events = laundryTick(state, dt);
  laundrySecond += dt;
  if (events.length) {
    for (const event of events) {
      // PR6: praca sów-robotów i zacięcie.
      if (event.type === "robot" || event.type === "jam") {
        const text = robotEventText(state, event);
        if (text) toast(text);
        continue;
      }
      const who = clientGenitive(basketById(state, event.id)?.who);
      toast(
        event.type === "washed"
          ? `Pranie ${who} uprane — powieś je na sznurku.`
          : event.type === "sock"
            ? `Wiatr porwał skarpetkę z prania ${who}! Leży na podwórku pralni — stuknij ją.`
            : `Pranie ${who} wyschło — kosz czeka na ladzie.`,
      );
    }
    // PR7: „fiu” — wiatr porwał skarpetkę; inaczej dzwonek (uprane, wyschło, robot).
    if (events.some((event) => event.type === "sock")) play("fiu", { volume: 0.5 });
    else play("dzwonek", { volume: 0.25, pitch: 1.4 });
    laundrySheets.update(true);
    markDirty();
    save();
  } else if (laundrySecond >= 1) {
    laundrySecond = 0;
    laundrySheets.update();
  }
}

// Tabliczka „Powiększ” przy polu (Analiza 12, etap R1): rozbudowa pola i ogrodu, zadania od Puchacza Bartka.
const expansionSheets = createExpansionSheets({ sheets, state: () => state, items, toast, play, refresh });

// Tabliczka Zagrody (etap 4, Z2) — ui/pen.js: „Tu będzie zagroda” przed budową, potem roślinki i „Pogłaszcz wszystkie”.
const penSheets = createPenSheets({
  sheets,
  state: () => state,
  items,
  toast,
  play,
  refresh,
  money: dziupaki,
  onPetAll: (spots) => {
    actionsToday += spots.length ? 1 : 0;
    for (const spot of spots) {
      const at = areaTileWorld(scene, state, spot.areaId, spot.index);
      if (at) renderer.burst("pet", at.x, at.y);
    }
    play("glaskanie", { volume: 0.5 });
    joy();
  },
});

// Przyjaźnie (etap 3, P2) — rozmowa z mieszkańcami i księga „Przyjaciele” (ui/friends.js).
const friendSheets = createFriendSheets({
  sheets,
  state: () => state,
  atlas,
  items,
  toast,
  play,
  refresh,
  onShop: (shopId) => openShop(shopId),
  onMarket: () => openMarket(),
  onGift: (id) => petalsOver(id),
  // Przychodnia „Anty-Bul”: chory mieszkaniec i „Daj lekarstwo” w oknie rozmowy.
  clinic: { patient: (id) => clinicSheets.patient(id) },
  recipeShop: (place, options) => kitchenSheets.recipeShop(place, options),
});

/** Kolorowe płatki nad przyjacielem po prezencie (etap P3): nad postacią na ulicy albo nad Heniem w wodzie. */
function petalsOver(id) {
  // Gość na farmie (etap P4b).
  if (scene.kind === "farma") {
    const visitor = farmVisitors(state).find((item) => item.id === id);
    if (visitor) renderer.burst("petals", visitor.x, visitor.y - 0.9);
    markDirty();
    return;
  }
  if (scene.kind !== "miasto") return;
  const person = streetPeople(state).find((item) => item.id === id);
  if (person) renderer.burst("petals", person.x, person.y - 0.9);
  else if (id === "henio") {
    const whale = scene.objects.find((object) => object.kind === "whale");
    if (whale) renderer.burst("petals", whale.x + 0.65, whale.y - 0.4);
  }
  markDirty();
}

/** Targ w porcie (stragan albo przycisk „Targ” u Henia): w dzień festynu — stoisko festynu z przejściem do targu. */
function openMarket() {
  if (festivalToday(state)) sheets.festival();
  else sheets.market();
}

/** Zakup u Kreta Wiesława (K5): Dziupaki od razu; herbatka na pas, latarka w łapce — HUD i światło od razu. */
function merchantBuy(key) {
  const result = buyFromMerchant(state, key);
  if (!result.ok) {
    toast(reasonText(result.reason));
    return result;
  }
  play("zakup", { volume: 0.5 });
  const name = GEAR[result.id]?.name || POTIONS[result.id]?.name || itemInfo(result.id).name;
  if (result.belt) toast(`${name} — na pasie, gotowa do wypicia.`);
  else if (result.equipped) toast(`${name} — od razu w łapce! Jaśniej wokół Sówki.`);
  else if (GEAR[result.id] || POTIONS[result.id]) toast(`${name} — do Skrzyni górniczej.`);
  else toast(`${name} — w łupach wyprawy.`);
  refresh();
  refreshMineHud();
  save({ immediate: true });
  mineSheets.merchant();
  return result;
}

/** Skrzynia-zagadka (K5): dobra kolejność — skrzynia się otwiera (łupy, ozdoba z wypraw), zła — bez kary. */
function puzzleTry(order) {
  const result = solvePuzzle(state, order);
  if (!result.ok) {
    toast(reasonText(result.reason));
    return result;
  }
  sheets.close();
  jingle("skrzynka", 1.6, { volume: 0.55 });
  toast("Klik! Skrzynia-zagadka otwarta:", HEADLINE);
  lootToast(result.drops);
  decorToast(result.decor);
  rebuildLevel();
  refreshMineHud();
  save({ immediate: true });
  return result;
}

/** Strój klasy Sówki w kopalni: klasa i zestaw wyprawy (w Przedsionku — wybrana klasa i jej zestaw). */
function mineOutfit() {
  if (!inMine() || !state.adventure?.mine) return null;
  const mine = mineOf(state);
  const cls = mine.run?.cls || mine.cls;
  // Klasa premium bez wypraw (zapas się skończył) — na poziomie 0 Sówka zdejmuje jej strój.
  if (!cls || (!mine.run && !classReady(mine, cls))) return null;
  // Wygląd z Sowiego Butiku (K8): czapka klasy, Lampa-humbak i — przy zjeździe — Wagonik-rakieta.
  return {
    cls,
    loadout: mine.run?.loadout || mine.loadouts[cls],
    look: { ...activeLook(mine, cls), ride: rideView() },
  };
}

// Zjazd Wagonikiem-rakietą (K8): sekundy od „Schodzę!” (liczone krokami walki — w pauzie i przy otwartym arkuszu stoi)
// i czy wagonik już wylądował. Walka i kózka-górniczka czekają, aż Sówka wysiądzie.
let ride = null;

/** Stan zjazdu dla rysowania: { progress 0–1, up — kafelki nad miejscem startu, fade — krycie wagonika } albo null. */
function rideView() {
  if (!ride) return null;
  const progress = Math.min(1, ride.t / ROCKET_RIDE.seconds);
  const fall = Math.min(1, progress / ROCKET_RIDE.land);
  return {
    progress,
    up: (1 - fall) ** 3 * ROCKET_RIDE.height,
    fade: progress <= ROCKET_RIDE.land ? 1 : Math.max(0, 1 - (progress - ROCKET_RIDE.land) / (1 - ROCKET_RIDE.land)),
  };
}

/** Krok zjazdu: lądowanie — chmurka i „puf”, koniec — Sówka wysiada (walka rusza). */
function rideStep(dt) {
  ride.t += dt;
  if (!ride.landed && ride.t >= ROCKET_RIDE.seconds * ROCKET_RIDE.land) {
    ride.landed = true;
    const here = owl.state();
    renderer.burst("shoo", here.x - 0.5, here.y - 0.2);
    play("puf", { volume: 0.5, pitch: 0.7 });
  }
  if (ride.t >= ROCKET_RIDE.seconds) ride = null;
  markDirty();
}

/** Co renderer kopalni potrzebuje w klatce: strój, zasięg „sowich oczu”, przepędzane ćmy i pęknięcia kamieni. */
function mineView() {
  const stats = mineOf(state).run ? runStats(state) : null;
  const hits = new Map();
  for (const [index, count] of mineUi.hits) {
    const rock = scene.rocks?.[index];
    if (rock) hits.set(index, Math.min(1, count / rockHits(rock.kind, mineOf(state).pick)));
  }
  // Nosek do skarbów: przez chwilę świecą drabina (także ukryta) i nieotwarte skrzynki.
  const nose =
    gameClock() < noseUntil && scene.kind === "kopalnia"
      ? [scene.ladder, ...scene.chests.filter((chest) => !chest.done)].filter(Boolean)
      : [];
  return {
    outfit: mineOutfit(),
    light: stats?.light ?? 3,
    scared: mineUi.scared,
    hits,
    fight,
    nose,
    bossVariant: Math.max(0, placeBoss().variants.indexOf(bossVariant(state))),
    helper: scene.kind === "kopalnia" ? helperPos : null,
    blink: Boolean(fight?.invuln > 0) && Math.floor(gameClock() * 10) % 2 === 0,
  };
}

/** Miejsce bieżącej wyprawy (K5b): kopalnia, Ciemny Las, Górska Grota, Lochy pod starym zamkiem albo Neonowo (event). */
const runPlace = () => mineOf(state).run?.place || "kopalnia";
/** Teksty miejsca bieżącej wyprawy (data/mine.js `PLACE_TEXTS`). */
const placeTexts = () => PLACE_TEXTS[runPlace()] || PLACE_TEXTS.kopalnia;
/** Boss miejsca bieżącej wyprawy (kolory i pomocnicy — data/mine.js `PLACE_BOSS`). */
const placeBoss = () => PLACE_BOSS[runPlace()] || PLACE_BOSS.kopalnia;
/** Komunikat po przepędzeniu ostatniego przeciwnika, gdy drabina była ukryta. */
const ladderToast = () => toast(placeTexts().ladder);
/** Sówka zjechała windą eventu z Sowiogrodu (wraca wtedy na ulicę, a nie do Lasu). */
let byLift = false;

/** Wspólne po zmianie sceny: bez celu i przeciągnięcia, kamera, ściemnienie, odświeżenie, muzyka. */
function sceneChanged() {
  target = null;
  drag = null;
  portal.odswiez();
  resize();
  fade();
  refresh();
  syncMusic();
}

/**
 * Brama do Lasu → kopalnia: wyprawa w toku — jej poziom, inaczej Przedsionek z arkuszem klas i ekwipunku. `lift` — winda
 * eventu z Sowiogrodu: Przedsionek z wybranym miejscem eventu, także przed otwarciem kopalni.
 */
function enterMine({ lift = false } = {}) {
  const { run } = mineOf(state);
  if (!lift && !run && !mineOpen(state)) {
    toast(
      "Kopalnia jest jeszcze zamknięta — Wujek Roman napisze, kiedy można (po pierwszej porze roku albo od Rangi 2).",
    );
    return;
  }
  byLift = run ? Boolean(PLACES[run.place]?.event) : lift;
  if (lift) choosePlace(state, tropy.przedmiot()?.miejsce);
  if (mineOpen(state) && unlockMine(state))
    toast("Stara kopalnia Wujka Romana! Wujek zostawił Sówce klucz i swój stary kilof.");
  play("dzwonek", { volume: 0.3, pitch: 0.7 });
  preloadMineSounds();
  if (run) {
    showLevel();
    return;
  }
  fight = null;
  scene = lobbyScene(state);
  owl.warp(LOBBY.entry.x, LOBBY.entry.y);
  sceneChanged();
  mineSheets.lobby();
}

/** Poziom wyprawy: Sówka na starcie pod drabiną z góry, napis wydarzenia, Iskierki do wyboru (gdy czekają). */
function showLevel() {
  const next = levelScene(state);
  if (!next) return;
  scene = next;
  mineUi.hits.clear();
  mineUi.scared.clear();
  fight = createCombat(scene, runStats(state), { cozy: Boolean(settings().cozy) });
  fightMusicAt = -Infinity;
  ride = null;
  noseUntil = 0;
  owl.warp(scene.start.x, scene.start.y);
  helperPos = mineOf(state).run?.helper ? { x: scene.start.x - 0.3, y: scene.start.y + 0.9, facing: 1 } : null;
  sceneChanged();
  const run = mineOf(state).run;
  if (run.event && !run.event.done) toast(eventInfo(run.event.kind, run.place).text);
  if (run.offer) mineSheets.sparks(run.offer.choices);
  refreshMineEvent();
}

/** Po czynności na poziomie: nowa scena z tego samego ziarna (kamień rozbity, skrzynka otwarta…). */
function rebuildLevel() {
  const next = levelScene(state);
  if (next) scene = next;
  markDirty();
}

/**
 * Z kopalni na powierzchnię: Las otwarty (Analiza 13, L2) — Sówka staje przy wejściu do kopalni na Polanie przy
 * bramie (bliżej niż farma), wcześniej — przed bramą w płocie farmy. Kto zjechał windą eventu, wraca na ulicę
 * Sowiogrodu obok windy.
 */
function leaveMine() {
  fight = null;
  ride = null;
  helperPos = null;
  mineEventBox.hidden = true;
  if (byLift) {
    byLift = false;
    scene = townScene();
    const stand = standTile(scene, state, TOWN_THING.x, TOWN_THING.y);
    owl.warp(stand.x, stand.y);
  } else if (forestOpen(state)) {
    scene = FOREST_SCENE;
    const entrance = scene.objects.find((object) => object.kind === "mineEntrance");
    const stand = standTile(scene, state, entrance.x, entrance.y + entrance.h - 1);
    owl.warp(stand.x, stand.y);
  } else {
    scene = FARM;
    const stand = standTile(FARM, state, FARM.gateX, FARM.fenceY);
    owl.warp(stand.x, stand.y);
  }
  sceneChanged();
}

/** „Schodzę!” — wyprawa klasą `cls`, zapis od razu (wyprawa w toku), poziom 1. */
function mineStart(cls) {
  const result = startRun(state, cls);
  if (!result.ok) {
    toast(reasonText(result.reason));
    return;
  }
  const rocket = activeLook(mineOf(state), cls).rocket;
  play(rocket ? "swist" : "drabina", rocket ? { volume: 0.45, pitch: 0.6 } : { volume: 0.45 });
  save({ immediate: true });
  showLevel();
  // Wagonik-rakieta (K8, tylko wygląd): Sówka zjeżdża z góry na miejsce startu.
  if (rocket) ride = { t: 0, landed: false };
  if (result.run.helper) toast("Kózka-górniczka idzie z Tobą! Gdy Sówka zemdleje, wyniesie więcej łupów.");
  // Koszyk na drogę (KU4): Sówka zjadła danie przy zejściu.
  if (result.run.meal) toast(`Sówka zjada: ${mealLine(result.run.meal)}.`);
}

/** Koniec wyprawy: łupy do plecaka (pełny — do skrzyni), zapis, farma i arkusz wyniku. */
function mineSurface({ reason = "surface" } = {}) {
  const result = finishRun(state, { reason, cozy: Boolean(settings().cozy) });
  if (!result.ok) return;
  play(reason === "faint" ? "omdlenie" : "powierzchnia", { volume: 0.5 });
  if (result.record) play("rekord", { volume: 0.4 });
  save({ immediate: true });
  leaveMine();
  mineSheets.result(result);
}

/** Krótki komunikat o łupach: „+2 Ruda miedzi, +15 Dziupaków…”. */
function lootToast(drops = []) {
  const parts = drops.map(([key, count]) => {
    if (key === "dziupaki") return `+${dziupaki(count)}`;
    if (key.startsWith("skamienialosc:")) return `skamieniałość: ${FOSSILS[key.split(":")[1]]?.name || key}!`;
    if (key.startsWith("gear:")) return `${GEAR[key.slice(5)]?.name || key} (do Skrzyni górniczej)`;
    return `+${count} ${itemInfo(key).name}`;
  });
  if (parts.length) toast(parts.join(", "));
}

/** Nowa ozdoba z wypraw albo z Sowiego Butiku (F13): komunikat, gdzie ją ustawić. */
function decorToast(key, from = "") {
  if (!key || !DECOR[key]) return;
  toast(`${from}Nowa ozdoba: ${DECOR[key].name}! Ustawisz ją w Przytulnym Gniazdku w Sowiogrodzie.`);
}

/** Iskierki wyprawy czekają (po bossie, w komnacie, przy źródełku) — arkusz wyboru. */
function offerSparksIfAny() {
  const run = mineOf(state).run;
  if (run?.offer) mineSheets.sparks(run.offer.choices);
}

/**
 * Stuknięcie w kopalni: ćma (także na sąsiednim kafelku) albo boss — Sówka podlatuje obok i ją przepędza (do etapu K4
 * jednym „Hu-hu!”, bez walki); kamień, skrzynka, drabina, miejsce wydarzenia — Sówka staje obok i działa; podłoga —
 * przelot (grzyb pod stopami — zbiera go).
 */
function mineTap(x, y) {
  const spot = mineSpotAt(scene, x, y);
  if (!spot) return;
  const level = scene.kind === "kopalnia";
  // Walka (K4): ćma pod palcem (także tuż obok — palec jest gruby) — cel i atak ciągły.
  if (fight) {
    const point = lastTapWorld || { x: x + 0.5, y: y + 0.5 };
    const index = foeNear(fight, point.x, point.y);
    if (index >= 0) {
      engage(index);
      return;
    }
    fight.target = -1;
  }
  if (spot.kind === "wall") return;
  const foe = !fight && level && ["ground", "pickup"].includes(spot.kind) ? foeAt(scene, x, y, { near: true }) : -1;
  // Boss (K5): stuknięcie w bossa to atak (`foeNear` wyżej); jego kafelki są zajęte — Sówka ląduje obok.
  const boss = level && bossAt(scene, x, y);
  const goal = foe >= 0 ? scene.foes[foe] : { x, y };
  const stand = foe < 0 && !boss && walkable(scene, state, x, y) ? { x, y } : standTile(scene, state, goal.x, goal.y);
  target = { x: goal.x, y: goal.y };
  owl.flyTo(stand.x, stand.y, () => {
    target = null;
    mineAct(spot, foe, boss);
  });
  markDirty();
}

// Stuknięcie w kopalni: ćma, drabiny, Skrzynia górnicza i tablice, ognisko, kamień, skrzynka, łup, kózka, miejsce
// wydarzenia.
function mineAct(spot, foe, boss) {
  if (boss) {
    // Bez walki (np. po wygranej) nic się nie dzieje; walka z bossem — stuknięciem w bossa (`engage`).
  } else if (foe >= 0) {
    const result = shooFoe(state, foe);
    if (result.ok) {
      mineUi.scared.set(foe, 0);
      play("hu-hu", { volume: 0.4 });
      play("szelest", { volume: 0.4 });
      renderer.burst("shoo", scene.foes[foe].x, scene.foes[foe].y);
      lootToast(result.drops);
      if (result.ladder) ladderToast();
    }
    rebuildLevel();
  } else if (spot.kind === "ladderUp") {
    if (scene.kind === "przedsionek") leaveMine();
    else mineSheets.surface();
  } else if (spot.kind === "ladderDown") {
    if (scene.kind === "przedsionek") mineSheets.lobby();
    else {
      const result = descend(state);
      for (const key of result.decor || []) decorToast(key, "Rekord głębokości! ");
      // Koszyk na drogę (KU4) — „odpoczynek”: ½ serduszka co kilka poziomów.
      if (result.rest) toast("Odpoczynek po daniu: +½ serduszka.");
      play("drabina", { volume: 0.45 });
      save({ immediate: true });
      showLevel();
    }
  } else if (spot.kind === "stash" || spot.kind === "board" || spot.kind === "sign") mineSheets.lobby();
  else if (spot.kind === "fire") toast("Ognisko Wujka Romana — przy nim zawsze ciepło i jasno.");
  else if (spot.kind === "rock") hitRock(spot.index);
  else if (spot.kind === "mineChest" && !spot.done) {
    const result = openChest(state, spot.index);
    if (result.ok) {
      play("skrzynka", { volume: 0.5 });
      lootToast(result.drops);
    }
    rebuildLevel();
  } else if (spot.kind === "pickup") {
    const result = minePickUp(state, spot.index);
    if (result.ok) {
      play("zbior", { volume: 0.4 });
      lootToast(result.drops);
    }
    rebuildLevel();
  } else if (spot.kind === "goat") {
    toast("Broń kózki! Pająki wychodzą ze szczelin w ścianach — stuknij pająka, zanim dojdzie do kózki.");
  } else if (spot.kind === "eventSpot") eventAct(spot.event);
  refresh();
}

/** Uderzenie kilofem: po tylu uderzeniach, ile trzeba na ten kamień i kilof — rozbity, łupy, czasem drabina. */
function hitRock(index) {
  const rock = scene.rocks[index];
  const need = rockHits(rock.kind, mineOf(state).pick);
  if (!Number.isFinite(need)) {
    toast(reasonText("za-twardy"));
    return;
  }
  const hits = (mineUi.hits.get(index) || 0) + 1;
  const [hitSound, breakSound, pitch] = rockSounds(rock.kind);
  play(hitSound, { volume: 0.45, pitch });
  renderer.burst("hoe", rock.x, rock.y);
  if (hits < need) {
    mineUi.hits.set(index, hits);
    markDirty();
    return;
  }
  mineUi.hits.delete(index);
  const result = breakRock(state, index);
  if (!result.ok) {
    toast(reasonText(result.reason));
    return;
  }
  play(breakSound, { volume: 0.5, pitch: breakSound === "drewno" ? pitch * 0.75 : 1 });
  lootToast(result.drops);
  if (result.ladder) toast("Pod kamieniem była drabina w dół!");
  rebuildLevel();
  // Kryształowa komnata: po rozbiciu wszystkich kryształów — Iskierka.
  const run = mineOf(state).run;
  if (run.event?.kind === "komnata" && !run.event.done && scene.rocks.every((item) => item.done)) {
    finishChamber(state);
    offerSparksIfAny();
  }
}

/** Miejsca wydarzeń (rozdz. 5.3): źródełko, gołąb pocztowy, wózek Kreta Wiesława, skrzynia-zagadka (K5). */
function eventAct(kind) {
  if (kind === "zrodelko") {
    const result = drinkSpring(state);
    if (result.ok) {
      play("humbak-plusk", { volume: 0.4 });
      toast("Łyk ze źródełka — serduszka pełne!");
      rebuildLevel();
      offerSparksIfAny();
    } else toast("Źródełko już dziś pomogło.");
  } else if (kind === "golab") {
    const result = deliverPigeon(state);
    if (result.ok) {
      toast("List oddany do Sowiogrodu! +1 serduszko Rangi.");
      lootToast(result.drops);
    }
    rebuildLevel();
  } else if (kind === "kupiec") {
    play("klik", { volume: 0.4 });
    mineSheets.merchant();
  } else if (kind === "zagadka") {
    if (mineOf(state).run?.event?.done) toast("Skrzynia-zagadka jest już otwarta.");
    else mineSheets.puzzle();
  }
}

mineFoodButton.addEventListener("click", () => {
  const meal = mineOf(state).run?.meal;
  if (meal) toast(`Danie na wyprawę: ${mealLine(meal)} — do końca wyprawy.`);
});

mineUpButton.addEventListener("click", () => {
  if (sheets.isOpen() || paused()) return;
  if (scene.kind === "przedsionek") leaveMine();
  else if (inMine()) mineSheets.surface();
});

/** Czy kafelek (x, y) bieżącego poziomu jest podłogą — ćmy i gwiazdki nie przelatują przez ściany. */
const mineFloor = (x, y) => x >= 0 && y >= 0 && x < scene.w && y < scene.h && scene.tiles?.[y * scene.w + x] === 1;

/** Stuknięta ćma: cel walki; w zasięgu — atak od razu, dalej — Sówka podlatuje (atak ciągły w `mineFightStep`). */
function engage(index) {
  if (!fight || !foeOf(fight, index)) return;
  fight.target = index;
  approachAt = 0;
  if (!tryAttack()) approach(index);
  markDirty();
}

/** Atak na cel, gdy jest w zasięgu i broń gotowa. → true, gdy zaatakowała. */
function tryAttack() {
  if (!fight || fight.target < 0 || owl.busy()) return false;
  const here = owl.state();
  const result = owlAttack(fight, fight.target, here, runStats(state), { isFloor: mineFloor });
  if (!result.ok) return false;
  const foe = foeOf(fight, fight.target) || fight.foes.find((item) => item.index === fight.target);
  if (foe) owl.face(foe.x > here.x ? 1 : -1);
  joyUntil = gameClock() + 0.15;
  play(result.ranged ? "gwiazdka" : "machniecie", { volume: 0.45 });
  handleFight(result.events);
  // Packa na muchy i Kapeć (za Wypluffki) oraz bronie za Dziupaki (punkt 6.13): każde uderzenie / rzut / użycie
  // ubywa z zapasu; po ostatnim — zwykła broń (broń za Dziupaki żegna się swoim żartem `gone`).
  const hit = spendHit(state);
  if (hit.ok) {
    const gear = GEAR[hit.id];
    const unit = gear.uses ? "użycia" : hit.id === "bron:kapec" ? "rzuty" : "uderzenia";
    const back = GEAR[hit.weapon]?.name || "zwykła broń";
    if (hit.warn) toast(`${gear.name}: ${hit.left === 1 ? "został" : "zostały"} ${hit.left} ${unit}.`);
    if (hit.usedUp && gear.uses) toast(`${gear.gone} W łapce znów ${back}.`);
    else if (hit.usedUp) toast(`${gear.name} się zużył${hit.id === "bron:packa" ? "a" : ""} — w łapce znów ${back}.`);
    refreshMineHud();
  }
  return true;
}

/** Sówka podlatuje do celu na odległość swojej broni (najwyżej co 0,4 s, tylko gdy stoi). */
function approach(index) {
  const foe = foeOf(fight, index);
  if (!foe || owl.busy() || gameClock() - approachAt < 0.4) return;
  approachAt = gameClock();
  const here = owl.state();
  const stats = runStats(state);
  const distance = Math.hypot(foe.x - here.x, foe.y - here.y);
  if (distance <= stats.range + 0.35) return;
  const keep = Math.max(0.6, stats.range - 0.4);
  const px = foe.x + ((here.x - foe.x) / Math.max(0.01, distance)) * keep;
  const py = foe.y + ((here.y - foe.y) / Math.max(0.01, distance)) * keep;
  const tile = nearestLandable(scene, state, Math.floor(px), Math.floor(py), { x: here.tx, y: here.ty }) || {
    x: here.tx,
    y: here.ty,
  };
  if (tile.x !== here.tx || tile.y !== here.ty) owl.flyTo(tile.x, tile.y);
}

/** Podpowiedź walki raz na wyprawę (mszyce i ich siostry, śluz ślimaka — K5b). */
const told = new Set();
function tellOnce(key, text) {
  const id = `${mineOf(state).run?.no || 0}:${key}`;
  if (told.has(id)) return;
  told.add(id);
  toast(text);
}

/** Ostatnie „meee!” kózki w obronie (czas gry) — K7. */
let meeAt = -Infinity;

/** Dane przeciwnika o numerze `index` w bieżącej walce (data/mine.js `FOES`). */
const foeInfo = (index) => FOES[fight?.foes.find((foe) => foe.index === index)?.kind];

/**
 * Przegoniony mieszkaniec miejsca eventu (Neonowo): żart na pożegnanie (raz na wyprawę) i licznik zadania eventu od razu,
 * nie dopiero przy zapisie. `extra` — przyprowadzony w walce, więc nie ma go w układzie poziomu i nie policzył go `shooFoe`.
 */
function eventFoeGone(index, { extra = false } = {}) {
  if (!PLACES[runPlace()]?.event) return;
  const kind = fight?.foes.find((foe) => foe.index === index)?.kind;
  if (extra) countEventFoe(state, kind);
  if (FOES[kind]?.bye) tellOnce(`bye:${kind}`, FOES[kind].bye);
  countForEvents();
}

/** Zdarzenia walki: rany Sówki (omdlenie), trafienia, przepędzone i uciekające ćmy, Nosek. */
function handleFight(events) {
  for (const event of events) {
    if (event.type === "hurt") {
      if (event.amount <= 0) {
        play("kilof", { volume: 0.3, pitch: 1.6 });
        toast("Twarda skorupka — ten cios nie bolał!");
        continue;
      }
      const result = mineHurt(state, event.amount, { front: event.front });
      play("au", { volume: 0.5 });
      if (event.sleep && !runStats(state).noSleep) {
        fight.slow = COMBAT.sleep;
        toast("Ćma usypiająca — Sówka zwalnia na chwilę. (Kawowe ziarenko chroni.)");
      }
      refreshMineHud();
      if (result.fainted) {
        toast("Sówka zemdlała… Kózka-ratowniczka wynosi ją na powierzchnię.");
        mineSurface({ reason: "faint" });
        return;
      }
    } else if (event.type === "hit") {
      const foe = fight.foes.find((item) => item.index === event.index);
      if (foe) renderer.burst("shoo", foe.x - 0.5, foe.y - 0.5);
      play("puf", { volume: 0.35 });
    } else if (event.type === "burst") {
      // Pocisk broni za Dziupaki trafił: piana z bańkownicy, popcorn albo kółko brokatu (punkt 6.13).
      renderer.burst(event.look, event.x - 0.5, event.y - 0.5);
      play("puf", { volume: 0.3, pitch: 1.4 });
    } else if (event.type === "shooed" && (event.summoned || event.goatSpider)) {
      // Ćmy wezwane przez bossa i pająki z obrony kózki — bez łupów (nie ma ich w układzie poziomu).
      mineUi.scared.set(event.index, 0);
      play("szelest", { volume: 0.35, pitch: event.goatSpider ? 1.3 : 1 });
      if (!event.goatSpider) eventFoeGone(event.index, { extra: true });
    } else if (event.type === "bossDefeated") bossWon();
    else if (event.type === "bossPhase") {
      play("boss-faza", { volume: 0.5 });
      refreshMineEvent();
      const { phase2, phase3 } = placeTexts();
      toast((event.phase === 2 ? phase2 : phase3).replace("{boss}", bossVariant(state)));
    } else if (event.type === "breed") {
      play("szelest", { volume: 0.25, pitch: 1.6 });
      tellOnce("breed", foeInfo(event.index)?.tip);
    } else if (event.type === "slime") {
      if (event.kind === "web") tellOnce("web", "Pajęczynka przędziorka — Sówka zwalnia, póki po niej chodzi.");
      else tellOnce("slime", "Śluz ślimaka — Sówka zwalnia, póki po nim chodzi.");
    } else if (event.type === "aim") {
      // Stonka (Lochy) albo odkurzacz (Neonowo) celuje: świecąca strzałka pokazuje, którędy zaraz pobiegnie.
      play("swist", { volume: 0.3, pitch: 1.2 });
      tellOnce("aim", foeInfo(event.index)?.tip);
    } else if (event.type === "pop") {
      // Turkuć (Górska Grota) wyskoczył spod ziemi: chmurka ziemi i podpowiedź raz na wyprawę.
      const foe = fight.foes.find((item) => item.index === event.index);
      if (foe) renderer.burst("hoe", foe.x - 0.5, foe.y - 0.5);
      play("przekop", { volume: 0.3, pitch: 1.3 });
      tellOnce("pop", "Turkuć wyskoczył spod ziemi! Gdy jest pod ziemią (kopczyk), nic go nie trafi — poczekaj.");
    } else if (event.type === "dig") {
      const foe = fight.foes.find((item) => item.index === event.index);
      if (foe) renderer.burst("hoe", foe.x - 0.5, foe.y - 0.5);
    } else if (event.type === "charge") play("swist", { volume: 0.4, pitch: 0.8 });
    else if (event.type === "warn") play("swist", { volume: 0.18 });
    else if (event.type === "spider") play("tupot", { volume: 0.35 });
    else if (event.type === "summon") play("szelest", { volume: 0.35, pitch: 0.8 });
    else if (event.type === "goatBite") {
      // „Meee!” — najwyżej co 1,2 s (pająki gryzą często).
      if (gameClock() - meeAt > 1.2) {
        meeAt = gameClock();
        play("koza-meee", { volume: 0.35, pitch: 1.2 });
      }
      refreshMineEvent();
    } else if (event.type === "goatSaved") goatDone(true);
    else if (event.type === "goatFled") goatDone(false);
    else if (event.type === "shooed") {
      const result = shooFoe(state, event.index);
      mineUi.scared.set(event.index, 0);
      play("szelest", { volume: 0.45 });
      if (result.ok) {
        lootToast(result.drops);
        if (result.ladder) ladderToast();
      }
      eventFoeGone(event.index);
      rebuildLevel();
      refreshMineHud();
    } else if (event.type === "escaped") toast("Złota ćma odleciała — następnym razem trzeba szybciej!");
    else if (event.type === "nosek") {
      noseUntil = gameClock() + 8;
      toast("Nosek do skarbów: drabina i skrzynki zaświeciły!");
    } else if (event.type === "abordaz") boardChests();
    else if (event.type === "orbit") play("lisc", { volume: 0.35, pitch: 0.7 });
    else if (event.type === "rain") {
      play("humbak-plusk", { volume: 0.3, pitch: 1.6 });
      if (event.count) tellOnce("rain", "Deszczyk — szkodniki i ćmy zasnęły na chwilę (zzz).");
    } else if (event.type === "whirl") {
      play("beben", { volume: 0.5, pitch: 1.4 });
      if (event.count) tellOnce("whirl", "Wirowanie MAX — wszystkim kręci się w głowach!");
    }
  }
  markDirty();
}

/** Abordaż (Sowa-Piratka): skrzynki poziomu lecą do Sówki i same się otwierają — wszystkie łupy naraz. */
function boardChests() {
  const drops = [];
  (scene.chests || []).forEach((chest, index) => {
    if (chest.done) return;
    const result = openChest(state, index);
    if (!result.ok) return;
    renderer.burst("shoo", chest.x, chest.y);
    drops.push(...result.drops);
  });
  play("skrzynka", { volume: 0.5 });
  toast("Abordaż! Skrzynki poziomu przyleciały do Sówki:");
  const merged = new Map();
  for (const [key, count] of drops) merged.set(key, (merged.get(key) || 0) + count);
  lootToast([...merged]);
  rebuildLevel();
  refreshMineHud();
}

/** Wygrana z bossem (K5): skrzynia bossa, ozdoba z wypraw, drabina, Iskierka; boss odlatuje (znika powoli). */
function bossWon() {
  mineUi.scared.set(BOSS_INDEX, 0);
  const result = defeatBoss(state);
  if (result.ok) {
    jingle("boss-wygrana", 3, { volume: 0.55 });
    toast(`${result.variant} ${placeTexts().away}! Skrzynia bossa:`, HEADLINE);
    lootToast(result.drops);
    decorToast(result.decor);
    toast("Drabina w dół wysunęła się na środku areny.");
  }
  rebuildLevel();
  refreshMineHud();
  refreshMineEvent();
  save({ immediate: true });
  offerSparksIfAny();
}

/** Koniec obrony kózki: cała po 45 s — prezent (i ozdoba); bez serduszek — ucieka na powierzchnię, bez kary. */
function goatDone(saved) {
  if (saved) {
    const result = goatSaved(state);
    if (result.ok) {
      play("koza-meee", { volume: 0.5 });
      play("skrzynka", { volume: 0.4 });
      toast("Kózka bezpieczna! Meee — w podziękowaniu:", HEADLINE);
      lootToast(result.drops);
      decorToast(result.decor);
    }
  } else if (goatFled(state).ok)
    toast("Kózka uciekła na powierzchnię — jest cała, nic się nie stało. Tym razem bez prezentu.", HEADLINE);
  rebuildLevel();
  refreshMineEvent();
  save({ immediate: true });
}

// Pasek wydarzenia nad poziomem (K5): siły bossa albo serduszka kózki i czas do końca obrony.
const mineEventBox = root.querySelector("[data-mine-event]");
const mineEventName = mineEventBox.querySelector("[data-mine-event-name]");
const mineEventFill = mineEventBox.querySelector("[data-mine-event-fill]");
const mineEventNote = mineEventBox.querySelector("[data-mine-event-note]");

/** Odświeża pasek wydarzenia: boss — nazwa i siły; obrona kózki — serduszka i sekundy; inaczej ukryty. */
function refreshMineEvent() {
  const boss = fight?.foes.find((foe) => foe.kind === "boss" && !foe.gone);
  const goat = fight?.goat && !fight.goat.done ? fight.goat : null;
  const show = scene.kind === "kopalnia" && Boolean(boss || goat);
  mineEventBox.hidden = !show;
  if (!show) return;
  mineEventBox.dataset.kind = boss ? "boss" : "kozka";
  if (boss) {
    mineEventName.textContent = bossVariant(state);
    mineEventFill.style.width = `${Math.max(0, Math.round((boss.hp / boss.max) * 100))}%`;
    mineEventNote.textContent = boss.phase >= 3 ? "szarżuje!" : boss.phase === 2 ? "woła pomoc" : "";
  } else {
    const hearts = Math.max(0, Math.ceil(goat.hp / 2));
    // Serduszka kózki — rysowane SVG (etap P9); węzeł zmienia się tylko, gdy zmieni się liczba serduszek.
    if (mineEventName.dataset.hearts !== String(hearts)) {
      mineEventName.dataset.hearts = String(hearts);
      mineEventName.innerHTML = `Kózka ${heartsRow(hearts * 2)}`;
    }
    mineEventFill.style.width = `${Math.max(0, Math.round((goat.hp / goat.max) * 100))}%`;
    mineEventNote.textContent = `${Math.max(0, Math.ceil(goat.left))} s`;
  }
}

/** Kózka-górniczka dochodzi za Sówką (0,8 kafelka za nią, z boku, w którą Sówka nie patrzy). */
function stepHelper(dt) {
  if (!helperPos) return;
  const here = owl.state();
  const tx = here.x - here.facing * 0.8;
  const ty = here.y + 0.35;
  const distance = Math.hypot(tx - helperPos.x, ty - helperPos.y);
  if (distance > 0.05) {
    const step = Math.min(distance, Math.max(2, distance * 3) * dt);
    helperPos.x += ((tx - helperPos.x) / distance) * step;
    helperPos.y += ((ty - helperPos.y) / distance) * step;
    if (Math.abs(tx - helperPos.x) > 0.05) helperPos.facing = tx > helperPos.x ? 1 : -1;
  }
}

/** Krok walki w klatce: ćmy, gwiazdki, atak ciągły na cel, podlatywanie do celu. */
let barAt = 0;
function mineFightStep(dt) {
  if (!fight || scene.kind !== "kopalnia" || sheets.isOpen()) return;
  if (ride) {
    rideStep(dt);
    return;
  }
  stepHelper(dt);
  // Pierścień odnowienia umiejętności — 4 razy na sekundę.
  if (gameClock() - barAt > 0.25) {
    barAt = gameClock();
    refreshMineBar();
    refreshMineEvent();
    // Muzyka według nastroju (K7): zwiedzanie ↔ walka ↔ boss (przenikanie; ta sama melodia — bez zmian).
    syncMusic();
  }
  const here = owl.state();
  handleFight(stepCombat(fight, dt, { x: here.x, y: here.y, facing: here.facing }, { isFloor: mineFloor }));
  if (!fight || fight.target < 0) return;
  if (!foeOf(fight, fight.target)) {
    fight.target = -1;
    return;
  }
  if (!tryAttack() && !inReach(fight, fight.target, owl.state(), runStats(state))) approach(fight.target);
}

/**
 * Szybkość lotu Sówki: w kopalni amulet „Piórko” i Iskierka szybciej, ćma usypiająca i pajęczyna — wolniej; poza
 * wyprawą — szybciej po puszeniu piórek w przychodni (zabieg dnia).
 */
function owlSpeed() {
  if (!inMine()) return 1 + todayBoosts(state).fly;
  if (!fight || scene.kind !== "kopalnia") return 1;
  const here = owl.state();
  const web = (scene.webs || []).some((item) => item.x === here.tx && item.y === here.ty);
  return runStats(state).speed * (fight.slow > 0 ? 0.5 : 1) * (web ? 0.6 : 1);
}

/** Umiejętność klasy (przycisk w pasku walki, klawisz Q). */
function mineAbility() {
  if (!fight || sheets.isOpen() || paused()) return;
  const stats = runStats(state);
  const chests = (scene.chests || []).filter((chest) => !chest.done).length;
  const result = useAbility(fight, owl.state(), stats, { isFloor: mineFloor, chests });
  if (!result.ok) {
    toast(
      result.reason === "juz"
        ? `${ABILITIES[stats.ability]?.name || "Umiejętność"} działa raz na poziom.`
        : result.reason === "bez-skrzynek"
          ? reasonText("bez-skrzynek")
          : "Umiejętność jeszcze się odnawia.",
    );
    return;
  }
  play("umiejetnosc", { volume: 0.45 });
  if (!ABILITIES[result.ability]?.perLevel) toast(`${ABILITIES[result.ability].name}!`);
  handleFight(result.events);
  refreshMineHud();
}

/** Mikstura z pasa (miejsce 0–2; przyciski paska walki, klawisze 1–3). */
function minePotion(slot) {
  if (!mineOf(state).run || sheets.isOpen() || paused()) return;
  const result = drinkPotion(state, slot);
  if (!result.ok) toast(reasonText(result.reason));
  else {
    play("lyk", { volume: 0.5 });
    toast("Glug! Serduszka wracają.");
  }
  refreshMineHud();
}

const mineBar = root.querySelector("[data-mine-bar]");
const potionButtons = [...mineBar.querySelectorAll("[data-potion]")];
const abilityButton = mineBar.querySelector("[data-ability]");
potionButtons.forEach((node, slot) => node.addEventListener("click", () => minePotion(slot)));
abilityButton.addEventListener("click", () => mineAbility());

/** Pasek walki: mikstury z pasa (ikona, liczba) i umiejętność z pierścieniem odnowienia. */
function refreshMineBar() {
  const run = mineOf(state).run;
  const level = scene.kind === "kopalnia" && run;
  mineBar.hidden = !level;
  if (!level) return;
  const mine = mineOf(state);
  run.loadout.pas.forEach((id, slot) => {
    const node = potionButtons[slot];
    const count = id ? mine.stash[id] || 0 : 0;
    node.disabled = !count;
    const key = `${id || ""}:${count}`;
    if (node.dataset.key !== key) {
      node.dataset.key = key;
      node.replaceChildren();
      if (id)
        node.append(
          iconElement(items.gearCanvas(id, 34 * iconRatio()), 34),
          Object.assign(document.createElement("b"), { textContent: String(count) }),
        );
      node.setAttribute("aria-label", id ? `${POTIONS[id].name} × ${count}` : `Pas — miejsce ${slot + 1} puste`);
    }
  });
  const stats = runStats(state);
  const ability = ABILITIES[stats.ability];
  const left = fight ? abilityLeft(fight, stats) : 0;
  const share =
    left === Infinity ? 1 : ability.cooldown ? Math.min(1, left / (ability.cooldown * (stats.cooldown || 1))) : 0;
  abilityButton.style.setProperty("--cd", share.toFixed(2));
  // Rysowana ikonka umiejętności (etap P9): wir, spadająca gwiazda, lupa, planeta, flaga, chmurka z deszczem.
  if (abilityButton.dataset.icon !== stats.ability) {
    abilityButton.dataset.icon = stats.ability;
    abilityButton.innerHTML = abilityIcon(stats.ability, { big: true });
  }
  abilityButton.disabled = left > 0;
  abilityButton.setAttribute(
    "aria-label",
    `${ability.name}${left > 0 ? (left === Infinity ? " — już użyty na tym poziomie" : ` — za ${Math.ceil(left)} s`) : ""}`,
  );
}

// Ikonka dania na pasku walki (KU4) — jak ikony paska narzędzi.
const FOOD_PX = ICON_PX;

/** Opis dania na wyprawę: „Zupa dyniowa ★★ — Serduszko: +½ serduszka”. */
function mealLine(key) {
  const info = itemInfo(key);
  return `${info.name} — ${mealEffectsText(info.recipe?.effects || [], info.quality)}`;
}

/** Pasek kopalni w nagłówku: poziom, serduszka i łupy wyprawy; na pasku walki — danie z Koszyka na drogę (KU4). */
function refreshMineHud() {
  root.dataset.scene = inMine() ? "kopalnia" : "";
  mineHud.hidden = !inMine();
  barNode.hidden = inMine();
  refreshMineBar();
  if (!inMine()) return;
  const run = mineOf(state).run;
  const stats = run ? runStats(state) : null;
  mineLevelNode.textContent = run ? `−${run.level}` : "Poziom 0";
  mineLevelNode.parentElement.dataset.mineLevel = String(run?.level || 0);
  const full = stats ? stats.maxHp / 2 : 0;
  const now = run ? run.hp / 2 : 0;
  // Serduszka zdrowia — rysowane SVG (etap P9): pełne, połówka i puste; węzeł zmienia się tylko przy zmianie zdrowia.
  const heartsKey = run ? `${run.hp}/${stats.maxHp}` : "";
  if (mineHeartsNode.dataset.hp !== heartsKey) {
    mineHeartsNode.dataset.hp = heartsKey;
    mineHeartsNode.innerHTML = run ? heartsRow(run.hp, { max: stats.maxHp, label: `Serduszka: ${now} z ${full}` }) : "";
  }
  mineHeartsNode.setAttribute("aria-label", run ? `Serduszka: ${now} z ${full}` : "Serduszka");
  // Koszyk na drogę (KU4): ikonka dania zjedzonego przy zejściu na pasku walki (stuknięcie — opis bonusów).
  const meal = run?.meal || "";
  if (mineFoodButton.dataset.food !== meal) {
    mineFoodButton.dataset.food = meal;
    mineFoodButton.replaceChildren(
      ...(meal ? [iconElement(items.canvasFor(meal, FOOD_PX * iconRatio()), FOOD_PX)] : []),
    );
    mineFoodButton.setAttribute(
      "aria-label",
      meal ? `Danie na wyprawę: ${itemInfo(meal).name}` : "Danie z Koszyka na drogę",
    );
  }
  mineFoodButton.hidden = !meal;
  const loot = run ? lootTotals(state) : {};
  const count = Object.entries(loot).reduce((sum, [key, value]) => sum + (key === "dziupaki" ? 0 : value), 0);
  mineLootCount.textContent = String(count);
  mineLootNode.setAttribute("aria-label", `Łupy z wyprawy: ${count}`);
  hintNode.textContent =
    scene.kind === "przedsionek"
      ? `Stuknij Skrzynię górniczą albo drogowskaz — miejsce, klasa i ekwipunek. Drabina u góry — „Schodzę!”, drabina na dole — ${byLift ? "do Sowiogrodu" : forestOpen(state) ? "do Lasu" : "na farmę"}.`
      : placeTexts().hint;
}

/** Noc: krótka animacja (stuknięcie pomija), `advanceDay`, Sówka przed domem, karta „Poranek”. */
function goToSleep({ instant = false } = {}) {
  if (sleeping) return Promise.resolve();
  sleeping = true;
  ui.move = null;
  owl.settle();
  const { state: next } = advanceDay(state, { cozy: Boolean(settings().cozy) });
  state = next;
  // Po każdym śnie — zapis od razu (rozdz. 15.1).
  save({ immediate: true });
  // Rano Sówka wychodzi z domu na ścieżkę (scena — farma).
  const wasInside = indoors();
  scene = FARM;
  owl.warp(FARM.start.x, FARM.start.y);
  if (wasInside) resize();
  actionsToday = 0;
  yawned = false;
  escapes = [];
  nightNode.hidden = false;
  nightNode.querySelector("[data-night-text]").textContent = `Zzz… ${dayLabel(state.day)}`;
  play("kolysanka", { volume: 0.5, variation: false });
  syncMusic();
  return new Promise((resolve) => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      nightNode.hidden = true;
      sleeping = false;
      renderer.follow(scene, owl.state(), 0, true);
      refresh();
      state.report.seen = true;
      sheets.morning(state.report.events);
      resolve();
    };
    nightNode.onclick = finish;
    if (instant) finish();
    else setTimeout(finish, reducedMotion() ? 300 : NIGHT_MS);
  });
}

weatherButton.addEventListener("click", () => sheets.forecast());
mapButton.addEventListener("click", () => sheets.map());

const pause = createPauseMenu({
  root,
  shell: null,
  gameId: GAME_ID,
  guide: guideFor(GAME_ID),
  audio: () => audio,
  atlas,
  sprites: FARMA_SPRITES,
  onRestart: () => {
    openModal({
      title: "Nowa farma?",
      content: PREVIEW
        ? "W podglądzie farma nie zapisuje się — zaczniesz od 1. dnia wiosny z nowym ziarnem pogody."
        : "Obecna farma przepadnie na zawsze — zaczniesz od 1. dnia wiosny z nowym ziarnem pogody.",
      root,
      actions: [
        { label: "Nie", onClick: (close) => close() },
        {
          label: "Nowa farma",
          primary: true,
          onClick: (close) => {
            close();
            newFarm(newSeed());
          },
        },
      ],
    });
  },
  onExit: () => location.assign("../"),
});
pauseButton.innerHTML = ICONS.pause;
root.querySelector("[data-menu-link]").innerHTML = ICONS.home;
pauseButton.addEventListener("click", () => openPause());

/** Otwiera pauzę: przerwane przeciąganie palcem, cel znika — po wznowieniu Sówka stoi tam, gdzie była. */
function openPause() {
  if (drag) drag.active = false;
  pause.open("gracz");
  markDirty();
}

/** Nowa farma (pauza → „Zacznij od nowa”) — od razu zapisana (stara przepada). */
function newFarm(seed) {
  adoptState(defaultState(seed));
  save({ immediate: true, force: true });
}

/**
 * Podmiana stanu gry (nowa farma, zapis z bazy, nowszy zapis z innego telefonu): Sówka przed domem, scena — farma,
 * wybór na pasku od nowa, kamera od razu na Sówce.
 */
function adoptState(next, { saved = false } = {}) {
  state = next;
  // Stan prosto z bazy (wczytanie, „Wczytaj” z innego telefonu) — już zapisany; bez tego refresh() odesłałby go z
  // powrotem jako nowy zapis tego telefonu (a drugi telefon zapytałby o „nowszy postęp”).
  if (saved) savedKey = stateKey(state);
  // Liczniki do Akademii liczymy od stanu tej farmy (przyrosty — bez ponownego liczenia wczytanych plonów).
  counted = counters(state);
  const wasInside = indoors();
  scene = FARM;
  if (wasInside) resize();
  owl.warp(FARM.start.x, FARM.start.y);
  ui.tool = "auto";
  ui.seedKey = state.bag["nasiona:rzodkiewka"] ? "nasiona:rzodkiewka" : null;
  ui.item = null;
  ui.move = null;
  actionsToday = 0;
  yawned = false;
  lastBagStatus = null;
  bagAlert.hidden = true;
  renderer.follow(scene, owl.state(), 0, true);
  countForEvents();
  refresh();
}

document.addEventListener("visibilitychange", () => {
  // Zejście do tła (wyjście z aplikacji, inna karta): zapis od razu i wysłanie do bazy (rozdz. 15.1).
  // Powrót do gry (np. z Sowiego Butiku w innej karcie) — odbiór nowych zapasów (W8).
  if (document.visibilityState === "visible" && ready) claimStocks();
  if (document.visibilityState === "hidden") {
    save({ immediate: true });
    // Przyrosty wstrzymane przez 10-sekundowy odstęp zgłoszeń — teraz, zanim strona zniknie.
    reportProgress({ immediate: true });
    cloud?.flush?.();
  }
  lastRaf = 0;
  lastFrame = 0;
  limiter.reset();
});

// ---------- Zapis w chmurze (etap F9, Analiza 8 rozdz. 15.1) ----------

// Klucz stanu bez czasu zapisu — zapis tylko, gdy coś się zmieniło.
const stateKey = (value) => JSON.stringify({ ...value, savedAt: 0 });
let savedKey = "";
let lastReport = -Infinity;
// Liczniki farmy zgłoszone już do Akademii (przyrosty od poprzedniego zgłoszenia — tryb "add").
const counters = (value) => {
  const summary = summaryOf(value);
  return {
    harvested: summary.harvested,
    sold: summary.sold,
    shooed: summary.shooed,
    orders: summary.orders,
    // Kuchnia (KU5): ugotowane dania — zadanie dnia „Ugotuj 3 dania”.
    cooked: summary.cooked,
    // Zagroda (Z4): pogłaskane roślinki — zadanie dnia „Pogłaszcz 3 roślinki”.
    petted: summary.petted,
    // Pralnia (PR7): wydane kosze — zadanie dnia „Wypierz 2 kosze”.
    washed: summary.washed,
  };
};
let counted = counters(state);

/**
 * Zapis farmy: stan (dokument gry `farma`, pole `state`) i podsumowanie do profilu (`records.farma` — karta w Dziupli,
 * Rekordy). `immediate` — po śnie, nowej farmie i przy zejściu do tła; w trakcie dnia SowieCloud łączy zapisy (co ok.
 * 30 s). Przed publikacją reguł (F9b) stan zostaje w pamięci strony (bramka zapisu SowieCloud), a podsumowanie i postęp
 * Akademii trafiają do profilu.
 */
function save({ immediate = false, force = false } = {}) {
  countForEvents();
  if (!REGISTERED || !ready || !cloud?.saveGameState) return;
  const key = stateKey(state);
  if (!force && key === savedKey) return;
  savedKey = key;
  state.savedAt = Date.now();
  cloud.saveGameState(GAME_ID, state, { immediate, saveVersion: SAVE_VERSION, summary: summaryOf(state) });
  reportProgress({ immediate });
}

/**
 * Postęp do Sowiej Akademii (zadania dnia, osiągnięcia, zdjęcia Galerii): dzień, zebrane i sprzedane plony, gatunki,
 * przepędzone szkodniki, zamówienia, Ranga, od K9 kopalnia (rekord, skamieniałości, poziom wyprawy, wyprawy,
 * bossowie, kózki, ćmy), od P6 przyjaźnie (przyjaciele z 10 kwiatkami, mieszkańcy z 6 kwiatkami, płatki, prezenty,
 * dzwoneczki kózek), a od L6 Las za farmą (runo, chochliki, Album ciem) — najwyżej raz na 10 s (od razu przy
 * `immediate`).
 */
function reportProgress({ immediate = false } = {}) {
  if (!REGISTERED) return;
  const now = performance.now();
  if (!immediate && now - lastReport < 10_000) return;
  lastReport = now;
  const summary = summaryOf(state);
  const current = counters(state);
  const gains = Object.fromEntries(
    Object.entries(current).map(([key, value]) => [key, Math.max(0, value - counted[key])]),
  );
  counted = current;
  progress.emit(EVENTS.IDLE, {
    gameId: GAME_ID,
    days: summary.day,
    harvested: summary.harvested,
    sold: summary.sold,
    species: summary.species,
    shooed: summary.shooed,
    orders: summary.orders,
    rank: summary.rank,
    // Kopalnia (K9): stan farmy — rekord kopalni, wyprawy, bossowie wypraw, obronione kózki, przepędzone ćmy
    // i szkodniki, skamieniałości — oraz najgłębszy poziom trwającej wyprawy (zapis przy „Schodzę!” i po zejściu).
    mineBest: summary.mineBest,
    mineRuns: summary.mineRuns,
    bosses: summary.bosses,
    goatsSaved: summary.goatsSaved,
    moths: summary.moths,
    fossils: summary.fossils,
    runDepth: state.adventure?.mine?.run?.deepest || 0,
    // Przyjaźnie (P6): stan farmy — przyjaciele z 10 kwiatkami, mieszkańcy Sowiogrodu z co najmniej 6 kwiatkami,
    // płatki (obecne), podarowane prezenty i dzwoneczki kózek.
    friends: summary.friends,
    town: summary.town,
    petals: summary.petals,
    gifts: summary.gifts,
    bells: summary.bells,
    // Sowie Drzewko (P8): listki w drzewku — osiągnięcie „Rozłożyste drzewko”.
    tree: treeView(state).spent,
    // Kuchnia (KU5): różne ugotowane dania — osiągnięcia Kucharka i Szefowa kuchni.
    dishes: summary.dishes,
    // Zagroda (Z4): różne roślinki-zwierzątka ze zbiorem i zebrane jajka — Zagroda w komplecie, Sto jajek.
    penSpecies: summary.penSpecies,
    eggs: summary.eggs,
    // Pralnia (PR7): wszystkie wydane kosze i kosze na ★★★ — Pralnia pod Bąbelkiem, Bąbelkowa mistrzyni.
    baskets: summary.washed,
    goldBaskets: summary.goldBaskets,
    // Las za farmą (L6): stan farmy (jak kopalnia — runo sprzed L6 też się liczy) — zebrane runo (zadanie dnia „Zbierz
    // 8 rzeczy w Lesie”, Leśna zbieraczka), przegonione chochliki (Cisza w Lesie) i ćmy w Albumie ciem (Album ciem).
    foraged: summary.foraged,
    imps: summary.imps,
    album: summary.album,
    gains,
  });
}

/** Wczytanie farmy z bazy (gdy zapis jest włączony) i odbiór nowszych zapisów z innego telefonu. */
async function loadFarm() {
  if (SAVE_ENABLED && cloud?.loadGameState) {
    try {
      const saved = await cloud.loadGameState(GAME_ID);
      if (saved) adoptState(loadState(saved), { saved: true });
    } catch {
      // brak zapisu albo błąd odczytu — zaczynamy od nowej farmy
    }
  }
  savedKey = stateKey(state);
  if (REGISTERED) cloud?.setMergeHandler?.(GAME_ID, mergeRemote);
}

/**
 * Zapis z innego telefonu (dokument gry z bazy): farm nie da się połączyć (dwa różne pola), więc gdy tamten jest
 * nowszy (dalszy dzień albo ten sam dzień zapisany później), pytamy „Wczytać?” z numerem dnia; inaczej nasza farma
 * wygrywa i trafia do bazy przy najbliższym zapisie (rozdz. 15.1). Nowe pytanie zastępuje poprzednie.
 */
let mergeQuestion = null;
function mergeRemote(doc) {
  let remote = null;
  try {
    remote = typeof doc?.state === "string" ? loadState(JSON.parse(doc.state)) : null;
  } catch {
    remote = null;
  }
  if (!remote) return;
  const previous = mergeQuestion;
  mergeQuestion = null;
  previous?.close();
  if (newerOf(state, remote) !== "remote") {
    save({ force: true });
    return;
  }
  let load = false;
  const question = openModal({
    title: "Nowszy postęp z innego telefonu",
    content: `Na drugim telefonie farma jest dalej: ${dayLabel(remote.day)}. Wczytać ją tutaj?`,
    root,
    className: "farma-sheet",
    // Zamknięcie krzyżykiem albo tłem — jak „Zostaw tę”: ta farma trafi do bazy przy najbliższym zapisie.
    onClose: () => {
      if (mergeQuestion !== question) return;
      mergeQuestion = null;
      if (load) adoptState(remote, { saved: true });
      else save({ force: true });
    },
    actions: [
      { label: "Zostaw tę", onClick: (close) => close() },
      {
        label: "Wczytaj",
        primary: true,
        onClick: (close) => {
          load = true;
          close();
        },
      },
    ],
  });
  question.element.dataset.farmaMerge = "";
  mergeQuestion = question;
}

// ---------- Zapasy z Sowiego Butiku (etap W8, Analiza 8 rozdz. 15.3; Analiza 7b, rozdz. 12.5) ----------

// Ile czekamy na świeży odczyt portfela (bez sieci — odbiór przy następnym wejściu).
const WALLET_WAIT_MS = 4000;
let claiming = false;

/**
 * Odbiór rzeczy kupionych w Sowim Butiku (zapasy w portfelu — narzędzia, nasiona Kalafiora, nawóz): tylko gdy farma
 * zapisuje się w bazie (inaczej odebrane rzeczy zniknęłyby po odświeżeniu) i nie w wersji demo. Świeży odczyt portfela
 * z serwera (strona gry nie ma nasłuchu), potem dla każdego zapasu Farmy > 0: najpierw `useStock` (transakcja — dwa
 * telefony nie odbiorą tej samej sztuki), po sukcesie `claimStock` (stan gry), komunikat, a na końcu od razu zapis farmy.
 */
/** Opis odebranej rzeczy kopalni: wyprawy klasy premium, rzeczy na wyprawy / uderzenia / rzuty, mikstury. */
function mineStockText(id, count) {
  const runs = plural(count, ["wyprawa", "wyprawy", "wypraw"]);
  if (id.startsWith("klasa:")) return `${CLASSES[id.slice(6)]?.name || id} — +${count} ${runs}`;
  const gear = GEAR[id];
  if (gear?.premium === "runs") return `${gear.name} — +${count} ${runs}`;
  if (gear?.premium === "hits")
    return `${gear.name} — +${count} ${plural(count, id === "bron:kapec" ? ["rzut", "rzuty", "rzutów"] : ["uderzenie", "uderzenia", "uderzeń"])}`;
  return `${count} × ${POTIONS[id]?.name || id} (Skrzynia górnicza)`;
}

/** Dymek po odbiorze Drugiego sznurka z Sowiego Butiku. */
const lineClaimText = () =>
  laundryOpen(state)
    ? "Z Sowiego Butiku: Drugi sznurek wisi na podwórku Pralni pod Bąbelkiem — zmieści drugie tyle prania."
    : "Z Sowiego Butiku: Drugi sznurek — zawiśnie na podwórku Pralni pod Bąbelkiem, gdy Bartek ją odnowi.";

async function claimStocks() {
  const bank = cloud?.bank;
  const demo = document.documentElement.classList.contains("sowie-demo");
  if (!SAVE_ENABLED || demo || claiming || !bank?.useStock) return;
  claiming = true;
  try {
    try {
      await Promise.race([bank.load?.({ fresh: true }), new Promise((done) => setTimeout(done, WALLET_WAIT_MS))]);
    } catch {
      // bez portfela — spróbujemy przy następnym wejściu
    }
    if (bank.available?.() !== "online" || !bank.known?.()) return;
    const wallet = bank.wallet?.();
    let claimed = 0;
    // Ozdoby kupione w Sowim Butiku (F13): dziennik `kupione` jest „na zawsze”, więc odbiór można powtarzać — dopisuje
    // tylko te, których farma jeszcze nie ma.
    for (const key of claimButikDecor(state, [...ownedIds(wallet)])) {
      claimed += 1;
      decorToast(key, "Z Sowiego Butiku: ");
    }
    // Wygląd w kopalni (K8): też z dziennika `kupione` — od razu założony, zdjąć można w Przedsionku.
    for (const key of claimButikLooks(state, [...ownedIds(wallet)])) {
      claimed += 1;
      toast(`Z Sowiego Butiku do kopalni: ${LOOKS[key].name} — założysz albo zdejmiesz w Przedsionku.`);
    }
    // Drugi sznurek do pralni (uwaga właściciela z 2026-12-15) — też z dziennika `kupione`, raz na zawsze.
    if (claimButikLine(state, [...ownedIds(wallet)])) {
      claimed += 1;
      toast(lineClaimText());
    }
    for (const key of Object.keys(PREMIUM_STOCKS)) {
      const count = stockOf(wallet, key);
      if (!count) continue;
      const taken = await useStock(key, count, { cloud });
      if (!taken?.ok) continue;
      const result = claimStock(state, key, Number(taken.uzyto) || count);
      if (!result.ok) continue;
      claimed += 1;
      toast(
        result.tool
          ? `Z Sowiego Butiku: ${PREMIUM_TOOLS[result.tool].name} — +${result.count} użyć.`
          : result.mine
            ? `Z Sowiego Butiku do kopalni: ${mineStockText(result.mine, result.count)}.`
            : `Z Sowiego Butiku: ${result.count} × ${itemInfo(result.item).name} — ${result.where === "skrzynia" ? "w skrzyni" : "w plecaku"}.`,
      );
    }
    if (claimed) {
      play("zakup", { volume: 0.5 });
      refresh();
      save({ immediate: true, force: true });
      cloud?.flush?.();
    }
  } finally {
    claiming = false;
  }
}

// ---------- Rozmiar ----------

// Nowy rozmiar ekranu: najmniejszy widoczny świat (poziomo, we wnętrzach cały pokój), widok i kamera.
function resize() {
  const box = stage.getBoundingClientRect();
  Object.assign(minWorld, box.width > box.height ? MIN_WORLD_LANDSCAPE : MIN_WORLD);
  // We wnętrzach widać całą szerokość pokoju (8 kafelków — skrzynia i łóżko nie chowają się za krawędzią ekranu).
  if (indoors()) minWorld.width = Math.max(minWorld.width, ROOM_W);
  view.resize();
  renderer.follow(scene, owl.state(), 0, true);
  const layout = view.layout();
  const needed = Math.max(48, layout.scale * layout.pixelRatio * 1.1);
  if (!atlas.ready() || needed > atlas.pixelsPerUnit() * 1.15) {
    atlas
      .ensure(needed)
      .then(() => markDirty())
      .catch(() => {});
  }
  crops.clear();
  markDirty();
}
window.addEventListener("resize", resize);
new ResizeObserver(() => resize()).observe(stage);
quality.onChange(() => resize());

// ---------- Pętla ----------

// Kamera jeszcze dojeżdża za Sówką (po wylądowaniu, po przejściu klawiaturą) — wtedy też pełna płynność.
let cameraMoving = false;

// Czy coś się rusza (lot, kamera, animacje, walka) — wtedy pełna płynność; `ambient` — czy scena „żyje” sama.
function busy() {
  return (
    owl.busy() ||
    cameraMoving ||
    escapes.length > 0 ||
    renderer.animating() ||
    gameClock() < joyUntil ||
    mineUi.scared.size > 0 ||
    Boolean(fight) ||
    portal.gra() ||
    Boolean(drag?.active)
  );
}

function ambient() {
  if (reducedMotion()) return false;
  // Kopalnia: ćmy machają skrzydłami, w Przedsionku migocze ognisko.
  if (inMine()) return true;
  // Pralnia (PR3): piana w balii, kółka postępu, pranie na sznurku, znaczki „gotowe”.
  if (scene.kind === "pralnia") return laundryAnimated(state);
  // Przychodnia „Anty-Bul”: lekarze się ruszają, Niekciej chrapie.
  if (scene.kind === "przychodnia") return true;
  // Koza Kamerdyner w domu oddycha, macha i liże znaczki.
  if (scene.kind === "dom" && hasLodger()) return true;
  if (indoors()) return readyCount(state) > 0;
  // Portal Sowiego Eventu kręci się i czka, a przy namiocie spacerują zaspane warzywa.
  if (portal.animowany()) return true;
  // Ulica i farma: mieszkańcy, kózki, goście i Henio ruszają się, gdy są w widoku.
  if (["miasto", "farma"].includes(scene.kind) && renderer.peopleInView()) return true;
  if (scene.kind === "miasto") return weatherLayer.animated(state.weather.today, reducedMotion());
  // Las za farmą: chochliki kołyszą się i gadają, dziki oddychają przez sen, krzak z kózką się trzęsie.
  if (scene.kind === "las")
    return (
      Boolean(state.las?.imps?.length || state.las?.lostGoat || state.las?.truffles) ||
      gladeOpen(state, "zakatek") ||
      weatherLayer.animated(state.weather.today, reducedMotion())
    );
  return (
    state.pests.pigeons.length > 0 ||
    Boolean(state.pests.boars) ||
    state.forage.length > 0 ||
    weatherLayer.animated(state.weather.today, reducedMotion()) ||
    readyCount(state) > 0
  );
}

let lastRaf = 0;
let lastFrame = 0;

// Klatka: ogranicznik płynności, pauza, krok świata (pralnia, Sówka, walka, animacje), kamera i rysowanie na żądanie.
function frame(time) {
  requestAnimationFrame(frame);
  const rafDelta = lastRaf ? (time - lastRaf) / 1000 : 0;
  lastRaf = time;
  const moving = busy();
  const rate = moving ? quality.fps() : Math.min(30, quality.fps());
  if (limiter.rate() !== rate) limiter.setRate(rate);
  // Pauza: świat stoi — bez kroku Sówki, zwierząt, walki na wyprawie, cząsteczek, pogody, kamery i zegara gry.
  // Po wznowieniu pierwszy krok ma dt = 0 (bez „skoku” o czas pauzy).
  if (paused()) {
    lastFrame = 0;
    return;
  }
  if (lastFrame && !limiter.tick(rafDelta)) return;
  const dt = lastFrame ? Math.min(0.1, (time - lastFrame) / 1000) : 0;
  lastFrame = time;
  gameTime += dt;
  quality.sample(dt, rate);
  meter.frame();
  syncAmbience(gameClock());
  if (!testHold) {
    laundryStep(dt);
    owl.update(dt * owlSpeed());
    mineFightStep(dt);
    escapes = escapes.filter((escape) => (escape.t += dt) < escape.duration);
    // Przepędzone ćmy (i boss) odlatują w chmurce pyłku przez ok. 0,7 s.
    for (const [key, value] of mineUi.scared) {
      if (value + dt * 1.5 >= 1) mineUi.scared.delete(key);
      else mineUi.scared.set(key, value + dt * 1.5);
    }
  }
  const owlState = owl.state();
  animator.set(
    gameClock() < joyUntil
      ? "radosc"
      : owlState.mode === "fly"
        ? "szybowanie"
        : owlState.mode === "walk"
          ? "bieg"
          : "stoi",
  );
  animator.update(dt);
  renderer.update(dt);
  showRewardMail();
  announceLodger();
  if (!testHold) portal.krokCzasu(dt, { widoczny: !sheets.isOpen() && renderer.inFrame(PORTAL.wir.x, PORTAL.wir.y) });
  weatherLayer.update(dt, state.weather.today);
  if (!drag?.active && !owl.busy()) drag = null;
  // W czasie przeciągania kamera stoi — inaczej kafelki „uciekałyby” spod palca (Sówka leci za palcem po ekranie).
  cameraMoving = drag?.active ? false : renderer.follow(scene, owlState, dt);
  // Rysowanie na żądanie: w ruchu — pełna płynność, w spokoju z animacją otoczenia — 12 razy na sekundę, w ciszy — wcale.
  const now = performance.now();
  if (
    !moving &&
    !dirty &&
    !(ambient() && now - lastDraw >= 1000 / AMBIENT_FPS) &&
    animator.action() === "stoi" &&
    now - lastDraw < 250
  )
    return;
  dirty = false;
  lastDraw = now;
  renderer.draw({
    scene,
    state,
    owl: owlState,
    animator,
    cosmetic: cosmetic(),
    time: gameClock(),
    path: owl.queued(),
    target,
    scared: escapes,
    letters: state.report && !state.report.seen,
    evening: inMine() ? 0 : eveningShare(),
    coverage: coverage(),
    crates: portal.rysujeRzeczy() ? [] : cratesHere(),
    event: portal,
    mine: inMine() ? mineView() : null,
  });
}

/** Zasięg urządzeń do podglądu, gdy w ręku jest zraszacz albo strach (na farmie). */
function coverage() {
  const kind = deviceInHand();
  return kind && scene.kind === "farma" ? { kind, areas: deviceCoverage(state, kind, { skip: ui.move }) } : null;
}

/** "zraszacz" / "strach", gdy wybrany przedmiot (albo przestawiane urządzenie) to urządzenie; inaczej null. */
const deviceInHand = () => {
  const kind = (ui.move?.key || ui.item)?.split(":")[0];
  return kind === "zraszacz" || kind === "strach" ? kind : null;
};

/** Dodatek z Garderoby; bez dodatku — strój dnia zależny od pogody (rozdz. 13.6; wyłączany na Mapie). */
// W kopalni strój klasy zakrywa dodatki, które kolidują z nakryciem głowy (decyzja z 2026-12-02 — Pytanie 8);
// okulary, szalik, plecak, kokardka i muszka zostają.
const MINE_COSMETICS = new Set(["glasses", "scarf", "backpack", "bow", "bowTie", "bubbleTrail"]);

// Dodatek Sówki: wybrany w Garderobie (w kopalni tylko te, które pasują do stroju klasy) albo według pogody.
function cosmetic() {
  const chosen = cloud?.profile?.()?.cosmetics?.selected;
  if (inMine() && mineOutfit()) return MINE_COSMETICS.has(chosen) ? chosen : "none";
  if (chosen && chosen !== "none") return chosen;
  if (state.prefs.outfit === false) return "none";
  return (
    { snieg: "beanie", upal: "glasses", deszcz: "gardenerHat", burza: "gardenerHat" }[state.weather.today] || "none"
  );
}

// ---------- Start ----------

(async function start() {
  previewNote.hidden = !PREVIEW;
  try {
    await cloud?.ready;
  } catch {
    // bez chmury — gra działa w pamięci
  }
  await loadFarm();
  resize();
  refresh();
  ready = true;
  countForEvents();
  if (REGISTERED) {
    progress.emit(EVENTS.VISIT, { gameId: GAME_ID });
    reportProgress({ immediate: true });
  }
  // Rzeczy z Sowiego Butiku czekające w zapasach (W8) — w tle, gra działa od razu.
  claimStocks();
  // „Poranek” — gdy raport dnia jeszcze nie był pokazany (nowa farma albo noc zapisana przed zamknięciem aplikacji).
  if (params.get("poranek") !== "0" && !state.report?.seen) sheets.morning(state.report.events);
  if (state.report) state.report.seen = true;
})();
requestAnimationFrame(frame);

fetch(new URL("audio.json", AUDIO_BASE))
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`audio.json: ${response.status}`))))
  .then((manifest) => {
    audio = createAudio({ manifest, baseUrl: AUDIO_BASE, preloadOnUnlock: GAME_SOUNDS });
    if (cloud) connectAudioSettings(audio, cloud);
    audio.bindUnlock(window, { ignore: (event) => Boolean(event.target?.closest?.("a[href]")) });
    syncMusic();
  })
  .catch(() => {});

// ---------- Haki testowe ----------

// Hak testowy: koniec lotów i animacji od razu, kamera nad Sówką.
function settle() {
  owl.settle();
  escapes = [];
  joyUntil = 0;
  // Kamera od razu nad Sówką (testy liczą położenie kafelków na ekranie zaraz po `settle`).
  renderer.follow(scene, owl.state(), 0, true);
  markDirty();
}

// Hak testowy: środek kafelka na ekranie (px).
function screenOf(x, y) {
  const point = view.toScreen(camera, x + 0.5, y + 0.5);
  return { x: point.x, y: point.y };
}

window.SowiaFarma = Object.freeze({
  ready: () => ready,
  preview: () => PREVIEW,
  /** Etap F9: gra w rejestrze SowieGry / stan farmy zapisywany w bazie (po publikacji reguł). */
  registered: () => REGISTERED,
  saving: () => SAVE_ENABLED,
  saveNow: () => save({ immediate: true, force: true }),
  /** Dokument gry „z innego telefonu” (jak z SowieCloud `setMergeHandler`) — test pytania o nowszą farmę. */
  merge: (doc) => mergeRemote(doc),
  /** Odbiór zapasów z Sowiego Butiku (W8) — Promise. */
  claimStocks: () => claimStocks(),
  atlasReady: () => atlas.ready(),
  state: () => JSON.parse(JSON.stringify(state)),
  ui: () => ({ ...ui, recent: [...ui.recent] }),
  scene: () => ({
    id: scene.id,
    kind: scene.kind,
    w: scene.w,
    h: scene.h,
    areas: scene.areas,
    start: FARM.start,
    boarsAt: scene.boarsAt || null,
    entry: scene.entry || null,
    // Pralnia (uwaga z 2026-12-15): długość i liczba sznurków, rzędy drzwi tarasowych, zajęte kafelki szyb.
    lineW: scene.lineW ?? null,
    lines: scene.lines ?? null,
    patio: scene.patio || null,
    blocked: scene.blocked || null,
    slots: (scene.slots || []).map((slot) => ({ ...slot })),
    buildings: scene.buildings.map((building) => ({ ...building })),
    objects: scene.objects.map((object) => ({ ...object })),
  }),
  /** Wejście do domu / szklarni i wyjście na farmę (jak drzwi). */
  enter: (kind) => enterScene(kind),
  leave: () => leaveScene(),
  owl: () => owl.state(),
  /** Kafelek świata grządki `index` miejsca `areaId`. */
  areaTile: (areaId, index) => areaTileWorld(scene, state, areaId, index),
  /** Środek kafelka świata w pikselach płótna (do stuknięć w testach) — po ustawieniu kamery. */
  tileCenter: (x, y) => screenOf(x, y),
  tileSize: () => view.layout().scale * (camera.zoom || 1),
  focus(x, y) {
    owl.warp(x, y);
    renderer.follow(scene, owl.state(), 0, true);
    markDirty();
  },
  tap: (x, y) => tapTile(x, y),
  /** Las za farmą (Analiza 13, L2–L4): kafelki dzisiejszego runa, chochlików i trufli (testy na telefonach). */
  woods: () => ({
    spots: (state.las?.spots || []).map((spot) => ({
      ...spot,
      tile: forageTileOf(FOREST_SCENE, spot.glade, spot.slot),
    })),
    imps: (state.las?.imps || []).map((imp) => ({ ...imp, tile: impTile(FOREST_SCENE, state, imp) })),
    truffle: truffleTile(FOREST_SCENE, state),
  }),
  /** Poranek w Lesie bez snu (testy): otwarcie Lasu, gdy zamknięty, i runo, chochliki, stos maili na dziś. */
  forestMorning({ cozy = false } = {}) {
    openForest(state);
    const events = forestMorning(state, { cozy });
    refresh();
    return events;
  },
  /** Dopisanie pól `state.las` (testy: odzyskane polany, chochliki, kózka, trufla) i odświeżenie. */
  setForest(fields) {
    state.las = { ...forestOf(state), ...JSON.parse(JSON.stringify(fields)) };
    refresh();
  },
  /** Mrozy (Analiza 14, M1): dopisanie pól `state.frost` (testy: dzień listu Wujka, licznik zmarzniętych). */
  setFrost(fields) {
    Object.assign(state.frost, fields);
    refresh();
  },
  /** Przyjaźnie (etap 3, P2): kto stoi dziś na ulicy, rozmowa, księga „Przyjaciele”. */
  streetPeople: () => streetPeople(state),
  talkTo: (id) => Boolean(friendSheets.talkTo(id)),
  friendsBook: () => Boolean(friendSheets.book()),
  /** Prezenty (etap 3, P3): wybór prezentu, prezent (jak „Daj” w arkuszu), znaczki nad postaciami, stan przyjaźni. */
  giftPicker: (id) => Boolean(friendSheets.giftPicker(id)),
  gift: (id, key) => Boolean(friendSheets.gift(id, key)),
  streetMarks: () => streetMarks(state),
  /** Odwiedziny na farmie (etap P4b): goście dziś na farmie (z kafelkami). */
  farmVisitors: () => farmVisitors(state),
  /** Wędrowni goście (etap P5a): kto jest dziś na Placu wędrowców (null — nikt), wizyty w dniach od–do, kram gościa. */
  wanderer: () => visitorOn(state),
  visits: (fromDay, toDay) => visitsFor(state, fromDay, toDay).map((visit) => ({ ...visit })),
  kram: () => {
    const guest = visitorOn(state);
    return Boolean(guest && friendSheets.kram(guest));
  },
  friends: () => JSON.parse(JSON.stringify(state.friends || {})),
  /** Nagrody za przyjaźń (etap 3, P4a): płatki dla osoby (jak z rozmów i prezentów), tablica ogłoszeń, sklep. */
  befriend: (id, petals) => {
    const result = befriend(state, id, petals, "test");
    refresh();
    return result;
  },
  board: () => Boolean(sheets.board()),
  /** Portal albo namiot Sowiego Eventu (ui/event-place.js): stan i pominięcie pierwszej sceny. */
  portal: () => portal.stan(),
  skipIntro: () => portal.pominScene(),
  shop: (id) => {
    if (id === "targ") openMarket();
    else openShop(id);
    return sheets.isOpen();
  },
  /** Kopalnia (etap K3): stan, scena, wejście, wyprawa, powrót. */
  mine: () => JSON.parse(JSON.stringify(state.adventure?.mine ?? null)),
  mineScene: () =>
    inMine()
      ? JSON.parse(
          JSON.stringify({
            kind: scene.kind,
            name: scene.name,
            place: scene.place || null,
            zone: scene.zone || null,
            sign: scene.sign || null,
            open: scene.open || null,
            w: scene.w,
            h: scene.h,
            start: scene.start,
            ladder: scene.ladder,
            stash: scene.stash || null,
            rocks: scene.rocks,
            foes: scene.foes,
            chests: scene.chests,
            pickups: scene.pickups,
            event: scene.event,
          }),
        )
      : null,
  enterMine: () => enterMine(),
  /** Walka (K4): ćmy w walce, cel, odnowienia; krok świata bez klatek; atak, umiejętność, mikstura. */
  mineFight: () =>
    fight
      ? {
          target: fight.target,
          invuln: fight.invuln,
          slow: fight.slow,
          abilityCd: fight.abilityCd,
          stars: fight.stars.length,
          dust: fight.dust.length,
          slime: fight.slime?.length || 0,
          goat: fight.goat
            ? { hp: fight.goat.hp, max: fight.goat.max, left: fight.goat.left, done: fight.goat.done }
            : null,
          foes: fight.foes.map(
            ({ index, kind, x, y, hp, max, state: mode, gone, phase, charge, sister, shellT, under }) => ({
              index,
              kind,
              x,
              y,
              hp,
              max,
              state: mode,
              gone,
              phase,
              charge: charge?.stage || null,
              sister: Boolean(sister),
              shell: shellT > 0,
              under: Boolean(under),
            }),
          ),
        }
      : null,
  mineStep(seconds) {
    for (let time = 0; time < seconds; time += 1 / 30) {
      owl.update((1 / 30) * owlSpeed());
      mineFightStep(1 / 30);
      for (const [key, value] of mineUi.scared) {
        if (value + 0.05 >= 1) mineUi.scared.delete(key);
        else mineUi.scared.set(key, value + 0.05);
      }
    }
    // Zegar świata w teście stoi — muzyka według nastroju walki od razu po krokach (K7).
    syncMusic();
    markDirty();
  },
  mineEngage: (index) => engage(index),
  /** Wygląd z Sowiego Butiku (K8): założone rzeczy klasy wyprawy i stan zjazdu Wagonikiem-rakietą. */
  mineLook() {
    const mine = mineOf(state);
    const cls = mine.run?.cls || mine.cls;
    return { ...activeLook(mine, cls), owned: [...(mine.looks || [])], ride: rideView() };
  },
  /** Odbiór Drugiego sznurka jak z dziennika `kupione` (2026-12-15) → czy dopisany (dymek jak przy wejściu). */
  claimLine(ids = ["farma:drugi-sznurek"]) {
    const added = claimButikLine(state, ids);
    if (added) toast(lineClaimText());
    refresh();
    return added;
  },
  /** Odbiór wyglądu jak z dziennika `kupione` (identyfikatory Butiku, np. „farma:lampa-humbak”) → dopisane klucze. */
  mineClaimLooks(ids) {
    const added = claimButikLooks(state, ids);
    refresh();
    return added;
  },
  /**
   * Rzecz kopalni do Skrzyni górniczej (rzeczy za Wypluffki — wyprawy / uderzenia, bronie za Dziupaki — użycia)
   * i serduszka wyprawy (testy).
   */
  mineGive(id, count = 1) {
    const mine = mineOf(state);
    // Rzeczy za Wypluffki i wyprawy klas premium („klasa:astronautka”) — jak odbiór z Sowiego Banku.
    if (GEAR[id]?.premium || id.startsWith("klasa:") || POTIONS[id]) grantMineItem(state, id, count);
    else if (GEAR[id]?.uses) (mine.uses ||= {})[id] = (mine.uses[id] || 0) + count;
    else mine.stash[id] = (mine.stash[id] || 0) + count;
    refresh();
  },
  mineSetHp(hp) {
    if (mineOf(state).run) mineOf(state).run.hp = hp;
    refresh();
  },
  /** Testy (K5b): rekord głębokości w kopalni (np. 10 — otwiera Ciemny Las na drogowskazie). */
  mineSetBest(best) {
    mineOf(state).best = best;
    refresh();
  },
  /** Testy (K6): znalezione skamieniałości (gablota w chatce) — lista id z FOSSIL_IDS. */
  mineSetFossils(ids) {
    state.fossils = [...ids];
    refresh();
  },
  /** Testy: wydarzenie na bieżącym poziomie („boss”, „kozka”, „kupiec”, „zagadka”…) — poziom budowany od nowa. */
  mineEvent(kind, extra = {}) {
    const run = mineOf(state).run;
    if (!run || run.level < 1) return false;
    run.event = { kind, done: false, ...extra };
    run.cleared = { rocks: [], foes: [], chests: [], pickups: [] };
    showLevel();
    return true;
  },
  /** Testy (K5b): zejście poziom niżej bez szukania drabiny (np. do kolejnej strefy). */
  mineDescend() {
    if (!mineOf(state).run) return false;
    descend(state);
    showLevel();
    return true;
  },
  /** Testy: siły bossa (np. 1 — wygrana jednym ciosem) i sekundy obrony kózki. */
  mineBossHp(hp) {
    const boss = fight?.foes.find((foe) => foe.kind === "boss");
    if (boss) boss.hp = hp;
  },
  /** Pomiar płynności (K9, `perf-bench` „boss i ok. 10 ciem”): boss w fazie 2 i 3 wzywa pomoc jeszcze raz. */
  mineCallHelp() {
    const boss = fight?.foes.find((foe) => foe.kind === "boss" && !foe.gone);
    if (boss) boss.called = false;
    return Boolean(boss);
  },
  mineGoatLeft(seconds) {
    if (fight?.goat) fight.goat.left = seconds;
  },
  mineAbility: () => mineAbility(),
  minePotion: (slot) => minePotion(slot),
  mineStart: (cls) => mineStart(cls),
  mineSurface: () => mineSurface(),
  /** Przeciągnięcie po kafelkach świata (bez wskaźnika) — jak palec po grządkach. */
  dragTiles(tiles) {
    tiles.forEach((tile, at) => (at === 0 ? dragBegin(tile) : dragOver(tile)));
    drag.active = false;
  },
  /** Kolor piksela głównego płótna w punkcie świata (x, y) — [r, g, b] (testy rysowania, np. doniczka na desce). */
  pixel(x, y) {
    const point = view.toScreen(camera, x, y);
    const ratio = canvas.width / canvas.getBoundingClientRect().width;
    const data = canvas
      .getContext("2d")
      .getImageData(Math.round(point.x * ratio), Math.round(point.y * ratio), 1, 1).data;
    return [data[0], data[1], data[2]];
  },
  /** Ostatnie lądowania Sówki i to, czy kafelek jest wolny (testy: Sówka nie ląduje na ścianie). */
  trail: () => owl.trail(),
  walkable: (x, y) => walkable(scene, state, x, y),
  act: (areaId, index) => actOnArea(areaId, index),
  pick: (key) => pickItem(key),
  sleep: ({ instant = true } = {}) => goToSleep({ instant }),
  settle,
  hold: (on = true) => {
    testHold = Boolean(on);
  },
  busy: () => owl.busy() || sleeping,
  sheetOpen: () => sheets.isOpen(),
  closeSheet: () => sheets.close(),
  newFarm: (seed = newSeed()) => newFarm(seed),
  give(key, count = 1) {
    state.bag[key] = (state.bag[key] || 0) + count;
    refresh();
  },
  /** Rzecz prosto do skrzyni w domu (etap 4, KU2 — składniki dla kuchni ze skrzyni). */
  giveChest(key, count = 1) {
    state.chest[key] = (state.chest[key] || 0) + count;
    refresh();
  },
  /** Przychodnia „Anty-Bul” (2026-12-23): zapis, okna lekarza, Karty Pacjenta i rozmowy z mieszkańcem, otwarcie. */
  clinic: () => JSON.parse(JSON.stringify(state.przychodnia ?? null)),
  openDoctor: (id) => Boolean(clinicSheets.doctor(id)),
  openClinicCard: () => Boolean(clinicSheets.card()),
  /** Otwarcie przychodni bez czekania na list i pacjent `caseId` (testy, zrzuty ekranu). */
  clinicStart(caseId = null, stage = "nowa") {
    openClinic(state);
    if (caseId) clinicOf(state).case = { id: caseId, stage };
    refresh();
    return JSON.parse(JSON.stringify(state.przychodnia));
  },
  /** Pralnia (etap 4, PR3): zapis pralni, arkusz „Pralnia”, krok „Dalej” kosza i upływ `seconds` sekund gry. */
  laundry: () => JSON.parse(JSON.stringify(state.pralnia ?? null)),
  openLaundry: () => Boolean(laundrySheets.open()),
  laundryStep(seconds) {
    laundryStep(seconds);
    refresh();
  },
  /** Pralnia (PR4): wiatr porywa skarpetkę z kosza `id` (jak w wietrzny dzień na sznurku). → skarpetka albo null. */
  windSock(id) {
    const sock = blowSock(state, id);
    laundrySheets.update(true);
    refresh();
    return sock ? { ...sock } : null;
  },
  /** Pralnia (PR6): stuknięcie sowy-robota `id` (nakręcenie albo naprawa). → wynik `tapRobot` bez zdarzeń. */
  robot(id) {
    const { events, ...result } = laundrySheets.robot(id);
    return { ...result, worked: (events || []).length };
  },
  /** Kuchnia (etap 4, KU2): zapis kuchni i arkusz „Kuchnia” (jak stuknięcie kuchenki). */
  kitchen: () => JSON.parse(JSON.stringify(state.kitchen ?? null)),
  openKitchen: () => Boolean(kitchenSheets.kitchen()),
  setMoney(value) {
    state.money = value;
    refresh();
  },
  setWeather(weather) {
    state.weather.today = weather;
    refresh();
  },
  /** Muzyka, która teraz gra (albo ma zagrać po odblokowaniu dźwięku) — null, gdy dźwięk jeszcze niewczytany. */
  music: () => audio?.currentMusic?.() ?? null,
  /** Melodia, którą gra wybiera dla bieżącego miejsca i nastroju kopalni (K7) — także bez wczytanego dźwięku. */
  musicFor: () => musicName(),
  /** Dzień gry (pora roku, festyn — etap F8); pogody nie losuje od nowa. */
  setDay(day) {
    state.day = Math.max(1, Math.floor(day));
    refresh();
  },
  setLevel(id, level) {
    state.levels[id] = level;
    // Jak rozbudowa rano (applyPending): miejsca uprawy dopasowują się do poziomów.
    syncAreas(state);
    refresh();
  },
  /** Nasiona premium za Wypluffki (np. „nasiona-kalafior”; Sowi Butik podłączy się w etapie W8). */
  grantPremiumSeeds: (id) => {
    const result = grantPremiumSeeds(state, id);
    refresh();
    return result;
  },
  /** Narzędzie za Wypluffki (Sowi Butik podłączy się w etapie W8). */
  grantPremium: (id, uses) => {
    const result = grantPremium(state, id, uses);
    refresh();
    return result;
  },
  tile: (areaId, index) => JSON.parse(JSON.stringify(tileAt(state, areaId, index))),
  setTile(areaId, index, fields) {
    Object.assign(tileAt(state, areaId, index), fields);
    refresh();
  },
  setPests(pests) {
    Object.assign(state.pests, pests);
    refresh();
  },
  setHearts(hearts) {
    state.town.hearts = hearts;
    refresh();
  },
  /** Testy (KU5): zadania od Wujka Romana zrobione — wszystkie oprócz `id` (bez nagród). */
  doneGoalsBut(id) {
    state.tutorial.goals = GOALS.map((goal) => goal.id).filter((goalId) => goalId !== id);
    refresh();
  },
  /** Testy (KU5): tablica ogłoszeń od nowa — jak rano dnia gry (`refillOrders`); → zamówienia. */
  freshBoard() {
    state.town.orders = [];
    refillOrders(state);
    refresh();
    return JSON.parse(JSON.stringify(state.town.orders));
  },
  pests: () => JSON.parse(JSON.stringify(state.pests)),
  hint: () => hintNode.textContent,
  plantName: (id) => plantById(id)?.name || null,
  renderStats: () => renderer.stats(),
  /** Ikony ekwipunku z pamięci (etap F6) i ostrzeżenie o pełnym plecaku. */
  itemStats: () => items.stats(),
  bagAlert: () => !bagAlert.hidden,
  quality: () => ({
    level: quality.level(),
    mode: quality.mode(),
    dpr: view.layout().pixelRatio,
    canvasWidth: canvas.width,
    fps: limiter.rate(),
    busy: busy(),
  }),
  setQualityLevel: (value) => quality.setAutoLevel(value),
});
