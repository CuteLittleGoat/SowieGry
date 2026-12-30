// Sowi Pupil — strona gry (Analiza 17): wejście (koszyki, pokoik albo karteczka od Babci), przyciski opieki, głaskanie,
// pętla z upływem czasu, zapis w chmurze, dźwięki, pauza i haki testowe `window.SowiPupil`. Zasady są w czystych
// modułach (opieka.js, potrzeby.js, dorastanie.js, state.js), a ekrany — w ui/ i zabawy/. Wszystkie korzystają z obiektu
// `dom` („dom” zwierzątka): stan, scena, dymek, dźwięk i powrót do pokoiku.
import { createTropy } from "../SowieEventy/silnik/gra.js";
import { connectAudioSettings, createAudio } from "../shared/engine/audio.js";
import { guideFor } from "../shared/meta/guides-data.js";
import { EVENTS, progress } from "../shared/meta/progress.js";
import { createPauseMenu, createToasts, ICONS as UI_ICONS } from "../shared/ui/index.js";
import { CARE, ENERGY, GAME_ID, NEEDS, NEED_IDS, SAVE_VERSION, STAGES, dayKey, speciesOf } from "./config.js";
import { growthShare, readyToGrow } from "./dorastanie.js";
import { bindTouch } from "./dotyk.js";
import { ICONS, needIcon } from "./ikony.js";
import { clean, newGameDay, playToy, stroke } from "./opieka.js";
import { rainOn, roomItems, skyAt } from "./pokoik.js";
import { messCount, passTime } from "./potrzeby.js";
import { TOYS, forSpecies, toyById, wornBy } from "./rzeczy.js";
import { createScene } from "./scena.js";
import {
  activePet,
  adopt,
  afterCare,
  basketWaiting,
  defaultState,
  loadState,
  mergeStates,
  openHome,
  summaryOf,
  switchPet,
} from "./state.js";
import { createAlbum } from "./ui/album.js";
import { createClinic } from "./ui/apteczka.js";
import { createGranny } from "./ui/babcia.js";
import { createFeeding } from "./ui/karmienie.js";
import { createBaskets } from "./ui/koszyki.js";
import { createShop } from "./ui/kramik.js";
import { createWashing } from "./ui/mycie.js";
import { createSleep } from "./ui/sen.js";
import { createDrawer } from "./ui/szuflada.js";
import { createTricks } from "./ui/sztuczki.js";
import { createBigDay } from "./ui/wielki-dzien.js";
import { createBehaviour } from "./zachowanie.js";
import { createPlayroom } from "./zabawy/index.js";
import { createPetView, drawPet, stillPet } from "./zwierzak/widok.js";

const AUDIO_BASE = new URL("../assets/audio/", import.meta.url).href;
const GAME_SOUNDS = ["klik", "chrup", "siorb", "glaskanie", "koza-meee", "hu-hu", "humbak-plusk", "gwiazdka"];
const MUSIC = "pupil";
const TICK = 10;
const SAVE_EVERY = 30;

const root = document.querySelector("[data-pupil]");
const find = (name) => root.querySelector(`[data-${name}]`);
const cloud = window.SowieCloud || null;
const platform = window.SowiePlatform || null;
const params = new URLSearchParams(location.search);
// Zapis w chmurze dopiero, gdy gra jest w rejestrze (i na liście gier w regułach Firestore).
const SAVE_ENABLED = Boolean(platform?.GAME_REGISTRY?.some?.((entry) => entry.id === GAME_ID));

const settings = () => cloud?.profile?.()?.settings || {};
const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
const reducedMotion = () =>
  Boolean(motionQuery?.matches) || document.documentElement.classList.contains("sowie-reduced-effects");

let state = defaultState();
let screen = "start";
// Co się właśnie dzieje w pokoiku: dom (spokój), karmienie, mycie, sen, sztuczki, kramik, apteczka, wielki, babcia, zabawa.
let mode = "dom";
let audio = null;
let ready = false;
let paused = false;
// Zatrzymana pętla — tylko dla testów (czas przesuwa wtedy `SowiPupil.step`).
let frozen = false;
let dirty = false;
// Przesunięcie zegara — tylko dla testów (`SowiPupil.skip`).
let shift = 0;
let sinceTick = 0;
let sinceSave = 0;
let sinceTouch = 0;
let touching = false;
let strokes = 0;
let trying = null;
let bubbleTimer = 0;
let saveTimer = 0;
const told = new Set();

