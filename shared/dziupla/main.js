// Sowia Dziupla — ekran startowy SowieGry (`index.html`; Analiza 7, od etapu D2 — do 2026-11-29 podgląd `dziupla.html`).
// Pokój z ozdobami z zapisu (`profil.dziupla`,
// shared/dziupla/state.js), tablica korkowa z kartami gier z menu (shared/menu/games.js — te same ilustracje, rekordy,
// „Graj” i „Jak grać?”), Sówka w wyglądzie gracza, piórka i Wypluffki na górnym pasku (Analiza 7b, rozdz. 6), dolny
// pasek. Od D3 + W4: Szafa (shared/dziupla/szafa.js) i wspólny Sowi Butik z dwiema walutami (shared/dziupla/butik.js),
// okienko „wpłynęło…”, ulotka oferty dnia i poziom VIP (shared/dziupla/bank.js). Od 2026-11-29 Dziupla jest ekranem
// startowym (decyzja właściciela); dawne menu z zakładkami jest pod `menu.html` — „Więcej” (Akademia, Rekordy, Jak
// grać, Ustawienia) i Galeria prowadzą tam do etapów D6–D7. Od D4 Dekorator Dziupli (shared/dziupla/dekorator.js,
// przycisk „Dekoruj” na dolnym pasku).
import { connectAudioSettings, createAudio } from "../engine/audio.js";
import { createLoop } from "../engine/loop.js";
import { createAtlas } from "../engine/sprites.js";
import { guideFor } from "../meta/guides-data.js";
import { taskProgress } from "../meta/progress.js";
import { linkSpecies, reconcileLooks } from "../meta/shop.js";
import { KOZI_ADMIN, vipLevel } from "../meta/wypluffki.js";
import { renderInstallCard } from "../menu/install.js";
import { createArtState, drawCardArt, formatNumber, renderGameCards } from "../menu/games.js";
import { renderGuide } from "../ui/guide-view.js";
import { ICONS } from "../ui/icons.js";
import { openModal } from "../ui/modal.js";
import { createToasts } from "../ui/toasts.js";
import { SPRITES, SVG_BASE } from "../world/catalog.js";
import { createOwlAnimator, drawOwl } from "../world/owl.js";
import {
  NAV_ICONS,
  WYPLUFFKA_SVG,
  ceilingSvg,
  cushionSvg,
  rugSvg,
  toySvg,
  vendingSvg,
  wardrobeSvg,
  windowSvg,
} from "./art.js";
import { flyerFor, markNoticeSeen, noticeTitle, topUpNotice } from "./bank.js";
import { createStore, openShop } from "./butik.js";
import { uiIcon } from "./butik-icons.js";
import { openDecorator } from "./dekorator.js";
import { openTopUp } from "./doladuj.js";
import { openWardrobe } from "./szafa.js";
import { drawPotPlant, fitPlantScale, plantShapesFor } from "./plants.js";
import { dayKey } from "../meta/academy.js";
import { rzucDzis, wynikDnia } from "./rzut-dnia.js";
import { resolvePlaced, shelfSlots, unlockContext } from "./state.js";

const cloud = window.SowieCloud;
const platform = window.SowiePlatform;
const AUDIO_BASE = new URL("../../assets/audio/", import.meta.url).href;
const SOUNDS = ["klik", "hu-hu", "zakup", "rekord"];
const GREETINGS = [
  "Hu-hu! W co dziś gramy?",
  "Witaj w mojej dziupli!",
  "Tablica z grami czeka — wybierz kartę!",
  "Kózki znowu coś zbroiły…",
  "Hu-hu! Miło Cię widzieć!",
];
// Duża roślina na podłodze → roślinka z Sowich Ogrodów (pozostałe rysunki — etap D5).
const BIG_PLANTS = Object.freeze({
  "roslina:monstera": "ogrody:monstera",
  "roslina:sowi-storczyk": "ogrody:sowiStorczyk",
});

