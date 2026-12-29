// Sowi Pupil — Babcia Uszatka (Analiza 17, rozdz. 4.2): karteczka w pustym pokoiku po ponad 72 godzinach, pocztówki
// i powrót z walizeczką. Niczego się nie traci. Zasady: potrzeby.js (`comeBack`) i state.js (`openHome`).
import { POSTCARDS } from "../config.js";
import { INK, blob, inkOval, line, oval, shape } from "../zwierzak/rysunek.js";

const W = 3;
const s = (d, fill) => shape(d, fill, W);
const e = (x, y, rx, ry, fill) => inkOval(x, y, rx, ry, fill, W);
const l = (d, color = INK, width = 2.8) => line(d, width, color);

// Babcia: szara sowa w okularach i chustce, środek głowy w (0, 0).
const granny = (x, y, eyes = "") =>
  `<g transform="translate(${x} ${y})">${s("M-25 42 C-32 6 -26 -26 0 -27 C26 -26 32 6 25 42 Z", "#c9c3d3")}${s("M-22 -16 L-25 -34 L-9 -25 Z M22 -16 L25 -34 L9 -25 Z", "#c9c3d3")}${eyes || `${e(-10, -7, 8.4, 8.4, "#ffffff")}${e(10, -7, 8.4, 8.4, "#ffffff")}${oval(-10, -7, 3.4, 3.8, INK)}${oval(10, -7, 3.4, 3.8, INK)}${l("M-1.6 -8 Q0 -10 1.6 -8")}`}${s("M-4 0 H4 L0 7 Z", "#f59e3b")}${s("M-26 16 C-12 26 12 26 26 16 L27 28 C12 36 -12 36 -27 28 Z", "#ff6f91")}</g>`;
const asleep = `${l("M-17 -7 Q-10 -1 -3 -7 M3 -7 Q10 -1 17 -7")}`;
const SCENES = {
  nalesniki: `${granny(46, 60)}${s("M84 82 H150 V88 H84 Z", "#c98a4b")}${[78, 71, 64, 57].map((y) => e(118, y, 25, 5, "#f6d08a")).join("")}${e(118, 51, 5, 5, "#4d5fc0")}`,
  sweterek: `${granny(42, 60)}${s("M84 40 L72 62 L84 68 L88 60 V92 H138 V60 L142 68 L154 62 L142 40 L124 36 Q113 44 102 36 Z", "#8fdcaa")}${s("M88 70 L70 86 L79 94 L90 84 Z M138 70 L156 86 L147 94 L136 84 Z", "#8fdcaa")}${l("M90 74 H136 M90 82 H136", "#ffffff", 3.4)}`,
  karty: `${granny(46, 60)}<g transform="rotate(-12 104 66)">${s("M90 44 H118 V84 H90 Z", "#ffffff")}${blob("M104 70 C94 62 95 54 100 55 C102 55 104 58 104 59 C104 58 106 55 108 55 C113 54 114 62 104 70 Z", "#e8465a")}</g><g transform="rotate(12 128 66)">${s("M114 44 H142 V84 H114 Z", "#ffffff")}${blob("M128 54 L136 65 L128 76 L120 65 Z", "#4d9de0")}</g>`,
  ogrodek: `${blob("M0 78 H160 V100 H0 Z", "#6fbf5a")}${granny(42, 56)}${[92, 116, 140].map((x) => `${e(x, 80, 9, 9, "#ff6f91")}${s(`M${x} 72 C${x - 12} 60 ${x - 8} 52 ${x - 4} 52 C${x} 56 ${x} 62 ${x} 72 C${x} 62 ${x + 2} 54 ${x + 8} 53 C${x + 11} 60 ${x + 6} 66 ${x} 72 Z`, "#3fae6a")}`).join("")}`,
  drzemka: `${s("M20 98 V46 C20 26 92 26 92 46 V98 Z", "#9b6ddb")}${granny(56, 60, asleep)}${l("M108 58 H120 L108 72 H121 M128 36 H138 L128 48 H139", "#7d7590", 3.6)}`,
  konfitury: `${granny(44, 60)}${s("M92 48 H132 C140 48 140 60 138 64 V92 H86 V64 C84 60 84 48 92 48 Z", "#e8465a")}${s("M94 38 H130 V48 H94 Z", "#ffe9a8")}${s("M98 62 H126 V80 H98 Z", "#ffffff")}${blob("M112 78 C104 72 104 66 108 66 C110 66 112 68 112 69 C112 68 114 66 116 66 C120 66 120 72 112 78 Z", "#e8465a")}${e(148, 90, 7, 3, "#e8465a")}`,
  teatrzyk: `${s("M4 4 H156 V24 C140 34 130 24 118 24 C106 34 92 24 80 24 C68 34 54 24 42 24 C30 34 16 34 4 24 Z", "#e8465a")}${granny(44, 64)}${s("M106 96 V66 H118 V96 Z", "#8a5a3b")}${s("M112 72 C84 70 86 44 102 44 C104 30 128 32 126 46 C142 48 138 72 112 72 Z", "#3fae6a")}${oval(106, 56, 2.4, 3, INK)}${oval(120, 56, 2.4, 3, INK)}${l("M108 63 Q113 67 118 63")}`,
  gwiazdy: `${blob("M0 0 H160 V100 H0 Z", "#3d3a6b")}${granny(48, 62, asleep)}${[
    [90, 24],
    [112, 40],
    [134, 20],
    [146, 52],
    [98, 62],
    [124, 72],
    [150, 84],
  ]
    .map(
      ([x, y]) =>
        `<g transform="translate(${x} ${y}) scale(.36)">${blob("M0 -20 L6 -6 L21 -5 L10 5 L13 19 L0 11 L-13 19 L-10 5 L-21 -5 L-6 -6 Z", "#ffe08a")}</g>`,
    )
    .join("")}`,
};

