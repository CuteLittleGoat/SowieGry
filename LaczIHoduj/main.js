// Łącz i Hoduj — strona gry „szklarnia” (od E8e zamiast dawnej Sowiej Szklarni): wczytanie i zapis stanu (pole `state`
// dokumentu `sowiegry_gry/szklarnia`, saveVersion 2; zapis z czasu podglądu — pole `preview` — przenoszony), pętla, przeciąganie roślin z uniesieniem nad palec,
// zaznaczanie stuknięciem (bez przeciągania), Sowia doniczka, kompostownik, hybrydy, nowe łańcuchy w doniczce,
// zamówienia sąsiadek (oddanie stuknięciem karty albo przeciągnięciem rośliny na kartę), okno odnawiania pomieszczeń
// szklarni (stuknięcie portfela), przeszkody Pracu i Amic (stuknięcie przeszkody), kózki-wzmacniacze (stuknięcie albo
// przeciągnięcie), Basen Humbaka (runda bonusowa na osobnej planszy), pakiet startowy z dawnej Szklarni, samouczek
// pierwszego wejścia (z powtórzeniem), „Jak grać?”, klawiatura na komputerze, komunikaty i haki testowe.
import { connectAudioSettings, createAudio } from "../shared/engine/audio.js";
import { createPerfMeter } from "../shared/engine/perf-meter.js";
import { createFrameLimiter, createQuality } from "../shared/engine/quality.js";
import { createSlowBanner } from "../shared/engine/shell.js";
import { EVENTS, progress } from "../shared/meta/progress.js";
import { guideFor } from "../shared/meta/guides-data.js";
import { createToasts, openModal, renderGuide, worldIcon } from "../shared/ui/index.js";
import { COLORS } from "../shared/world/tokens.js";
import { createTropy } from "../SowieEventy/silnik/gra.js";
import { canGrow, canMerge, hybridOf, isGoat, itemName } from "./board.js";
import {
  BOARD,
  CHAINS,
  COMPOST_LEAVES,
  GAME_ID,
  GAME_SOUNDS,
  GOATS,
  GREENHOUSE_MUSIC,
  KRAM,
  OBSTACLES,
  POOL,
  POOL_MUSIC,
  POT,
  PREVIEW_FIELD,
  ROOMS,
  SAVE_VERSION,
} from "./config.js";
import { createGame, defaultState, hasPerk, loadState, neighborOf, potChains, renovation } from "./game.js";
import { createPool } from "./pool.js";
import { createTutorial } from "./tutorial.js";
import { laczIcon } from "./icons.js";
import { createBoardRenderer, drawOrderCard, LIFT } from "./render.js";

// Zapis: co 20 s gry, po połączeniu po 2 s, przy zejściu do tła od razu.
const SAVE_EVERY = 20;
// Metryki dla Sowiej Akademii (misje dnia i tygodnia, zdjęcia Galerii) — co 5 s gry.
const PROGRESS_EVERY = 5;
// Przeciąganie zaczyna się po przesunięciu palca o tyle pikseli (krótsze — stuknięcie).
const DRAG_START = 8;

const cloud = window.SowieCloud;
const AUDIO_BASE = new URL("../assets/audio/", import.meta.url).href;
const root = document.querySelector("[data-lacz]");
const canvas = root.querySelector("[data-canvas]");
const leavesNode = root.querySelector("[data-leaves]");
const hintNode = root.querySelector("[data-hint]");
const potButton = root.querySelector("[data-pot]");
const chargesNode = root.querySelector("[data-charges]");
const compostButton = root.querySelector("[data-compost]");
const starsNode = root.querySelector("[data-stars]");
const roomsButton = root.querySelector("[data-rooms]");
const poolButton = root.querySelector("[data-pool]");
const tutorialNode = root.querySelector("[data-tutorial]");

// Rysowane ikonki w portfelu i na przyciskach (zadanie 6.12, część I3 — zamiast emoji): liść, gwiazdka, humbak,
// Sowia doniczka, kompost.
for (const node of root.querySelectorAll("[data-lacz-icon]")) {
  node.innerHTML = laczIcon(node.dataset.laczIcon, { inline: true });
}

/** „1 gwiazdka”, „3 gwiazdki”, „12 gwiazdek” (polska odmiana; w napisach zamiast emoji gwiazdki od 6.12 I3). */
function starsText(count) {
  const ones = count % 10;
  const tens = count % 100;
  const form = count === 1 ? "gwiazdka" : ones >= 2 && ones <= 4 && (tens < 12 || tens > 14) ? "gwiazdki" : "gwiazdek";
  return `${count.toLocaleString("pl-PL")} ${form}`;
}
const GUIDE_ID = GAME_ID; // instrukcja „szklarnia” w shared/meta/guides-data.js
const orderButtons = [...root.querySelectorAll("[data-order]")];
// Ostatnio narysowana karta zamówienia (zamówienie i rozmiar) — rysujemy tylko po zmianie.
const drawnOrders = orderButtons.map(() => "");

// Płynność (Analiza 6, W1 i W4): automat ostrości, rysowanie najwyżej 60 razy na sekundę (ekrany 120 Hz), a gdy plansza
// stoi — 30; licznik `?perf=1`.
const quality = createQuality();
const limiter = createFrameLimiter(quality.fps());
const renderer = createBoardRenderer({
  canvas,
  cols: BOARD.cols,
  rows: BOARD.rows,
  getDpr: () => quality.dpr(window.devicePixelRatio || 1),
  particleScale: () => quality.particleScale(),
});
const meter = createPerfMeter({ quality, canvas });
quality.onChange(() => fitBoard());
// Propozycja „Oszczędzania baterii” (Analiza 6, W6) — jak w grach zręcznościowych, ale dopiero gdy automat zszedł już
// najniżej (albo wybrano „Zawsze ostro”) i gra dalej nie nadąża (< 45 kl./s przez 5 s); raz, do zmiany trybu.
const slowBanner = createSlowBanner({ stage: root, page: true, onEnable: () => quality.setMode("saver") });
quality.onStruggle(() => {
  if (quality.mode() !== "saver") slowBanner.show();
});
// Ostatni dotyk albo klawisz (ms, performance.now) — przez 1,5 s po nim pełne 60 klatek/s.
let lastInteraction = 0;
const IDLE_AFTER_MS = 1500;
const toasts = createToasts({ root, isInGame: () => true });
// Komunikaty Sowiej Akademii i Galerii Sów (wołają toast({ title, detail, reward })).
window.SowieNotifications ||= {
  toast({ title = "", detail = "", reward = "" } = {}) {
    toasts.show([title, detail, reward].filter(Boolean).join(" · "), { kind: "reward", duration: 3200 });
  },
};

let game = createGame({ state: defaultState() });
let ready = false;
// Sowie Eventy (Analizy 15 i 18): po kilku oddanych zamówieniach karty zamówień mają znaczek eventu (lupa, koperta),
// a następne oddane daje wskazówkę albo doręcza list. Bez eventu nic nie robi.
const tropy = createTropy({ gameId: GAME_ID, cloud, toasts, play: (name) => play(name) });
let clueWaits = false;
let selected = -1;
let press = null;
let lastFrame = 0;
let saveTimer = 0;
let progressTimer = 0;
let hudTimer = 0;
// Testy e2e: logika wstrzymana w klatkach (hak `hold`).
let testHold = false;
// Silnik dźwięku (po wczytaniu audio.json) — efekty i motyw szklarni (uwaga właściciela L1).
let audio = null;
// Otwarte okno pomieszczeń (odświeżane po każdym etapie odnowy) albo null.
let roomsModal = null;
// Runda w Basenie Humbaka (createPool) albo null — wtedy przeciąganie i doniczka działają na planszy basenu.
let pool = null;

