// Sowia Farma — walka w kopalni (Analiza 9, rozdz. 4; etap K4). Czysty krok walki bez rysowania i bez stanu zapisu:
// ćmy latają po poziomie (spokojnie wokół swojego miejsca, a gdy zauważą Sówkę — zygzakiem do niej), przed atakiem
// ŚWIECĄ (`windup` — czas na unik), a po ataku mają przerwę; Sówka uderza bronią swojej klasy (Wojowniczka z bliska,
// Poszukiwaczka biczem na 2 kafelki, Czarodziejka gwiazdką z różdżki na 4), ma umiejętność z odnowieniem, a po ranie
// chwilę nie da się jej zranić. Przeciwnicy nie giną: ćma bez sił „odlatuje do domu” (zdarzenie `shooed` — łupy daje
// sim/mine.js `shooFoe`). Ruch i ataki liczą się tylko w kroku świata (main.js — po sprawdzeniu pauzy), więc w pauzie
// wszystko stoi. Położenia w jednostkach świata (środek kafelka x, y to x + 0,5, y + 0,5).
import { createRng } from "../../shared/engine/rng.js";
import { ABILITIES, FOES, foeDamage, foeHp } from "../data/mine.js";

export const COMBAT = Object.freeze({
  aggro: 4.5, // z tylu kafelków ćma zauważa Sówkę
  keep: 0.75, // tak blisko podlatuje
  reach: 1.05, // z tej odległości uderza
  windup: 0.85, // tyle sekund świeci przed atakiem (ostrzeżenie — czas na unik)
  cooldown: 2.2, // przerwa po ataku
  invuln: 1, // po ranie Sówka przez tyle sekund jest bezpieczna
  hitEvery: 0.5, // Sówka uderza najczęściej co tyle sekund
  starSpeed: 11, // gwiazdka z różdżki (kafelki na sekundę)
  sleep: 3, // ćma usypiająca spowalnia Sówkę na tyle sekund
  blinkEvery: 4, // ćma cienia przeskakuje co tyle sekund
  armor: 0.5, // ćma pancerna dostaje tyle obrażeń od gwiazdek (z dystansu)
  radius: 0.45, // ćma jest „trafiona”, gdy gwiazdka jest bliżej niż tyle
});

const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

/**
 * Walka na poziomie `level` (scena z world/mine-scene.js albo poziom z `currentLevel`): ćmy i pająki, które jeszcze
 * nie odleciały. `stats` — cechy Sówki (sim/mine.js `runStats`), `cozy` — Tryb Przytulny (ćmy zadają połowę obrażeń).
 */
export function createCombat(level, stats, { cozy = false } = {}) {
  const rng = createRng(`${level.key}:walka`);
  const foes = [];
  level.foes.forEach((foe, index) => {
    if (foe.done) return;
    const hp = foeHp(foe.kind, level.level, { cozy });
    foes.push({
      index,
      kind: foe.kind,
      x: foe.x + 0.5,
      y: foe.y + 0.5,
      homeX: foe.x + 0.5,
      homeY: foe.y + 0.5,
      hp,
      max: hp,
      state: foe.kind === "zlota-cma" ? "flee" : "idle",
      t: 0,
      cd: 0.6 + rng.next(),
      blink: COMBAT.blinkEvery * rng.next(),
      phase: rng.next() * 6.28,
      facing: 1,
      gone: false,
      life: FOES[foe.kind]?.flees || 0,
      wx: foe.x + 0.5,
      wy: foe.y + 0.5,
    });
  });
  return {
    rng,
    level: level.level,
    cozy,
    foes,
    stars: [],
    time: 0,
    target: -1,
    attackCd: 0,
    abilityCd: 0,
    nosek: false,
    invuln: 0,
    slow: 0,
    firstHitFree: Boolean(stats?.firstHitFree),
  };
}

/** Ćma o indeksie `index` (z poziomu) — jeszcze w walce. */
export const foeOf = (combat, index) => combat.foes.find((foe) => foe.index === index && !foe.gone) || null;