const now = () => Date.now() + shift;
const toasts = createToasts({ root, isInGame: () => mode === "zabawa" });
window.SowieNotifications ||= {
  toast({ title = "", detail = "", reward = "" } = {}) {
    toasts.show([title, detail, reward].filter(Boolean).join(" · "), { kind: "reward", duration: 3200 });
  },
};

function sound(name, options) {
  try {
    return audio?.play(name, options) || null;
  } catch {
    return null;
  }
}

// Sowie Eventy (Analiza 18): po kilku czynnościach opieki Babcia Uszatka odbiera list. Licznik „opieka” — wszystkie
// czynności przy wszystkich zwierzątkach oprócz głaskania. Bez eventu nic nie robi.
const tropy = createTropy({ gameId: GAME_ID, cloud, toasts, play: (name) => sound(name) });
function countForEvents() {
  if (!ready) return;
  const opieka = Object.values(state.zwierzaki).reduce((sum, pet) => sum + pet.wiez - pet.liczniki.glaskanie, 0);
  tropy.licznik({ opieka });
}
tropy.onZmiana(countForEvents);

// Głosy gatunków: im młodsze zwierzątko, tym wyżej.
const VOICE_PITCH = [1.5, 1.28, 1.12, 1];
const VOICES = {
  koza: { zwykly: "koza-meee", radosc: "koza-meee" },
  sowa: { zwykly: "gruchanie", radosc: "hu-hu" },
  humbak: { zwykly: "humbak-plusk", radosc: "humbak-piesn" },
};
const speciesVoice = (species, stage, kind = "zwykly") =>
  sound(VOICES[species][kind] || VOICES[species].zwykly, { pitch: VOICE_PITCH[stage] });

// ---------- Scena i wspólny „dom” ----------

const scene = createScene(find("scena-tu"), {
  onToy: (id) => mode === "dom" && playWithToy(id),
  onMess: () => tidy(),
  reducedMotion,
});
const view = createPetView(scene.host);
const drawer = createDrawer({ root: find("szuflada-tu"), buttons: find("przyciski") });
const bubble = find("dymek");

const dom = {
  root,
  scene,
  view,
  drawer,
  now,
  sound,
  speciesVoice,
  reducedMotion,
  onStroke: null,
  get state() {
    return state;
  },
  set state(next) {
    state = next;
    dirty = true;
  },
  pet: () => activePet(state),
  species: () => speciesOf(activePet(state).gatunek),
  mode: () => mode,
  // Zwierzątko bez naliczania opieki (ubranko, licznik).
  setPet(pet) {
    dom.state = { ...state, zwierzaki: { ...state.zwierzaki, [state.aktywny]: pet } };
  },
  // Po każdej czynności: zapis zwierzątka, zadbany dzień i nowe obrazki potrzeb.
  care(pet, { guziki = 0 } = {}) {
    const result = afterCare(state, pet, now(), { guziki });
    dom.state = result.state;
    refresh();
    countForEvents();
    if (result.zadbany)
      later(1.6, () => {
        say("Zadbany dzień! Wszystkie obrazki w górze, a w kieszeni 10 Guzików.");
        sound("zakup");
      });
    save(true);
    return result;
  },
  goTo(next) {
    mode = next;
    root.dataset.tryb = next;
    behaviour.home();
    refresh();
  },
  backHome() {
    if (mode === "sen" && sleep.asleep()) return;
    mode = "dom";
    root.dataset.tryb = "dom";
    dom.onStroke = null;
    behaviour.home();
    view.play(calmAnimation());
    refresh();
  },
  voice: (kind) => speciesVoice(dom.pet().gatunek, dom.pet().etap, kind),
  say,
  announce: (text) => (find("live").textContent = text),
  later,
  refresh,
  save,
  report: reportProgress,
  showScreen,
  // Obrazek zwierzątka do okien: z ubrankiem i znakiem charakteru.
  portrait(pet, { eyes, mouth } = {}) {
    const { kotwice } = drawPet(pet.gatunek, pet.etap, pet.umaszczenie);
    return stillPet({
      species: pet.gatunek,
      stage: pet.etap,
      colors: pet.umaszczenie,
      outfit: wornBy(pet, kotwice),
      eyes,
      mouth,
    });
  },
  // Przymiarka w Kramiku: `{ ubranko }`, `{ mebel }`, `{ zabawka }` albo null — koniec przymierzania.
  tryOn(next) {
    trying = next;
    refresh();
  },
  playToy: (id) => playWithToy(id),
  adopt(choice) {
    const result = adopt(state, choice, now());
    if (!result.ok) return;
    dom.state = result.state;
    showScreen("dom");
    enterRoom();
    view.play("witaj", { restart: true });
    dom.voice("radosc");
    const { x, y } = scene.spot();
    scene.burst(["serce", "gwiazdka"], x, y - 120, 10, 100);
    say(`Cześć! Jestem ${dom.pet().imie}.`);
    save(true);
    reportProgress();
    later(2.8, () => tutorial.next());
  },
  switchTo(id) {
    dom.state = switchPet(state, id, now());
    enterRoom();
    view.play("witaj", { restart: true });
    dom.voice("radosc");
    say(`${dom.pet().imie} wraca z walizeczką. U Babci było świetnie.`);
    save(true);
  },
  openBaskets: () => baskets.show({ cancel: true }),
  // Po powrocie od Babci: samouczek i Wielki dzień mają swoją kolej.
  arrived: () => save(true),
};

