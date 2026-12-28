// Sowie Ogrody (SowieOgrody/index.html; od E7e zamiast dawnej gry). Ogród na płótnie (stuknięcie zbiera liście),
// HUD z liśćmi i konewką, cel rozdziału, dolny panel z zakładkami, okna: powitanie (postęp offline, przeniesienie
// dawnego postępu) i Wielkie Przesadzanie.
//
// Zapis: stan v3 w polu `state` dokumentu gry `sowiegry_gry/ogrody` (`SowieCloud.saveGameState`, `saveVersion: 3`,
// podsumowanie do profil.records.ogrody). Wczytanie: stan z pola `preview` (zapis z czasu podglądu, E7b–E7d —
// przenoszony do `state`, a `preview` znika w tym samym zapisie), inaczej `state` (v3 albo dawny v2 — migracja).
import { connectAudioSettings, createAudio } from "../../shared/engine/audio.js";
import { createPerfMeter } from "../../shared/engine/perf-meter.js";
import { createFrameLimiter, createQuality } from "../../shared/engine/quality.js";
import { createSlowBanner } from "../../shared/engine/shell.js";
import { createAtlas } from "../../shared/engine/sprites.js";
import { guideFor } from "../../shared/meta/guides-data.js";
import { EVENTS, progress } from "../../shared/meta/progress.js";
import { linkSpecies } from "../../shared/meta/shop.js";
import { createToasts, ICONS, openModal, renderGuide, worldIcon } from "../../shared/ui/index.js";
import { SPRITES, SVG_BASE } from "../../shared/world/catalog.js";
import { createOwlAnimator } from "../../shared/world/owl.js";
import { COLORS } from "../../shared/world/tokens.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import { createZnajdzka } from "../../SowieEventy/silnik/znajdzka.js";
import {
  BAY_MUSIC,
  CHAPTERS,
  GAME_ID,
  GAME_SOUNDS,
  GARDEN_EVENTS,
  GARDEN_MUSIC,
  PLANTS,
  SAVE_VERSION,
  UPGRADES,
} from "./config.js";
import {
  formatNumber,
  formatTime,
  hasUpgrade,
  milestoneBoosts,
  plantById,
  prestigeSeeds,
  production,
  waterStats,
} from "./economy.js";
import { goatRewardText } from "./events.js";
import { chapterIndex, createGarden, sceneId } from "./garden.js";
import { createPanel } from "./panel.js";
import { createGardenRenderer, gardenUnit } from "./render.js";
import { createShelfScroll, createVelocity, placeShelf, SHELF, shelfLayout } from "./shelf.js";
import { defaultState, loadState } from "./state.js";
import { createTutorial } from "./tutorial.js";
import { claimContract, dailyContracts, ensureDaily } from "./daily.js";

// Pole zapisu z czasu podglądu (E7b–E7d) — przy pierwszym wejściu po podmianie przenoszone do `state`.
const PREVIEW_FIELD = "preview";
const GUIDE_ID = GAME_ID; // instrukcja „ogrody” w shared/meta/guides-data.js
const AUDIO_BASE = new URL("../../assets/audio/", import.meta.url).href;
// Zapis: co 30 s w tle gry, po ważnej akcji po 2 s (saveGameState z `immediate`), przy zejściu do tła od razu.
const SAVE_EVERY = 30;
// Metryki dla Sowiej Akademii (misje dnia i tygodnia, zdjęcia Galerii) — co 5 s gry.
const PROGRESS_EVERY = 5;

const cloud = window.SowieCloud;
const root = document.querySelector("[data-ogrod]");
const canvas = root.querySelector("[data-canvas]");
const leavesNode = root.querySelector("[data-leaves]");
const lpsNode = root.querySelector("[data-lps]");
const waterButton = root.querySelector("[data-water]");
const goalNode = root.querySelector("[data-goal]");
const alertsNode = root.querySelector("[data-alerts]");
const alertButtons = Object.fromEntries(
  [...alertsNode.querySelectorAll("[data-alert]")].map((node) => [node.dataset.alert, node]),
);
const truckTapsNode = root.querySelector("[data-truck-taps]");
// Rysowane ikonki na przyciskach zdarzeń (zadanie 6.12, część I4 — dawniej emoji w tekście przycisku).
for (const node of alertsNode.querySelectorAll("[data-ogrod-icon]")) {
  node.innerHTML = worldIcon(node.dataset.ogrodIcon, { inline: true });
}
const splashNode = root.querySelector("[data-splash]");
const splashFill = root.querySelector("[data-splash-fill]");
const bayHud = root.querySelector("[data-bay-hud]");
const tutorialNode = root.querySelector("[data-tutorial]");
const shelfButtons = {
  prev: root.querySelector('[data-shelf="prev"]'),
  next: root.querySelector('[data-shelf="next"]'),
};

// Półka (uwaga z 2026-11-11): bez animacji przy ograniczonym ruchu w systemie albo wyłączonych „Efektach” w menu.
const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
// Ograniczony ruch: ustawienie systemu albo wyłączone „Efekty” (klasa `sowie-reduced-effects`).
const reducedMotion = () =>
  Boolean(motionQuery?.matches) || document.documentElement.classList.contains("sowie-reduced-effects");
const shelf = createShelfScroll({ instant: reducedMotion });