// Samouczek (createTutorial) albo null; pominięty — bez gratulacji na końcu.
let tutorial = null;
let tutorialSkipped = false;

// Plansza, na której się teraz gra (szklarnia albo basen).
const active = () => (pool ? pool.board : game.board);

// Efekt dźwiękowy; zwraca uchwyt głosu albo null — dźwięk nigdy nie przerywa gry.
function play(name, options) {
  try {
    return audio?.play(name, options) || null;
  } catch {
    return null;
  }
}

// ---------- Zapis ----------

// Zapis stanu gry (saveGameState, wersja SAVE_VERSION) z podsumowaniem do profilu; `flush` — wysłanie od razu
// (zamknięcie strony).
function save({ immediate = false, flush = false } = {}) {
  if (!ready || !cloud?.saveGameState) return;
  const { state } = game;
  state.savedAt = Date.now();
  // Podsumowanie do profilu (menu: karta i okno „Rekordy”): odnowione pomieszczenia, hybrydy, zamówienia, rekord basenu.
  const summary = {
    rooms: renovation(state.renovation).finished.length,
    hybrids: state.stats.hybrids,
    orders: state.stats.orders,
    poolBest: state.poolBest,
    // Od Sowiej Dziupli (D1): liczba połączeń — łańcuchy odblokowane w doniczce to roślinki na półce Dziupli.
    merges: state.stats.merges,
  };
  cloud.saveGameState(GAME_ID, state, { immediate, saveVersion: SAVE_VERSION, summary });
  if (flush) cloud.flush?.();
}

// ---------- Sowia Akademia ----------

// Most SowieProgress → SowieAcademy (te same metryki co dawna Szklarnia: pomieszczenia — tu odnowione, rośliny — tu
// rośliny na półkach, kozy — tu użyte kózki, hybrydy); Akademia zapisuje tylko zmienione wartości.
function reportProgress() {
  const { state } = game;
  progress.emit(EVENTS.IDLE, {
    gameId: GAME_ID,
    rooms: renovation(state.renovation).finished.length,
    plants: state.cells.filter((item) => item?.chain).length,
    goats: state.stats.goats,
    hybrids: state.stats.hybrids,
    best: state.stats.best,
  });
}

// ---------- Interfejs ----------

// Napis pod planszą (zmieniany tylko, gdy tekst inny).
function hint(text) {
  if (hintNode.textContent !== text) hintNode.textContent = text;
}

// Podpowiedź ucięta po dwóch wierszach (bardzo długie nazwy) — stuknięcie pokazuje cały tekst w komunikacie (uwaga L4).
const hintClipped = () => hintNode.scrollHeight > hintNode.clientHeight + 1;
hintNode.addEventListener("click", () => {
  if (hintClipped()) toasts.show(hintNode.textContent, { kind: "info", key: "podpowiedz", priority: 2 });
});

// Zamówienie słowami: „2 × Kiełek” albo „Monpilea Przytulna”.
const orderText = (order) => `${order.count > 1 ? `${order.count} × ` : ""}${itemName(order)}`;

/** Karty zamówień: rysunek (po zmianie zamówienia albo rozmiaru), liczba sztuk, gotowość i opis dla czytnika. */
function updateOrders() {
  orderButtons.forEach((button, slot) => {
    const order = game.state.orders[slot];
    const neighbor = neighborOf(order?.neighbor) || { name: "Sąsiadka", color: COLORS.monstera };
    const canvasNode = button.querySelector("canvas");
    const key = `${JSON.stringify(order)}|${button.clientWidth}x${button.clientHeight}`;
    if (drawnOrders[slot] !== key) {
      drawnOrders[slot] = key;
      button.style.setProperty("--sasiadka", neighbor.color);
      drawOrderCard(canvasNode, order, neighbor.color);
      button.querySelector("[data-order-count]").textContent = order?.count > 1 ? `×${order.count}` : "";
    }
    const clue = clueWaits && Boolean(order);
    let clueNode = button.querySelector(".lacz-order-clue");
    if (clue && !clueNode) {
      clueNode = document.createElement("span");
      clueNode.className = "lacz-order-clue";
      clueNode.innerHTML = tropy.rysunek();
      button.append(clueNode);
    } else if (!clue) clueNode?.remove();
    const ready = Boolean(order && game.orderCells(slot));
    button.classList.toggle("is-ready", ready);
    const chain = CHAINS[order?.chain];
    const detail = chain?.hybrid ? "hybryda" : `${chain?.name || ""}, poziom ${order?.level}`;
    button.setAttribute(
      "aria-label",
      order
        ? `${neighbor.name} prosi: ${orderText(order)} (${detail}) — ${ready ? "stuknij, żeby oddać" : "jeszcze brak na półkach"}${clue ? `. ${tropy.napisy()?.opis}` : ""}`
        : neighbor.name,
    );
  });
}

// Licznik śledztwa: oddane zamówienia; `clueWaits` — czy lupa ma być na kartach.
function countOrders() {
  if (!ready) return;
  tropy.licznik(game.state.stats.orders);
  clueWaits = tropy.czeka();
  updateOrders();
}
tropy.onZmiana(countOrders);

// Górny pasek i przyciski: Basen Humbaka (czas, punkty, mnożnik), liście, gwiazdki, ładunki doniczki, kropka gotowej
// odnowy, zamówienia, samouczek.
function updateHud() {
  const { state } = game;
  poolButton.hidden = !(ready && state.poolReady && !pool);
  if (pool) {
    const { time, score, combo } = pool.state;
    hint(
      `Basen Humbaka: ${Math.ceil(time)} s · ${score} pkt${combo > 1 ? ` · ×${combo.toLocaleString("pl-PL")}` : ""}`,
    );
  }
  leavesNode.textContent = state.leaves.toLocaleString("pl-PL");
  starsNode.textContent = state.stars.toLocaleString("pl-PL");
  const max = game.potMax();
  chargesNode.textContent = pool ? "∞" : `${Math.floor(state.pot.charges)}/${max}`;
  potButton.setAttribute(
    "aria-label",
    `Sowia doniczka — nasionko na wolne pole, ładunki ${Math.floor(state.pot.charges)} z ${max}`,
  );
  // Portfel: opis i kropka, gdy starczy gwiazdek na kolejny etap odnowy.
  const { room } = renovation(state.renovation);
  roomsButton.classList.toggle("is-ready", Boolean(room && state.stars >= room.cost));
  roomsButton.setAttribute(
    "aria-label",
    `Pomieszczenia szklarni — ${state.stars} gwiazdek odnowy, ${state.leaves.toLocaleString("pl-PL")} liści`,
  );
  updateOrders();
  tutorial?.update(state);
}