const calmAnimation = () => (sleep.asleep() ? "spi" : dom.pet()?.dolegliwosc ? "chore" : "stoi");

function later(seconds, run) {
  return setTimeout(() => dom.pet() && run(), seconds * 1000);
}

// Dymek nad zwierzątkiem. `sticky` — do następnego dymka, `time` — sekundy (inaczej zależnie od długości).
function say(text, { sticky = false, time = 0 } = {}) {
  clearTimeout(bubbleTimer);
  bubble.textContent = text;
  bubble.hidden = !text;
  if (sticky) return;
  bubbleTimer = setTimeout(
    () => {
      bubble.hidden = true;
      // Inny dymek (np. „Zadbany dzień!”) nie może zgubić wskazówki samouczka.
      if (mode === "dom" && !paused && dom.pet() && tutorial.step()) tutorial.next();
    },
    (time || 2.4 + text.length * 0.055) * 1000,
  );
}

const sleep = createSleep(dom);
const feeding = createFeeding(dom);
const washing = createWashing(dom);
const tricks = createTricks(dom);
const clinic = createClinic(dom);
const bigDay = createBigDay(dom);
const granny = createGranny(dom);
const shop = createShop(dom);
const album = createAlbum(dom);
const baskets = createBaskets(dom, find("koszyki"));
const playroom = createPlayroom(dom);
dom.feeding = feeding;

const ownToys = () =>
  dom.pet()
    ? forSpecies(TOYS, dom.pet().gatunek)
        .filter(({ id }) => state.kupione.includes(id))
        .map(({ id }) => id)
    : [];

const NEED_HINTS = {
  brzuszek: "Brzuszek mówi: bulbul. To chyba po ichniemu „kanapka”.",
  humor: "Ktoś tu ma ochotę na zabawę.",
  czystosc: "Przydałaby się kąpiel. Albo chociaż szczotka.",
};
const behaviour = createBehaviour({
  view,
  scene,
  pet: dom.pet,
  toys: ownToys,
  reducedMotion,
  onToy: (id) => playWithToy(id, { alone: true }),
  onNeed: (id) => say(NEED_HINTS[id], { time: 3 }),
});

// ---------- Samouczek (rozdz. 10): cztery kroki, każdy znika po wykonaniu ----------

const TUTORIAL = [
  ["glaskanie", "Przesuń palcem po futerku. To właśnie jest głaskanie."],
  ["karmienie", "A teraz coś do miseczki. Stuknij „Nakarm”."],
  ["zabawa", "Najedzone! Pora na „Pobaw się”."],
  ["sen", "Na koniec „Lampka”: drzemka dodaje energii. I to już wszystko!"],
];
const TUTORIAL_BUTTON = { karmienie: "nakarm", zabawa: "pobaw", sen: "lampka" };
const tutorial = {
  step: () => (state.tutorial.done ? null : TUTORIAL.find(([id]) => !state.tutorial[id])?.[0] || null),
  next() {
    const step = tutorial.step();
    for (const name of Object.values(TUTORIAL_BUTTON))
      find(name).classList.toggle("is-podpowiedz", TUTORIAL_BUTTON[step] === name);
    if (step && mode === "dom") say(TUTORIAL.find(([id]) => id === step)[1], { sticky: true });
  },
  done(id) {
    if (state.tutorial.done || state.tutorial[id]) return;
    const next = { ...state.tutorial, [id]: true };
    next.done = TUTORIAL.every(([step]) => next[step]);
    dom.state = { ...state, tutorial: next };
    for (const name of Object.values(TUTORIAL_BUTTON)) find(name).classList.remove("is-podpowiedz");
  },
};
dom.tutorial = tutorial;