/** Najbliższa ćma przy punkcie świata (x, y) — do stuknięcia palcem (ćma lata nad swoim cieniem). → indeks albo −1. */
export function foeNear(combat, x, y, radius = 0.8) {
  let best = -1;
  let bestDistance = radius;
  for (const foe of combat.foes) {
    if (foe.gone) continue;
    const distance = Math.min(dist(foe.x, foe.y - 0.35, x, y), dist(foe.x, foe.y, x, y));
    if (distance <= bestDistance) {
      best = foe.index;
      bestDistance = distance;
    }
  }
  return best;
}

function hurtFoe(combat, foe, amount, events, { ranged = false } = {}) {
  if (foe.gone) return;
  const damage = foe.kind === "pancerna" && ranged ? amount * COMBAT.armor : amount;
  foe.hp -= damage;
  events.push({ type: "hit", index: foe.index, amount: damage });
  if (foe.hp <= 0) {
    foe.gone = true;
    events.push({ type: "shooed", index: foe.index, kind: foe.kind });
    if (combat.target === foe.index) combat.target = -1;
  }
}

function moveToward(foe, tx, ty, speed, dt, isFloor) {
  const distance = dist(foe.x, foe.y, tx, ty);
  if (distance < 0.01) return;
  const step = Math.min(distance, speed * dt);
  const nx = foe.x + ((tx - foe.x) / distance) * step;
  const ny = foe.y + ((ty - foe.y) / distance) * step;
  if (isFloor(Math.floor(nx), Math.floor(foe.y))) foe.x = nx;
  if (isFloor(Math.floor(foe.x), Math.floor(ny))) foe.y = ny;
  if (Math.abs(tx - foe.x) > 0.01) foe.facing = tx > foe.x ? 1 : -1;
}

/**
 * Krok walki o `dt` sekund. `owl` — { x, y, facing } (środek Sówki), `isFloor(x, y)` — czy kafelek jest podłogą (ćmy
 * nie przelatują przez ściany). → zdarzenia: { type: "hurt", amount, kind, front, sleep } (rana Sówki — main.js woła
 * `hurt`), { type: "hit" | "shooed", index } (ćma trafiona / odlatuje), { type: "escaped", index } (złota ćma uciekła),
 * { type: "warn", index } (ćma zaczyna świecić).
 */