const atlas = createAtlas({ catalog: SPRITES, baseUrl: SVG_BASE });
// Gatunek sowy z Sowiego Butiku (przekolorowanie części sowy w atlasie).
linkSpecies(atlas);
const animator = createOwlAnimator();
// Płynność (Analiza 6, W1–W2): automat ostrości i cząsteczek, rysowanie najwyżej 60 razy na sekundę (ekrany 120 Hz),
// a w spokoju 30 — ogród kołysze się powoli; licznik `?perf=1`.
const quality = createQuality();
const limiter = createFrameLimiter(quality.fps());
// Sowie Eventy (Analiza 15): po kilku złapanych złotych kózkach następna niesie lupę. Bez eventu nic nie robi.
let clueWaits = false;
const clueArt = createZnajdzka({ rysunek: () => tropy.rysunek() });
const renderer = createGardenRenderer({
  canvas,
  atlas,
  clue: { czeka: () => clueWaits, rysuj: clueArt.rysuj },
  scroll: shelf,
  getDpr: () => quality.dpr(window.devicePixelRatio || 1),
  particleScale: () => quality.particleScale(),
  // Tło i obrazki roślin: 15 odświeżeń na sekundę, na słabszym telefonie 12 i 10.
  refreshRate: () => [15, 12, 10, 10][quality.level()],
});
const meter = createPerfMeter({ quality, canvas });
quality.onChange(() => resize());
// Propozycja „Oszczędzania baterii” (Analiza 6, W6) — jak w grach zręcznościowych, ale dopiero gdy automat zszedł już
// najniżej (albo wybrano „Zawsze ostro”) i gra dalej nie nadąża (< 45 kl./s przez 5 s); raz, do zmiany trybu.
const slowBanner = createSlowBanner({ stage: root, page: true, onEnable: () => quality.setMode("saver") });
quality.onStruggle(() => {
  if (quality.mode() !== "saver") slowBanner.show();
});
// Ostatni dotyk albo klawisz (ms, performance.now) — przez 1,5 s po nim ogród rysuje pełne 60 klatek/s.
let lastInteraction = 0;
const IDLE_AFTER_MS = 1500;
// Jeden komunikat naraz, u góry (jak w trakcie gry) — nie zasłania panelu.
const toasts = createToasts({ root, isInGame: () => true });

// Komunikaty Sowiej Akademii i Galerii Sów (wołają toast({ title, detail, reward })) — jako komunikaty ogrodu.
window.SowieNotifications ||= {
  toast({ title = "", detail = "", reward = "" } = {}) {
    toasts.show([title, detail, reward].filter(Boolean).join(" · "), { kind: "reward", duration: 3200 });
  },
};

let garden = createGarden({ state: defaultState() });
let ready = false;
const tropy = createTropy({ gameId: GAME_ID, cloud, toasts, play: (name) => play(name) });

// Licznik śledztwa: złapane złote kózki; `clueWaits` — czy kózka ma nieść lupę.
function countGoats() {
  if (!ready) return;
  tropy.licznik(garden.state.stats.goats);
  clueWaits = tropy.czeka();
  if (clueWaits) clueArt.przygotuj();
}
tropy.onZmiana(countGoats);
let saveTimer = 0;
let lastFrame = 0;
let hudTimer = 0;
let hiddenAt = 0;
let happyTime = 0;
let progressTimer = 0;
// Kozi szał: zbiory sumowane i pokazywane napisem co 0,4 s (8 zbiorów/s to za dużo napisów).
let harvestGain = 0;
let harvestTimer = 0;
// Testy e2e: logika wstrzymana w klatkach (hak `hold`) — przesuwa ją tylko `advance`; rysowanie i HUD działają.
let testHold = false;
// Silnik dźwięku (po wczytaniu audio.json); stuknięcia grają najwyżej co 70 ms (szybkie stukanie nie dudni).
let audio = null;
let lastTapSound = 0;
// Samouczek pierwszego wejścia (E7d2) — trwa, dopóki nie ukończony albo pominięty.
let tutorial = null;
let tutorialSkipped = false;
// Kontrakty dnia gotowe do odbioru, o których już był komunikat (w tej wizycie).
const contractsAnnounced = new Set();

// Czas rzeczywisty (ms) — ogród liczy liście także pod nieobecność gracza.
const now = () => Date.now();

// ---------- Dźwięk ----------

// Efekt dźwiękowy; bez silnika dźwięku albo przy błędzie — po cichu nic.
function play(name, options) {
  try {
    return audio?.play(name, options) || null;
  } catch {
    return null;
  }
}

// Muzyka ogrodu albo Zatoki — bez ponownego startu utworu, który już gra.
function playMusic(name) {
  if (audio?.currentMusic?.() === name) return;
  audio?.playMusic?.(name)?.catch?.(() => {});
}
// Wybrany dodatek sowy z Sowiego Butiku (profil gracza).
const cosmetic = () => cloud?.profile?.()?.cosmetics?.selected || "none";

// ---------- Sowia Akademia ----------

// Most SowieProgress → SowieAcademy (te same metryki co dawna gra: liście, stuknięcia, zakupy, podlewania,
// przesadzania, rośliny); Akademia zapisuje tylko zmienione wartości.
function reportProgress() {
  const { state } = garden;
  progress.emit(EVENTS.IDLE, {
    gameId: GAME_ID,
    lifetimeLeaves: Math.floor(state.lifetimeLeaves),
    clicks: state.stats.taps,
    buys: state.stats.buys,
    watering: state.stats.waterings,
    prestiges: state.stats.prestiges,
    plants: Object.values(state.plants).reduce((sum, count) => sum + count, 0),
    chapters: Object.values(state.chapters || {}).filter(Boolean).length,
  });
}

// ---------- Zapis ----------

// Zapis stanu v3 do `sowiegry_gry/ogrody` z podsumowaniem do profilu; `immediate` — po 2 s, `flush` — wyślij od razu.
function save({ immediate = false, flush = false } = {}) {
  if (!ready || !cloud?.saveGameState) return;
  const { state } = garden;
  state.savedAt = now();
  // Podsumowanie do profilu (menu: karta i okno „Rekordy”): liście, przesadzania, bieżący rozdział.
  const summary = {
    lifetimeLeaves: Math.floor(state.lifetimeLeaves),
    prestiges: state.stats.prestiges,
    zone: CHAPTERS[chapterIndex(state)]?.name || "",
  };
  cloud.saveGameState(GAME_ID, state, { immediate, saveVersion: SAVE_VERSION, summary });
  if (flush) cloud.flush?.();
}

// ---------- Interfejs ----------