// Gęstość pikseli płócien (najwyżej 2).
const dpr = () => Math.min(2, window.devicePixelRatio || 1);
const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
// Bez animacji: ograniczenie ruchu w systemie albo wyłączone „Efekty”.
const calm = () =>
  Boolean(motionQuery?.matches) || document.documentElement.classList.contains("sowie-reduced-effects");
// Profil gracza ({} przed wczytaniem), wybrany dodatek sowy i skrót do querySelector.
const profile = () => cloud?.profile?.() || {};
const cosmetic = () => profile().cosmetics?.selected || "none";
const $ = (selector) => document.querySelector(selector);

// ---------- Ikony, komunikaty, dźwięk ----------

for (const node of document.querySelectorAll("[data-dz-icon]")) {
  node.innerHTML = ICONS[node.dataset.dzIcon] || NAV_ICONS[node.dataset.dzIcon] || "";
}
$("[data-dz-more]").innerHTML = ICONS.settings;
$("[data-dz-wypluffka-icon]").innerHTML = WYPLUFFKA_SVG;
// Piórko Sowiej Akademii przy liczniku piórek — rysunek z Sowiego Butiku (zadanie 6.12, dawniej emoji 🪶).
$("[data-dz-feather-icon]").innerHTML = uiIcon("piorko", { inline: true });

const toasts = createToasts({ root: document.body });
window.SowieNotifications ||= {
  // Komunikaty Akademii i Galerii: jeden napis „tytuł · szczegół · nagroda”.
  toast({ title = "", detail = "", reward = "", kind = "info" } = {}) {
    const text = [title, detail, reward].filter(Boolean).join(" · ");
    return toasts.show(text, { kind: kind === "important" || kind === "mission" ? "reward" : "info", duration: 3200 });
  },
};

let audio = null;
// Efekt dźwiękowy po odblokowaniu dźwięku pierwszym dotknięciem (brak dźwięku nie przeszkadza); `options` — głośność
// i wysokość (shared/engine/audio.js `play`).
function sound(name, options) {
  if (!audio?.state().unlocked) return;
  audio.preload([name]).then(() => {
    try {
      audio.play(name, options);
    } catch (_error) {
      // Brak dźwięku nie przeszkadza w Dziupli.
    }
  });
}
fetch(new URL("audio.json", AUDIO_BASE))
  .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`audio.json: ${response.status}`))))
  .then((manifest) => {
    audio = createAudio({ manifest, baseUrl: AUDIO_BASE, preloadOnUnlock: SOUNDS });
    connectAudioSettings(audio, cloud);
    audio.bindUnlock(window, { ignore: (event) => Boolean(event.target?.closest?.("a[href]")) });
  })
  .catch((error) => console.warn("SowieGry: Dziupla bez dźwięku", error));

const atlas = createAtlas({ catalog: SPRITES, baseUrl: SVG_BASE });

// ---------- Pokój ----------

let placed = resolvePlaced(null, unlockContext({}));
let shelf = [];
const plantCanvas = $("[data-dz-plant]");

// Rysuje pokój z zapisu: sufit, okno, szafę, automat, poduszkę, dywan, obrazek z Galerii i miejsca na półce (liczba
// zależy od postępu).
function renderRoom() {
  const context = unlockContext({ profile: profile(), wallet: cloud?.bank?.wallet?.() });
  placed = resolvePlaced(profile().dziupla, context);
  $("[data-dz-ceiling]").innerHTML = placed.sufit ? ceilingSvg(placed.sufit) : "";
  $("[data-dz-window]").innerHTML = placed.okno ? windowSvg(placed.okno) : "";
  $("[data-dz-wardrobe]").innerHTML = wardrobeSvg(placed.szafa);
  $("[data-dz-vending]").innerHTML = vendingSvg();
  $("[data-dz-cushion]").innerHTML = cushionSvg(placed.miejsce);
  $("[data-dz-rug]").innerHTML = placed.dywan ? rugSvg(placed.dywan) : "";
  renderToy();
  const gallery = window.SowieOwlGallery;
  const photo = gallery?.PHOTOS?.find((entry) => entry.id === placed.obrazek);
  const picture = $("[data-dz-picture]");
  picture.hidden = !photo;
  if (photo) $("[data-dz-photo]").src = gallery.thumbUrl(photo, 400);

  const count = shelfSlots(context);
  const slots = $("[data-dz-shelf-slots]");
  slots.replaceChildren();
  shelf = [];
  for (let index = 1; index <= count; index += 1) {
    const id = placed[`polka-${index}`];
    // Miejsce na półce to przycisk: stuknięcie otwiera Dekorator z wyborem roślinki (etap D4).
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = `dz-slot${id ? "" : " is-empty"}`;
    slot.dataset.slot = `polka-${index}`;
    slot.setAttribute("aria-label", `Miejsce ${index} na półce — ${id ? "zmień roślinkę" : "postaw roślinkę"}`);
    if (id) slot.dataset.plant = id;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    slot.appendChild(canvas);
    slots.appendChild(slot);
    shelf.push({ id, slot, canvas, shapes: null, bounds: null });
  }
  layout();
}