/** Rysunek pocztówki (160 × 100). */
export const postcardSvg = (id) =>
  `<svg class="pupil-pocztowka" viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="#ffeccd"/>${SCENES[id]}<rect x="1.6" y="1.6" width="156.8" height="96.8" rx="5" fill="none" stroke="${INK}" stroke-width="3.2"/></svg>`;
export const postcardById = (id) => POSTCARDS.find((card) => card.id === id) || null;

export function createGranny(dom) {
  // Pokazuje karteczkę; `card` — nowa pocztówka albo null (ta z tygodnia już była).
  function show(card) {
    dom.goTo("babcia");
    dom.scene.host.hidden = true;
    dom.scene.showMess("", "", 0);
    const pet = dom.pet();
    const node = dom.root.querySelector("[data-babcia]");
    node.innerHTML = `<div class="pupil-karteczka"><h2>${card ? "Pocztówka!" : "Karteczka na drzwiach"}</h2>${card ? postcardSvg(card.id) : ""}<p>„${card?.tekst || "Jestem u Babci Uszatki. Wszystko dobrze. Wróć, kiedy chcesz!"}”</p><p class="pupil-podpis"></p><button type="button" class="sowie-ui-button is-primary is-big" data-wracamy>Wracamy do domu!</button></div>`;
    node.querySelector(".pupil-podpis").textContent = `— ${pet.imie}`;
    node.querySelector("[data-wracamy]").addEventListener("click", back);
    node.hidden = false;
    node.querySelector("[data-wracamy]").focus({ preventScroll: true });
  }

  function back() {
    dom.root.querySelector("[data-babcia]").hidden = true;
    dom.scene.host.hidden = false;
    dom.view.play("witaj", { restart: true });
    dom.voice("radosc");
    const { x, y } = dom.scene.spot();
    dom.scene.burst(["serce", "gwiazdka"], x, y - 130, 12, 110);
    dom.say("Walizeczka, sweterek i trzy słoiki konfitur. Wszystko w porządku!");
    dom.backHome();
    dom.arrived();
  }

  return { show, back };
}