// ---------- Pokoik ----------

function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

const button = (name, icon, label) => {
  const node = find(name);
  const key = `${label}`;
  if (node.dataset.podpis === key) return;
  node.dataset.podpis = key;
  node.innerHTML = `${ICONS[icon]}<span>${label}</span>`;
};

let shownNeeds = "";
function refreshNeeds(pet) {
  const values = [...NEED_IDS, "energia"].map((id) => Math.round(pet.potrzeby[id] / 4) * 4);
  if (values.join() === shownNeeds) return;
  shownNeeds = values.join();
  find("potrzeby").innerHTML = [...NEED_IDS, "energia"]
    .map((id, index) => {
      const { nazwa } = NEEDS[id] || ENERGY;
      const low = id === "energia" ? values[index] <= ENERGY.zmeczenie : values[index] < 50;
      const ok = id !== "energia" && pet.potrzeby[id] >= CARE.zadbany;
      return `<li class="${low ? "is-malo" : ok ? "is-dobrze" : ""}" data-potrzeba="${id}"><span class="pupil-potrzeba-obraz">${needIcon(id, values[index])}</span><span>${nazwa}</span><span class="pupil-tylko-czytnik">${values[index]} na 100</span></li>`;
    })
    .join("");
}

// Rysuje wszystko, co wynika ze stanu. Warstwy same pilnują, żeby nie malować tego samego drugi raz.
function refresh() {
  const pet = dom.pet();
  if (!pet || screen !== "dom") return;
  const { gatunek, etap } = pet;
  const species = speciesOf(gatunek);
  const date = new Date(now());
  setText(find("imie-zwierzaka"), pet.imie);
  setText(find("etap-nazwa"), STAGES[etap].nazwa);
  find("etap").hidden = false;
  const share = Math.round(growthShare(pet) * 100);
  find("miarka").setAttribute("aria-valuenow", String(share));
  find("miarka").firstElementChild.style.width = `${share}%`;
  const buttons = find("guziki");
  buttons.hidden = false;
  if (buttons.dataset.ile !== String(state.guziki)) {
    buttons.dataset.ile = String(state.guziki);
    buttons.innerHTML = `${ICONS.guzik}<b>${state.guziki}</b><span class="pupil-tylko-czytnik">Guziki</span>`;
  }
  refreshNeeds(pet);
  const items = { ...roomItems(state, gatunek), ...(trying?.mebel ? { [trying.mebel.miejsce]: trying.mebel.id } : {}) };
  const asleep = sleep.asleep();
  scene.showRoom({ species: gatunek, items, sky: skyAt(date), rain: rainOn(date), lamp: !asleep });
  scene.showBed(gatunek, etap, asleep);
  const toys = ownToys();
  if (trying?.zabawka && !toys.includes(trying.zabawka)) toys.push(trying.zabawka);
  scene.showToys(toys);
  if (mode !== "babcia") scene.showMess(species.balagan.id, species.balagan.nazwa, messCount(pet, now()));
  const outfit = trying?.ubranko ?? pet.ubranko;
  const look = JSON.stringify([gatunek, etap, pet.umaszczenie, outfit, pet.charakter]);
  if (scene.host.dataset.wyglad !== look) {
    scene.host.dataset.wyglad = look;
    const { kotwice } = drawPet(gatunek, etap, pet.umaszczenie);
    view.show({ species: gatunek, stage: etap, colors: pet.umaszczenie, outfit: wornBy(pet, kotwice, outfit) });
  }
  scene.host.setAttribute("aria-label", `${pet.imie} — pogłaszcz`);
  button("lampka", asleep ? "obudz" : "sen", asleep ? "Obudź" : "Lampka");
  for (const name of ["nakarm", "pobaw", "umyj", "sztuczki"]) find(name).disabled = asleep;
  const pets = Object.values(state.zwierzaki);
  find("kramik").hidden = !pets.some((friend) => friend.etap >= 1);
  find("domownicy").hidden = pets.length < 2 && !basketWaiting(state);
  find("domownicy").classList.toggle("is-wazne", basketWaiting(state));
  find("apteczka").hidden = !pet.dolegliwosc;
  root.classList.toggle("is-poza-domem", mode !== "dom");
  // Zabawki i bałagan reagują tylko w spokojnym pokoiku — w Kramiku czy przy karmieniu są samą dekoracją.
  for (const name of ["rzeczy", "balagan"]) scene.layer(name).inert = mode !== "dom";
}

