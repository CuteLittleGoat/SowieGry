// Sowi Pupil — oprawa zabaw (Analiza 17, rozdz. 6): wybór w szufladzie, pole gry na scenie pokoiku, licznik wyniku,
// wskaźnik klawiatury, okno wyniku z Guzikami i rekordy. Każda zabawa to osobny moduł z funkcją `create(pole)`, która
// zwraca `{ update(dt), pointer(rodzaj, x, y), key?(klawisz), destroy?() }`. Nie da się przegrać ani niczego stracić.
//
// `pole` dla zabawy: `tyl` i `przod` (grupy SVG 400 × 440 za zwierzątkiem i przed nim), `zwierzak` (animacje i miejsce),
// `etap`, `losuj()`, `spokojnie` („Mniej ruchu”), `dzwiek`, `glos`, `powiedz`, `drobina`, `wybuch`, `wynik(tekst)`
// i `koniec({ punkty, tekst })`.
import { openModal } from "../../shared/ui/modal.js";
import { ENERGY } from "../config.js";
import { ICONS } from "../ikony.js";
import { play } from "../opieka.js";
import { card } from "../ui/szuflada.js";
import { createPeekaboo } from "./akuku.js";
import { createBubbles } from "./banki.js";
import { createEcho } from "./echo.js";
import { createFlight } from "./lot.js";
import { gamePicture } from "./obrazki.js";
import { createSong } from "./piesn.js";
import { createFountain } from "./pilka.js";
import { createHay } from "./siano.js";
import { createRocks } from "./skalki.js";
import { createScarf } from "./szalik.js";

export const GAMES = Object.freeze({
  siano: { create: createHay, tlo: "linear-gradient(180deg, #ffe9b8 0%, #ffd9a0 60%, #e8b96f 60%)" },
  skalki: { create: createRocks, tlo: "linear-gradient(180deg, #9fdcff 0%, #e9f8ff 70%, #d6f0c8 100%)" },
  szalik: { create: createScarf, tlo: "linear-gradient(180deg, #bfe9ff 0%, #f0fbe4 58%, #a5dc8c 58%)" },
  akuku: { create: createPeekaboo, tlo: "linear-gradient(180deg, #24466b 0%, #3b6b74 70%, #2e5b4a 100%)" },
  echo: { create: createEcho, tlo: "linear-gradient(180deg, #3d3a6b 0%, #6a5fa8 70%, #8f7cc4 100%)" },
  lot: { create: createFlight, tlo: "linear-gradient(180deg, #8fd3ff 0%, #ffe9d6 100%)" },
  banki: { create: createBubbles, tlo: "linear-gradient(180deg, #cdeef6 0%, #8fd8ee 100%)" },
  pilka: { create: createFountain, tlo: "linear-gradient(180deg, #ffe3c4 0%, #fff6e3 60%, #cdeef6 100%)" },
  piesn: { create: createSong, tlo: "linear-gradient(180deg, #2f4f8f 0%, #4a8fc9 60%, #3a7ab0 100%)" },
});
export const GAME_IDS = Object.freeze(Object.keys(GAMES));

