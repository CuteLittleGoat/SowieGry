// Sowi Pupil — karmienie (Analiza 17, rozdz. 3.3): sześć karm gatunku w szufladzie, miseczka przed zwierzątkiem,
// reakcja każdego smaku, ulubiony i „minkowy” smak, pełny brzuszek i śmieszna czkawka. Zasady: opieka.js (`feed`).
import { speciesOf } from "../config.js";
import { foodSvg } from "../karma.js";
import { feed } from "../opieka.js";
import { spend } from "../state.js";
import { ICONS } from "../ikony.js";
import { card } from "./szuflada.js";

export function createFeeding(dom) {
  let busy = false;

  function noteFor(pet, food) {
    const known = pet.odkryte.includes(food.id);
    if (known && food.id === pet.ulubione.smak) return `<b class="pupil-ulubione">${ICONS.serce}ulubione</b>`;
    if (known && food.id === pet.ulubione.nielubiany) return "śmieszna mina";
    return food.cena ? `<b class="pupil-cena">${ICONS.guzik}${food.cena}</b>` : known ? "darmowe" : "nowy smak!";
  }

  function cards() {
    const pet = dom.pet();
    const list = document.createElement("div");
    list.className = "pupil-karty";
    list.append(
      ...speciesOf(pet.gatunek).karma.map((food) =>
        card({
          picture: foodSvg(food.id),
          name: food.nazwa,
          note: noteFor(pet, food),
          data: { karma: food.id },
          onClick: () => serve(food),
        }),
      ),
    );
    return list;
  }

  function open() {
    busy = false;
    dom.goTo("karmienie");
    dom.drawer.open({ id: "karmienie", title: "Co dziś w miseczce?", content: cards(), onClose: dom.backHome });
  }

  // Miseczka przed zwierzątkiem na czas jedzenia.
  function showDish(id) {
    const layer = dom.scene.layer("gra-przod");
    layer.innerHTML = `<div class="pupil-miska">${foodSvg(id)}</div>`;
    return () => layer.replaceChildren();
  }

  function serve(food) {
    if (busy) return;
    const pet = dom.pet();
    if (food.cena > dom.state.guziki) {
      dom.say(`Ten smakołyk kosztuje ${food.cena}. Guziki zbiera się w zabawach.`);
      dom.sound("klik", { pitch: 0.8 });
      return;
    }
    const result = feed(pet, food.id);
    if (!result.ok) {
      dom.view.play("niesmaczne", { restart: true });
      dom.say(`${pet.imie} odsuwa miseczkę. Mniam, na razie dość!`);
      dom.sound("klik", { pitch: 0.7 });
      return;
    }
    busy = true;
    if (food.cena) dom.state = spend(dom.state, food.cena).state;
    const clearDish = showDish(food.id);
    dom.care(result.pet);
    dom.say(food.nazwa, { time: 1.6 });
    dom.view.play("je", {
      restart: true,
      then: "stoi",
      onEnd: () => {
        clearDish();
        busy = false;
        react(result);
      },
    });
    dom.sound(
      ["swierszcz", "chrupki", "ciasteczko", "sianko", "marchewka", "karton", "rybka"].includes(food.id)
        ? "chrup"
        : "siorb",
    );
    const { x, y } = dom.scene.spot();
    for (let index = 0; index < 5; index += 1)
      dom.scene.bit("okruszek", x + (index - 2) * 14, y - 40, {
        dx: (index - 2) * 22,
        dy: 26,
        delay: 0.5 + index * 0.35,
        size: 18,
      });
    dom.tutorial.done("karmienie");
  }

  function react({ food, smak, nowy, czkawka }) {
    const pet = dom.pet();
    const { x, y } = dom.scene.spot();
    if (czkawka) {
      dom.view.play("kicha", { restart: true });
      dom.sound("czkawka");
      dom.say("Hup! Trzy smakołyki z rzędu i mamy czkawkę. Hup! Zaraz przejdzie.");
    } else if (smak === "ulubiony") {
      dom.view.play("radosc", { restart: true });
      dom.scene.burst(["serce", "gwiazdka"], x, y - 130, 9, 90);
      dom.voice("radosc");
      dom.say(nowy ? `To jest to! Ulubiony smak: ${food.nazwa}.` : food.reakcja);
    } else if (smak === "mina") {
      dom.view.play("niesmaczne", { restart: true });
      dom.say(
        nowy ? "Ojej, jaka mina! Miseczka pusta, ale wrażenia mieszane." : "Znowu ta mina. Miseczka i tak pusta.",
      );
    } else dom.say(food.reakcja);
    dom.announce(`Nakarmione: ${pet.imie}, ${food.nazwa}.`);
    if (dom.drawer.id() === "karmienie") refresh();
  }

  // Odświeża podpisy kart bez zamykania szuflady.
  function refresh() {
    const pet = dom.pet();
    for (const node of document.querySelectorAll("[data-karma]")) {
      const food = speciesOf(pet.gatunek).karma.find(({ id }) => id === node.dataset.karma);
      if (food) node.querySelector("small").innerHTML = noteFor(pet, food);
    }
  }

  return { open, serve: (id) => serve(speciesOf(dom.pet().gatunek).karma.find((food) => food.id === id)) };
}
