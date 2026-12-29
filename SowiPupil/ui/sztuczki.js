// Sowi Pupil — nauka sztuczek (Analiza 17, rozdz. 3.7): po jednej na etap od Brzdąca, trzy próby w różne dni. Umianą
// sztuczkę można pokazywać bez końca. Zasady: opieka.js (`practise`).
import { STAGES, TRICK_TRIES, dayKey } from "../config.js";
import { practise } from "../opieka.js";
import { drawPet } from "../zwierzak/widok.js";
import { placeProps, propsFor } from "../zwierzak/rekwizyty.js";
import { poseAt } from "../zwierzak/ruch.js";
import { ICONS } from "../ikony.js";
import { card } from "./szuflada.js";

// Obrazek sztuczki: zwierzątko zatrzymane w najładniejszej chwili ruchu.
const MOMENT = [1.2, 1.1, 1.1];
export function trickSvg(pet, index) {
  const art = drawPet(pet.gatunek, pet.etap, pet.umaszczenie);
  const { mina, ...pose } = poseAt(pet.gatunek, pet.etap, "sztuczka", MOMENT[index], index);
  const svg = art.svg
    .replace(/<g data-cz="(\w+)">/g, (match, id) => {
      const [dx, dy, turn, sx, sy] = pose[id] || [0, 0, 0, 1, 1];
      const [x, y] = art.axes[id];
      return `<g transform="translate(${x + dx} ${y + dy}) rotate(${turn}) scale(${sx} ${sy}) translate(${-x} ${-y})">`;
    })
    .replace(/<g data-(oczy|buzia)="(\w+)"( style="display:none")?>/g, (match, kind, id) =>
      id === mina[kind] ? "<g>" : '<g style="display:none">',
    );
  const props = propsFor(pet.gatunek, pet.etap, "sztuczka", index, art);
  const places = props ? new Map(placeProps(props, MOMENT[index]).map(([id, ...rest]) => [id, rest])) : null;
  const layer = (name) =>
    (props?.[name] || "").replace(/<g data-rekwizyt="(\w+)">/g, (match, id) => {
      const [transform, opacity] = places.get(id);
      return `<g transform="${transform}" opacity="${opacity}">`;
    });
  return `<svg viewBox="-20 -60 280 300" aria-hidden="true">${layer("tyl")}${art.tyl || ""}${svg}${art.przod || ""}${layer("przod")}</svg>`;
}

export function createTricks(dom) {
  let busy = false;

  const noteFor = (pet, trick) => {
    if (pet.etap < trick.etap) return `od etapu ${STAGES[trick.etap].nazwa}`;
    const tries = pet.sztuczki[trick.id]?.proby || 0;
    return tries >= TRICK_TRIES
      ? `<b class="pupil-umie">${ICONS.ptaszek}umie</b>`
      : `<span class="pupil-proby" aria-label="Próby: ${tries} z ${TRICK_TRIES}">${Array.from({ length: TRICK_TRIES }, (_, index) => `<i${index < tries ? ' class="is-jest"' : ""}></i>`).join("")}</span>`;
  };

  function open() {
    const pet = dom.pet();
    busy = false;
    dom.goTo("sztuczki");
    const list = document.createElement("div");
    list.className = "pupil-karty is-trzy";
    list.append(
      ...dom.species().sztuczki.map((trick, index) =>
        card({
          picture: pet.etap < trick.etap ? ICONS.klodka : trickSvg(pet, index),
          name: trick.nazwa,
          note: noteFor(pet, trick),
          data: { sztuczka: trick.id },
          disabled: pet.etap < trick.etap,
          onClick: () => show(trick, index),
        }),
      ),
    );
    dom.drawer.open({ id: "sztuczki", title: "Sztuczki", content: list, onClose: dom.backHome });
  }

  function show(trick, index) {
    if (busy) return;
    const result = practise(dom.pet(), trick.id, dayKey(dom.now()));
    if (!result.ok) return;
    busy = true;
    const first = result.liczySie && result.umie;
    if (result.liczySie) dom.care(result.pet);
    dom.say(trick.nazwa, { time: 1.4 });
    dom.sound("fiu");
    dom.view.play("sztuczka", {
      trick: index,
      restart: true,
      onEnd: () => {
        busy = false;
        const tries = dom.pet().sztuczki[trick.id]?.proby || 0;
        const { x, y } = dom.scene.spot();
        dom.scene.burst(first ? ["gwiazdka", "konfetti", "serce"] : ["gwiazdka"], x, y - 140, first ? 12 : 5, 100);
        if (first) dom.sound("fanfara");
        dom.say(
          first
            ? `Udało się! „${trick.nazwa}” — nowa sztuczka na zawsze.`
            : result.umie
              ? "Brawo! Ukłon, oklaski i jeszcze jeden ukłon."
              : result.liczySie
                ? `Prawie! Próba ${tries} z ${TRICK_TRIES}. Następna liczy się jutro.`
                : "Ćwiczymy dla przyjemności. Następna próba liczy się jutro.",
        );
        const node = document.querySelector(`[data-sztuczka="${trick.id}"] small`);
        if (node) node.innerHTML = noteFor(dom.pet(), trick);
      },
    });
  }

  return { open, show };
}