const panel = createPanel({
  root,
  // Dźwięk zakupu tylko dla zakupów gracza (Sowa zakupowa kupuje po cichu).
  onBuy: (id, amount) => {
    if (garden.buyPlant(id, amount)) play("zakup", { volume: 0.7 });
  },
  onUpgrade: (id) => garden.buyUpgrade(id),
  onPrestige: () => confirmPrestige(),
  onNode: (id) => garden.buyPrestige(id),
  onClaim: (id) => claimDaily(id),
  // Powtórzenie samouczka z zakładki Kolekcja (uwaga właściciela G1).
  onTutorial: () => startTutorial(),
  // Tło ogrodu z Kolekcji (uwaga O7): „auto” albo ukończony rozdział; zapis po 2 s.
  onScene: (id) => {
    const state = garden.state;
    state.scene = id !== "auto" && state.chapters?.[id] ? id : "auto";
    play("klik");
    panel.refresh();
    save({ immediate: true });
  },
});

// „Rozwiń listę” (uwaga O4): na telefonie w pionie ogród zwija się do paska, lista roślin dostaje prawie cały ekran.
const expandButton = root.querySelector("[data-expand]");
expandButton.addEventListener("click", () => {
  const open = !root.classList.contains("is-list-open");
  root.classList.toggle("is-list-open", open);
  expandButton.setAttribute("aria-pressed", String(open));
  expandButton.setAttribute("aria-label", open ? "Zwiń listę — pokaż cały ogród" : "Rozwiń listę");
  expandButton.textContent = open ? "⤡" : "⤢";
  resize();
});

// Kontrakty dnia (E7d3): nagroda przez SowieProgress (zdarzenie `award` → SowieAcademy.award; ten sam identyfikator
// co w dawnej grze — tego samego dnia raz), komunikat, zapis po 2 s.
function claimDaily(id) {
  const item = claimContract(garden.state, id, now());
  if (!item) return;
  progress.emit(EVENTS.AWARD, { id: item.award, xp: item.xp, feathers: item.feathers, label: "Kontrakt ogrodniczy" });
  play("powerup-start");
  toasts.show(`Kontrakt wykonany: ${item.label} (+${item.xp} XP, +${item.feathers} piórka)`, {
    kind: "reward",
    key: `kontrakt-${id}`,
    priority: 2,
  });
  panel.refresh();
  save({ immediate: true });
}

// Komunikat, gdy kontrakt jest gotowy do odbioru (raz na wizytę); przy okazji nowy dzień — nowa linia bazowa.
function checkContracts() {
  for (const item of dailyContracts(garden.state, now())) {
    const key = `${garden.state.daily.date}:${item.id}`;
    if (!item.done || item.claimed || contractsAnnounced.has(key)) continue;
    contractsAnnounced.add(key);
    toasts.show(`Kontrakt gotowy: ${item.label} — odbierz w zakładce Kolekcja`, {
      kind: "reward",
      key: `gotowy-${item.id}`,
    });
  }
}

// HUD: liście, liście/s, konewka (ładunki, czas podlania), cel rozdziału, zdarzenia i gotowe kontrakty.
function updateHud() {
  const state = garden.state;
  const prod = production(state, now());
  leavesNode.textContent = formatNumber(state.leaves);
  lpsNode.textContent = `${formatNumber(prod.lps)} liści/s`;
  const can = hasUpgrade(state, "konewka");
  const stats = waterStats(state);
  waterButton.hidden = !can;
  waterButton.disabled = state.can.charges < 1;
  waterButton.querySelector("[data-charges]").textContent = `${Math.floor(state.can.charges)}/${stats.charges}`;
  const watered = (state.effects.watered || 0) - now();
  waterButton.classList.toggle("is-active", watered > 0);
  waterButton.setAttribute(
    "aria-label",
    `Podlej rośliny — ładunki ${Math.floor(state.can.charges)} z ${stats.charges}${watered > 0 ? `, podlane jeszcze ${Math.ceil(watered / 1000)} s` : ""}`,
  );
  renderGoals();
  updateEvents();
  if (ready) checkContracts();
}

// Zdarzenia: przyciski reakcji, Plusk-o-metr, licznik Zatoki Humbaka.
function updateEvents() {
  const state = garden.state;
  alertButtons.pracu.hidden = !state.phone;
  alertButtons.truck.hidden = !state.truck;
  if (state.truck) {
    const need = hasUpgrade(state, "kurier") ? 1 : GARDEN_EVENTS.truck.taps;
    truckTapsNode.textContent = `${state.truck.taps}/${need}`;
  }
  alertButtons.goat.hidden = !state.goat;
  alertButtons.bay.hidden = !(state.splash >= 1) || Boolean(state.bay);
  bayHud.hidden = !state.bay;
  if (state.bay) {
    bayHud.querySelector("[data-bay-time]").textContent = `${Math.max(0, Math.ceil(state.bay.time))} s`;
    bayHud.querySelector("[data-bay-combo]").textContent = `combo ×${state.bay.combo}`;
  }
  splashNode.hidden = Boolean(state.bay) || (state.splash <= 0 && !hasUpgrade(state, "konewka"));
  splashFill.style.transform = `scaleX(${Math.min(1, state.splash)})`;
  splashNode.setAttribute("aria-label", `Plusk-o-metr: ${Math.round(Math.min(1, state.splash) * 100)}%`);
}

let goalKey = "";
// Cel rozdziału nad ogrodem (przerysowany tylko przy zmianie postępu): nagłówek z licznikiem i niewykonane cele.
function renderGoals() {
  const { chapter, goals, done } = garden.goals();
  const key = `${chapter.id}|${goals.map((goal) => `${goal.done}:${Math.floor(Math.min(goal.value, goal.target))}`).join(",")}|${done}`;
  if (key === goalKey) return;
  goalKey = key;
  const position = chapterIndex(garden.state) + 1;
  const finished = goals.filter((goal) => goal.done).length;
  // Na liście tylko niewykonane cele (oszczędność miejsca na małych telefonach); w nagłówku licznik.
  goalNode.innerHTML = `<h2><span>Rozdział ${position}/${CHAPTERS.length}: ${chapter.name}</span><span>${done ? "ukończony ✓" : `${finished}/${goals.length} ✓`}</span></h2>
    <ul>${goals
      .filter((goal) => !goal.done)
      .map(
        (goal) =>
          `<li class="${goal.done ? "is-done" : ""}"><span>${goal.text}</span><span>${goal.done ? "✓" : goal.kind === "lps" || goal.kind === "runLeaves" ? `${formatNumber(goal.value)}/${formatNumber(goal.target)}` : `${Math.floor(goal.value)}/${goal.target}`}</span></li>`,
      )
      .join("")}</ul>`;
}