export function stepCombat(combat, dt, owl, { isFloor = () => true } = {}) {
  const events = [];
  combat.time += dt;
  combat.attackCd = Math.max(0, combat.attackCd - dt);
  combat.abilityCd = Math.max(0, combat.abilityCd - dt);
  combat.invuln = Math.max(0, combat.invuln - dt);
  combat.slow = Math.max(0, combat.slow - dt);
  for (const foe of combat.foes) {
    if (foe.gone) continue;
    const info = FOES[foe.kind] || FOES.pylek;
    const speed = info.speed || 1;
    const distance = dist(foe.x, foe.y, owl.x, owl.y);
    foe.t += dt;
    foe.cd = Math.max(0, foe.cd - dt);
    if (foe.kind === "pajak") {
      // Pająki w strefie Grzybowej tylko wędrują (do kózki idą w wydarzeniu — etap K5).
      if (dist(foe.x, foe.y, foe.wx, foe.wy) < 0.1) {
        foe.wx = foe.homeX + combat.rng.range(-1.5, 1.5);
        foe.wy = foe.homeY + combat.rng.range(-1.5, 1.5);
      }
      moveToward(foe, foe.wx, foe.wy, speed * 0.6, dt, isFloor);
      continue;
    }
    if (foe.state === "flee") {
      // Złota ćma ucieka od Sówki i po `flees` sekundach znika.
      foe.life -= dt;
      if (foe.life <= 0) {
        foe.gone = true;
        events.push({ type: "escaped", index: foe.index });
        continue;
      }
      const away = distance < 0.01 ? 1 : distance;
      moveToward(
        foe,
        foe.x + ((foe.x - owl.x) / away) * 2 + Math.sin(foe.t * 3) * 0.8,
        foe.y + ((foe.y - owl.y) / away) * 2,
        speed,
        dt,
        isFloor,
      );
      continue;
    }
    if (foe.state === "idle") {
      const orbit = foe.t * 1.2 + foe.phase;
      moveToward(foe, foe.homeX + Math.cos(orbit) * 0.35, foe.homeY + Math.sin(orbit) * 0.25, speed * 0.5, dt, isFloor);
      if (distance < COMBAT.aggro) foe.state = "chase";
      continue;
    }
    if (foe.state === "wind") {
      foe.windup -= dt;
      if (foe.windup > 0) continue;
      foe.state = "chase";
      foe.cd = COMBAT.cooldown / Math.max(0.6, speed);
      if (distance <= COMBAT.reach + 0.3 && combat.invuln <= 0) {
        let amount = foeDamage(foe.kind, combat.level, { cozy: combat.cozy });
        if (combat.firstHitFree) {
          combat.firstHitFree = false;
          amount = 0;
        }
        combat.invuln = COMBAT.invuln;
        const front = Math.sign(foe.x - owl.x || 1) === Math.sign(owl.facing || 1);
        events.push({ type: "hurt", amount, kind: foe.kind, index: foe.index, front, sleep: Boolean(info.sleep) });
      }
      continue;
    }
    // Pościg: zygzakiem do Sówki, aż na `keep`; potem — świecenie i atak.
    if (info.blink) {
      foe.blink -= dt;
      if (foe.blink <= 0 && distance > 1.5) {
        foe.blink = COMBAT.blinkEvery;
        const angle = combat.rng.next() * Math.PI * 2;
        const bx = owl.x + Math.cos(angle) * 1.4;
        const by = owl.y + Math.sin(angle) * 1.4;
        if (isFloor(Math.floor(bx), Math.floor(by))) {
          foe.x = bx;
          foe.y = by;
        }
      }
    }
    if (distance > COMBAT.aggro * 1.6) {
      foe.state = "idle";
      continue;
    }
    const side = Math.sin(foe.t * 4 + foe.phase) * 0.6;
    const nx = distance > 0.01 ? (owl.x - foe.x) / distance : 0;
    const ny = distance > 0.01 ? (owl.y - foe.y) / distance : 0;
    if (distance > COMBAT.keep)
      moveToward(foe, owl.x - nx * COMBAT.keep - ny * side, owl.y - ny * COMBAT.keep + nx * side, speed, dt, isFloor);
    if (distance <= COMBAT.reach && foe.cd <= 0) {
      foe.state = "wind";
      foe.windup = COMBAT.windup;
      events.push({ type: "warn", index: foe.index });
    }
  }
  // Gwiazdki z różdżki: lecą prosto, trafiają pierwszą ćmę na drodze (z kometą — dwie), odbijają się raz od ściany
  // (Iskierka „Odbita gwiazdka”), znikają za zasięgiem.
  for (const star of combat.stars) {
    const step = COMBAT.starSpeed * dt;
    star.x += star.dx * step;
    star.y += star.dy * step;
    star.left -= step;
    if (!isFloor(Math.floor(star.x), Math.floor(star.y))) {
      if (star.bounce) {
        star.bounce = false;
        star.x -= star.dx * step;
        star.y -= star.dy * step;
        if (!isFloor(Math.floor(star.x + star.dx * step), Math.floor(star.y))) star.dx = -star.dx;
        else star.dy = -star.dy;
      } else star.left = 0;
    }
    for (const foe of combat.foes) {
      if (foe.gone || star.left <= 0 || star.hit.includes(foe.index)) continue;
      if (dist(foe.x, foe.y, star.x, star.y) > COMBAT.radius) continue;
      star.hit.push(foe.index);
      hurtFoe(combat, foe, star.damage, events, { ranged: true });
      star.pierce -= 1;
      if (star.pierce <= 0) star.left = 0;
    }
  }
  combat.stars = combat.stars.filter((star) => star.left > 0);
  return events;
}

/** Czy ćma `index` jest w zasięgu broni Sówki (od środka do środka, z zapasem na grubość ćmy). */
export function inReach(combat, index, owl, stats) {
  const foe = foeOf(combat, index);
  return Boolean(foe) && dist(foe.x, foe.y, owl.x, owl.y) <= stats.range + 0.35;
}