// Dopasowuje rozmiar płótna do jego pudełka na stronie; false, gdy płótno jest niewidoczne.
function sizeCanvas(canvas) {
  const box = canvas.getBoundingClientRect();
  if (!box.width) return false;
  const width = Math.round(box.width * dpr());
  const height = Math.round(box.height * dpr());
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return true;
}

// Roślinka na półce: doniczka stoi dolną krawędzią na dole płótna, a dół płótna to górna krawędź deski (uwaga D1a).
function drawShelfPlant(entry, time) {
  if (!entry.id || !sizeCanvas(entry.canvas)) return;
  const context = entry.canvas.getContext("2d");
  entry.shapes ||= plantShapesFor(context);
  const scale = dpr();
  const width = entry.canvas.width / scale;
  const height = entry.canvas.height / scale;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, entry.canvas.width, entry.canvas.height);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  // Płótno jest szersze od miejsca na półce i sięga wyżej (dziupla.css) — liście mają gdzie się zmieścić.
  entry.bounds = drawPotPlant(context, entry.shapes, entry.id, {
    x: width / 2,
    bottom: height,
    scale: fitPlantScale(width, height),
    stage: 5,
    time,
    pot: placed.doniczki,
  });
}

let bigShapes = null;
// Duża roślina na podłodze (tylko te z rysunkiem z Sowich Ogrodów; inne ukrywają płótno).
function drawBigPlant(time) {
  const id = BIG_PLANTS[placed.roslina] || null;
  plantCanvas.hidden = !id;
  if (!id || !sizeCanvas(plantCanvas)) return;
  const context = plantCanvas.getContext("2d");
  bigShapes ||= plantShapesFor(context);
  const scale = dpr();
  const width = plantCanvas.width / scale;
  const height = plantCanvas.height / scale;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, plantCanvas.width, plantCanvas.height);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  drawPotPlant(context, bigShapes, id, {
    x: width / 2,
    bottom: height,
    scale: fitPlantScale(width, height),
    stage: 5,
    time,
  });
}

// ---------- Sówka ----------

const owlButton = $("[data-dz-owl]");
const owlCanvas = owlButton.querySelector("canvas");
const owl = { animator: createOwlAnimator(), jump: -1, cheer: 0, greeting: 0 };

// Rysuje Sówkę w wyglądzie gracza (z podskokiem po stuknięciu).
function drawSowka() {
  if (!atlas.ready() || !sizeCanvas(owlCanvas)) return;
  const context = owlCanvas.getContext("2d");
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, owlCanvas.width, owlCanvas.height);
  const unit = owlCanvas.height / 1.6;
  context.setTransform(unit, 0, 0, unit, 0, 0);
  const t = owl.jump >= 0 ? owl.jump / 0.55 : -1;
  const lift = t >= 0 && t <= 1 ? 4 * 0.28 * t * (1 - t) : 0;
  drawOwl(context, atlas, owlCanvas.width / unit / 2, 1.52 - lift, {
    state: owl.animator.state(),
    size: 1.15,
    cosmetic: cosmetic(),
    lift: lift / 0.28,
    shadow: false,
  });
}

