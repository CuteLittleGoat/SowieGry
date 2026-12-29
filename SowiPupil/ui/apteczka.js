// Sowi Pupil — Apteczka (Analiza 17, rozdz. 3.6): siedem dolegliwości w 2–3 prostych krokach, recepta z Przychodni
// „Anty-Bul” i naklejka „Dzielny pacjent”. Nic się nie pogarsza i nic nie goni. Zasady: opieka.js (`heal`).
import { ailmentOf } from "../config.js";
import { heal } from "../opieka.js";
import { addSticker } from "../state.js";
import { INK, blob, inkOval, line, oval, shape } from "../zwierzak/rysunek.js";

const W = 3.4;
const s = (d, fill) => shape(d, fill, W);
const e = (x, y, rx, ry, fill) => inkOval(x, y, rx, ry, fill, W);
const l = (d, color = INK, width = 3) => line(d, width, color);
const mug = (fill, inside) =>
  `${s("M52 34 C66 32 66 54 50 52", "none")}${s("M12 28 H54 L50 60 C48 64 18 64 16 60 Z", fill)}${e(33, 28, 21, 6, inside)}${l("M24 18 Q20 12 24 6 M34 18 Q30 12 34 6 M44 18 Q40 12 44 6", "#c9c3d3")}`;
const TOOLS = {
  termometr: `${s("M22 8 C22 2 34 2 34 8 V42 C42 48 38 64 28 64 C18 64 14 48 22 42 Z", "#ffffff")}${l("M28 50 V20", "#e8465a", 5)}${oval(28, 53, 7, 7, "#e8465a")}${l("M38 14 H46 M38 24 H46 M38 34 H46")}`,
  kocyk: `${s("M8 22 C20 14 52 14 64 22 V54 C52 62 20 62 8 54 Z", "#ff9fb2")}${l("M22 18 V58 M36 16 V60 M50 18 V58 M9 34 Q36 26 63 34 M9 46 Q36 38 63 46", "#ffffff", 4)}`,
  herbatka: mug("#8fdcaa", "#c98a4b"),
  umyj: `${s("M36 6 C46 22 56 32 56 44 C56 56 48 64 36 64 C24 64 16 56 16 44 C16 32 26 22 36 6 Z", "#8fd8ee")}${l("M25 44 Q26 54 34 56", "#ffffff", 4)}`,
  plasterek: `<g transform="rotate(-32 36 36)">${s("M8 26 H64 C70 26 70 46 64 46 H8 C2 46 2 26 8 26 Z", "#f6d0a4")}${s("M26 26 H46 V46 H26 Z", "#fff6e3")}${[30, 36, 42].map((x) => oval(x, 32, 1.4, 1.4, "#d9a86c") + oval(x, 40, 1.4, 1.4, "#d9a86c")).join("")}</g>`,
  calus: `${s("M8 34 C16 20 28 20 36 28 C44 20 56 20 64 34 C54 52 18 52 8 34 Z", "#ff6f91")}${l("M10 34 Q22 40 36 36 Q50 40 62 34")}`,
  rumianek:
    mug("#f4c542", "#ffe9a8") +
    `<g transform="translate(33 46)">${[0, 60, 120, 180, 240, 300].map((turn) => `<g transform="rotate(${turn})">${oval(0, -6, 2.6, 4.4, "#ffffff")}</g>`).join("")}${oval(0, 0, 3, 3, "#ff9d4d")}</g>`,
  masowanie: `${e(36, 38, 26, 24, "#fffaf2")}<path d="M36 26 A13 13 0 1 1 23 39" fill="none" stroke="#ff9d4d" stroke-width="5" stroke-linecap="round"/>${s("M28 20 L38 26 L28 33 Z", "#ff9d4d")}`,
  rozplacz: `${s("M10 10 H62 V24 H10 Z", "#c9a8f0")}${l("M16 24 V56 M26 24 V60 M36 24 V56 M46 24 V60 M56 24 V56", INK, 4.4)}`,
  woda: `${s("M16 12 H56 L50 62 H22 Z", "#ffffff")}${blob("M19 30 H53 L49.5 60 H22.5 Z", "#8fd8ee")}${s("M16 12 H56 L50 62 H22 Z", "none")}${l("M26 38 L28 54", "#ffffff", 4)}`,
  dziob: `${s("M20 24 C32 14 48 16 56 30 L38 52 C28 46 20 36 20 24 Z", "#f59e3b")}${l("M22 32 Q38 34 54 32")}${s("M34 4 H46 V26 C46 32 34 32 34 26 Z", "#ffd9b8")}`,
  inhalacja: `${s("M10 40 H62 C62 56 50 64 36 64 C22 64 10 56 10 40 Z", "#5cc8e8")}${e(36, 40, 26, 6, "#dff5fb")}${l("M20 30 Q14 22 20 14 T20 2 M36 30 Q30 22 36 14 T36 2 M52 30 Q46 22 52 14 T52 2", "#c9c3d3", 4)}`,
  apsik: `${s("M10 34 L36 16 L62 34 V58 H10 Z", "#8fdcaa")}${s("M22 34 C24 10 34 22 36 6 C44 20 50 14 50 34 Z", "#ffffff")}${l("M10 36 H62")}`,
  kropelka: `${s("M26 6 H46 V18 H26 Z", "#ff9fb2")}${s("M22 18 H50 V44 C50 52 22 52 22 44 Z", "#ffffff")}${blob("M24 30 H48 V44 C48 49 24 49 24 44 Z", "#8fd8ee")}${s("M36 50 C41 57 43 60 43 63 C43 68 29 68 29 63 C29 60 31 57 36 50 Z", "#5cc8e8")}`,
};
export const TOOL_IDS = Object.freeze(Object.keys(TOOLS));
export const toolSvg = (id) => `<svg viewBox="0 0 72 72" aria-hidden="true">${TOOLS[id]}</svg>`;