// Zdarzenia gry (i Basenu) → dźwięki, „pyknięcia”, napisy, komunikaty, okna nagród, SowieProgress i zapis.
function handleEvents() {
  if (pool) handlePoolEvents();
  for (const event of game.takeEvents()) {
    switch (event.type) {
      case "spawn":
        renderer.pop(event.index);
        play("lisc", { pitch: 1.25, volume: 0.6 });
        break;
      case "move":
      case "swap":
        play("ladowanie", { volume: 0.55 });
        break;
      case "merge": {
        renderer.pop(event.to);
        const center = renderer.cellCenter(event.to);
        if (event.leaves) renderer.popup(`+${event.leaves}`, center.x, center.y - 10, COLORS.bialy, 18);
        hint(`${itemName(event.item)}!`);
        // Połączenie: wyższy ton na wyższym poziomie; złota (krzyżowanie) i szczyt łańcucha (tęczowa) — fanfara.
        play("polaczenie", { pitch: 0.9 + Math.min(event.item.level, 5) * 0.1 });
        if (event.top || event.golden) play("rekord", { volume: 0.8 });
        if (event.golden) {
          toasts.show(
            `${itemName(event.item)}! Skrzyżuj ją z inną złotą rośliną albo połącz z taką samą w diamentową`,
            { kind: "reward", key: "zlota", priority: 2 },
          );
        } else if (event.top) {
          toasts.show(
            `${itemName(event.item)}! Szczyt łańcucha — oddaj ją sąsiadce albo skompostuj za ${COMPOST_LEAVES[event.item.level]} liści`,
            { kind: "reward", key: "szczyt", priority: 2 },
          );
        }
        save({ immediate: true });
        break;
      }
      case "hybrid": {
        renderer.pop(event.to);
        const center = renderer.cellCenter(event.to);
        renderer.popup(`+${event.leaves}`, center.x, center.y - 10, COLORS.zloto, 20);
        hint(`Hybryda: ${itemName(event.item)}!`);
        play("polaczenie", { pitch: 1.5 });
        play("rekord", { volume: 0.9 });
        toasts.show(`Nowa hybryda: ${itemName(event.item)}! +${event.leaves} liści`, {
          kind: "reward",
          key: "hybryda",
          priority: 2,
        });
        save({ immediate: true });
        break;
      }
      case "order": {
        const neighbor = neighborOf(event.order.neighbor);
        if (event.cells.includes(selected)) selected = -1;
        hint(`${neighbor?.name || "Sąsiadka"} dziękuje! +${event.leaves} liści, +${starsText(event.stars)}`);
        toasts.show(
          `${neighbor?.name || "Sąsiadka"} dziękuje za ${orderText(event.order)}! +${event.leaves} liści · +${starsText(event.stars)}`,
          {
            kind: "reward",
            key: "zamowienie",
          },
        );
        play("rekord", { pitch: 1.2, volume: 0.7 });
        orderButtons[event.slot]?.animate?.(
          [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }],
          { duration: 350 },
        );
        save({ immediate: true });
        tropy.podnies();
        countOrders();
        break;
      }
      case "orderMissing": {
        const neighbor = neighborOf(event.order.neighbor);
        hint(`${neighbor?.name || "Sąsiadka"} prosi: ${orderText(event.order)}`);
        play("klik", { pitch: 0.6, volume: 0.5 });
        break;
      }
      case "renovate": {
        const room = ROOMS.find((entry) => entry.id === event.room);
        hint(`${room.name}: ${event.name} ✓`);
        play("ladowanie", { pitch: 1.2, volume: 0.7 });
        if (event.roomDone) {
          play("rekord", { volume: 0.8 });
          toasts.show(`Odnowione pomieszczenie: ${room.name}! ${room.perk}`, {
            kind: "reward",
            key: "pomieszczenie",
            priority: 2,
          });
        }
        save({ immediate: true });
        break;
      }
      case "renovateMissing":
        play("klik", { pitch: 0.6, volume: 0.5 });
        toasts.show(`Brakuje gwiazdek: ${event.need} — oddawaj zamówienia sąsiadek`, {
          kind: "info",
          key: "gwiazdki",
        });
        break;
      case "phone":
        renderer.pop(event.index);
        play("dzwonek", { volume: 0.7 });
        hint("Pracu Pracu zostawił telefon na półce!");
        toasts.show("Telefon Pracu co 10 ruchów dzwoni i przykleja karteczkę — połącz rośliny obok niego 2 razy", {
          kind: "warn",
          key: "pracu-telefon",
          priority: 2,
        });
        save({ immediate: true });
        break;
      case "note":
        if (event.index === selected) selected = -1;
        renderer.pop(event.index);
        play("dzwonek", { volume: 0.6 });
        play("trafienie-pracu", { volume: 0.5 });
        hint("Dryń! Karteczka Pracu na półce — połącz rośliny obok albo stuknij ją 3 razy");
        break;
      case "noteTap":
        play("klik", { pitch: 1.3, volume: 0.6 });
        hint(`Odklejasz karteczkę… jeszcze ${event.left} ${event.left === 1 ? "stuknięcie" : "stuknięcia"}`);
        break;
      case "noteGone":
        renderer.pop(event.index);
        play("klik", { pitch: 1.6, volume: 0.7 });
        hint("Karteczka odklejona!");
        save({ immediate: true });
        break;
      case "blockHit":
        renderer.pop(event.index);
        play(event.block === "phone" ? "trafienie-pracu" : "trafienie-amic", { volume: 0.7 });
        hint(
          event.block === "phone"
            ? `Telefon Pracu: jeszcze ${event.left} połączenie obok`
            : `Skrzynia Amic: jeszcze ${event.left} połączenie obok`,
        );
        break;
      case "phoneGone":
        play("rekord", { volume: 0.7 });
        hint("Telefon Pracu wyłączony — cisza w szklarni!");
        toasts.show("Telefon Pracu wyłączony!", { kind: "reward", key: "pracu-koniec" });
        save({ immediate: true });
        break;
      case "crate":
        renderer.pop(event.index);
        play("trafienie-amic", { volume: 0.7 });
        hint("Amic postawił skrzynię na półce!");
        toasts.show("Skrzynia Amic — połącz rośliny obok niej 2 razy, a się otworzy (w środku nagroda)", {
          kind: "info",
          key: "amic-skrzynia",
        });
        save({ immediate: true });
        break;
      case "crateOpen": {
        const center = renderer.cellCenter(event.index);
        renderer.popup(`+${event.leaves}`, center.x, center.y - 10, COLORS.zloto, 20);
        renderer.pop(event.index);
        play("zakup", { volume: 0.8 });
        play("koza-meee", { volume: 0.6 });
        hint(
          `Skrzynia otwarta! W środku ${GOATS[event.goat].name}. +${event.leaves} liści, +${starsText(event.stars)}`,
        );
        save({ immediate: true });
        break;
      }
      case "blockInfo":
        play("klik", { pitch: 0.8, volume: 0.5 });
        hint(
          event.block === "phone"
            ? "Telefon Pracu — połącz rośliny obok niego, żeby go wyłączyć"
            : "Skrzynia Amic — połącz rośliny obok niej, żeby ją otworzyć",
        );
        break;
      case "goat": {
        const info = GOATS[event.goat];
        renderer.pop(event.index);
        play("koza-meee", { volume: 0.8 });
        const neighbor = neighborOf(event.from);
        toasts.show(`${neighbor?.name || "Sąsiadka"} przysyła kózkę! ${info.name} ${info.text}`, {
          kind: "reward",
          key: "kozka",
          priority: 2,
        });
        hint(`${info.name} na półce — ${info.use === "tap" ? "stuknij ją" : "przeciągnij ją"}`);
        save({ immediate: true });
        break;
      }
      case "goatUsed": {
        const info = GOATS[event.goat];
        play("powerup-start", { volume: 0.7 });
        play("koza-meee", { volume: 0.5, pitch: 1.2 });
        const done = {
          skoczek: `połączyła pary roślin (${event.count})`,
          zjadaczka: `zjadła karteczki Pracu (${event.count})`,
          dzoker: "pomogła roślinie urosnąć",
          sprezynka: `podniosła rośliny wokół (${event.count})`,
          taran: "rozbiła przeszkodę!",
        }[event.goat];
        hint(`${info.name} ${done}`);
        save({ immediate: true });
        break;
      }
      case "goatIdle":
        play("klik", { pitch: 0.6, volume: 0.5 });
        hint(
          {
            skoczek: "Kózka Skoczek czeka — potrzebne są 2 takie same rośliny",
            zjadaczka: "Kózka Zjadaczka czeka — w jej rzędzie i kolumnie nie ma karteczek",
            sprezynka: "Kózka Sprężynka czeka — obok nie ma roślin, które mogą urosnąć",
          }[event.goat],
        );
        break;
      case "goatHint":
        play("klik", { pitch: 1.2, volume: 0.6 });
        hint(
          event.goat === "taran"
            ? "Kózka Taran: przeciągnij ją na kanister, skrzynię, telefon albo karteczkę"
            : "Kózka Dżoker: przeciągnij ją na roślinę (albo roślinę na nią) — roślina urośnie",
        );
        break;
      case "grow":
        renderer.pop(event.index);
        break;
      case "canister":
        renderer.pop(event.index);
        play("trafienie-amic", { volume: 0.8 });
        hint("Amic postawił kanister na półce!");
        toasts.show(
          "Kanister Amic stoi na stałe — usunie go tylko Kózka Taran (dostaniesz ją w zamówieniach i skrzyniach)",
          {
            kind: "warn",
            key: "amic-kanister",
            priority: 2,
          },
        );
        save({ immediate: true });
        break;
      case "canisterGone":
        renderer.pop(event.index);
        play("rekord", { volume: 0.7 });
        break;
      case "poolReady":
        play("humbak-piesn", { volume: 0.6 });
        toasts.show("Humbak zaprasza do Basenu Humbaka! Stuknij „Basen Humbaka” nad półkami", {
          kind: "reward",
          key: "basen-zaproszenie",
          priority: 2,
        });
        break;
      case "poolDone":
        if (event.record) play("rekord", { volume: 0.8 });
        for (const { index } of event.goats) renderer.pop(index);
        showPoolResult(event);
        save({ immediate: true });
        break;
      case "starter": {
        const done = event.rooms
          ? ` Odnowione pomieszczenia: ${ROOMS.slice(0, event.rooms)
              .map((room) => room.name)
              .join(", ")}.`
          : "";
        toasts.show(
          `Pakiet startowy z dawnej Szklarni: +${event.leaves} liści${event.stars ? `, +${starsText(event.stars)}` : ""}${event.goats ? ", Kózka Dżoker" : ""}.${done}`,
          { kind: "reward", key: "pakiet", priority: 3 },
        );
        save({ immediate: true });
        break;
      }
      case "unlock":
        toasts.show(`Nowa roślina w Sowiej doniczce: ${event.name}!`, {
          kind: "reward",
          key: "nowa-roslina",
          priority: 2,
        });
        break;
      case "compost": {
        const center = renderer.cellCenter(event.index);
        renderer.popup(`+${event.leaves}`, center.x, center.y - 10, COLORS.monsteraJasna, 18);
        // Pasieka (P5.3): kompost złotej rośliny i wyższej daje też gwiazdkę.
        if (event.stars) renderer.popup(`+${event.stars}`, center.x, center.y - 32, COLORS.zloto, 18, "star");
        hint(
          `Kompost: ${itemName(event.item)} → +${event.leaves} liści${event.stars ? ` i +${starsText(event.stars)}` : ""}`,
        );
        play("slizg", { pitch: 0.8, volume: 0.7 });
        save({ immediate: true });
        break;
      }
      // Kram ogrodnika (P5.4).
      case "kram": {
        const offer = KRAM.find((entry) => entry.id === event.id);
        play("zakup", { volume: 0.8 });
        if (event.index >= 0) renderer.pop(event.index);
        toasts.show(`Kram ogrodnika: ${offer?.name || ""}${event.goat ? " czeka na wolnej półce" : ""}!`, {
          kind: "reward",
          key: `kram-${event.id}`,
          priority: 2,
        });
        save({ immediate: true });
        break;
      }
      case "kramMissing":
        play("klik", { pitch: 0.6, volume: 0.5 });
        hint(`Brakuje ${event.need.toLocaleString("pl-PL")} liści — zbieraj je z połączeń, zamówień i kompostu`);
        break;
      case "kramFull":
        hint("Sowia doniczka jest już pełna");
        break;
      case "potEmpty":
        play("klik", { pitch: 0.6, volume: 0.5 });
        toasts.show("Doniczka się ładuje — nasionko co 3 sekundy", { kind: "info", key: "doniczka" });
        break;
      case "boardFull":
        play("klik", { pitch: 0.6, volume: 0.5 });
        toasts.show("Brak miejsca na półkach — połącz albo skompostuj roślinę", { kind: "warn", key: "pelno" });
        break;
      default:
        break;
    }
  }
}