function showScreen(next) {
  screen = next;
  find("dom").hidden = next !== "dom";
  find("koszyki").hidden = next !== "koszyki";
  if (next === "koszyki") {
    setText(find("imie-zwierzaka"), "Sowi Pupil");
    find("etap").hidden = true;
    find("guziki").hidden = true;
  } else {
    scene.layout();
    refresh();
  }
}

// Wejście do pokoiku (po wczytaniu, przygarnięciu i zamianie zwierzątka).
function enterRoom() {
  mode = "dom";
  root.dataset.tryb = "dom";
  touching = false;
  delete scene.host.dataset.wyglad;
  scene.reset();
  scene.host.hidden = false;
  behaviour.home();
  refresh();
  view.play(calmAnimation());
}

// Posprzątanie jednej sztuki bałaganu.
function tidy() {
  const pet = clean(dom.pet(), now());
  if (pet === dom.pet()) return;
  dom.care(pet);
  sound("puf");
  const left = messCount(pet, now());
  if (!left) say("Czysto! Podłoga aż się uśmiecha.");
  const { x, y } = scene.spot();
  scene.burst(["gwiazdka", "banka"], x + 40, y, 5, 60);
}

// Zabawka: chwila wspólnej zabawy bez zasad i punktów. `alone` — zwierzątko sięgnęło po nią samo.
function playWithToy(id, { alone = false } = {}) {
  const toy = toyById(id);
  const node = scene.layer("rzeczy").children[ownToys().indexOf(id)];
  if (!toy || mode !== "dom") return;
  behaviour.home();
  view.play("zabawa", { restart: true });
  if (node && !reducedMotion())
    node.animate(
      [
        { transform: "translate(0, 0) rotate(0)" },
        { transform: "translate(20%, -90%) rotate(120deg)", offset: 0.3 },
        { transform: "translate(-15%, 0) rotate(240deg)", offset: 0.55 },
        { transform: "translate(8%, -40%) rotate(320deg)", offset: 0.78 },
        { transform: "translate(0, 0) rotate(360deg)" },
      ],
      { duration: 1900, easing: "ease-in-out" },
    );
  sinceTouch = -1.4;
  if (alone) return;
  sound("puf", { pitch: 1.3 });
  dom.care(playToy(dom.pet()));
  say(toy.napis);
  const { x, y } = scene.spot();
  scene.burst(["serce", "gwiazdka"], x, y - 130, 6, 80);
}

// ---------- Głaskanie ----------

const petUnit = () => scene.unit() * scene.spot().scale;
const FAVOURITE = {
  koza: "Tylna raciczka tupie jak u królika. To jest to miejsce!",
  sowa: "Same mruczki i zamknięte oczy. To jest to miejsce!",
  humbak: "Cała wanna mruczy. To jest to miejsce!",
};

function petted(place, count) {
  if (dom.onStroke) {
    dom.onStroke(place, count);
    return;
  }
  if (mode !== "dom" && mode !== "kramik") return;
  let pet = dom.pet();
  let found = false;
  let liked = false;
  for (let index = 0; index < count; index += 1) {
    const result = stroke(pet, place);
    pet = result.pet;
    liked ||= result.ulubione;
    found ||= result.odkryte;
  }
  // Samo głaskanie nie wysyła zapisu za każdym ruchem — zrobi to zwykły zapis co 30 sekund.
  const cared = afterCare(state, pet, now());
  dom.state = cared.state;
  refresh();
  strokes += count;
  const { x, y } = scene.spot();
  const heads = [100, 130, 150, 165];
  for (let index = 0; index < (liked ? 2 : 1); index += 1)
    scene.bit("serce", x + (Math.random() - 0.5) * 70, y - heads[pet.etap], { dx: (Math.random() - 0.5) * 60 });
  if (strokes % 3 === 1) sound("glaskanie");
  if (liked && strokes % 4 === 0) dom.voice("radosc");
  if (found) {
    say(FAVOURITE[pet.gatunek]);
    save(true);
  } else if (cared.zadbany) say("Zadbany dzień! W kieszeni 10 Guzików.");
  if (tutorial.step() === "glaskanie" && strokes >= 3) {
    tutorial.done("glaskanie");
    later(1.2, () => tutorial.next());
  }
}

