// Sowi Pupil — Wielki dzień (Analiza 17, rozdz. 5.6): zwierzątko świeci, trzy głaśnięcia i nowa postać robi swoją
// popisową animację; zdjęcie „przed i po” trafia do Albumu. Etap zapisuje się na końcu, więc przerwana scena zaczyna się
// od nowa. Zasady: dorastanie.js (`grow`) i state.js (`finishBigDay`).
import { ADULT, CHARACTERS, STAGES } from "../config.js";
import { finishBigDay } from "../state.js";
import { openModal } from "../../shared/ui/modal.js";

const STROKES = 3;
export const CHARACTER_TEXT = Object.freeze({
  przytulak: "Podchodzi po głaskanie, zanim zdążysz o nim pomyśleć.",
  lobuziak: "Skarpetki? Jakie skarpetki? Nikt tu nie widział żadnych skarpetek.",
  smakosz: "Wącha każdą miseczkę i wystawia jej ocenę. Dziś: dziesięć na dziesięć.",
  elegancik: "Przegląda się w każdej kałuży i bardzo sobie chwali widok.",
});

export function createBigDay(dom) {
  let strokes = -1;

  function start() {
    strokes = 0;
    dom.goTo("wielki");
    dom.root.classList.add("is-wielki");
    dom.view.play("stoi");
    dom.say("Coś się dzieje… Pogłaszcz trzy razy!", { sticky: true });
    dom.sound("gwiazdka", { pitch: 0.7 });
    dom.onStroke = stroke;
  }

  function stroke() {
    if (strokes < 0 || strokes >= STROKES) return;
    strokes += 1;
    dom.scene.place({ scale: 1 + strokes * 0.06 });
    dom.view.play("glaskane");
    dom.sound("gwiazdka", { pitch: 0.7 + strokes * 0.2 });
    const { x, y } = dom.scene.spot();
    dom.scene.burst(["gwiazdka", "banka"], x, y - 110, 6 + strokes * 2, 90);
    dom.say(["Jeszcze dwa razy!", "Jeszcze raz!", "Teraz!"][strokes - 1], { sticky: true });
    if (strokes === STROKES) {
      dom.onStroke = null;
      dom.later(0.7, change);
    }
  }

  function change() {
    const before = dom.pet();
    dom.root.classList.add("is-blysk");
    dom.sound("fanfara");
    dom.later(dom.reducedMotion() ? 0.1 : 0.35, () => {
      dom.state = finishBigDay(dom.state, dom.now());
      dom.save(true);
      const after = dom.pet();
      dom.root.classList.remove("is-wielki");
      dom.scene.place({ scale: 1 });
      dom.refresh();
      dom.view.play("popis", { restart: true });
      const { x, y } = dom.scene.spot();
      dom.scene.burst(["konfetti", "gwiazdka", "serce", "puch"], x, y - 130, 16, 130);
      dom.voice("radosc");
      dom.say(`${after.imie} — od dziś ${STAGES[after.etap].nazwa}!`, { sticky: true });
      dom.later(0.5, () => dom.root.classList.remove("is-blysk"));
      dom.later(dom.reducedMotion() ? 0.8 : 3.2, () => showPhoto(before, after));
    });
  }

  const NEWS = {
    1: "Umie już stać na własnych nogach. Mniej więcej. Czeka druga zabawa, pierwsza sztuczka i Kramik.",
    2: "Wszystko urosło, tylko cierpliwość nie. Czeka trzecia zabawa i druga sztuczka.",
    3: "Dostojeństwo pełną gębą. Czeka trzecia sztuczka i charakter, który właśnie się ujawnił.",
  };

  function showPhoto(before, after) {
    strokes = -1;
    const content = document.createElement("div");
    content.className = "pupil-zmiana";
    const pets = Object.keys(dom.state.zwierzaki).length;
    const basket = (after.etap === 2 && pets === 1) || (after.etap === ADULT && pets < 3);
    const character = CHARACTERS.find(({ id }) => id === after.charakter);
    content.innerHTML = `<div class="pupil-zdjecia"><figure>${dom.portrait({ ...before, ubranko: "" })}<figcaption>${STAGES[before.etap].nazwa}</figcaption></figure><figure>${dom.portrait(after, { eyes: "radosne" })}<figcaption>${STAGES[after.etap].nazwa}</figcaption></figure></div><p>${NEWS[after.etap]}</p>${character ? `<p class="pupil-charakter"><b>${character.nazwa}!</b> ${CHARACTER_TEXT[character.id]}</p>` : ""}${basket ? "<p>Przed domem ktoś zostawił koszyk. Coś w nim mruga…</p>" : ""}`;
    openModal({
      title: "Ale zmiana!",
      content,
      className: "pupil-okno",
      actions: [{ label: "Do Albumu!", primary: true, data: { zmiana: "" }, onClick: (close) => close() }],
      onClose: () => {
        dom.say("Zdjęcie już wisi w Albumie.");
        dom.backHome();
        dom.report();
      },
    });
  }

  return { start, stroke, strokes: () => strokes };
}