// Krok animacji Sówki: skok (0,55 s), radość (1,1 s), stanie.
function updateSowka(step) {
  if (owl.jump >= 0) {
    owl.jump += step;
    owl.animator.set("skok");
    if (owl.jump > 0.55) {
      owl.jump = -1;
      owl.cheer = 1.1;
      owl.animator.land(0.8);
    }
  } else if (owl.cheer > 0) {
    owl.cheer -= step;
    owl.animator.set("radosc");
  } else owl.animator.set("stoi");
  owl.animator.update(step);
}

owlButton.addEventListener("click", () => {
  owl.greeting = (owl.greeting + 1) % GREETINGS.length;
  $("[data-dz-bubble]").textContent = GREETINGS[owl.greeting];
  if (calm()) {
    owl.cheer = 0;
    drawSowka();
  } else owl.jump = 0;
  sound("hu-hu");
});

// ---------- Zabawka na podłodze: Złota k20 i „rzut dnia” ----------

const toyButton = $("[data-dz-toy]");
let toyTimer = 0;

// Rysuje zabawkę z miejsca „Zabawka” (na razie rysunek ma tylko Złota k20); w trakcie rzutu nie przerywa turlania.
function renderToy() {
  if (toyTimer) return;
  const svg = placed.zabawka ? toySvg(placed.zabawka, wynikDnia(profile(), dayKey())) : "";
  toyButton.hidden = !svg;
  toyButton.innerHTML = svg;
  toyButton.setAttribute("aria-label", "Złota k20 — rzut dnia");
}

toyButton.addEventListener("click", () => {
  if (toyTimer) return;
  const rzut = rzucDzis({ cloud, academy: window.SowieAcademy, dzien: dayKey() });
  // Koniec turlania: wynik na kostce i wróżba w dymku Sówki.
  const finish = () => {
    clearInterval(toyTimer);
    toyTimer = 0;
    toyButton.classList.remove("is-turla");
    renderToy();
    const bubble = $("[data-dz-bubble]");
    bubble.textContent = rzut.tekst;
    bubble.classList.add("is-wrozba");
    if (rzut.nowy && rzut.wynik === 20) sound("rekord");
  };
  if (!rzut.nowy || calm()) {
    finish();
    return;
  }
  sound("klik");
  toyButton.classList.add("is-turla");
  let left = 11;
  toyTimer = setInterval(() => {
    left -= 1;
    if (left) toyButton.innerHTML = toySvg(placed.zabawka, 1 + Math.floor(Math.random() * 20));
    else finish();
  }, 90);
});

// ---------- Tablica korkowa ----------

const cardsRoot = $("[data-dz-cards]");
const cards = renderGameCards({
  root: cardsRoot,
  platform,
  onGuide: (gameId, trigger) => openGuide(gameId, trigger),
  // Gra do zdobycia w evencie — dopiero, gdy gracz ją ma (przed wczytaniem profilu też jej nie ma).
  include: (game) => platform.gameUnlocked(game, profile()),
});
cardsRoot.querySelector(".menu-path-line")?.remove();

// Okno „Jak grać” gry z przyciskami „Rozumiem” i „Graj”.
function openGuide(gameId, trigger) {
  const guide = guideFor(gameId);
  const game = platform.GAME_REGISTRY.find((entry) => entry.id === gameId);
  if (!guide) return;
  openModal({
    title: `Jak grać — ${guide.title}`,
    content: renderGuide(guide, { atlas, sprites: SPRITES }),
    className: "is-guide",
    actions: [
      { label: "Rozumiem", onClick: (close) => close() },
      { label: "Graj", primary: true, onClick: () => game && location.assign(game.path) },
    ],
    onClose: () => trigger?.focus?.({ preventScroll: true }),
  });
}