const layerSvg = '<svg viewBox="0 0 400 440" aria-hidden="true"><g></g></svg>';
// Szybkość wskaźnika klawiatury (jednostki pola na sekundę).
const CURSOR = 260;
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export function createPlayroom(dom) {
  let game = null;
  let info = null;
  let ended = null;
  let modal = null;
  let cursor = null;
  const held = new Set();
  const top = dom.root.querySelector("[data-gra-gora]");
  const field = document.createElement("div");
  field.className = "pupil-gra-pole";
  field.hidden = true;
  dom.scene.stage.append(field);

  // ---------- Wybór ----------

  function open() {
    const pet = dom.pet();
    dom.goTo("wybor");
    const list = document.createElement("div");
    list.className = "pupil-karty is-trzy";
    list.append(
      ...dom.species().zabawy.map((item) => {
        const locked = pet.etap < item.etap;
        const best = dom.state.rekordy[item.id];
        return card({
          picture: locked ? ICONS.klodka : gamePicture(item.id),
          name: item.nazwa,
          note: locked ? "gdy podrośnie" : best ? `najlepiej: ${describe(item.id, best)}` : "nowa zabawa!",
          data: { zabawa: item.id },
          disabled: locked,
          onClick: () => {
            dom.sound("klik");
            start(item.id);
          },
        });
      }),
    );
    const tired = pet.potrzeby.energia <= ENERGY.zmeczenie;
    dom.drawer.open({ id: "zabawy", title: "W co się bawimy?", content: list, onClose: dom.backHome });
    if (tired) dom.say("Ziew… Można się bawić, ale po drzemce jest więcej Guzików.");
  }

  // ---------- Gra ----------

  // Palec prowadzący zabawę (`pointerId`); null — ekranu nikt nie dotyka.
  let pointer = null;

  function start(id) {
    const pet = dom.pet();
    info = dom.species().zabawy.find((item) => item.id === id);
    if (!info || pet.etap < info.etap) return;
    clear();
    dom.drawer.close("zamiana");
    dom.goTo("zabawa");
    ended = null;
    cursor = null;
    held.clear();
    // Palec trzymany do końca poprzedniej zabawy podnosi się już poza polem — nie może zablokować następnej.
    pointer = null;
    dom.scene.setPlaying(true);
    dom.scene.stage.parentElement.style.setProperty("--gra-tlo", GAMES[id].tlo);
    for (const name of ["gra-tyl", "gra-przod"]) dom.scene.layer(name).innerHTML = layerSvg;
    const group = (name) => dom.scene.layer(name).querySelector("g");
    top.hidden = false;
    top.innerHTML = `<h2>${info.nazwa}</h2><span class="pupil-gra-wynik" data-wynik></span><button type="button" class="sowie-ui-button" data-dosc>Dość</button>`;
    top.querySelector("[data-dosc]").addEventListener("click", stop);
    field.hidden = false;
    dom.scene.layout();
    dom.view.play("stoi", { restart: true });
    dom.say(info.opis, { time: 4.5 });
    game = GAMES[id].create({
      tyl: group("gra-tyl"),
      przod: group("gra-przod"),
      zwierzak: {
        play: dom.view.play,
        place: dom.scene.place,
        spot: dom.scene.spot,
        look: dom.view.lookAt,
        art: dom.view.art,
        // Punkt rysunku (240 × 240) → miejsce na polu.
        point([x, y]) {
          const spot = dom.scene.spot();
          return { x: spot.x + (x - 120) * spot.scale, y: spot.y + (y - 222) * spot.scale };
        },
        show: (on) => (dom.scene.host.style.visibility = on ? "" : "hidden"),
      },
      etap: pet.etap,
      losuj: Math.random,
      spokojnie: dom.reducedMotion(),
      dzwiek: dom.sound,
      glos: dom.voice,
      powiedz: (text, options) => dom.say(text, options),
      drobina: dom.scene.bit,
      wybuch: dom.scene.burst,
      wynik: (text) => {
        const node = top.querySelector("[data-wynik]");
        if (node) node.textContent = text;
      },
      koniec: finish,
    });
    dom.tutorial.done("zabawa");
  }

  function clear() {
    game?.destroy?.();
    game = null;
    field.hidden = true;
    top.hidden = true;
    dom.scene.setPlaying(false);
    dom.scene.host.style.visibility = "";
    dom.scene.place({ x: 200, y: 398, scale: 1, turn: 0 });
    dom.scene.clearBits();
    dom.view.lookAt(0, 0);
  }

  // Wyjście przed końcem: bez nagrody, ale też bez żadnej straty.
  function stop() {
    if (!game && !ended) return;
    ended = null;
    clear();
    dom.backHome();
  }

  function finish({ punkty = 0, tekst = "" } = {}) {
    if (!game || ended) return;
    const id = info.id;
    const before = dom.state.rekordy[id] || 0;
    const result = play(dom.pet(), id);
    const score = Math.max(0, Math.round(punkty));
    ended = { id, punkty: score, guziki: result.guziki };
    dom.state = { ...dom.state, rekordy: { ...dom.state.rekordy, [id]: Math.max(before, score) } };
    dom.care(result.pet, { guziki: result.guziki });
    dom.view.play("radosc", { restart: true });
    dom.voice("radosc");
    dom.later(dom.reducedMotion() ? 0.3 : 1.1, () => showResult(tekst, score > before && before > 0, result));
  }

  function showResult(text, record, result) {
    if (!ended) return;
    const { id } = ended;
    const content = document.createElement("div");
    content.className = "pupil-wynik";
    content.innerHTML = `<div class="pupil-wynik-zwierzak">${dom.portrait(dom.pet(), { eyes: "radosne", mouth: "otwarta" })}</div><p data-tekst></p><p><b class="pupil-cena">${ICONS.guzik}+${result.guziki}</b></p>${result.zmeczone ? "<p>Zmęczone łapki zbierają po połowie. Pora na drzemkę.</p>" : ""}`;
    content.querySelector("[data-tekst]").textContent = `${text}${record ? " Tak dobrze jeszcze nie było!" : ""}`;
    dom.sound(record ? "rekord" : "gwiazdka");
    let again = false;
    modal = openModal({
      title: "Ale zabawa!",
      content,
      className: "pupil-okno",
      actions: [
        { label: "Do pokoiku", data: { wynik: "pokoik" }, onClick: (close) => close() },
        {
          label: "Jeszcze raz",
          primary: true,
          data: { wynik: "jeszcze" },
          onClick: (close) => {
            again = true;
            close();
          },
        },
      ],
      onClose: () => {
        modal = null;
        ended = null;
        if (again) start(id);
        else {
          clear();
          dom.backHome();
          dom.report();
          dom.later(1, () => dom.tutorial.next());
        }
      },
    });
  }

  // ---------- Palec i klawiatura ----------

  const at = (event) => dom.scene.toRoom(event.clientX, event.clientY);
  const send = (type, x, y) => game && !ended && game.pointer?.(type, x, y);
  field.addEventListener("pointerdown", (event) => {
    if (pointer !== null) return;
    event.preventDefault();
    pointer = event.pointerId;
    try {
      field.setPointerCapture(pointer);
    } catch {
      // zdarzenie sztuczne (testy) — bez przechwytywania
    }
    const { x, y } = at(event);
    send("down", x, y);
  });
  field.addEventListener("pointermove", (event) => {
    if (pointer !== null && event.pointerId !== pointer) return;
    const { x, y } = at(event);
    send(pointer === null ? "hover" : "move", x, y);
  });
  for (const name of ["pointerup", "pointercancel"])
    field.addEventListener(name, (event) => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      const { x, y } = at(event);
      send("up", x, y);
    });
  window.addEventListener("keyup", (event) => {
    if (!held.delete(event.key) || !cursor) return;
    if (event.key === " " || event.key === "Enter") send("up", cursor.x, cursor.y);
  });
  window.addEventListener("blur", () => held.clear());

  // Strzałki prowadzą widoczny wskaźnik, spacja działa jak palec. Zabawa może mieć też własne klawisze (`key`).
  function key(event) {
    if (!game || ended) return;
    if (event.key === "Escape") {
      event.preventDefault();
      stop();
      return;
    }
    const known = event.key in ARROWS || event.key === " " || event.key === "Enter";
    if (!known || event.target?.closest?.("button")) return;
    event.preventDefault();
    if (!event.repeat && game.key?.(event.key)) return;
    if (game.key || event.repeat) return;
    held.add(event.key);
    if (!cursor) {
      const node = document.createElement("i");
      node.className = "pupil-wskaznik";
      field.append(node);
      cursor = { x: 200, y: 260, node };
    }
    if (event.key === " " || event.key === "Enter") send("down", cursor.x, cursor.y);
  }

  function moveCursor(dt) {
    if (!cursor || !held.size) return;
    let moved = false;
    for (const [name, [dx, dy]] of Object.entries(ARROWS)) {
      if (!held.has(name)) continue;
      cursor.x = Math.max(0, Math.min(400, cursor.x + dx * CURSOR * dt));
      cursor.y = Math.max(0, Math.min(440, cursor.y + dy * CURSOR * dt));
      moved = true;
    }
    cursor.node.style.left = `${cursor.x / 4}%`;
    cursor.node.style.top = `${cursor.y / 4.4}%`;
    if (moved) send(held.has(" ") || held.has("Enter") ? "move" : "hover", cursor.x, cursor.y);
  }

  return {
    open,
    start,
    stop,
    key,
    restart: () => info && dom.mode() === "zabawa" && start(info.id),
    finish: (score) => finish({ punkty: score, tekst: "Koniec zabawy." }),
    update(dt) {
      if (!game || ended) return;
      moveCursor(dt);
      game.update(dt);
    },
    state: () =>
      info && (game || ended)
        ? {
            id: info.id,
            ended: Boolean(ended),
            result: Boolean(modal),
            punkty: ended?.punkty ?? null,
            ...game?.test?.(),
          }
        : null,
  };
}

/** Rekord słowami; siano mierzy czas, więc w zapisie jest `1000 − sekundy` (większe = lepsze). */
export function describe(id, value) {
  if (id === "siano") return `${1000 - value} s`;
  if (id === "piesn") return `${value} nut`;
  return String(value);
}