// ---------- Samouczek i „Jak grać?” ----------

// Podpowiedź samouczka (krok, gest, tekst, przycisk „Dalej”); null ją chowa.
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

// Koniec samouczka: komunikat (gdy nie pominięty), tutorialDone w stanie gry i w dokumencie gry (prośba z menu
// spełniona).
function tutorialFinished() {
  tutorial = null;
  if (!tutorialSkipped) {
    play("rekord", { pitch: 1.2, volume: 0.6 });
    toasts.show("Świetnie! Szklarnia jest Twoja — miłego łączenia!", {
      kind: "success",
      key: "samouczek-koniec",
      priority: 3,
    });
  }
  if (!game.state.tutorialDone) {
    game.state.tutorialDone = true;
    save({ immediate: true });
  }
  // Prośba z menu („Powtórz samouczki we wszystkich grach” — `tutorialDone: false` w dokumencie gry) spełniona.
  if (cloud?.game?.(GAME_ID)?.tutorialDone === false) cloud.updateGame?.(GAME_ID, { tutorialDone: true });
}

// Samouczek od pierwszego kroku (pierwsza gra albo „Zagraj samouczek”).
function startTutorial() {
  tutorialSkipped = false;
  tutorial = createTutorial({ state: game.state, onStep: showTutorial, onDone: tutorialFinished });
}

tutorialNode.querySelector("[data-tutorial-next]").addEventListener("click", () => tutorial?.next(game.state));
tutorialNode.querySelector("[data-tutorial-skip]").addEventListener("click", () => {
  tutorialSkipped = true;
  tutorial?.skip();
});

// Okno „Jak grać” z instrukcją gry i przyciskiem, który uruchamia samouczek od nowa.
function openGuide() {
  openModal({
    title: `Jak grać — ${guideFor(GUIDE_ID).title}`,
    content: renderGuide(guideFor(GUIDE_ID)),
    className: "is-guide",
    actions: [
      {
        label: "Zagraj samouczek",
        onClick: (close) => {
          close();
          startTutorial();
        },
      },
      { label: "Zamknij", primary: true, onClick: (close) => close() },
    ],
  });
}

// ---------- Basen Humbaka ----------