const visibility = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const card = cards.cards.find((item) => item.canvas === entry.target);
      if (card) card.visible = entry.isIntersecting;
    }
  },
  { root: $("[data-dz-board]") },
);
// Każda karta: sówka z własnym mruganiem i śledzenie, czy widać ilustrację.
function prepareCard(card) {
  card.art = createArtState();
  card.dirty = true;
  visibility.observe(card.canvas);
}
for (const card of cards.cards) prepareCard(card);

// Rekordy na kartach i karta świeżo zdobytej gry (po wczytaniu profilu i zaraz po finale eventu).
function renderCards() {
  const added = cards.odkryj();
  for (const card of added) prepareCard(card);
  cards.updateRecords(profile().records || {}, Boolean(cloud?.isReady?.()));
  if (added.length) layout();
}

// Rysuje ilustrację karty gry na tablicy korkowej.
function drawCard(card, time) {
  if (!atlas.ready() || !card.canvas.width) return;
  const context = card.canvas.getContext("2d");
  const scale = dpr();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, card.canvas.width, card.canvas.height);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  card.art.cosmetic = cosmetic();
  drawCardArt(context, atlas, card.game.id, time, card.canvas.width / scale, card.canvas.height / scale, card.art);
  card.dirty = false;
}

// Kartka „Zadania dnia” z kropkami (bez zadania tygodnia).
function renderTasks() {
  const note = $("[data-dz-tasks]");
  const tasks = taskProgress(window.SowieAcademy?.snapshot?.()).filter((task) => task.id !== "weekly");
  note.hidden = !tasks.length;
  const done = tasks.filter((task) => task.done).length;
  note.innerHTML = `Zadania dnia: ${tasks
    .map((task) => `<span class="dz-dot${task.done ? " is-done" : ""}" aria-hidden="true"></span>`)
    .join("")} <span class="dz-visually-hidden">${done} z ${tasks.length}</span>`;
}

// ---------- Górny pasek: piórka i Wypluffki ----------

// Liczba piórek na górnym pasku.
function renderFeathers() {
  const feathers = window.SowieAcademy?.snapshot?.()?.feathers;
  $("[data-dz-feathers] strong").textContent = formatNumber(feathers || 0);
}

// Nowy stan portfela Wypluffków: saldo, poziom VIP, zwroty, ulotka, pokój i okienko „wpłynęło”.
function renderWallet(wallet) {
  $("[data-dz-saldo]").textContent = wallet ? formatNumber(wallet.saldo) : cloud?.bank?.known?.() ? "0" : "–";
  $("[data-dz-wallet]").dataset.vip = vipLevel(wallet?.wydano || 0).id;
  // Zwrot w panelu admina: zwrócona skórka wraca do „bez” (Analiza 7b, rozdz. 12.3).
  reconcileLooks({ cloud, wallet });
  renderFlyer();
  renderRoom();
  showNotice(wallet);
}

// „Doładuj Wypluffki” (shared/dziupla/doladuj.js).
const topUp = (trigger, onClose) => openTopUp({ cloud, atlas, sound, trigger, cosmetic: cosmetic(), onClose });