// Zdarzenia logiki ogrodu → komunikaty, dźwięki, napisy i wybuchy listków, muzyka Zatoki, zapis po 2 s przy ważnych.
function handleEvents() {
  for (const event of garden.takeEvents()) {
    switch (event.type) {
      case "chapter": {
        const done = CHAPTERS.find((chapter) => chapter.id === event.id);
        const next = CHAPTERS.find((chapter) => chapter.id === event.next);
        toasts.show(
          next ? `Rozdział „${done.name}” ukończony! Teraz: ${next.name}` : `Rozdział „${done.name}” ukończony!`,
          {
            kind: "reward",
            key: `rozdzial-${event.id}`,
            priority: 2,
          },
        );
        happyTime = 2;
        play("rekord");
        save({ immediate: true });
        break;
      }
      case "plant":
        // Nowy gatunek (pierwsza sztuka, także od Sowy zakupowej) — półka podjeżdża, żeby było go widać.
        if (event.owned === event.amount) shelf.reveal(event.id);
        break;
      case "milestone": {
        play("hu-hu", { volume: 0.8 });
        const plant = plantById(event.id);
        // Produkcja ×2 przy 25 i 100 sztukach, z Czarem dojrzewania (uwaga O12) także przy 50 i 10.
        const boost = milestoneBoosts(garden.state)[event.owned];
        toasts.show(`${plant.name}: ${event.owned} sztuk!${boost ? ` Produkcja ×${boost}` : " Nowy wygląd"}`, {
          kind: "success",
          key: `kamien-${event.id}-${event.owned}`,
        });
        break;
      }
      case "upgrade":
        play("zakup");
        toasts.show(`Kupiono: ${UPGRADES.find((item) => item.id === event.id).name}`, { kind: "success" });
        save({ immediate: true });
        break;
      case "water": {
        play("humbak-plusk", { volume: 0.6 });
        const size = renderer.size();
        renderer.popup("Podlane!", size.width / 2, size.height * 0.3, COLORS.woda, 22);
        renderer.burst(size.width / 2, size.height * 0.3, 14, COLORS.woda);
        break;
      }
      case "prestige":
        play("rekord");
        toasts.show(`Wielkie Przesadzanie! +${formatNumber(event.seeds)} nasion`, { kind: "reward", priority: 2 });
        save({ immediate: true, flush: true });
        break;
      case "prestigeNode":
        save({ immediate: true });
        break;
      case "pracu":
        play("dzwonek");
        toasts.show("Dzwoni Pracu Pracu! Odrzuć telefon — do tego czasu produkcja −30%", {
          kind: "warn",
          key: "pracu",
          priority: 1,
        });
        break;
      case "pracuEnd":
        play("klik");
        if (event.auto) toasts.show("Tryb samolotowy wyciszył telefon Pracu Pracu", { kind: "info", key: "samolot" });
        else {
          const target = renderer.hits().phone;
          renderer.popup("Cisza!", target?.x ?? 40, target?.y ?? 40, COLORS.bialy, 18);
        }
        break;
      case "truck":
        // Zastawiona roślina na środek ogrodu — ciężarówkę widać i można ją stuknąć.
        shelf.reveal(event.plant, { center: true });
        play("trafienie-amic", { volume: 0.7 });
        toasts.show(`Ciężarówka Amic zastawiła: ${plantById(event.plant).name}! Stuknij ją, żeby odjechała`, {
          kind: "warn",
          key: "ciezarowka",
          priority: 1,
        });
        break;
      case "truckTap": {
        play("klik");
        const target = renderer.hits().truck;
        if (target)
          renderer.popup(`${event.taps}/${event.need}`, target.x, target.y - target.r * 0.6, COLORS.bialy, 18);
        break;
      }
      case "truckEnd":
        play("zycie");
        toasts.show("Ciężarówka Amic odjechała — grządka wolna!", { kind: "success", key: "ciezarowka-koniec" });
        break;
      case "goat":
        play("koza-meee", { volume: 0.8 });
        break;
      case "goatCaught": {
        play("powerup-start");
        // Tekst premii z czasami po Złotej obroży (uwaga O12); bez niej — jak w GOAT_REWARDS.
        toasts.show(goatRewardText(garden.state, event.reward), {
          kind: "reward",
          key: `kozka-${event.reward}`,
          priority: 2,
        });
        const size = renderer.size();
        if (event.leaves)
          renderer.popup(`+${formatNumber(event.leaves)}`, size.width / 2, size.height * 0.4, COLORS.zloto, 24);
        renderer.burst(size.width / 2, size.height * 0.5, 12, COLORS.zloto);
        happyTime = 1;
        tropy.podnies();
        countGoats();
        break;
      }
      case "harvest":
        harvestGain += event.gain;
        break;
      case "bayReady":
        play("hu-hu");
        toasts.show("Plusk-o-metr pełny! Zatoka Humbaka czeka", { kind: "reward", key: "zatoka-gotowa", priority: 2 });
        break;
      case "bay":
        play("bonus-start");
        playMusic(BAY_MUSIC);
        toasts.show("Zatoka Humbaka! Łap liście z fontanny", { kind: "info", key: "zatoka" });
        break;
      case "bayCatch": {
        play("lisc-zloty", { pitch: 1 + Math.min(event.combo, 10) * 0.03 });
        const size = renderer.size();
        const x = event.x * size.width;
        const y = event.y * size.height;
        renderer.popup(
          `+${formatNumber(event.gain)}${event.combo > 1 ? ` ×${event.combo}` : ""}`,
          x,
          y,
          COLORS.bialy,
          18,
        );
        renderer.burst(x, y, 5);
        break;
      }
      case "bayEnd":
        play("powerup-koniec");
        playMusic(GARDEN_MUSIC);
        toasts.show(`Zatoka Humbaka: złapane liście — ${event.caught}, razem +${formatNumber(event.reward)}`, {
          kind: "reward",
          key: "zatoka-koniec",
          priority: 2,
        });
        save({ immediate: true });
        break;
      default:
        break;
    }
  }
}