// Zdarzenia Basenu Humbaka: nasionko, pełny basen, połączenie z punktami, plusk złotej rośliny, koniec rundy.
function handlePoolEvents() {
  for (const event of pool.takeEvents()) {
    switch (event.type) {
      case "spawn":
        renderer.pop(event.index);
        play("lisc", { pitch: 1.25, volume: 0.6 });
        break;
      case "full":
        play("klik", { pitch: 0.6, volume: 0.5 });
        toasts.show("Basen pełny — połącz rośliny!", { kind: "warn", key: "basen-pelny" });
        break;
      case "merge": {
        renderer.pop(event.to);
        const center = renderer.cellCenter(event.to);
        renderer.popup(`+${event.points}`, center.x, center.y - 10, COLORS.bialy, 18 + Math.round(event.combo * 2));
        play("polaczenie", { pitch: 0.9 + event.item.level * 0.1 });
        break;
      }
      case "splash": {
        const center = renderer.cellCenter(event.index);
        renderer.popup(`Plusk! +${event.points}`, center.x, center.y - 24, COLORS.zloto, 20);
        play("humbak-plusk", { volume: 0.8 });
        break;
      }
      case "end":
        endPool();
        return;
      default:
        break;
    }
  }
}

// Start Basenu Humbaka (gdy gotowy): osobna plansza, muzyka basenu, kompostownik wyłączony, komunikat z zasadami.
function startPool() {
  if (!ready || pool || !game.state.poolReady) return;
  pool = createPool({ merges: game.state.stats.merges });
  selected = -1;
  roomsModal?.close();
  root.classList.add("is-pool");
  compostButton.disabled = true;
  play("bonus-start", { volume: 0.8 });
  audio?.playMusic(POOL_MUSIC)?.catch?.(() => {});
  toasts.show(
    `Basen Humbaka! ${POOL.seconds} sekund: łącz rośliny, szybkie połączenia mnożą punkty, a złota roślina robi plusk`,
    { kind: "info", key: "basen" },
  );
  updateHud();
}

// Koniec rundy: powrót do szklarni i jej muzyki, nagroda (game.finishPool) i odświeżenie paska.
function endPool() {
  const { score } = pool.state;
  pool = null;
  selected = -1;
  root.classList.remove("is-pool");
  compostButton.disabled = false;
  audio?.playMusic(GREENHOUSE_MUSIC)?.catch?.(() => {});
  hint("Witaj z powrotem w szklarni!");
  game.finishPool(score);
  handleEvents();
  updateHud();
}

// Wynik rundy: okno z punktami, rekordem i nagrodą.
function showPoolResult(event) {
  const body = element("div", "lacz-rooms");
  body.append(
    element(
      "p",
      "lacz-rooms-stars",
      event.record
        ? `Wynik: ${event.score} pkt — nowy rekord!`
        : `Wynik: ${event.score} pkt (rekord: ${event.best} pkt)`,
    ),
    element(
      "p",
      "lacz-room-note",
      `Nagroda: kózki na półkach (${event.goats.length}), +${event.leaves} liści, +${starsText(event.stars)}`,
    ),
  );
  openModal({
    title: "Basen Humbaka",
    content: body,
    actions: [{ label: "Wracam do szklarni", primary: true, onClick: (close) => close() }],
  });
}

poolButton.addEventListener("click", startPool);

// ---------- Pomieszczenia szklarni ----------

// Nowy element DOM z klasą i tekstem (okna pomieszczeń, Kramu i wyników).
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Rysowana ikonka pomieszczenia albo towaru Kramu (`laczIcon`, od 6.12 I3 — dawniej emoji w tekście). */
function iconNode(name) {
  const node = element("span", "lacz-room-icon");
  node.innerHTML = laczIcon(name);
  return node;
}

/** Cena towaru Kramu: rysowany liść i liczba; kupiona ozdoba (`cost` = null) — „✓”. */
function priceNode(cost) {
  const node = element("span", "lacz-room-progress", cost === null ? "✓" : ` ${cost.toLocaleString("pl-PL")}`);
  if (cost !== null) node.insertAdjacentHTML("afterbegin", worldIcon("lisc", { inline: true }));
  return node;
}

/** Treść okna pomieszczeń: gwiazdki i lista pomieszczeń (odnowione, w toku z przyciskiem etapu, zamknięte). */
function roomsContent() {
  const { state } = game;
  const status = renovation(state.renovation);
  const list = element("div", "lacz-rooms");
  list.append(
    element(
      "p",
      "lacz-rooms-stars",
      status.room
        ? `Masz ${starsText(state.stars)} (za zamówienia sąsiadek). Odnawiaj pomieszczenia po kolei — każde daje ułatwienie.`
        : `Masz ${starsText(state.stars)}. Cała szklarnia odnowiona — brawo!`,
    ),
  );
  // Ogród na dachu (P5.3): wybór nasion w doniczce — losowo albo dowolna odblokowana roślina (także spoza okna).
  if (hasPerk(state, "roof")) {
    const field = element("label", "lacz-seed");
    field.append(element("span", "lacz-seed-label", "Nasiona w Sowiej doniczce"));
    const select = document.createElement("select");
    select.className = "lacz-seed-select";
    select.dataset.seed = "";
    select.append(new Option("Losowo", ""));
    for (const entry of potChains(state.stats.merges)) select.append(new Option(CHAINS[entry.chain].name, entry.chain));
    select.value = state.seedChoice || "";
    select.addEventListener("change", () => {
      state.seedChoice = select.value || null;
      hint(state.seedChoice ? `Doniczka daje teraz: ${CHAINS[state.seedChoice].name}` : "Doniczka losuje nasiona");
      save({ immediate: true });
    });
    field.append(select);
    list.append(field);
  }
  ROOMS.forEach((room, index) => {
    const done = index < status.index;
    const current = index === status.index;
    const card = element("article", "lacz-room");
    card.dataset.room = room.id;
    card.classList.toggle("is-done", done);
    card.classList.toggle("is-locked", index > status.index);
    const steps = done ? room.steps.length : current ? status.step : 0;
    card.append(
      iconNode(room.icon),
      element("strong", "lacz-room-name", room.name),
      element("span", "lacz-room-progress", `${steps}/${room.steps.length}`),
      element("p", "lacz-room-perk", done ? `✓ ${room.perk}` : `Po odnowieniu: ${room.perk}`),
    );
    if (current) {
      const button = element(
        "button",
        "sowie-ui-button is-primary",
        `Odnów: ${room.steps[status.step]} — ${starsText(room.cost)}`,
      );
      button.type = "button";
      button.dataset.renovate = "";
      button.disabled = state.stars < room.cost;
      button.addEventListener("click", () => {
        game.renovate();
        handleEvents();
        updateHud();
        refreshRooms();
      });
      card.append(button);
      if (state.stars < room.cost) {
        card.append(element("p", "lacz-room-note", `Potrzeba gwiazdek: ${room.cost} (masz ${state.stars}).`));
      }
    } else if (index > status.index) {
      const note = element("p", "lacz-room-note", ` Najpierw: ${ROOMS[index - 1].name}`);
      note.insertAdjacentHTML("afterbegin", worldIcon("klodka", { inline: true }));
      card.append(note);
    }
    list.append(card);
  });
  return list;
}

// Odświeża otwarte okno pomieszczeń (po odnowie) i ustawia fokus na pierwszy dostępny przycisk.
function refreshRooms() {
  if (!roomsModal) return;
  roomsModal.body.replaceChildren(roomsContent());
  roomsModal.body.querySelector("[data-renovate]:not([disabled])")?.focus({ preventScroll: true });
}

// ---------- Kram ogrodnika (P5.4) ----------

let kramModal = null;

