// Sowi Pupil — scena pokoiku na stronie (Analiza 17, rozdz. 10 i 11.5): warstwy (tło, łóżko, zabawki i bałagan,
// zwierzątko, efekty, noc), przeliczanie układu 400 × 440 na ekran i drobiny (serduszka, bąbelki, okruszki). Tło rysuje
// się raz, a w każdej klatce rusza się tylko zwierzątko. Zdarzenia przekazuje dalej — zasady gry są w main.js.
import { BITS } from "./ikony.js";
import { MESS_SPOTS, ROOM, WALLS, bedSvg, messSvg, roomSvg, toySpot } from "./pokoik.js";
import { toyById, toySvg } from "./rzeczy.js";

// Bok pudełka zwierzątka w jednostkach pokoiku (rysunek 240 × 240 z marginesem 10).
const PET = 260;
const PET_GROUND = 236 / 260;
const MAX_BITS = 26;

/**
 * Scena w elemencie `root`. `onToy(id)`, `onMess(numer)` — stuknięcia; `reducedMotion()` — „Mniej ruchu”.
 */
export function createScene(root, { onToy = () => {}, onMess = () => {}, reducedMotion = () => false } = {}) {
  root.innerHTML = `<div class="pupil-sciana" data-sciana></div>
    <div class="pupil-scena" data-scena>
      <div class="pupil-warstwa" data-warstwa="tlo"></div>
      <div class="pupil-warstwa" data-warstwa="lozko"></div>
      <div class="pupil-warstwa" data-warstwa="rzeczy"></div>
      <div class="pupil-warstwa" data-warstwa="gra-tyl"></div>
      <div class="pupil-gospodarz" data-gospodarz></div>
      <div class="pupil-warstwa" data-warstwa="lozko-przod"></div>
      <div class="pupil-warstwa" data-warstwa="balagan"></div>
      <div class="pupil-warstwa" data-warstwa="gra-przod"></div>
      <div class="pupil-warstwa" data-warstwa="efekty" aria-hidden="true"></div>
    </div>
    <div class="pupil-noc" data-noc aria-hidden="true"></div>`;
  const stage = root.querySelector("[data-scena]");
  const host = root.querySelector("[data-gospodarz]");
  const wall = root.querySelector("[data-sciana]");
  const night = root.querySelector("[data-noc]");
  const layer = (name) => root.querySelector(`[data-warstwa="${name}"]`);
  const effects = layer("efekty");
  let unit = 1;
  let spot = { x: 200, y: ROOM.stand, scale: 1, turn: 0 };
  let drawn = {};

  // Układ pokoiku mieści się cały (z boków wolno uciąć 8 jednostek) i stoi na dole; ściana i podłoga idą dalej.
  function layout() {
    const { clientWidth: width, clientHeight: height } = root;
    if (!width || !height) return;
    unit = Math.min(width / (ROOM.width - 16), height / ROOM.height);
    stage.style.width = `${ROOM.width * unit}px`;
    stage.style.height = `${ROOM.height * unit}px`;
    root.style.setProperty("--podloga", `${(ROOM.height - ROOM.floor) * unit}px`);
    root.style.setProperty("--j", `${unit}px`);
    host.style.width = `${PET * unit}px`;
    host.style.height = `${PET * unit}px`;
    place(spot);
  }

  // Zwierzątko: środek stóp w punkcie (x, y) pokoiku; `scale` — powiększenie od stóp, `turn` — obrót w stopniach.
  function place(next) {
    spot = { ...spot, ...next };
    const { x, y, scale, turn } = spot;
    host.style.transform = `translate(${((x - PET / 2) * unit).toFixed(2)}px, ${((y - PET * PET_GROUND) * unit).toFixed(2)}px) rotate(${turn.toFixed(1)}deg) scale(${scale})`;
  }

  // Zmienia warstwę tylko wtedy, gdy naprawdę jest inna (przeglądarka nie maluje jej na nowo).
  function paint(name, key, html) {
    if (drawn[name] === key) return false;
    drawn[name] = key;
    layer(name).innerHTML = html();
    return true;
  }

  function showRoom({ species, items, sky, rain, lamp }) {
    const key = JSON.stringify([species, items, sky, rain, lamp]);
    if (!paint("tlo", key, () => roomSvg({ species, items, sky, rain, lamp }))) return;
    const { sciana, podloga, listwa } = WALLS[species];
    wall.style.setProperty("--sciana", sciana);
    wall.style.setProperty("--podloga-kolor", podloga);
    wall.style.setProperty("--listwa", listwa);
  }

  // Łóżko: widać je zawsze z tyłu pokoju tylko podczas snu, żeby nie zasłaniało mebli.
  function showBed(species, stageIndex, visible) {
    const key = visible ? `${species}${stageIndex}` : "";
    const bed = visible ? bedSvg(species, stageIndex) : { tyl: "", przod: "" };
    paint("lozko", key, () => bed.tyl);
    paint("lozko-przod", key, () => bed.przod);
  }

  const button = (html, label, [x, y], size, className) =>
    `<button type="button" class="${className}" aria-label="${label}" style="left:${((x - size / 2) / ROOM.width) * 100}%;top:${((y - size) / ROOM.height) * 100}%;width:${(size / ROOM.width) * 100}%">${html}</button>`;

  function showToys(ids) {
    const changed = paint("rzeczy", ids.join(), () =>
      ids.map((id) => button(toySvg(id), toyById(id).nazwa, toySpot(id), 58, "pupil-zabawka")).join(""),
    );
    if (changed)
      [...layer("rzeczy").children].forEach((node, index) => node.addEventListener("click", () => onToy(ids[index])));
  }

  function showMess(kind, name, count) {
    const changed = paint("balagan", `${kind}${count}`, () =>
      MESS_SPOTS.slice(0, count)
        .map((at) => button(messSvg(kind), `Posprzątaj: ${name}`, at, 50, "pupil-balagan"))
        .join(""),
    );
    if (changed)
      [...layer("balagan").children].forEach((node, index) => node.addEventListener("click", () => onMess(index)));
  }

  // Drobina z miejsca (x, y): leci w górę i znika. `dx`, `dy` — dokąd; przy „Mniej ruchu” tylko się pojawia.
  function bit(kind, x, y, { dx = 0, dy = -70, size = 26, time = 1.1, delay = 0 } = {}) {
    if (!BITS[kind] || effects.childElementCount >= MAX_BITS) return;
    const node = document.createElement("i");
    node.className = "pupil-drobina";
    node.innerHTML = BITS[kind];
    node.style.cssText = `left:${(x / ROOM.width) * 100}%;top:${(y / ROOM.height) * 100}%;width:${(size / ROOM.width) * 100}%`;
    effects.append(node);
    const still = reducedMotion();
    const move = still
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }]
      : [
          { transform: "translate(-50%, -50%) scale(.4)", opacity: 0 },
          {
            transform: `translate(calc(-50% + ${dx * unit * 0.35}px), calc(-50% + ${dy * unit * 0.35}px)) scale(1)`,
            opacity: 1,
            offset: 0.25,
          },
          { transform: `translate(calc(-50% + ${dx * unit}px), calc(-50% + ${dy * unit}px)) scale(.9)`, opacity: 0 },
        ];
    const animation = node.animate(move, {
      duration: time * 1000,
      delay: delay * 1000,
      fill: "both",
      easing: "ease-out",
    });
    animation.onfinish = () => node.remove();
    animation.oncancel = () => node.remove();
  }

  // Kilka drobin wokół punktu.
  function burst(kinds, x, y, count = 6, spread = 60) {
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2 + Math.random() * 0.6;
      bit(kinds[index % kinds.length], x + Math.cos(angle) * 12, y + Math.sin(angle) * 8, {
        dx: Math.cos(angle) * spread * (0.7 + Math.random() * 0.6),
        dy: Math.sin(angle) * spread * 0.7 - 30,
        delay: Math.random() * 0.15,
      });
    }
  }

  // Punkt ekranu → jednostki pokoiku.
  function toRoom(clientX, clientY) {
    const box = stage.getBoundingClientRect();
    return { x: (clientX - box.left) / unit, y: (clientY - box.top) / unit };
  }

  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(layout) : null;
  observer?.observe(root);
  layout();

  return {
    host,
    stage,
    night,
    layer,
    layout,
    place,
    spot: () => ({ ...spot }),
    unit: () => unit,
    showRoom,
    showBed,
    showToys,
    showMess,
    bit,
    burst,
    toRoom,
    // Zabawa zajmuje scenę: znikają meble, zabawki i bałagan, a zostaje zwierzątko między dwiema warstwami gry.
    setPlaying(on) {
      root.classList.toggle("is-zabawa", on);
      if (!on) for (const name of ["gra-tyl", "gra-przod"]) layer(name).replaceChildren();
    },
    setNight(on) {
      root.classList.toggle("is-noc", on);
    },
    clearBits: () => effects.replaceChildren(),
    // Wymusza narysowanie od nowa (np. po zamianie zwierzątka).
    reset: () => (drawn = {}),
    destroy: () => observer?.disconnect(),
  };
}
