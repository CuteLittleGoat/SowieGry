// Sowi Pupil — Kramik (Analiza 17, rozdz. 7; prośba właściciela o zabawki i ubranka): cztery półki za Guziki.
// Dotknięta rzecz od razu widać na zwierzątku albo w pokoiku, a kupuje się ją osobnym przyciskiem. Kupione zostaje na
// zawsze. Rysunki i ceny: rzeczy.js; Guziki: state.js (`spend`).
import { speciesOf } from "../config.js";
import { foodSvg } from "../karma.js";
import { ICONS } from "../ikony.js";
import { roomItems } from "../pokoik.js";
import { FURNITURE, OUTFITS, SLOTS, TOYS, forSpecies, furnitureSvg, outfitSvg, toySvg } from "../rzeczy.js";
import { spend } from "../state.js";
import { card } from "./szuflada.js";

export const SHELVES = Object.freeze([
  { id: "zabawki", nazwa: "Zabawki" },
  { id: "ubranka", nazwa: "Ubranka" },
  { id: "pokoik", nazwa: "Do pokoiku" },
  { id: "smakolyki", nazwa: "Smakołyki" },
]);

export function createShop(dom) {
  let shelf = "zabawki";
  let picked = null;
  let content = null;

  const owned = (id) => dom.state.kupione.includes(id);
  const thingsOn = (name) => {
    const species = dom.pet().gatunek;
    if (name === "zabawki") return forSpecies(TOYS, species).map((thing) => ({ ...thing, obraz: toySvg(thing.id) }));
    if (name === "ubranka") return OUTFITS.map((thing) => ({ ...thing, obraz: outfitSvg(thing.id) }));
    if (name === "pokoik")
      return forSpecies(FURNITURE, species).map((thing) => ({ ...thing, obraz: furnitureSvg(thing.id) }));
    return speciesOf(species)
      .karma.filter(({ cena }) => cena)
      .map((thing) => ({ ...thing, obraz: foodSvg(thing.id) }));
  };
  // Co jest już założone, postawione albo — dla zabawek i smakołyków — po prostu dostępne.
  const inUse = (thing) =>
    shelf === "ubranka"
      ? dom.pet().ubranko === thing.id
      : shelf === "pokoik" && roomItems(dom.state, dom.pet().gatunek)[thing.miejsce] === thing.id;

  function open(first = shelf) {
    shelf = first;
    picked = null;
    dom.goTo("kramik");
    content = document.createElement("div");
    content.className = "pupil-kramik";
    content.innerHTML = `<div class="pupil-polki" role="tablist" aria-label="Półki Kramiku">${SHELVES.map(({ id, nazwa }) => `<button type="button" role="tab" data-polka="${id}">${nazwa}</button>`).join("")}</div><div class="pupil-karty is-rzad" data-rzeczy></div><div class="pupil-lada"><p data-opis role="status"></p><button type="button" class="sowie-ui-button is-primary" data-kup hidden></button></div>`;
    for (const node of content.querySelectorAll("[data-polka]"))
      node.addEventListener("click", () => {
        shelf = node.dataset.polka;
        picked = null;
        dom.sound("klik");
        dom.tryOn(null);
        draw();
      });
    content.querySelector("[data-kup]").addEventListener("click", act);
    dom.drawer.open({
      id: "kramik",
      title: "Kramik",
      content,
      tall: true,
      onClose: () => {
        dom.tryOn(null);
        dom.backHome();
      },
    });
    draw();
  }

  function noteFor(thing) {
    if (inUse(thing)) return `<b class="pupil-umie">${ICONS.ptaszek}${shelf === "ubranka" ? "na sobie" : "stoi"}</b>`;
    if (shelf !== "smakolyki" && owned(thing.id)) return "już Twoje";
    return `<b class="pupil-cena">${ICONS.guzik}${thing.cena}</b>`;
  }

  function draw() {
    for (const node of content.querySelectorAll("[data-polka]"))
      node.setAttribute("aria-selected", String(node.dataset.polka === shelf));
    const row = content.querySelector("[data-rzeczy]");
    const left = row.scrollLeft;
    row.replaceChildren(
      ...thingsOn(shelf).map((thing) =>
        card({
          picture: thing.obraz,
          name: thing.nazwa,
          note: noteFor(thing),
          data: { rzecz: thing.id },
          selected: picked?.id === thing.id,
          onClick: () => pick(thing),
        }),
      ),
    );
    row.scrollLeft = picked ? left : 0;
    drawCounter();
  }

  function drawCounter() {
    const text = content.querySelector("[data-opis]");
    const button = content.querySelector("[data-kup]");
    if (!picked) {
      text.textContent = `Guziki: ${dom.state.guziki}. Dotknij rzeczy, żeby ją przymierzyć.`;
      button.hidden = true;
      return;
    }
    const missing = picked.cena - dom.state.guziki;
    const mine = shelf !== "smakolyki" && owned(picked.id);
    text.textContent = mine
      ? shelf === "pokoik"
        ? `${picked.nazwa} — ${SLOTS[picked.miejsce]}.`
        : picked.nazwa
      : missing > 0
        ? `${picked.nazwa} kosztuje ${picked.cena}. Brakuje jeszcze ${missing}.`
        : `${picked.nazwa} za ${picked.cena}. Guziki: ${dom.state.guziki}.`;
    button.hidden = false;
    button.disabled = !mine && missing > 0;
    button.dataset.kup = mine ? "uzyj" : "kup";
    button.textContent = mine
      ? {
          ubranka: inUse(picked) ? "Zdejmij" : "Załóż",
          pokoik: inUse(picked) ? "Schowaj" : "Postaw",
          zabawki: "Pobaw się",
        }[shelf]
      : shelf === "smakolyki"
        ? "Kup i podaj"
        : "Kup";
  }

  function pick(thing) {
    picked = thing;
    dom.sound("klik", { pitch: 1.15 });
    if (shelf === "ubranka") dom.tryOn({ ubranko: thing.id });
    else if (shelf === "pokoik") dom.tryOn({ mebel: thing });
    else if (shelf === "zabawki") dom.tryOn({ zabawka: thing.id });
    draw();
  }

  function act() {
    if (!picked) return;
    const thing = picked;
    if (shelf === "smakolyki") {
      if (dom.state.guziki >= thing.cena) dom.feeding.serve(thing.id);
      draw();
      return;
    }
    if (!owned(thing.id)) {
      const paid = spend(dom.state, thing.cena);
      if (!paid.ok) return;
      dom.state = { ...paid.state, kupione: [...paid.state.kupione, thing.id] };
      dom.sound("zakup");
      use(thing, true);
      dom.say(
        shelf === "zabawki"
          ? thing.napis
          : shelf === "ubranka"
            ? `${thing.nazwa} — i od razu mina jak z okładki.`
            : `${thing.nazwa} już stoi. Od razu przytulniej!`,
      );
      const { x, y } = dom.scene.spot();
      dom.scene.burst(["gwiazdka", "serce"], x, y - 140, 8, 90);
      dom.view.play("radosc", { restart: true });
    } else if (shelf === "zabawki") {
      dom.drawer.close();
      dom.playToy(thing.id);
      return;
    } else {
      use(thing, !inUse(thing));
      dom.sound("klik");
    }
    dom.tryOn(null);
    dom.save(true);
    dom.report();
    draw();
  }

  // Założenie albo postawienie rzeczy; `on` = false — do szafy.
  function use(thing, on) {
    const pet = dom.pet();
    if (shelf === "ubranka") dom.setPet({ ...pet, ubranko: on ? thing.id : "" });
    if (shelf === "pokoik") {
      const room = { ...dom.state.pokoik?.[pet.gatunek], [thing.miejsce]: on ? thing.id : "" };
      dom.state = { ...dom.state, pokoik: { ...dom.state.pokoik, [pet.gatunek]: room } };
      // Urządzanie pokoiku lubi przyszły Elegancik.
      if (on) dom.setPet({ ...pet, liczniki: { ...pet.liczniki, elegancja: (pet.liczniki.elegancja || 0) + 1 } });
    }
    dom.refresh();
  }

  return { open, pick: (id) => pick(thingsOn(shelf).find((thing) => thing.id === id)), act };
}