/** Treść okna Kramu: daszek straganu i liście, oferty (cena, opis, „Kup”; kupiona ozdoba — ✓). */
function kramContent() {
  const { state } = game;
  const list = element("div", "lacz-rooms lacz-kram");
  const intro = element(
    "p",
    "lacz-rooms-stars",
    ` Masz ${state.leaves.toLocaleString("pl-PL")} liści z połączeń, zamówień i kompostu. Wydaj je tutaj.`,
  );
  // Rysowany daszek straganu (ikonka świata `kram`) przed zdaniem o liściach.
  intro.insertAdjacentHTML("afterbegin", worldIcon("kram", { inline: true }));
  list.append(intro);
  for (const offer of KRAM) {
    const owned = offer.kind === "decor" && state.decor?.[offer.id];
    const card = element("article", "lacz-room lacz-offer");
    card.dataset.offer = offer.id;
    card.classList.toggle("is-done", Boolean(owned));
    card.append(
      iconNode(offer.icon),
      element("strong", "lacz-room-name", offer.name),
      priceNode(owned ? null : offer.cost),
      element("p", "lacz-room-perk", offer.text),
    );
    if (!owned) {
      const full = offer.kind === "pot" && state.pot.charges >= game.potMax();
      const button = element(
        "button",
        "sowie-ui-button is-primary",
        `Kup za ${offer.cost.toLocaleString("pl-PL")} liści`,
      );
      button.type = "button";
      button.dataset.buy = offer.id;
      button.disabled = full || state.leaves < offer.cost;
      button.addEventListener("click", () => {
        game.buyKram(offer.id);
        handleEvents();
        updateHud();
        refreshKram();
      });
      card.append(button);
      if (full) card.append(element("p", "lacz-room-note", "Doniczka jest pełna."));
      else if (state.leaves < offer.cost) {
        card.append(
          element(
            "p",
            "lacz-room-note",
            `Potrzeba ${offer.cost.toLocaleString("pl-PL")} liści (masz ${state.leaves.toLocaleString("pl-PL")}).`,
          ),
        );
      }
    }
    list.append(card);
  }
  return list;
}

// Odświeża otwarte okno Kramu ogrodnika (po zakupie).
function refreshKram() {
  if (!kramModal) return;
  kramModal.body.replaceChildren(kramContent());
}

// Okno Kramu ogrodnika (nie w Basenie); przejście do pomieszczeń.
function openKram() {
  if (!ready || kramModal || pool) return;
  kramModal = openModal({
    title: "Kram ogrodnika",
    content: kramContent(),
    actions: [
      {
        label: "Pomieszczenia",
        onClick: (close) => {
          close();
          openRooms();
        },
      },
    ],
    onClose: () => {
      kramModal = null;
    },
  });
}

// Okno pomieszczeń szklarni (nie w Basenie): odnowa za gwiazdki, Kram, „Jak grać?” i samouczek.
function openRooms() {
  if (!ready || roomsModal || pool) return;
  roomsModal = openModal({
    title: "Pomieszczenia szklarni",
    content: roomsContent(),
    actions: [
      {
        label: "Kram ogrodnika",
        primary: true,
        onClick: (close) => {
          close();
          openKram();
        },
      },
      {
        label: "Jak grać?",
        onClick: (close) => {
          close();
          openGuide();
        },
      },
      {
        label: "Powtórz samouczek",
        onClick: (close) => {
          close();
          startTutorial();
        },
      },
    ],
    onClose: () => {
      roomsModal = null;
    },
  });
}

roomsButton.addEventListener("click", openRooms);

// ---------- Ruchy: przeciąganie i stuknięcia ----------

// Punkt dotyku w pikselach CSS płótna.
function localPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

// Czy punkt ekranu jest nad kompostownikiem (cel upuszczenia).
function overCompost(event) {
  const rect = compostButton.getBoundingClientRect();
  return (
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom
  );
}

// Karta zamówienia pod punktem ekranu (cel upuszczenia) albo -1.
function orderAt(event) {
  return orderButtons.findIndex((button) => {
    const rect = button.getBoundingClientRect();
    return (
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom
    );
  });
}

// Podświetlenie karty zamówienia, nad którą jest przeciągana roślina (−1 — żadna).
function showOrderTarget(slot) {
  orderButtons.forEach((button, index) => button.classList.toggle("is-target", index === slot));
}

// Oddanie zamówienia (najpierw roślina `prefer` — przeciągnięta albo zaznaczona, jeśli pasuje).
function deliverOrder(slot, prefer = -1) {
  game.deliver(slot, prefer);
  handleEvents();
  updateHud();
}

// Roślina upuszczona na kartę zamówienia: oddanie, gdy pasuje; inaczej podpowiedź, czego chce sąsiadka.
function dropOnOrder(index, slot) {
  const item = game.board.cells[index];
  const order = game.state.orders[slot];
  if (!item || !order) return;
  if (item.chain === order.chain && item.level === order.level) {
    deliverOrder(slot, index);
    return;
  }
  const neighbor = neighborOf(order.neighbor);
  hint(`${neighbor?.name || "Sąsiadka"} prosi: ${orderText(order)}, nie ${itemName(item)}`);
  play("klik", { pitch: 0.6, volume: 0.5 });
}

// Klawiatura (komputer): kursor pola rysowany ramką, gdy płótno ma fokus i ostatnio użyto klawiszy.
let cursor = -1;
let keyboard = false;

// Kursor o krok w kierunku na ekranie (w obróconej planszy kolumna na ekranie to rząd logiczny).
function moveCursor(dx, dy) {
  const { transposed } = renderer.layout();
  const start = cursor >= 0 ? cursor : selected >= 0 ? selected : Math.floor((BOARD.cols * BOARD.rows) / 2);
  const col = start % BOARD.cols;
  const row = Math.floor(start / BOARD.cols);
  const [x, y] = transposed ? [row, col] : [col, row];
  const [width, height] = transposed ? [BOARD.rows, BOARD.cols] : [BOARD.cols, BOARD.rows];
  const nx = Math.min(width - 1, Math.max(0, x + dx));
  const ny = Math.min(height - 1, Math.max(0, y + dy));
  const [nextCol, nextRow] = transposed ? [ny, nx] : [nx, ny];
  cursor = nextRow * BOARD.cols + nextCol;
  describeCursor();
}

// Podpowiedź (czytana przez czytnik ekranu) z polem pod kursorem.
function describeCursor() {
  const board = active();
  const block = board.blocks[cursor];
  const what = block
    ? { note: "karteczka Pracu", phone: "telefon Pracu", crate: "skrzynia Amic", canister: "kanister Amic" }[block.type]
    : itemName(board.cells[cursor]) || "puste pole";
  if (!pool) hint(`Kolumna ${(cursor % BOARD.cols) + 1}, rząd ${Math.floor(cursor / BOARD.cols) + 1}: ${what}`);
}

canvas.addEventListener("keydown", (event) => {
  lastInteraction = performance.now();
  if (!ready || event.altKey || event.ctrlKey || event.metaKey) return;
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  let handled = true;
  keyboard = true;
  if (arrows[event.key]) moveCursor(...arrows[event.key]);
  else if (event.key === "Enter" || event.key === " ") {
    if (cursor < 0) moveCursor(0, 0);
    else tapCell(cursor);
  } else if (event.key === "Delete" || event.key === "Backspace") {
    const index = selected >= 0 ? selected : cursor;
    if (!pool && index >= 0) {
      compostAt(index);
      selected = -1;
    }
  } else if (event.key === "Escape") selected = -1;
  else if (event.key === "d" || event.key === "D") potButton.click();
  else handled = false;
  if (handled) event.preventDefault();
});
canvas.addEventListener("blur", () => {
  keyboard = false;
});