/**
 * Atak Sówki na ćmę `index` bronią klasy: z bliska i biczem — od razu (bicz z kometą trafia też ćmę za nią), różdżką —
 * gwiazdka w locie. → { ok, events } albo { ok: false, reason: "brak" | "odnowienie" | "daleko" }.
 */
export function owlAttack(combat, index, owl, stats) {
  const foe = foeOf(combat, index);
  if (!foe) return { ok: false, reason: "brak" };
  if (combat.attackCd > 0) return { ok: false, reason: "odnowienie" };
  if (!inReach(combat, index, owl, stats)) return { ok: false, reason: "daleko" };
  combat.attackCd = COMBAT.hitEvery;
  combat.target = index;
  const events = [];
  if (stats.range >= 4) {
    const distance = Math.max(0.01, dist(foe.x, foe.y, owl.x, owl.y));
    combat.stars.push({
      x: owl.x,
      y: owl.y - 0.2,
      dx: (foe.x - owl.x) / distance,
      dy: (foe.y - owl.y + 0.2) / distance,
      left: stats.range + 1,
      damage: stats.damage,
      pierce: stats.pierce || 1,
      bounce: Boolean(stats.bounce),
      hit: [],
    });
    events.push({ type: "star" });
    return { ok: true, events, ranged: true };
  }
  hurtFoe(combat, foe, stats.damage, events);
  if ((stats.pierce || 1) > 1) {
    // Bicz / miecz z kometą: druga ćma za pierwszą (w tę samą stronę, do 1,5 kafelka dalej).
    const dx = foe.x - owl.x;
    const dy = foe.y - owl.y;
    const second = combat.foes.find(
      (other) =>
        !other.gone &&
        other !== foe &&
        dist(other.x, other.y, foe.x, foe.y) <= 1.5 &&
        (other.x - owl.x) * dx + (other.y - owl.y) * dy > 0,
    );
    if (second) hurtFoe(combat, second, stats.damage, events);
  }
  return { ok: true, events };
}

/**
 * Umiejętność klasy: Huragan skrzydeł (obrażenia ×2 wszystkim ćmom w promieniu 1,5), Gwiezdny deszcz (gwiazdki w ćmy
 * na ekranie — do `stats.stars`), Nosek do skarbów (raz na poziom — pokazuje drabinę i skrzynki). Odnowienie ×
 * `stats.cooldown`. → { ok, events, ability } albo { ok: false, reason: "odnowienie" | "juz" }.
 */
export function useAbility(combat, owl, stats) {
  const id = stats.ability;
  const ability = ABILITIES[id];
  if (!ability) return { ok: false, reason: "brak" };
  if (ability.perLevel) {
    if (combat.nosek) return { ok: false, reason: "juz" };
    combat.nosek = true;
    return { ok: true, ability: id, events: [{ type: "nosek" }] };
  }
  if (combat.abilityCd > 0) return { ok: false, reason: "odnowienie" };
  combat.abilityCd = ability.cooldown * (stats.cooldown || 1);
  const events = [];
  if (id === "huragan") {
    for (const foe of combat.foes)
      if (!foe.gone && dist(foe.x, foe.y, owl.x, owl.y) <= ability.radius)
        hurtFoe(combat, foe, stats.damage * 2, events);
  } else {
    const targets = combat.foes
      .filter((foe) => !foe.gone && foe.kind !== "pajak" && dist(foe.x, foe.y, owl.x, owl.y) <= 6)
      .sort((a, b) => dist(a.x, a.y, owl.x, owl.y) - dist(b.x, b.y, owl.x, owl.y));
    for (let index = 0; index < (stats.stars || ability.stars) && targets.length; index += 1) {
      const foe = targets[index % targets.length];
      hurtFoe(combat, foe, stats.damage, events, { ranged: true });
    }
  }
  return { ok: true, ability: id, events };
}

/** Ile sekund do końca odnowienia umiejętności (0 — gotowa; Nosek — Infinity, gdy już użyty na tym poziomie). */
export function abilityLeft(combat, stats) {
  if (ABILITIES[stats.ability]?.perLevel) return combat.nosek ? Infinity : 0;
  return combat.abilityCd;
}