// Szafa i Sowi Butik — jedna logika zakupu i zakładania (shared/dziupla/butik.js).
let wardrobe = null;
// Gry, których rzeczy są w sprzedaży (`requires` w katalogu Wypluffków): tylko te z zapisem stanu w bazie — Sowia Farma
// od F9b (`cloud.savesGame("farma")`), bo odebrane rzeczy muszą trafić do zapisanej farmy (W8).
const shopGames = (platform?.GAME_REGISTRY || []).filter((game) => cloud?.savesGame?.(game.id)).map((game) => game.id);
const store = createStore({
  cloud,
  platform,
  sound,
  topUp,
  games: shopGames,
  // Zakup albo zmiana wyglądu w Butiku: przerysowanie kart, pokoju, ulotki i Szafy.
  onChange: () => {
    for (const card of cards.cards) card.dirty = true;
    renderRoom();
    renderFlyer();
    wardrobe?.redraw?.();
  },
});
// Sowi Butik (zakładka, oferta dnia i element, który go otworzył — w `options`).
const shop = (options = {}) => openShop({ store, cloud, topUp, ...options });
// Dekorator Dziupli (etap D4): lista miejsc albo od razu wybór dla jednego miejsca (np. „polka-2”).
const decorate = (trigger, slot = null) => openDecorator({ cloud, store, trigger, slot, onChange: () => renderRoom() });
// Szafa (zapamiętana, żeby przerysować podgląd po przebudowie atlasu).
const openSzafa = (trigger, tab) => {
  wardrobe = openWardrobe({ store, cloud, atlas, tab, trigger });
  return wardrobe;
};
$("[data-dz-wypluffki]").addEventListener("click", (event) => shop({ tab: "sowka", trigger: event.currentTarget }));
$("[data-dz-topup]").addEventListener("click", (event) => topUp(event.currentTarget));
$("[data-dz-vending]").addEventListener("click", (event) => shop({ tab: "sowka", trigger: event.currentTarget }));
$("[data-dz-wardrobe]").addEventListener("click", (event) => openSzafa(event.currentTarget));

// Ulotka „Oferta dnia” na końcu tablicy korkowej (po kartach gier — nigdy nad nimi).
function renderFlyer() {
  const flyer = $("[data-dz-flyer]");
  const offer = flyerFor(store.offerId());
  flyer.hidden = !offer;
  if (!offer) return;
  flyer.innerHTML = `<strong>${offer.text}</strong><span>${offer.label}</span><small>Sowi Butik — stuknij</small>`;
  flyer.setAttribute("aria-label", `${offer.text}: ${offer.label} — Sowi Butik`);
}
$("[data-dz-flyer]").addEventListener("click", (event) => {
  const section = store.tile(store.offerId())?.section;
  const tab = ["ozdoby", "polka"].includes(section) ? "dziupla" : "sowka";
  shop({ tab, offer: true, trigger: event.currentTarget });
});

// „Sowi Bank: wpłynęło… 🎉” — raz na doładowanie (profil zapamiętuje czas — `shop.bank.widziane`).
let noticeShown = 0;
// Okienko „Sowi Bank: wpłynęło…” — raz na doładowanie, z notką Koziego Admina.
function showNotice(wallet) {
  if (!cloud?.isReady?.()) return;
  const notice = topUpNotice(wallet, profile());
  if (!notice || notice.at === noticeShown) return;
  noticeShown = notice.at;
  markNoticeSeen(cloud, notice.at);
  $("[data-dz-bubble]").textContent = "Hu-hu! Wpłynęły Wypluffki!";
  sound("rekord");
  openModal({
    title: noticeTitle(notice),
    content: notice.notka
      ? `${KOZI_ADMIN.kto} pisze: „${notice.notka}”`
      : `${KOZI_ADMIN.kto} zatwierdził Twoje hu-hu. Hu-hu!`,
    className: "is-bank-notice",
    actions: [{ label: "Hu-hu!", primary: true, onClick: (close) => close() }],
  });
}

// ---------- Sowie Eventy (Analiza 15) ----------

let guest = null;
let guestLoading = null;
// Gość eventu, karta sprawy i Teczka (SowieEventy/silnik/dziupla.js) — wczytywane dopiero, gdy admin włączył event. Błąd
// eventu nie może zatrzymać Dziupli, dlatego kończy się tylko wpisem w konsoli.
function loadGuest() {
  if (!cloud?.eventy?.aktywny?.()) return Promise.resolve(guest);
  guestLoading ||= import("../../SowieEventy/silnik/dziupla.js")
    .then(({ createGosc }) => {
      guest = createGosc({
        cloud,
        platform,
        sound,
        bubble: (text) => {
          $("[data-dz-bubble]").textContent = text;
        },
        // Nagrodą może być gra albo ozdoba: karta gry i pokój zmieniają się od razu, bez odświeżania strony.
        onNagroda() {
          renderCards();
          renderRoom();
        },
      });
      return guest;
    })
    .catch((error) => {
      guestLoading = null;
      console.warn("SowieGry: Dziupla bez eventu", error);
      return null;
    });
  return guestLoading;
}