// Czy z pola da się wziąć roślinę (jest i nie leży pod karteczką).
const movable = (index) => Boolean(active().cells[index]) && !active().blocks[index];

// Pole, na które spadnie uniesiony przedmiot (pod przedmiotem, nie pod palcem).
function dropTarget(point) {
  return renderer.cellAt(point.x, point.y - renderer.layout().size * LIFT);
}

// Ruch na planszy szklarni albo Basenu, potem zdarzenia i pasek.
function moveTo(from, to) {
  const result = pool ? pool.move(from, to) : game.move(from, to);
  handleEvents();
  updateHud();
  return result;
}

// Przedmiot do kompostownika (gdy się udało — zdarzenia i pasek).
function compostAt(index) {
  if (game.compost(index)) {
    handleEvents();
    updateHud();
  }
}

canvas.addEventListener("pointerdown", (event) => {
  lastInteraction = performance.now();
  if (!ready) return;
  const point = localPoint(event);
  const index = renderer.cellAt(point.x, point.y);
  press = { index, start: point, point, dragging: false, moved: false, compost: false, order: -1, id: event.pointerId };
  if (index >= 0 && movable(index)) canvas.setPointerCapture?.(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  lastInteraction = performance.now();
  if (!press || event.pointerId !== press.id) return;
  press.point = localPoint(event);
  // Przesunięcie o co najmniej DRAG_START: z rośliną — przeciąganie, bez niej — już nie stuknięcie.
  if (!press.dragging && !press.moved) {
    const distance = Math.hypot(press.point.x - press.start.x, press.point.y - press.start.y);
    if (distance >= DRAG_START) {
      press.moved = true;
      if (movable(press.index)) {
        press.dragging = true;
        selected = -1;
        play("klik", { pitch: 1.2, volume: 0.6 });
      }
    }
  }
  if (press.dragging) {
    // W basenie nie ma kompostu ani zamówień.
    press.compost = !pool && overCompost(event);
    compostButton.classList.toggle("is-target", press.compost);
    press.order = press.compost || pool ? -1 : orderAt(event);
    showOrderTarget(press.order);
  }
});

// Koniec dotyku: upuszczenie na kompostownik, zamówienie albo pole; krótkie stuknięcie zaznacza, łączy albo stuka w
// przeszkodę.
function finishPress(event, cancelled = false) {
  if (!press || event.pointerId !== press.id) return;
  const current = press;
  press = null;
  compostButton.classList.remove("is-target");
  showOrderTarget(-1);
  if (cancelled) return;
  if (current.dragging) {
    const slot = pool ? -1 : orderAt(event);
    if (!pool && overCompost(event)) compostAt(current.index);
    else if (slot >= 0) dropOnOrder(current.index, slot);
    else {
      const target = dropTarget(localPoint(event));
      if (target >= 0) moveTo(current.index, target);
    }
    return;
  }
  // Palec przesunięty bez rośliny — nic.
  if (current.index < 0 || current.moved) return;
  keyboard = false;
  tapCell(current.index);
}

/**
 * Stuknięcie pola (palcem, myszą albo Enterem): zaznaczenie rośliny, potem stuknięcie w pole docelowe (to samo —
 * odznaczenie); przeszkoda — odklejanie karteczki albo podpowiedź; kózka — moc albo zaznaczenie.
 */
function tapCell(index) {
  if (active().blocks[index]) {
    // Zaznaczona Kózka Taran stuknięciem przeszkody ją rozbija.
    if (active().cells[selected]?.goat === "taran") moveTo(selected, index);
    else {
      game.tapBlock(index);
      handleEvents();
      updateHud();
    }
    selected = -1;
    return;
  }
  // Kózka bez zaznaczenia: stukana — moc od razu; przeciągana (Dżoker, Taran) — zaznaczenie i podpowiedź.
  if (selected < 0 && isGoat(active().cells[index])) {
    if (GOATS[active().cells[index].goat].use !== "tap") selected = index;
    game.useGoat(index);
    handleEvents();
    updateHud();
    return;
  }
  if (selected < 0) {
    if (active().cells[index]) {
      selected = index;
      play("klik", { pitch: 1.2, volume: 0.6 });
      if (!pool) hint(`${itemName(active().cells[index])} — stuknij pole albo kompost`);
    }
    return;
  }
  if (index !== selected) moveTo(selected, index);
  selected = -1;
}

canvas.addEventListener("pointerup", (event) => finishPress(event));
canvas.addEventListener("pointercancel", (event) => finishPress(event, true));

potButton.addEventListener("click", () => {
  if (!ready) return;
  if (pool) pool.spawn();
  else game.tapPot();
  handleEvents();
  updateHud();
});

// Karta zamówienia: stuknięcie oddaje rośliny (gotowe zamówienie) albo podpowiada, czego chce sąsiadka.
orderButtons.forEach((button, slot) => {
  button.addEventListener("click", () => {
    if (!ready || pool) return;
    deliverOrder(slot, selected);
  });
});

compostButton.addEventListener("click", () => {
  if (!ready || pool) return;
  if (selected >= 0) {
    compostAt(selected);
    selected = -1;
  } else {
    toasts.show("Przeciągnij roślinę na kompost albo zaznacz ją i stuknij tutaj", { kind: "info", key: "kompost" });
  }
});

// ---------- Pętla ----------

// Stan przeciągania dla rysownika: skąd, gdzie palec, pole docelowe i rodzaj (połączenie, przesunięcie, kompost).
function dragView() {
  if (!press?.dragging) return null;
  // Nad kompostownikiem albo kartą zamówienia — bez podświetlenia pola.
  const away = press.compost || press.order >= 0;
  const spot = away ? -1 : dropTarget(press.point);
  const board = active();
  const source = board.cells[press.index];
  // Na przeszkodę nic nie spada (bez podświetlenia) — poza Kózką Taran, która ją rozbija.
  const ramming = source?.goat === "taran" && spot >= 0 && Boolean(board.blocks[spot]);
  const target = spot >= 0 && board.blocks[spot] && !ramming ? -1 : spot;
  const other = target >= 0 && target !== press.index ? board.cells[target] : null;
  // Kózka Dżoker pasuje do każdej rośliny, która może urosnąć.
  const joker = (source?.goat === "dzoker" && canGrow(other)) || (other?.goat === "dzoker" && canGrow(source));
  const kind = away
    ? "compost"
    : ramming || joker || canMerge(source, other) || hybridOf(source, other)
      ? "merge"
      : "move";
  return { from: press.index, x: press.point.x, y: press.point.y, target: target === press.index ? -1 : target, kind };
}

// Czy coś się dzieje (palec, przeciąganie, animacje, Basen Humbaka, dzwoniący telefon, samouczek) — 60 klatek/s.
function busy() {
  return (
    Boolean(press) ||
    Boolean(pool) ||
    performance.now() - lastInteraction < IDLE_AFTER_MS ||
    renderer.animating() ||
    game.board.blocks.some((block) => block?.type === "phone") ||
    !tutorialNode.hidden
  );
}

let lastRaf = 0;

// Klatka pętli: limit klatek (przy działaniu tyle, ile pozwala automat płynności, w spoczynku najwyżej 30), czas gry
// albo Basenu, okresowy zapis i SowieProgress, rysowanie.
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
    if (pool) {
      pool.update(dt);
      handleEvents();
    } else game.update(dt);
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
  renderer.draw({
    cells: active().cells,
    blocks: active().blocks,
    theme: pool ? "pool" : "greenhouse",
    ringing:
      !pool &&
      game.board.blocks.some((block) => block?.type === "phone") &&
      game.state.phoneMoves >= OBSTACLES.ringEvery - 2,
    selected,
    cursor: keyboard && document.activeElement === canvas ? cursor : -1,
    drag: dragView(),
    time: time / 1000,
    dt,
    decor: pool ? null : game.state.decor,
  });
  hudTimer += dt;
  if (hudTimer >= 0.2 || !dt) {
    hudTimer = 0;
    updateHud();
  }
  requestAnimationFrame(frame);
}