// Treść okna z własnego HTML gry (stałe teksty i sformatowane liczby) — openModal wstawia tekst, a węzeł bez zmian.
function fragment(markup) {
  const node = document.createElement("div");
  node.innerHTML = markup;
  return node;
}

// Okno „Wielkie Przesadzanie”: ile nasion, potwierdzenie → prestiż i zakładka drzewka.
function confirmPrestige() {
  const seeds = prestigeSeeds(garden.state);
  if (!seeds) return;
  openModal({
    title: "Wielkie Przesadzanie",
    content: fragment(
      `<p>Ogród zacznie się od nowa: rośliny, ulepszenia i liście wrócą do zera. Dostaniesz <strong>${formatNumber(seeds)}</strong> nasion na stałe ulepszenia w drzewku prestiżu. Ukończone rozdziały zostają.</p>`,
    ),
    root,
    actions: [
      { label: "Jeszcze nie", onClick: (close) => close() },
      {
        label: "Przesadzaj!",
        primary: true,
        onClick: (close) => {
          close();
          garden.prestige();
          panel.setTab("prestiz");
        },
      },
    ],
  });
}

// Okno powitalne: co urosło pod nieobecność; przy pierwszym wejściu — przeniesienie dawnego postępu.
function welcome({ offline, report }) {
  const parts = [];
  if (report) {
    parts.push(
      `<p>Twój ogród przeniósł się do nowej odsłony. Rośliny i pasujące ulepszenia zostały${report.refundLeaves ? `, a za pozostałe dostajesz <strong>${formatNumber(report.refundLeaves)}</strong> liści` : ""}${report.refundSeeds ? `; drzewko prestiżu zwraca <strong>${formatNumber(report.refundSeeds)}</strong> nasion do wydania od nowa` : ""}.</p>`,
    );
  }
  if (offline?.leaves > 0) {
    parts.push(
      `<p>Sowa doglądała ogrodu przez <strong>${formatTime(offline.seconds)}</strong>. Urosło: <strong>+${formatNumber(offline.leaves)}</strong> liści.</p>`,
    );
  }
  if (!parts.length) return;
  openModal({
    title: report ? "Witaj w nowym ogrodzie!" : "Witaj z powrotem!",
    content: fragment(parts.join("")),
    root,
    actions: [{ label: "Do ogrodu", primary: true, onClick: (close) => close() }],
  });
}

// ---------- Samouczek i „Jak grać?” ----------

// Dymek samouczka: numer kroku, pokaz gestu, tekst i przycisk „Dalej” (gdy krok go ma).
function showTutorial(item) {
  tutorialNode.hidden = !item;
  if (!item) return;
  tutorialNode.querySelector("[data-tutorial-step]").textContent = `Samouczek · krok ${item.step} z ${item.steps}`;
  const demo = tutorialNode.querySelector(".sowie-gesture-demo");
  demo.hidden = !item.gesture;
  if (item.gesture) demo.dataset.gesture = item.gesture;
  tutorialNode.querySelector("[data-tutorial-text]").textContent = item.text;
  tutorialNode.querySelector("[data-tutorial-next]").hidden = !item.next;
}

// Koniec samouczka: pochwała (gdy nie pominięty), `tutorialDone` w stanie i w dokumencie gry.
function tutorialFinished() {
  tutorial = null;
  if (!tutorialSkipped) {
    play("zycie", { pitch: 1.2 });
    toasts.show("Świetnie! Ogród jest Twój — powodzenia!", { kind: "success", key: "samouczek-koniec", priority: 3 });
  }
  if (!garden.state.tutorialDone) {
    garden.state.tutorialDone = true;
    save({ immediate: true });
  }
  // Prośba z menu („Powtórz samouczki we wszystkich grach” — `tutorialDone: false` w dokumencie gry) spełniona.
  if (cloud?.game?.(GAME_ID)?.tutorialDone === false) cloud.updateGame?.(GAME_ID, { tutorialDone: true });
}

// Uruchamia samouczek od pierwszego kroku (pierwsze wejście, Kolekcja albo „Jak grać?”).
function startTutorial() {
  tutorialSkipped = false;
  tutorial = createTutorial({ state: garden.state, onStep: showTutorial, onDone: tutorialFinished });
}

tutorialNode.querySelector("[data-tutorial-next]").addEventListener("click", () => tutorial?.next(garden.state));
tutorialNode.querySelector("[data-tutorial-skip]").addEventListener("click", () => {
  tutorialSkipped = true;
  tutorial?.skip();
});

// Okno „Jak grać?” z instrukcją z guides-data.js; „Zagraj samouczek” uruchamia samouczek.
function openGuide(trigger) {
  openModal({
    title: `Jak grać — ${guideFor(GUIDE_ID).title}`,
    content: renderGuide(guideFor(GUIDE_ID), { atlas, sprites: SPRITES }),
    root,
    className: "is-guide",
    actions: [
      {
        label: "Zagraj samouczek",
        onClick: (close) => {
          close();
          startTutorial();
        },
      },
      { label: "Rozumiem", primary: true, onClick: (close) => close() },
    ],
    onClose: () => trigger?.focus?.({ preventScroll: true }),
  });
}

root.querySelector("[data-guide]").addEventListener("click", (event) => openGuide(event.currentTarget));

// ---------- Stuknięcia ----------

// Zbiór liści stuknięciem: dźwięk (najwyżej co 70 ms), napis „+N”, listki i radość sowy.
function tapAt(x, y) {
  if (!ready) return;
  const gain = garden.tap();
  const time = performance.now();
  if (time - lastTapSound > 70) {
    lastTapSound = time;
    play("lisc", { volume: 0.6 });
  }
  renderer.popup(`+${formatNumber(gain)}`, x, y, COLORS.bialy, 20);
  renderer.burst(x, y, 6);
  happyTime = 0.4;
}