// ---------- Dolny pasek i „Więcej” ----------

// Okno „Więcej”: Butik, Szafa i odnośniki do menu.html (Akademia, Jak grać, Ustawienia, dawne menu).
function openMore(trigger) {
  const list = document.createElement("ul");
  list.className = "dz-sheet-links";
  list.innerHTML = [
    ["shop", "Sowi Butik"],
    ["wardrobe", "Szafa"],
    ["menu.html#sowa", "Sowia Akademia, zadania i Rekordy"],
    ["menu.html#jak-grac", "Jak grać"],
    ["menu.html#ustawienia", "Ustawienia"],
    ["menu.html", "Dawne menu z zakładkami"],
  ]
    .map(([target, label]) =>
      target.includes(".html")
        ? `<li><a href="${target}">${label}</a></li>`
        : `<li><button type="button" data-more="${target}">${label}</button></li>`,
    )
    .join("");
  const modal = openModal({
    title: "Więcej",
    content: list,
    actions: [{ label: "Zamknij", onClick: (close) => close() }],
    onClose: () => trigger?.isConnected && trigger.focus?.({ preventScroll: true }),
  });
  list.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-more]")?.dataset.more;
    if (!choice) return;
    modal.close();
    if (choice === "shop") shop({ trigger });
    else openSzafa(trigger);
  });
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest("[data-dz-nav]");
  if (nav?.dataset.dzNav === "gry") {
    $("[data-dz-board]").scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" });
  } else if (nav?.dataset.dzNav === "dekoruj") decorate(nav);
  else if (event.target.closest("[data-dz-shelf-slots] .dz-slot")) {
    const slot = event.target.closest(".dz-slot");
    decorate(slot, slot.dataset.slot);
  } else if (nav?.dataset.dzNav === "szafa") openSzafa(nav);
  else if (nav?.dataset.dzNav === "wiecej") openMore(nav);
  else if (event.target.closest("[data-dz-more]")) openMore(event.target.closest("[data-dz-more]"));
  if (event.target.closest("button:not([disabled])")) sound("klik");
});

// ---------- Rozmiary, rysowanie, animacja ----------

// Po zmianie rozmiaru: płótna kart, roślinki, duża roślina i Sówka.
function layout() {
  for (const card of cards.cards) {
    if (sizeCanvas(card.canvas)) card.dirty = true;
  }
  for (const entry of shelf) drawShelfPlant(entry, time);
  drawBigPlant(time);
  drawSowka();
  if (calm()) drawStatic();
}
new ResizeObserver(() => layout()).observe(document.body);

let time = 0;
let frames = 0;
// Jedna nieruchoma klatka (tryb bez animacji).
function drawStatic() {
  for (const card of cards.cards) drawCard(card, 0.3);
  drawSowka();
}

const loop = createLoop({
  step: 1 / 60,
  // Krok animacji: Sówka i sówki kart.
  update(step) {
    time += step;
    updateSowka(step);
    for (const card of cards.cards) card.art.owl.update(step);
  },
  // Klatka (30 na sekundę): Sówka, widoczne karty, co trzecia klatka roślinki.
  render() {
    frames += 1;
    drawSowka();
    for (const card of cards.cards) if (card.visible || card.dirty) drawCard(card, time);
    // Roślinki (mruganie Sowiego storczyka, kołysanie) — wystarczy co trzecia klatka (ok. 10 razy na sekundę).
    if (frames % 3 === 0) {
      for (const entry of shelf) drawShelfPlant(entry, time);
      drawBigPlant(time);
    }
  },
});
loop.setRenderRate(30);

// Pętla animacji albo — bez ruchu — jedna nieruchoma klatka.
function startAnimation() {
  if (!atlas.ready()) return;
  if (calm()) {
    loop.stop();
    drawStatic();
  } else loop.start();
}
motionQuery?.addEventListener?.("change", startAnimation);

// ---------- Start ----------