scene.host.tabIndex = 0;
scene.host.setAttribute("role", "button");
bindTouch(scene.host, {
  unit: petUnit,
  placeAt: (x, y) => (sleep.asleep() || mode === "zabawa" || mode === "babcia" ? null : view.placeAt(x, y)),
  onDown() {
    touching = true;
    sinceTouch = 0;
    behaviour.rest();
    if (!dom.onStroke && ["dom", "kramik"].includes(mode)) {
      if (behaviour.walking()) behaviour.stop();
      view.play("glaskane");
    }
  },
  onStroke(place, count) {
    sinceTouch = 0;
    petted(place, count);
  },
  onMove(event) {
    sinceTouch = 0;
    const { x, y } = scene.toRoom(event.clientX, event.clientY);
    const spot = scene.spot();
    view.lookAt((x - spot.x) / 90, (y - spot.y + 130) / 90);
    view.leanTo((x - spot.x) / 100);
  },
  onUp() {
    touching = false;
    view.lookAt(0, 0);
    view.leanTo(0);
  },
  onDouble() {
    if (mode !== "dom" || dom.onStroke) return;
    view.play("popis", { restart: true });
    dom.voice("radosc");
    sinceTouch = -3;
  },
});

// Zwierzątko patrzy za palcem, także gdy palec jest obok niego.
find("pokoik").addEventListener("pointermove", (event) => {
  if (touching || mode !== "dom") return;
  const { x, y } = scene.toRoom(event.clientX, event.clientY);
  const spot = scene.spot();
  view.lookAt((x - spot.x) / 160, (y - spot.y + 130) / 160);
});

// ---------- Zapis ----------

function flushSave(immediate) {
  dirty = false;
  sinceSave = 0;
  if (!SAVE_ENABLED || !cloud?.saveGameState || !Object.keys(state.zwierzaki).length) return;
  state.savedAt = now();
  cloud.saveGameState(GAME_ID, state, { immediate, saveVersion: SAVE_VERSION, summary: summaryOf(state) });
}

// Zapis: co 30 sekund, a po ważnej chwili (`soon`) — po dwóch.
function save(soon = false) {
  dirty = true;
  if (!soon) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => flushSave(true), 2000);
}

function saveNow() {
  clearTimeout(saveTimer);
  if (dom.pet()) flushSave(true);
}

async function loadProgress() {
  if (!SAVE_ENABLED || !cloud?.loadGameState) return;
  try {
    const saved = await cloud.loadGameState(GAME_ID);
    if (saved) state = loadState(saved);
  } catch {
    // brak zapisu — koszyki czekają od nowa
  }
  if (cloud.game?.(GAME_ID)?.tutorialDone === false) {
    state.tutorial = { done: false };
    cloud.updateGame?.(GAME_ID, { tutorialDone: true });
  }
  cloud.setMergeHandler?.(GAME_ID, mergeRemote);
}

// Zapis z innego telefonu: nic nie ginie, a zwierzątko w pokoiku zostaje to samo, jeśli gracz właśnie się nim zajmuje.
function mergeRemote(doc) {
  let remote = null;
  try {
    remote = typeof doc?.state === "string" ? loadState(JSON.parse(doc.state)) : null;
  } catch {
    remote = null;
  }
  if (!remote) return;
  const here = state.aktywny;
  state = mergeStates(state, remote);
  if (here && state.zwierzaki[here]) state.aktywny = here;
  if (screen === "koszyki" && !here && dom.pet()) {
    showScreen("dom");
    enterRoom();
  } else refresh();
  reportProgress();
}

function reportProgress(extra = {}) {
  if (!SAVE_ENABLED || !dom.pet()) return;
  progress.emit(EVENTS.IDLE, { gameId: GAME_ID, ...summaryOf(state), ...extra });
}

// ---------- Czas ----------

// Upływ czasu przy otwartej grze: potrzeby, sen, bałagan i nowy dzień.
function tick() {
  if (!dom.pet() || mode === "babcia") return;
  let pet = passTime(dom.pet(), now(), { resting: sleep.asleep() });
  const today = dayKey(now());
  if (pet.dzienGry !== today) pet = newGameDay(pet, today);
  dom.setPet(pet);
  refresh();
}