// Stuknięcie w płótno: w Zatoce Humbaka — łapanie liścia; inaczej najpierw zdarzenie pod palcem (kózka, telefon,
// ciężarówka), a na pustym miejscu — zbiór liści.
function pointAt(x, y) {
  if (!ready) return;
  const state = garden.state;
  if (state.bay) {
    const size = renderer.size();
    garden.catchLeaf(x / size.width, y / size.height, 40 / size.width, 40 / size.height);
  } else {
    const target = renderer.hit(x, y);
    if (target === "goat") garden.catchGoat();
    else if (target === "phone") garden.hangUp();
    else if (target === "truck") garden.shooTruck();
    else {
      tapAt(x, y);
      return;
    }
  }
  handleEvents();
  updateEvents();
}

// ---------- Półka: przesuwanie palcem, strzałki, klawisze, kółko myszy ----------

// Jednostka rysunku ogrodu (px) — przelicza ruch palca na przesunięcie półki.
const unit = () => {
  const size = renderer.size();
  return gardenUnit(size.width, size.height);
};

// Położenie wskaźnika w pikselach CSS płótna.
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

// Dotknięcie płótna: w Zatoce Humbaka i na zdarzeniu (kózka, telefon, ciężarówka) działa od razu (ruchome cele).
// W pozostałych miejscach czeka na puszczenie palca: bez ruchu — zbiór liści w miejscu dotknięcia; przesunięcie
// o co najmniej `SHELF.dragThreshold` px to nie stuknięcie, a przesunięcie bardziej w bok niż w pionie prowadzi
// półkę (jeden palec naraz; po puszczeniu jedzie dalej z rozpędem). Kilka palców naraz — każdy to osobne stuknięcie.
const touches = new Map();
const velocity = createVelocity();
let dragId = null;

canvas.addEventListener("pointerdown", (event) => {
  lastInteraction = performance.now();
  if (!ready || (event.pointerType === "mouse" && event.button !== 0)) return;
  const { x, y } = canvasPoint(event);
  if (garden.state.bay || renderer.hit(x, y)) {
    pointAt(x, y);
    return;
  }
  try {
    canvas.setPointerCapture(event.pointerId);
  } catch {
    // Zdarzenie bez prawdziwego wskaźnika (testy) — gest działa i bez przechwycenia.
  }
  touches.set(event.pointerId, { x, y, lastX: x, time: event.timeStamp, moved: false });
});

canvas.addEventListener("pointermove", (event) => {
  const touch = touches.get(event.pointerId);
  if (!touch) return;
  lastInteraction = performance.now();
  const { x, y } = canvasPoint(event);
  if (!touch.moved) {
    if (Math.hypot(x - touch.x, y - touch.y) < SHELF.dragThreshold) return;
    touch.moved = true;
    if (dragId === null && Math.abs(x - touch.x) >= Math.abs(y - touch.y)) {
      dragId = event.pointerId;
      velocity.reset();
      velocity.add(touch.x, touch.time);
      shelf.grab();
    }
  }
  if (dragId === event.pointerId) {
    // Palec w prawo — linia w prawo (widać rośliny z lewej), więc przesunięcie maleje.
    shelf.drag(-(x - touch.lastX) / unit());
    // Wszystkie położenia palca od poprzedniej klatki (gdy klatka się spóźni) — rozpęd liczony bez dziur (W3).
    const samples = event.getCoalescedEvents?.() || [];
    const left = canvas.getBoundingClientRect().left;
    if (samples.length > 1) for (const sample of samples) velocity.add(sample.clientX - left, sample.timeStamp);
    else velocity.add(x, event.timeStamp);
  }
  touch.lastX = x;
});

// Puszczenie palca: koniec prowadzenia półki (rozpęd) albo stuknięcie bez ruchu.
function endTouch(event, cancelled) {
  const touch = touches.get(event.pointerId);
  if (!touch) return;
  lastInteraction = performance.now();
  touches.delete(event.pointerId);
  if (dragId === event.pointerId) {
    dragId = null;
    shelf.release(-velocity.value(event.timeStamp) / unit());
  } else if (!touch.moved && !cancelled) pointAt(touch.x, touch.y);
}

canvas.addEventListener("pointerup", (event) => endTouch(event, false));
canvas.addEventListener("pointercancel", (event) => endTouch(event, true));
canvas.addEventListener("lostpointercapture", (event) => endTouch(event, true));

// Kółko myszy i przesunięcie dwoma palcami na gładziku: w bok albo w pionie — półka jedzie w bok.
canvas.addEventListener(
  "wheel",
  (event) => {
    if (event.ctrlKey || garden.state.bay || !shelf.info().scrollable) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;
    event.preventDefault();
    const step = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? renderer.size().width : 1;
    shelf.nudge((delta * step) / unit());
  },
  { passive: false },
);

// Strzałki po bokach ogrodu: roślina ucięta przy krawędzi staje się pierwszą z drugiej strony.
for (const [side, button] of Object.entries(shelfButtons)) {
  button.innerHTML = ICONS.next;
  button.addEventListener("click", () => shelf.page(side === "next" ? 1 : -1));
}

// Strzałka widoczna, gdy z jej strony są jeszcze rośliny (w Zatoce Humbaka — ukryte); co klatkę, DOM tylko przy zmianie.
function updateShelfButtons() {
  const info = shelf.info();
  const bay = Boolean(garden.state.bay);
  for (const [side, button] of Object.entries(shelfButtons)) {
    const hidden = bay || !(side === "next" ? info.canNext : info.canPrev);
    if (button.hidden === hidden) continue;
    // Fokus z chowanej strzałki przechodzi na ogród (klawiatura: dalej działają ← →).
    if (hidden && document.activeElement === button) canvas.focus({ preventScroll: true });
    button.hidden = hidden;
  }
}

alertsNode.addEventListener("click", (event) => {
  const button = event.target.closest("[data-alert]");
  if (!button || !ready) return;
  const type = button.dataset.alert;
  if (type === "pracu") garden.hangUp();
  else if (type === "truck") garden.shooTruck();
  else if (type === "goat") garden.catchGoat();
  else if (type === "bay") garden.startBay();
  handleEvents();
  updateEvents();
});
canvas.addEventListener("keydown", (event) => {
  lastInteraction = performance.now();
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    shelf.page(event.key === "ArrowRight" ? 1 : -1);
    return;
  }
  if (event.key !== " " && event.key !== "Enter") return;
  event.preventDefault();
  const size = renderer.size();
  tapAt(size.width / 2, size.height * 0.45);
});
waterButton.addEventListener("click", () => garden.water());