// Po wczytaniu albo ponownym wczytaniu profilu: efekty, rekordy, zadania, piórka, pokój, animacja.
function refreshAll() {
  const settings = profile().settings || {};
  document.documentElement.classList.toggle("sowie-reduced-effects", Boolean(settings.reducedEffects));
  renderCards();
  renderTasks();
  renderFeathers();
  renderRoom();
  startAnimation();
}

renderRoom();
renderInstallCard($("[data-dz-install]"));
cards.updateRecords({}, false);
cloud?.ready?.then(() => {
  refreshAll();
  cloud.bank?.onWallet?.(renderWallet);
  // Adresy z zakładką (Analiza 7, rozdz. 8): index.html#butik, #szafa, #dekorator, #doladuj i arkusz eventu (niżej).
  const start = location.hash.slice(1);
  if (start === "butik") shop();
  else if (start === "szafa") openSzafa(null);
  else if (start === "dekorator") decorate(null);
  else if (start === "doladuj") topUp(null);
  // Sowie Eventy: gość od razu albo po włączeniu w panelu admina; adres z nazwą arkusza działającego eventu
  // (#sledztwo — Teczka Sowy Noir, #receptury — Księga Sowy Alchemik) od razu go otwiera.
  loadGuest().then(() => start && start === guest?.adres() && guest.otworz());
  cloud.eventy?.onZmiana?.(loadGuest);
});
cloud?.onProfileReload?.(refreshAll);
window.addEventListener("sowie:academy-changed", () => {
  renderTasks();
  renderFeathers();
  renderRoom();
});
window.addEventListener("sowie:gallery-changed", renderRoom);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) location.reload();
});
linkSpecies(atlas, {
  getCloud: () => cloud,
  // Atlas przebudowany dla nowego gatunku albo skórki: karty, Sówka i podgląd Szafy.
  onChange: () => {
    for (const card of cards.cards) card.dirty = true;
    drawSowka();
    wardrobe?.redraw?.();
    if (calm()) drawStatic();
  },
});
atlas
  .ensure(80 * dpr())
  .then(() => {
    for (const card of cards.cards) card.dirty = true;
    layout();
    startAnimation();
  })
  .catch((error) => console.warn("SowieGry: nie udało się przygotować grafik Dziupli", error));

// Nieprzezroczyste piksele w skrajnej kolumnie albo w górnym wierszu płótna — znak, że rysunek się nie mieści.
function canvasTouchesEdge(canvas) {
  if (!canvas.width || !canvas.height) return false;
  const data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
  // Czy piksel (x, y) nie jest przezroczysty.
  const opaque = (x, y) => data[(y * canvas.width + x) * 4 + 3] > 8;
  for (let y = 0; y < canvas.height; y += 1) if (opaque(0, y) || opaque(canvas.width - 1, y)) return true;
  for (let x = 0; x < canvas.width; x += 1) if (opaque(x, 0)) return true;
  return false;
}

// Dostęp dla testów e2e: rozmieszczenie ozdób, półka (geometria doniczek — uwaga D1a), animacja.
window.SowiaDziupla = Object.freeze({
  placed: () => ({ ...placed }),
  shelf: () =>
    shelf.map((entry) => ({
      id: entry.id,
      slot: entry.slot.dataset.slot,
      canvas: entry.canvas.getBoundingClientRect().toJSON(),
      pot: entry.bounds,
      canvasHeight: entry.canvas.height / dpr(),
      // Czy coś narysowano przy samej krawędzi płótna (lewej, prawej, górnej) — liście ucięte (uwaga z 2026-11-29).
      touchesEdge: canvasTouchesEdge(entry.canvas),
    })),
  plantTouchesEdge: () => canvasTouchesEdge(plantCanvas),
  board: () => $("[data-dz-shelf-board]").getBoundingClientRect().toJSON(),
  atlas,
  frames: () => frames,
  animating: () => loop.isRunning(),
  topUp,
  shop,
  wardrobe: (tab) => openSzafa(null, tab),
  decorate: (slot) => decorate(null, slot),
  store,
});