// Kroki: `rodzaj` — stuk (stuknięcia), pocieranie (palcem po zwierzątku albo stukanie w obrazek) albo trzymanie.
export const STEPS = Object.freeze({
  termometr: { rodzaj: "stuk", ile: 1, opis: "Najpierw termometr. Stuknij.", ruch: "prosi" },
  kocyk: { rodzaj: "stuk", ile: 1, opis: "Teraz ciepły kocyk.", ruch: "glaskane" },
  herbatka: { rodzaj: "stuk", ile: 3, opis: "Herbatka z miodem. Trzy małe łyki.", ruch: "je", dzwiek: "siorb" },
  umyj: { rodzaj: "pocieranie", ile: 5, opis: "Umyj raciczkę ciepłą wodą.", ruch: "mycie", dzwiek: "piana" },
  plasterek: { rodzaj: "stuk", ile: 1, opis: "Przyklej plasterek. W kropki!", ruch: "prosi" },
  calus: { rodzaj: "stuk", ile: 1, opis: "I najważniejsze: całus na szczęście.", ruch: "radosc" },
  rumianek: { rodzaj: "stuk", ile: 2, opis: "Dwa łyki rumianku.", ruch: "je", dzwiek: "siorb" },
  masowanie: { rodzaj: "pocieranie", ile: 8, opis: "Masuj brzuszek kółeczkami.", ruch: "glaskane" },
  rozplacz: { rodzaj: "pocieranie", ile: 4, opis: "Rozplącz piórko. Delikatnie…", ruch: "mycie", dzwiek: "szczotka" },
  woda: { rodzaj: "stuk", ile: 2, opis: "Dwa łyki wody.", ruch: "je", dzwiek: "siorb" },
  dziob: { rodzaj: "trzymanie", ile: 3, opis: "Przytrzymaj dziób przez trzy sekundy.", ruch: "chore" },
  inhalacja: { rodzaj: "trzymanie", ile: 3, opis: "Przytrzymaj miseczkę z parą.", ruch: "chore" },
  apsik: { rodzaj: "stuk", ile: 1, opis: "Chusteczka gotowa? To teraz: A…", ruch: "kicha", dzwiek: "apsik" },
  kropelka: { rodzaj: "stuk", ile: 1, opis: "Jedna kropelka do oczka.", ruch: "prosi", dzwiek: "piana" },
});

