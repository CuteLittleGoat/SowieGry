// Sowi Pupil — sen (Analiza 17, rozdz. 3.7): zgaszona lampka, łóżko, gwiazdki do kołysanki i pobudka. Energia rośnie
// w potrzeby.js (`passTime` z `resting`); tu jest tylko scena. Pora na zegarze nic nie zmienia.
import { BITS } from "../ikony.js";

// Gwiazdki na niebie pokoiku (procenty) i wysokość nuty — razem prosta kołysanka.
const STARS = Object.freeze([
  [12, 24, 0.75],
  [25, 12, 0.89],
  [38, 22, 1],
  [51, 9, 1.12],
  [64, 21, 1],
  [77, 11, 0.89],
  [89, 25, 0.75],
]);

export function createSleep(dom) {
  let asleep = false;
  let lit = new Set();
  let snore = 0;

  function drawStars() {
    dom.scene.night.innerHTML = STARS.map(
      ([x, y], index) =>
        `<span class="pupil-gwiazda" data-gwiazda="${index}" style="left:${x}%;top:${y}%">${BITS.gwiazdka}</span>`,
    ).join("");
    lit = new Set();
  }

  // Palec po gwiazdkach: każda gra swoją nutę; komplet — cała kołysanka.
  function touch(event) {
    if (!asleep) return;
    for (const node of dom.scene.night.children) {
      const box = node.getBoundingClientRect();
      const near = Math.hypot(event.clientX - (box.left + box.width / 2), event.clientY - (box.top + box.height / 2));
      const index = Number(node.dataset.gwiazda);
      if (near > Math.max(30, box.width) || lit.has(index)) continue;
      lit.add(index);
      node.classList.add("is-swieci");
      dom.sound("gwiazdka", { pitch: STARS[index][2] });
    }
    if (lit.size === STARS.length) {
      lit.add("koniec");
      dom.sound("kolysanka");
      const { x, y } = dom.scene.spot();
      for (let index = 0; index < 6; index += 1)
        dom.scene.bit("nutka", x + (index - 2.5) * 26, y - 150, {
          dx: (index - 2.5) * 20,
          dy: -60,
          delay: index * 0.18,
        });
      dom.say("Kołysanka zagrana. Coraz cichszy oddech… już śpi.");
      dom.later(4, () => asleep && drawStars());
    }
  }

  function start() {
    if (asleep) return;
    asleep = true;
    snore = 0;
    dom.goTo("sen");
    dom.scene.place({ x: 200, y: 404 });
    dom.scene.setNight(true);
    drawStars();
    dom.view.lookAt(0, 0);
    dom.view.play("ziewa", { restart: true, then: "spi" });
    dom.sound("ziewniecie");
    dom.refresh();
    dom.say("Lampka zgaszona. Przeciągnij palcem po gwiazdkach, zagrają kołysankę.");
    dom.tutorial.done("sen");
  }

  function stop({ rested = false } = {}) {
    if (!asleep) return;
    asleep = false;
    dom.scene.setNight(false);
    dom.scene.night.replaceChildren();
    dom.scene.place({ x: 200, y: 398 });
    dom.view.play("ziewa", { restart: true });
    dom.say(rested ? "Wyspane i gotowe na wszystko!" : "Dzień dobry! Drzemka też się liczy.");
    dom.backHome();
    dom.save();
  }

  function update(dt) {
    if (!asleep) return;
    snore -= dt;
    if (snore <= 0) {
      snore = 2.6;
      const { x, y } = dom.scene.spot();
      dom.scene.bit("zet", x + 50, y - 150, { dx: 34, dy: -56, time: 2.2, size: 22 });
    }
    if (dom.pet().potrzeby.energia >= 100) stop({ rested: true });
  }

  dom.scene.night.parentElement.addEventListener("pointermove", (event) => event.buttons && touch(event));
  dom.scene.night.parentElement.addEventListener("pointerdown", touch);
  return { start, stop, update, asleep: () => asleep, stars: () => lit.size, starCount: STARS.length };
}