// Wejście do gry albo powrót z tła: przerwa, Babcia Uszatka, nowy dzień.
function comeHome() {
  if (!dom.pet() || mode === "babcia") return;
  const result = openHome(state, now());
  dom.state = result.state;
  if (result.granny) {
    if (mode === "zabawa") playroom.stop();
    drawer.close();
    if (sleep.asleep()) sleep.stop();
    refresh();
    granny.show(result.postcard);
    save(true);
    return;
  }
  refresh();
  if (mode === "dom" && result.away > 60_000) greet(result.away);
}

function greet(away) {
  const pet = dom.pet();
  view.play(calmAnimation());
  if (pet.dolegliwosc) {
    say("Ktoś tu dziś nie w humorze. Zajrzyjmy do Apteczki.");
    return;
  }
  view.play("witaj", { restart: true });
  dom.voice("zwykly");
  const mess = messCount(pet, now());
  const hours = away / 3_600_000;
  say(
    hours > 24
      ? `${pet.imie} pokazuje Ci zabawkę. I drugą. I wszystkie.`
      : mess
        ? "Cześć! Tego bałaganu na podłodze wcale tu nie było. Same przyszły."
        : "Cześć! Akurat miałam o Tobie pomyśleć — mówi miseczka.",
  );
}

// Gdy w pokoiku spokój, sprawdzamy, czy nie czeka Wielki dzień.
function watchGrowth() {
  if (mode !== "dom" || touching || !readyToGrow(dom.pet())) return;
  bigDay.start();
}

let last = 0;
let quiet = 0;
function frame(time) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (time - last) / 1000 || 0);
  last = time;
  if (paused || frozen || screen !== "dom" || !dom.pet()) return;
  // Spokojne chwile rysują się 30 razy na sekundę, dotyk i zabawy — za każdym odświeżeniem ekranu.
  quiet += dt;
  const calm = !touching && mode !== "zabawa";
  if (calm && quiet < 1 / 31) return;
  step(quiet);
  quiet = 0;
}

function step(dt) {
  sinceTick += dt;
  sinceSave += dt;
  sinceTouch += dt;
  if (sinceTick >= TICK) {
    sinceTick = 0;
    tick();
  }
  if (dirty && sinceSave >= SAVE_EVERY) flushSave(false);
  if (mode === "zabawa") playroom.update(dt);
  else if (mode !== "babcia") {
    // Głaskanie, mycie i zabawa zabawką kończą się same, gdy palec odpocznie.
    if (!touching && sinceTouch > 0.8 && ["glaskane", "mycie", "zabawa"].includes(view.animation()))
      view.play(calmAnimation());
    behaviour.update(dt, mode === "dom" && !touching && sinceTouch > 2 && view.animation() === "stoi");
    sleep.update(dt);
    clinic.update(dt);
    watchGrowth();
  }
  view.update(dt);
}

// ---------- Przyciski, pauza, klawiatura ----------

button("nakarm", "karmienie", "Nakarm");
button("pobaw", "zabawa", "Pobaw się");
button("umyj", "mycie", "Umyj");
button("lampka", "sen", "Lampka");
button("sztuczki", "sztuczki", "Sztuczki");
button("kramik", "kramik", "Kramik");
button("album", "album", "Album");
button("domownicy", "zwierzatka", "Domownicy");
button("apteczka", "apteczka", "Apteczka");
find("pauza").innerHTML = UI_ICONS.pause;

// Przycisk działa tylko w spokojnym pokoiku (Wielki dzień, zabawa i Babcia mają pierwszeństwo).
const whenHome = (run) => () => {
  if (mode !== "dom" || paused) return;
  sound("klik");
  run();
};
find("nakarm").addEventListener("click", whenHome(feeding.open));
find("pobaw").addEventListener("click", whenHome(playroom.open));
find("umyj").addEventListener("click", whenHome(washing.open));
find("sztuczki").addEventListener("click", whenHome(tricks.open));
find("kramik").addEventListener(
  "click",
  whenHome(() => shop.open()),
);
find("album").addEventListener("click", whenHome(album.open));
find("domownicy").addEventListener("click", whenHome(album.openFriends));
find("apteczka").addEventListener("click", whenHome(clinic.open));
find("lampka").addEventListener("click", () => {
  if (paused) return;
  sound("klik");
  if (sleep.asleep()) {
    sleep.stop();
    later(3.5, () => tutorial.next());
  } else if (mode === "dom") sleep.start();
});