// Rozmiar planszy idzie za gniazdem (obrót telefonu, okno, wczytana czcionka zmienia wysokość nagłówka); opis
// płótna mówi, jak plansza jest ułożona (obrócona — 9 kolumn, 7 rzędów).
function fitBoard() {
  renderer.resize();
  const { transposed } = renderer.layout();
  const [across, down] = transposed ? [BOARD.rows, BOARD.cols] : [BOARD.cols, BOARD.rows];
  canvas.setAttribute("aria-label", `Półki szklarni: ${across} kolumn, ${down} rzędów`);
}

window.addEventListener("resize", fitBoard);
if (window.ResizeObserver) new ResizeObserver(fitBoard).observe(canvas.parentElement);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) save({ flush: true });
  lastFrame = 0;
  lastRaf = 0;
  limiter.reset();
});
window.addEventListener("pagehide", () => save({ flush: true }));

// ---------- Start ----------

// Start strony: wczytanie dokumentu gry, stan z zapisu (także z czasu podglądu i pakiet startowy z dawnej Szklarni),
// samouczek, dźwięk i pętla.
async function start() {
  await cloud?.ready;
  await cloud?.loadGame?.(GAME_ID);
  const doc = cloud?.game?.(GAME_ID) || {};
  // JSON z zapisu albo null (uszkodzony tekst nie zatrzymuje gry).
  const parse = (text) => {
    if (typeof text !== "string") return null;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  };
  // Stan gry: zapis z czasu podglądu (`preview`), inaczej pole `state` w wersji 2. Pole `state` w innej wersji to
  // dawna Szklarnia (v1) — z niej tylko pakiet startowy.
  let raw = parse(doc[PREVIEW_FIELD]);
  const fromPreview = Boolean(raw);
  const stored = parse(doc.state);
  const old = stored && Number(stored.version) !== SAVE_VERSION ? stored : null;
  if (!raw && !old) raw = stored;
  game = createGame({ state: loadState(raw, Date.now()) });
  // Pakiet startowy z postępu dawnej Szklarni — raz (znacznik `starter` w stanie nowej gry).
  if (!game.state.starter) game.applyStarter(old);
  // Zapis z czasu podglądu staje się stanem gry; pole `preview` znika (ten sam zapis do bazy).
  if (fromPreview) {
    cloud.updateGame(GAME_ID, (gameDoc) => {
      delete gameDoc[PREVIEW_FIELD];
    });
  }
  // Menu („Powtórz samouczki we wszystkich grach”) ustawia w dokumencie gry `tutorialDone: false`.
  if (doc.tutorialDone === false) game.state.tutorialDone = false;
  ready = true;
  if (!raw || fromPreview) save({ immediate: true });
  progress.emit(EVENTS.VISIT, { gameId: GAME_ID });
  handleEvents();
  if (!game.state.tutorialDone) startTutorial();
  countOrders();
  updateHud();
}

fitBoard();
requestAnimationFrame(frame);

// Dźwięk: manifest, ustawienia głośności z profilu, odblokowanie dotknięciem i motyw szklarni (gra od razu po
// odblokowaniu — silnik wznawia kontekst w geście zakończonym).
fetch(new URL("audio.json", AUDIO_BASE))
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`audio.json: ${response.status}`))))
  .then((manifest) => {
    audio = createAudio({ manifest, baseUrl: AUDIO_BASE, preloadOnUnlock: GAME_SOUNDS });
    connectAudioSettings(audio, cloud);
    audio.bindUnlock(window, { ignore: (event) => Boolean(event.target?.closest?.("a[href]")) });
    audio.playMusic(GREENHOUSE_MUSIC)?.catch?.(() => {});
  })
  .catch((error) => console.warn("LaczIHoduj: dźwięk", error));
start().catch((error) => console.warn("LaczIHoduj: start", error));

// Dostęp dla testów e2e.
window.LaczIHoduj = Object.freeze({
  ready: () => ready,
  state: () => JSON.parse(JSON.stringify(game.state)),
  cells: () => JSON.parse(JSON.stringify(game.board.cells)),
  cellCenter: (index) => renderer.cellCenter(index),
  cellSize: () => renderer.layout().size,
  transposed: () => renderer.layout().transposed,
  lift: () => renderer.layout().size * LIFT,
  selected: () => selected,
  place: (index, level, chain = POT.chain) => {
    game.board.cells[index] = level ? { chain, level } : null;
    game.state.cells = game.board.cells.map((item) => (item ? { ...item } : null));
  },
  move: (from, to) => moveTo(from, to).type,
  orders: () => JSON.parse(JSON.stringify(game.state.orders)),
  blocks: () => JSON.parse(JSON.stringify(game.board.blocks)),
  placeGoat: (index, goat) => {
    game.board.cells[index] = goat ? { goat } : null;
    game.state.cells = game.board.cells.map((item) => (item ? { ...item } : null));
  },
  setBlock: (index, type, hits = 0) => {
    game.board.blocks[index] = type ? { type, hits } : null;
    game.state.blocks = game.board.blocks.map((block) => (block ? { ...block } : null));
  },
  pool: () => (pool ? JSON.parse(JSON.stringify({ ...pool.state, cells: pool.board.cells })) : null),
  setPoolReady: (on = true) => {
    game.state.poolReady = Boolean(on);
    updateHud();
  },
  startPool: () => startPool(),
  poolPlace: (index, level, chain = POT.chain) => {
    if (pool) pool.board.cells[index] = level ? { chain, level } : null;
  },
  endPool: () => {
    if (!pool) return;
    pool.update(POOL.seconds + 1);
    handleEvents();
  },
  tutorial: () => tutorial?.progress() ?? null,
  cursor: () => cursor,
  setStars: (stars) => {
    game.state.stars = stars;
    updateHud();
  },
  setRenovation: (done) => {
    game.state.renovation = done;
    updateHud();
  },
  // Testy (P5): liście, liczba połączeń (odblokowanie roślin w doniczce) i zakup w Kramie ogrodnika.
  setLeaves: (leaves) => {
    game.state.leaves = leaves;
    updateHud();
  },
  setMerges: (merges) => {
    game.state.stats.merges = merges;
  },
  kram: (id) => {
    const result = game.buyKram(id);
    handleEvents();
    updateHud();
    return result;
  },
  setOrder: (slot, chain, level, count = 1) => {
    game.state.orders[slot] = { neighbor: game.state.orders[slot].neighbor, chain, level, count };
    updateHud();
  },
  tapPot: () => {
    const index = game.tapPot();
    handleEvents();
    updateHud();
    return index;
  },
  hold: (on = true) => {
    testHold = Boolean(on);
  },
  music: () => audio?.currentMusic?.() ?? null,
  save: () => save({ flush: true }),
  reportProgress: () => reportProgress(),
  // Płynność (Analiza 6): liczniki pracy rysowania i automat (poziom, tryb, ostrość płótna, limit klatek).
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