export function createClinic(dom) {
  let ailment = null;
  let step = 0;
  let share = 0;
  let holding = false;
  let button = null;
  let done = false;

  function open() {
    const pet = dom.pet();
    ailment = ailmentOf(pet.gatunek, pet.dolegliwosc);
    if (!ailment) return;
    step = 0;
    done = false;
    dom.goTo("apteczka");
    const content = document.createElement("div");
    content.className = "pupil-apteczka";
    content.innerHTML = `<p class="pupil-recepta">Recepta z Przychodni „Anty-Bul”: <b>${ailment.nazwa}</b>. Zalecenia: spokój i dużo przytulania.</p><div class="pupil-krok"><button type="button" class="pupil-narzedzie" data-krok></button><div><p data-krok-opis role="status"></p><div class="pupil-kroki" data-kroki></div></div></div>`;
    button = content.querySelector("[data-krok]");
    button.addEventListener("click", () => current() && current().rodzaj !== "trzymanie" && push(1));
    button.addEventListener("pointerdown", () => (holding = true));
    for (const name of ["pointerup", "pointercancel", "pointerleave", "blur"])
      button.addEventListener(name, () => (holding = false));
    button.addEventListener("keydown", (event) => [" ", "Enter"].includes(event.key) && (holding = true));
    button.addEventListener("keyup", () => (holding = false));
    button.addEventListener("contextmenu", (event) => event.preventDefault());
    dom.drawer.open({
      id: "apteczka",
      title: "Apteczka",
      content,
      done: "Później",
      onClose: () => {
        dom.onStroke = null;
        holding = false;
        dom.backHome();
      },
    });
    dom.onStroke = (place, count) => (current()?.rodzaj === "pocieranie" ? push(count) : dom.view.play("glaskane"));
    showStep();
  }

  // Po ostatnim kroku nie ma już bieżącego (palec może jeszcze stukać, zanim szuflada się zamknie).
  const current = () => (ailment && !done ? STEPS[ailment.kroki[step]] : null);

  function showStep() {
    share = 0;
    const id = ailment.kroki[step];
    button.innerHTML = toolSvg(id);
    button.dataset.krok = id;
    button.setAttribute("aria-label", STEPS[id].opis);
    button.style.setProperty("--postep", "0");
    const root = button.closest(".pupil-apteczka");
    root.querySelector("[data-krok-opis]").textContent = STEPS[id].opis;
    root.querySelector("[data-kroki]").innerHTML = ailment.kroki
      .map((_, index) => `<i class="${index < step ? "is-jest" : index === step ? "is-teraz" : ""}"></i>`)
      .join("");
  }

  function push(amount) {
    if (done || !ailment) return;
    const { ile, ruch, dzwiek = "klik", rodzaj } = current();
    share += amount;
    button.style.setProperty("--postep", String(Math.min(1, share / ile)));
    if (rodzaj !== "trzymanie") {
      dom.view.play(ruch, { restart: rodzaj === "stuk" });
      dom.sound(dzwiek);
      const { x, y } = dom.scene.spot();
      dom.scene.bit(rodzaj === "stuk" ? "serce" : "banka", x + (Math.random() - 0.5) * 90, y - 110);
    }
    if (share < ile) return;
    holding = false;
    if (rodzaj === "trzymanie") dom.sound("gwiazdka");
    step += 1;
    if (step < ailment.kroki.length) showStep();
    else finish();
  }

  function finish() {
    done = true;
    dom.onStroke = null;
    const { pet, dolegliwosc } = heal(dom.pet());
    dom.state = addSticker(dom.state, pet.gatunek, dolegliwosc.id);
    dom.care(pet);
    dom.refresh();
    dom.sound("fanfara");
    dom.later(ailment.kroki.at(-1) === "apsik" ? 1.2 : 0.4, () => {
      dom.view.play("radosc", { restart: true });
      const { x, y } = dom.scene.spot();
      dom.scene.burst(["serce", "gwiazdka"], x, y - 130, 12, 100);
      dom.say("Zdrowo i wesoło! Naklejka „Dzielny pacjent” czeka w Albumie.");
      if (dom.drawer.id() === "apteczka") dom.drawer.close();
    });
    dom.save(true);
  }

  return {
    open,
    push,
    // Trzymanie liczy się w czasie; puszczenie niczego nie cofa.
    update(dt) {
      if (holding && !done && current()?.rodzaj === "trzymanie") push(dt);
    },
    step: () => (ailment && !done ? ailment.kroki[step] : ""),
  };
}