const pause = createPauseMenu({
  root,
  gameId: GAME_ID,
  guide: guideFor(GAME_ID),
  audio: () => audio,
  onResume: () => setPaused(false),
  onRestart: () => {
    setPaused(false);
    playroom.restart();
  },
  onExit: () => {
    saveNow();
    cloud?.flush?.();
    location.assign("../");
  },
  endAction: {
    label: "Zakończ zabawę",
    visible: () => mode === "zabawa",
    onClick: () => {
      setPaused(false);
      playroom.stop();
    },
  },
});

function setPaused(on) {
  paused = on;
  if (on) pause.open("gracz");
}
find("pauza").addEventListener("click", () => setPaused(true));

document.addEventListener("keydown", (event) => {
  if (paused || event.altKey || event.ctrlKey || event.metaKey || document.querySelector(".sowie-ui-backdrop")) return;
  if (mode === "zabawa") playroom.key(event);
  else if (event.key === "Escape" && drawer.id()) {
    event.preventDefault();
    drawer.close();
  }
});

document.addEventListener("visibilitychange", () => {
  if (!ready || !dom.pet()) return;
  if (document.visibilityState === "hidden") {
    tick();
    saveNow();
    if (mode === "zabawa" && !paused) setPaused(true);
  } else comeHome();
});
window.addEventListener("pagehide", () => ready && dom.pet() && saveNow());

// ---------- Start ----------

(async function start() {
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
  if (dom.pet()) {
    showScreen("dom");
    enterRoom();
    comeHome();
    if (mode === "dom" && tutorial.step()) later(3, () => tutorial.next());
    else if (mode === "dom" && basketWaiting(state) && !told.has("koszyk")) {
      told.add("koszyk");
      later(5, () => mode === "dom" && say("Przed domem stoi koszyk. Zajrzyj do Domowników!"));
    }
  } else baskets.show();
  ready = true;
  countForEvents();
  requestAnimationFrame(frame);
})();

fetch(new URL("audio.json", AUDIO_BASE))
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`audio.json: ${response.status}`))))
  .then((manifest) => {
    audio = createAudio({ manifest, baseUrl: AUDIO_BASE, preloadOnUnlock: GAME_SOUNDS });
    if (cloud) connectAudioSettings(audio, cloud);
    audio.bindUnlock(window, { ignore: (event) => Boolean(event.target?.closest?.("a[href]")) });
    if (manifest.music?.[MUSIC]) audio.playMusic(MUSIC)?.catch?.(() => {});
  })
  .catch(() => {});

// ---------- Haki testowe ----------

window.SowiPupil = Object.freeze({
  ready: () => ready,
  screen: () => screen,
  mode: () => mode,
  state: () => JSON.parse(JSON.stringify(state)),
  pet: () => JSON.parse(JSON.stringify(dom.pet())),
  animation: () => view.animation(),
  bubble: () => (bubble.hidden ? "" : bubble.textContent),
  adopt: (choice) => dom.adopt(choice),
  // Stan podany przez test (np. zwierzątko w wybranym etapie); czas liczy się od teraz.
  load(next) {
    state = loadState(next);
    showScreen("dom");
    enterRoom();
    comeHome();
  },
  patch(changes) {
    dom.setPet({ ...dom.pet(), ...changes });
    refresh();
  },
  setState(changes) {
    dom.state = { ...state, ...changes };
    refresh();
  },
  // Przesuwa zegar gry o `ms` i udaje powrót do gry (`back`) albo zwykły upływ czasu.
  skip(ms, { back = true } = {}) {
    shift += ms;
    if (back) comeHome();
    else tick();
  },
  step: (seconds, dt = 1 / 30) => {
    for (let time = 0; time < seconds; time += dt) step(dt);
  },
  petAt: () => {
    const box = scene.host.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height * 0.62, width: box.width };
  },
  game: () => playroom.state(),
  finishGame: (score) => playroom.finish(score),
  clinicStep: () => clinic.step(),
  washing: () => washing.progress(),
  stars: () => sleep.stars(),
  tutorial: () => tutorial.step(),
  freeze: (on = true) => (frozen = on),
  settings,
  music: () => audio?.currentMusic?.() ?? null,
  params: () => Object.fromEntries(params),
});