// ---------- Pętla ----------

// Czy coś się dzieje (dotyk, ruch półki, zdarzenie, Zatoka, podlewanie, cząsteczki) — wtedy pełne 60 klatek/s.
function busy() {
  const state = garden.state;
  return (
    touches.size > 0 ||
    performance.now() - lastInteraction < IDLE_AFTER_MS ||
    shelf.info().moving ||
    Boolean(state.bay || state.goat || state.truck || state.phone) ||
    (state.effects?.watered || 0) > now() ||
    renderer.animating() ||
    !tutorialNode.hidden
  );
}

let lastRaf = 0;

// Klatka pętli: limit klatek (60 przy działaniu, 30 w spokoju), logika, zapis co 30 s, Akademia co 5 s, rysowanie, HUD
// i panel co 0,2 s.
function frame(time) {
  const rafDelta = lastRaf ? (time - lastRaf) / 1000 : 0;
  lastRaf = time;
  const target = busy() ? quality.fps() : Math.min(30, quality.fps());
  if (limiter.rate() !== target) limiter.setRate(target);
  if (lastFrame && !limiter.tick(rafDelta)) {
    requestAnimationFrame(frame);
    return;
  }
  const dt = lastFrame ? Math.min(0.25, (time - lastFrame) / 1000) : 0;
  lastFrame = time;
  quality.sample(dt, target);
  meter.frame();
  if (ready && !testHold) {
    garden.update(dt);
    handleEvents();
    saveTimer += dt;
    if (saveTimer >= SAVE_EVERY) {
      saveTimer = 0;
      save();
    }
    progressTimer += dt;
    if (progressTimer >= PROGRESS_EVERY) {
      progressTimer = 0;
      reportProgress();
    }
  }
  harvestTimer += dt;
  if (harvestGain > 0 && harvestTimer >= 0.4) {
    const size = renderer.size();
    renderer.popup(
      `+${formatNumber(harvestGain)}`,
      size.width * (0.3 + Math.random() * 0.4),
      size.height * 0.55,
      COLORS.zloto,
      16,
    );
    harvestGain = 0;
    harvestTimer = 0;
  }
  happyTime = Math.max(0, happyTime - dt);
  animator.set(happyTime > 0 ? "radosc" : "stoi");
  animator.update(dt);
  renderer.draw({ state: garden.state, now: now(), time: time / 1000, dt, animator, cosmetic: cosmetic() });
  updateShelfButtons();
  hudTimer += dt;
  if (hudTimer >= 0.2 || !dt) {
    hudTimer = 0;
    updateHud();
    // W trakcie przesuwania półki panel czeka (pierwszeństwo dla płynnego ruchu — W3).
    if (dragId === null) panel.render(garden.state, now());
    tutorial?.update(garden.state);
  }
  requestAnimationFrame(frame);
}

// Nowy rozmiar płótna; atlas przebudowany tylko, gdy potrzeba większej ostrości.
function resize() {
  renderer.resize();
  const size = renderer.size();
  const owl = Math.min(size.height * 0.36, size.width * 0.32, 96 * gardenUnit(size.width, size.height));
  // Atlas w ostrości płótna; przy obniżeniu ostrości (automat płynności) zostaje dotychczasowy — przebudowa atlasu
  // to długa praca (chwilowe „szarpnięcie”), a większy atlas rysuje się tak samo dobrze.
  const needed = Math.max(64, owl / 1.15) * size.ratio;
  if (!atlas.ready() || needed > atlas.pixelsPerUnit() * 1.15) atlas.ensure(needed).catch(() => {});
}

window.addEventListener("resize", resize);

// Powrót z tła: postęp za czas nieobecności (jak offline); zejście do tła — zapis od razu.
document.addEventListener("visibilitychange", () => {
  if (!ready) return;
  if (document.hidden) {
    hiddenAt = now();
    save({ flush: true });
    return;
  }
  if (!hiddenAt) return;
  const seconds = (now() - hiddenAt) / 1000;
  hiddenAt = 0;
  lastFrame = 0;
  lastRaf = 0;
  limiter.reset();
  const offline = garden.applyOffline(seconds);
  garden.takeEvents();
  if (offline.leaves > 0) welcome({ offline });
});
window.addEventListener("pagehide", () => save({ flush: true }));

// ---------- Start ----------

// Start: wczytanie zapisu (pole `preview` albo `state`), postęp offline, kontrakty dnia, powitanie i samouczek.
async function start() {
  await cloud?.ready;
  await cloud?.loadGame?.(GAME_ID);
  const doc = cloud?.game?.(GAME_ID) || {};
  let raw = null;
  if (typeof doc[PREVIEW_FIELD] === "string") {
    try {
      raw = JSON.parse(doc[PREVIEW_FIELD]);
    } catch {
      raw = null;
    }
  }
  const fromPreview = Boolean(raw);
  if (!raw) raw = (await cloud?.loadGameState?.(GAME_ID)) ?? null;
  const { state, report } = loadState(raw, now());
  garden = createGarden({ state, now });
  // Półka zaczyna od końca linii — najnowsze rośliny (dalsze rozdziały); starsze są po przesunięciu w lewo.
  shelf.toEnd();
  // Czas nieobecności: od ostatniego zapisu dokumentu (znacznik serwera `updatedAt`), inaczej z zapisu stanu.
  const last = Number(doc.updatedAt) || Number(state.savedAt) || now();
  const offline = garden.applyOffline((now() - last) / 1000);
  garden.takeEvents();
  ready = true;
  ensureDaily(garden.state, now());
  if (fromPreview) {
    // Zapis z czasu podglądu staje się stanem gry; pole `preview` znika (ten sam zapis do bazy).
    cloud.updateGame(GAME_ID, (gameDoc) => {
      delete gameDoc[PREVIEW_FIELD];
    });
  }
  if (report || fromPreview) save({ immediate: true });
  progress.emit(EVENTS.VISIT, { gameId: GAME_ID });
  reportProgress();
  welcome({ offline, report });
  // Menu („Powtórz samouczki we wszystkich grach”) ustawia w dokumencie gry `tutorialDone: false`.
  if (doc.tutorialDone === false) garden.state.tutorialDone = false;
  if (!garden.state.tutorialDone) startTutorial();
  countGoats();
  updateHud();
  panel.render(garden.state, now());
}

resize();
requestAnimationFrame(frame);

// Dźwięk: manifest, ustawienia głośności z profilu, odblokowanie pierwszym dotknięciem (wymóg przeglądarek);
// muzyka ogrodu gra od odblokowania (w Zatoce — pieśń humbaka).
fetch(new URL("audio.json", AUDIO_BASE))
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`audio.json: ${response.status}`))))
  .then((manifest) => {
    audio = createAudio({ manifest, baseUrl: AUDIO_BASE, preloadOnUnlock: GAME_SOUNDS });
    connectAudioSettings(audio, cloud);
    audio.bindUnlock(window, { ignore: (event) => Boolean(event.target?.closest?.("a[href]")) });
    playMusic(garden.state.bay ? BAY_MUSIC : GARDEN_MUSIC);
  })
  .catch((error) => console.warn("SowieOgrody: bez dźwięku", error));
start().catch((error) => console.warn("SowieOgrody: start", error));

// Dostęp dla testów e2e (logika i stan bez czekania na klatki).
window.SowieOgrody = Object.freeze({
  ready: () => ready,
  atlasReady: () => atlas.ready(),
  state: () => JSON.parse(JSON.stringify(garden.state)),
  production: () => production(garden.state, now()).lps,
  tap: (count = 1) => {
    for (let index = 0; index < count; index += 1) garden.tap();
    handleEvents();
  },
  give: (leaves) => {
    garden.state.leaves += leaves;
    garden.state.runLeaves += leaves;
    garden.state.lifetimeLeaves += leaves;
  },
  // Testy: liczba sztuk gatunków od razu, bez cen i rozdziałów (np. wszystkie 63 gatunki na półce).
  setPlants: (plants) => {
    Object.assign(garden.state.plants, plants);
  },
  // Półka (uwaga z 2026-11-11): przesunięcie, granice, strzałki i miejsca roślin (piksele CSS) — liczone teraz,
  // z bieżącego stanu i przesunięcia (nie z ostatniej klatki).
  shelf: () => {
    const size = renderer.size();
    const layout = shelfLayout(garden.state, size.width / unit());
    const { y, places } = placeShelf(layout, shelf.offset(), { ...size, unit: unit() });
    const spots = places.map(({ entry, x, scale, visible }) => [entry.id, { x, y, scale, visible }]);
    return { ...shelf.info(), unit: unit(), spots: Object.fromEntries(spots) };
  },
  // Testy: półka od razu w położeniu docelowym — prośby (nowa roślina, ciężarówka, koniec linii), dojazd strzałką
  // i rozpęd bez czekania na klatki (WebKit w CI rysuje je nierówno); strzałki odświeżone od razu.
  settleShelf: () => {
    const size = renderer.size();
    shelf.sync(shelfLayout(garden.state, size.width / unit()));
    for (let step = 0; step < 100 && shelf.info().moving; step += 1) shelf.update(0.25);
    updateShelfButtons();
  },
  buy: (id, amount = 1) => {
    const result = garden.buyPlant(id, amount);
    handleEvents();
    return result;
  },
  upgrade: (id) => {
    const result = garden.buyUpgrade(id);
    handleEvents();
    return result;
  },
  advance: (seconds) => {
    for (let index = Math.round(seconds * 10); index > 0; index -= 1) garden.update(0.1);
    handleEvents();
  },
  offline: (seconds) => {
    const result = garden.applyOffline(seconds);
    garden.takeEvents();
    welcome({ offline: result });
    return result;
  },
  goals: () => garden.goals(),
  tab: (id) => panel.setTab(id),
  plants: () => PLANTS.map((plant) => plant.id),
  save: () => save({ flush: true }),
  // Zdarzenia (E7c2): stan, wywołanie od razu, pełny Plusk-o-metr, miejsca do stuknięcia na płótnie.
  events: () => {
    const state = garden.state;
    return JSON.parse(
      JSON.stringify({
        phone: state.phone,
        truck: state.truck,
        blocked: state.blocked,
        goat: state.goat,
        bay: state.bay,
        splash: state.splash,
        timers: state.timers,
        effects: state.effects,
      }),
    );
  },
  trigger: (type, option) => {
    const done = garden.trigger(type, option);
    handleEvents();
    updateHud();
    return done;
  },
  fillSplash: () => {
    garden.state.splash = 1;
    updateHud();
  },
  hit: (name) => renderer.hits()[name] ?? null,
  // Wskazówka Sowiego Eventu: czy następna złota kózka niesie lupę.
  clue: () => clueWaits,
  music: () => audio?.currentMusic?.() ?? null,
  scene: () => sceneId(garden.state),
  tutorial: () => tutorial?.progress() ?? null,
  contracts: () => dailyContracts(garden.state, now()),
  // Testy: wstrzymanie logiki w klatkach (np. liście Zatoki stoją w miejscu do stuknięcia); `advance` działa dalej.
  hold: (on = true) => {
    testHold = Boolean(on);
  },
  // Płynność (Analiza 6): liczniki pracy rysowania, automat (poziom, tryb, ostrość płótna, limit klatek).
  renderStats: () => renderer.stats(),
  quality: () => ({
    level: quality.level(),
    mode: quality.mode(),
    dpr: renderer.size().ratio,
    canvasWidth: canvas.width,
    fps: limiter.rate(),
    busy: busy(),
    slowBanner: slowBanner.visible(),
  }),
  setQualityLevel: (level) => quality.setAutoLevel(level),
  // Testy: `seconds` sekund klatek po 30 kl./s (przy celu 60) podanych automatowi — jak bardzo wolny telefon.
  simulateSlow: (seconds = 6) => {
    for (let index = 0; index < seconds * 30; index += 1) quality.sample(1 / 30, 60);
    return slowBanner.visible();
  },
});
