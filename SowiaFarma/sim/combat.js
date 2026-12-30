// Sowia Farma — walka w kopalni (Analiza 9, rozdz. 4; etap K4). Czysty krok walki bez rysowania i bez stanu zapisu:
// ćmy latają po poziomie (spokojnie wokół swojego miejsca, a gdy zauważą Sówkę — zygzakiem do niej), przed atakiem
// ŚWIECĄ (`windup` — czas na unik), a po ataku mają przerwę; Sówka uderza bronią swojej klasy (Wojowniczka z bliska,
// Poszukiwaczka biczem na 2 kafelki, Czarodziejka gwiazdką z różdżki na 4), ma umiejętność z odnowieniem, a po ranie
// chwilę nie da się jej zranić. Przeciwnicy nie giną: ćma bez sił „odlatuje do domu” (zdarzenie `shooed` — łupy daje
// sim/mine.js `shooFoe`). Ruch i ataki liczą się tylko w kroku świata (main.js — po sprawdzeniu pauzy), więc w pauzie
// wszystko stoi. Położenia w jednostkach świata (środek kafelka x, y to x + 0,5, y + 0,5). Szkodniki Ciemnego Lasu
// (etap K5b) walczą tak samo jak ćmy, z własnymi cechami z data/mine.js `FOES`: mszyca przyprowadza siostrę (`breed`),
// ślimak chowa się w muszelkę (`shell`) i zostawia śluz (`slime`), gąsienica pełznie falami (`wave`); w Górskiej
// Grocie turkuć ryje pod ziemią (`burrow` — widać kopczyk, nie da się go trafić) i wyskakuje obok Sówki, opuchlak
// jest odporny na pociski (`tough`), a chrabąszcz w pościgu się rozpędza (`rush`); w Lochach pod starym zamkiem stonka
// celuje i szarżuje (`dash`), przędziorek zostawia pajęczynki (`web`), mączliki krążą wokół Sówki (`circle`),
// a wciornastek po ataku ucieka (`scurry`). Klasy premium
// (rozdz. 6.5): bronie z dystansu strzelają pociskiem jak gwiazdka (`stats.ranged`, wygląd `stats.shot`), Orbita
// odpycha ćmy, Deszczyk usypia przeciwników (`sleepT` — śpiący stoi i nie atakuje), Abordaż działa raz na poziom.
// Sowa z Pustkowia (nagroda eventu, Analiza 20): Strzelba na skarpetki strzela wachlarzem, a Wirowanie MAX wciąga
// przeciwników i zakręca im w głowach (`sleepT` i `dizzy` — gwiazdki zamiast „zzz”).
// Bronie za Dziupaki (punkt 6.13) mają drugie trafienie (`stats.effect`): łuk Wałka, pętlę Sznurka, kółko brokatu
// i pociski-dzieci (bańka piany, ziarenka popcornu, liść-bumerang) — `sideHits` i `starEffect`.
import { createRng } from "../../shared/engine/rng.js";
import { ABILITIES, BOSS, EVENTS, FOES, GOAT, PLACE_BOSS, foeDamage, foeHp } from "../data/mine.js";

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
  fan: 0.35, // kąt między skarpetkami ze strzelby (radiany)
  // Boss Ćma Księżycowa (etap K5, rozdz. 4.4): obłoczki pyłku co `dustEvery` s (lecą `dustSpeed`, znikają po
  // `dustLife` s), w fazie 2 wezwanie ćm-pyłków, w fazie 3 szarża: świeci `chargeWarn` s, leci `chargeSpeed`
  // przez `chargeTime` s, potem odpoczywa `chargeRest` s.
  bossRadius: 1.1,
  dustEvery: 3.2,
  dustSpeed: 2.6,
  dustSafe: 0.45,
  dustNear: 3.3,
  dustLife: 3,
  chargeWarn: 1,
  chargeSpeed: 9,
  chargeTime: 0.6,
  chargeRest: 1.6,
  // Obrona kózki (rozdz. 5.2): pająk co `spiderEvery` s z losowej szczeliny (najwyżej `spiderMax` naraz), gryzie
  // kózkę co `biteEvery` s; początek po `goatDelay` s.
  spiderEvery: 3.5,
  spiderMax: 6,
  biteEvery: 1.5,
  goatDelay: 2.5,
  // Szkodniki Ciemnego Lasu (K5b, rozdz. 4.8): śluz ślimaka co `slimeEvery` s ruchu (znika po `slimeLife` s, najwyżej
  // `slimeMax` plam) spowalnia Sówkę o połowę, póki na nim stoi (i `slimeSlow` s dłużej); ślimak schowany w muszelce
  // dostaje `shellArmor` obrażeń.
  slimeEvery: 0.8,
  slimeLife: 6,
  slimeMax: 12,
  slimeSlow: 0.4,
  shellArmor: 0.5,
  // Szkodniki Górskiej Groty (K5b): turkuć pod ziemią ryje do Sówki `digSpeed` razy szybciej i wyskakuje, gdy jest
  // bliżej niż `popReach` (potem przez `popTime` s gramoli się — nie atakuje), po `surface` s na wierzchu znów się
  // zakopuje; chrabąszcz w pościgu przyspiesza o `rushGain` na sekundę (najwyżej ×`rushMax`), po swoim ataku albo
  // trafieniu zwalnia.
  popReach: 1.4,
  popTime: 0.6,
  surface: 3.5,
  digSpeed: 1.3,
  rushGain: 0.6,
  rushMax: 2.2,
  // Szkodniki Lochów (K5b): stonka bliżej niż `dashReach` celuje `dashWarn` s (świecąca strzałka), potem biegnie prosto
  // `dashSpeed` kafelków na sekundę przez `dashTime` s (rani, gdy dobiegnie bliżej niż `dashHit`); przędziorek co
  // `webEvery` s ruchu zostawia pajęczynkę (znika po `webLife` s, spowalnia jak śluz); mączliki krążą wokół Sówki
  // w odległości `circleRadius` (`circleSpin` radianów na sekundę); wciornastek po ataku ucieka przez `scurry` s.
  dashReach: 2.8,
  dashWarn: 0.8,
  dashSpeed: 6,
  dashTime: 0.5,
  dashHit: 0.6,
  webEvery: 2,
  webLife: 7,
  circleRadius: 0.9,
  circleSpin: 1.8,
  scurry: 1.3,
  // Bronie za Dziupaki (punkt 6.13): drugie trafienie (× `stats.side` obrażeń) — Wałek łukiem w ćmy do `arc` kafelka
  // od celu (przed Sówką), Sznurek pętlą w najbliższą ćmę do `loop` kafelka (obie podciąga o `tug` do Sówki), bańka
  // piany, ziarenka popcornu i liść-bumerang lecą do najbliższych ćm do `hop` kafelków, brokat — kółko o promieniu
  // `stats.burst` + `ring`; zamach Wałka i Sznurka widać przez `swingTime` s.
  arc: 1.25,
  loop: 1.6,
  tug: 0.8,
  hop: 3,
  ring: 0.35,
  swingTime: 0.3,
});

// Indeks bossa i pająków z wydarzenia w walce (ćmy poziomu mają indeksy 0, 1, …).
export const BOSS_INDEX = 1000;
const SPIDER_BASE = 2000;

// Odległość dwóch punktów (w kafelkach).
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
      breedT: 0,
      bred: false,
      shellT: 0,
      slimeT: COMBAT.slimeEvery,
      sleepT: 0,
      under: Boolean(FOES[foe.kind]?.burrow),
      surfaceT: 0,
      rushT: 0,
    });
  });
  // Boss (arena): duża ćma nad środkiem areny.
  const event = level.event;
  if (event?.kind === "boss" && !event.done && event.boss) {
    const hp = foeHp("boss", level.level, { cozy, place: level.place });
    foes.push({
      index: BOSS_INDEX,
      kind: "boss",
      x: event.boss.x + 0.5,
      y: event.boss.y + 1.5,
      homeX: event.boss.x + 0.5,
      homeY: event.boss.y + 1.5,
      hp,
      max: hp,
      state: "boss",
      phase: 1,
      t: 0,
      cd: 2,
      facing: 1,
      gone: false,
      called: false,
      charge: null,
      sleepT: 0,
    });
  }
  // Obrona kózki: kózka z serduszkami (amulet „Kozi dzwoneczek” — więcej), pająki ze szczelin przez 45 s.
  const goat =
    event?.kind === "kozka" && !event.done && event.goat
      ? {
          x: event.goat.x + 0.5,
          y: event.goat.y + 0.5,
          hp: (GOAT.hearts + (stats?.goat || 0) / 2) * 2,
          max: (GOAT.hearts + (stats?.goat || 0) / 2) * 2,
          left: (EVENTS.kozka.seconds || 45) + COMBAT.goatDelay,
          spawn: COMBAT.goatDelay,
          cracks: (event.cracks || []).map((crack) => ({ x: crack.x + 0.5, y: crack.y + 0.5 })),
          spiders: 0,
          done: false,
        }
      : null;
  return {
    rng,
    level: level.level,
    place: level.place || "kopalnia",
    cozy,
    foes,
    goat,
    dust: [],
    slime: [],
    stars: [],
    time: 0,
    target: -1,
    attackCd: 0,
    abilityCd: 0,
    nosek: 0,
    invuln: 0,
    slow: 0,
    // Widok umiejętności klas premium: Orbita (pierścień gwiazdek) i Deszczyk (chmurka) — sekundy do końca.
    orbit: 0,
    whirl: 0,
    rain: 0,
    // Zamach Wałka albo Sznurka (bronie za Dziupaki): { look, left, x, y (cel), ox, oy (Sówka), x2, y2 (druga ćma
    // Sznurka albo null) } — tylko do rysowania.
    swing: null,
    firstHitFree: Boolean(stats?.firstHitFree),
  };
}

// Stany szkodnika, w których walczy z Sówką: goni ją, świeci przed ciosem, szarżuje albo celuje (etap K7 — muzyka).
const FIGHTING = new Set(["chase", "wind", "dash", "aim"]);

/**
 * Nastrój walki do muzyki kopalni (etap K7): "boss" — boss jeszcze na arenie; "walka" — trwa obrona kózki albo któryś
 * szkodnik goni Sówkę, świeci przed ciosem, szarżuje lub celuje (także turkuć ryjący pod ziemią); inaczej "spokoj"
 * (szkodniki śpią na swoich miejscach albo wszystkie przepędzone; złota ćma tylko ucieka).
 */
export function fightMood(combat) {
  if (!combat) return "spokoj";
  if (combat.foes.some((foe) => foe.kind === "boss" && !foe.gone)) return "boss";
  if (combat.goat && !combat.goat.done) return "walka";
  return combat.foes.some((foe) => !foe.gone && FIGHTING.has(foe.state)) ? "walka" : "spokoj";
}

/** Ćma o indeksie `index` (z poziomu) — jeszcze w walce i nie pod ziemią (turkuć w tunelu to tylko kopczyk). */
export const foeOf = (combat, index) =>
  combat.foes.find((foe) => foe.index === index && !foe.gone && !foe.under) || null;

/** Najbliższa ćma przy punkcie świata (x, y) — do stuknięcia palcem (ćma lata nad swoim cieniem). → indeks albo −1. */
export function foeNear(combat, x, y, radius = 0.8) {
  let best = -1;
  let bestDistance = radius;
  for (const foe of combat.foes) {
    if (foe.gone || foe.under) continue;
    const distance =
      Math.min(dist(foe.x, foe.y - 0.35, x, y), dist(foe.x, foe.y, x, y)) -
      (foe.kind === "boss" ? COMBAT.bossRadius : 0);
    if (distance <= bestDistance) {
      best = foe.index;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Najbliższe ćmy przy punkcie (x, y): w walce, nie pod ziemią, bez indeksów z `skip`, bliżej niż `radius` — najwyżej
 * `count`, od najbliższej.
 */
function nearestFoes(combat, x, y, radius, count, skip = []) {
  return combat.foes
    .filter((foe) => !foe.gone && !foe.under && !skip.includes(foe.index) && dist(foe.x, foe.y, x, y) <= radius)
    .sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))
    .slice(0, count);
}

/** Cios przeciwnika w Sówkę (atak po świeceniu, szarża stonki): rana (Iskierka „Twarda skorupka” — pierwszy za darmo). */
function strike(combat, foe, owl, events) {
  let amount = foeDamage(foe.kind, combat.level, { cozy: combat.cozy });
  if (combat.firstHitFree) {
    combat.firstHitFree = false;
    amount = 0;
  }
  combat.invuln = COMBAT.invuln;
  const front = Math.sign(foe.x - owl.x || 1) === Math.sign(owl.facing || 1);
  const sleep = Boolean((FOES[foe.kind] || FOES.pylek).sleep);
  events.push({ type: "hurt", amount, kind: foe.kind, index: foe.index, front, sleep });
}

// Rana przeciwnika: pancerz z dystansu, muszelka ślimaka, utrata rozpędu; przy 0 życia — przegoniony (boss zabiera
// wezwane ćmy).
function hurtFoe(combat, foe, amount, events, { ranged = false } = {}) {
  // Turkuć pod ziemią — nic go nie trafi (ciosy, pociski i umiejętności przechodzą nad kopczykiem).
  if (foe.gone || foe.under) return;
  // Ćma pancerna i opuchlak (Górska Grota) dostają połowę obrażeń z dystansu.
  const armored = foe.kind === "pancerna" || FOES[foe.kind]?.tough;
  let damage = armored && ranged ? amount * COMBAT.armor : amount;
  // Chrabąszcz trafiony traci rozpęd.
  foe.rushT = 0;
  // Ślimak (K5b): po trafieniu chowa się w muszelkę na `shell` s — wtedy dostaje połowę (pierwszy cios — cały).
  const shell = FOES[foe.kind]?.shell;
  if (shell) {
    if (foe.shellT > 0) damage *= COMBAT.shellArmor;
    else {
      foe.shellT = shell;
      if (foe.state === "wind") foe.state = "chase";
    }
  }
  foe.hp -= damage;
  events.push({ type: "hit", index: foe.index, amount: damage });
  if (foe.hp <= 0) {
    foe.gone = true;
    if (foe.kind === "boss") {
      // Pokonany boss: wezwane ćmy-pyłki odlatują razem z nim, pyłek znika.
      for (const other of combat.foes) if (other.summoned && !other.gone) other.gone = true;
      combat.dust = [];
      events.push({ type: "bossDefeated" });
    } else
      events.push({
        type: "shooed",
        index: foe.index,
        kind: foe.kind,
        summoned: Boolean(foe.summoned),
        sister: Boolean(foe.sister),
        goatSpider: Boolean(foe.goatSpider),
      });
    if (combat.target === foe.index) combat.target = -1;
  }
}

// Krok przeciwnika w stronę celu bez wchodzenia w ściany (osobno w poziomie i w pionie) i zwrot w stronę ruchu.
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
 * { type: "warn", index } (ćma zaczyna świecić), { type: "breed", index } (mszyca przyprowadziła siostrę — K5b),
 * { type: "slime", kind } (Sówka weszła w śluz ślimaka — `kind: "slime"` — albo w pajęczynkę przędziorka — `"web"`),
 * { type: "pop" | "dig", index } (turkuć wyskoczył spod ziemi / znów się zakopał — Górska Grota), { type: "aim", index }
 * (stonka celuje — zaraz szarża; Lochy), { type: "burst", look, x, y } (pocisk broni za Dziupaki trafił: piana,
 * popcorn albo brokat — chmurka w main.js).
 */
export function stepCombat(combat, dt, owl, { isFloor = () => true } = {}) {
  const events = [];
  combat.time += dt;
  combat.attackCd = Math.max(0, combat.attackCd - dt);
  combat.abilityCd = Math.max(0, combat.abilityCd - dt);
  combat.invuln = Math.max(0, combat.invuln - dt);
  combat.slow = Math.max(0, combat.slow - dt);
  combat.orbit = Math.max(0, combat.orbit - dt);
  combat.whirl = Math.max(0, combat.whirl - dt);
  combat.rain = Math.max(0, combat.rain - dt);
  if (combat.swing && (combat.swing.left -= dt) <= 0) combat.swing = null;
  for (const foe of combat.foes) {
    if (foe.gone || foe.kind === "boss" || foe.goatSpider) continue;
    const info = FOES[foe.kind] || FOES.pylek;
    // Gąsienica (K5b) pełznie falami: raz szybciej, raz prawie stoi; chrabąszcz (grota) rozpędza się w pościgu.
    const speed =
      (info.speed || 1) *
      (info.wave ? 0.4 + 0.9 * Math.max(0, Math.sin(foe.t * 4 + foe.phase)) : 1) *
      (info.rush ? Math.min(COMBAT.rushMax, 1 + (foe.rushT || 0) * COMBAT.rushGain) : 1);
    const distance = dist(foe.x, foe.y, owl.x, owl.y);
    foe.t += dt;
    foe.cd = Math.max(0, foe.cd - dt);
    // Uśpiony Deszczykiem stoi i nie atakuje (pościg zaczyna się od nowa po przebudzeniu).
    if (foe.sleepT > 0) {
      foe.sleepT = Math.max(0, foe.sleepT - dt);
      continue;
    }
    // Ślimak schowany w muszelce stoi i nie atakuje.
    if (foe.shellT > 0) {
      foe.shellT = Math.max(0, foe.shellT - dt);
      continue;
    }
    // Mszyca nieprzepędzona po `breed` s walki przyprowadza siostrę (raz; siostra bez łupów i bez własnych sióstr).
    if (info.breed && !foe.bred && foe.state !== "idle") {
      foe.breedT += dt;
      if (foe.breedT >= info.breed) {
        foe.bred = true;
        const angle = combat.rng.next() * Math.PI * 2;
        const sx = foe.x + Math.cos(angle) * 0.7;
        const sy = foe.y + Math.sin(angle) * 0.7;
        const hp = foeHp(foe.kind, combat.level, { cozy: combat.cozy });
        const sister = {
          index: BOSS_INDEX + combat.foes.length,
          kind: foe.kind,
          x: isFloor(Math.floor(sx), Math.floor(sy)) ? sx : foe.x,
          y: isFloor(Math.floor(sx), Math.floor(sy)) ? sy : foe.y,
          homeX: foe.homeX,
          homeY: foe.homeY,
          hp,
          max: hp,
          state: "chase",
          t: 0,
          cd: 1,
          blink: 0,
          phase: angle,
          facing: foe.facing,
          gone: false,
          summoned: true,
          sister: true,
          breedT: 0,
          bred: true,
          shellT: 0,
          slimeT: COMBAT.slimeEvery,
          sleepT: 0,
          under: false,
          surfaceT: COMBAT.surface,
          rushT: 0,
        };
        combat.foes.push(sister);
        events.push({ type: "breed", index: sister.index });
      }
    }
    // Turkuć (Górska Grota): pod ziemią ryje do Sówki (kopczyk ostrzega, gdzie jest) i wyskakuje tuż obok niej
    // (`pop`); na wierzchu walczy jak ćma, a po `surface` s (nie w trakcie ataku) znów się zakopuje (`dig`).
    if (info.burrow) {
      if (foe.under && foe.state !== "idle") {
        if (distance > COMBAT.aggro * 1.6) foe.state = "idle";
        else if (distance > COMBAT.popReach) moveToward(foe, owl.x, owl.y, speed * COMBAT.digSpeed, dt, isFloor);
        else if (foe.cd <= 0) {
          foe.under = false;
          foe.surfaceT = COMBAT.surface;
          foe.cd = COMBAT.popTime;
          foe.state = "chase";
          events.push({ type: "pop", index: foe.index });
        }
        continue;
      }
      if (!foe.under && foe.state !== "wind") {
        foe.surfaceT -= dt;
        if (foe.surfaceT <= 0) {
          foe.under = true;
          foe.cd = Math.max(foe.cd, COMBAT.cooldown / 2);
          if (combat.target === foe.index) combat.target = -1;
          events.push({ type: "dig", index: foe.index });
          continue;
        }
      }
    }
    // Przędziorek (lochy) w ruchu zostawia pajęczynki — spowalniają Sówkę jak śluz.
    if (info.web && foe.state !== "idle") {
      foe.webT = (foe.webT ?? COMBAT.webEvery) - dt;
      if (foe.webT <= 0) {
        foe.webT = COMBAT.webEvery;
        combat.slime.push({ x: foe.x, y: foe.y, life: COMBAT.webLife, kind: "web" });
        if (combat.slime.length > COMBAT.slimeMax) combat.slime.shift();
      }
    }
    // Ślimak w ruchu zostawia śluz.
    if (info.slime && foe.state !== "idle") {
      foe.slimeT -= dt;
      if (foe.slimeT <= 0) {
        foe.slimeT = COMBAT.slimeEvery;
        combat.slime.push({ x: foe.x, y: foe.y, life: COMBAT.slimeLife });
        if (combat.slime.length > COMBAT.slimeMax) combat.slime.shift();
      }
    }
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
      foe.rushT = 0;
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
      if (distance <= COMBAT.reach + 0.3 && combat.invuln <= 0) strike(combat, foe, owl, events);
      // Wciornastek (lochy) po swoim ataku na chwilę ucieka.
      if (info.scurry) foe.scurryT = COMBAT.scurry;
      continue;
    }
    // Stonka (lochy): celuje (świecąca strzałka w stronę, gdzie była Sówka), potem biegnie prosto — omija ją unik w bok.
    if (foe.state === "aim") {
      foe.aimT -= dt;
      if (foe.aimT <= 0) {
        foe.state = "dash";
        foe.dashT = COMBAT.dashTime;
      }
      continue;
    }
    if (foe.state === "dash") {
      foe.dashT -= dt;
      const dx = foe.x + foe.dx * COMBAT.dashSpeed * dt;
      const dy = foe.y + foe.dy * COMBAT.dashSpeed * dt;
      if (isFloor(Math.floor(dx), Math.floor(dy))) {
        foe.x = dx;
        foe.y = dy;
      } else foe.dashT = 0;
      if (dist(foe.x, foe.y, owl.x, owl.y) < COMBAT.dashHit && combat.invuln <= 0) {
        strike(combat, foe, owl, events);
        foe.dashT = 0;
      }
      if (foe.dashT <= 0) {
        foe.state = "chase";
        foe.cd = COMBAT.cooldown;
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
    const nx = distance > 0.01 ? (owl.x - foe.x) / distance : 0;
    const ny = distance > 0.01 ? (owl.y - foe.y) / distance : 0;
    // Wciornastek po ataku ucieka od Sówki (zygzakiem), potem wraca do pościgu.
    if (foe.scurryT > 0) {
      foe.scurryT = Math.max(0, foe.scurryT - dt);
      const wiggle = Math.sin(foe.t * 9) * 0.8;
      moveToward(foe, foe.x - nx * 2 - ny * wiggle, foe.y - ny * 2 + nx * wiggle, speed, dt, isFloor);
      continue;
    }
    // Stonka (lochy) z kilku kafelków celuje i szarżuje (z bliska bije jak inni).
    if (info.dash && foe.cd <= 0 && distance > COMBAT.reach && distance <= COMBAT.dashReach) {
      foe.state = "aim";
      foe.aimT = COMBAT.dashWarn;
      foe.dx = nx;
      foe.dy = ny;
      foe.facing = nx < 0 ? -1 : 1;
      events.push({ type: "aim", index: foe.index });
      continue;
    }
    const side = Math.sin(foe.t * 4 + foe.phase) * 0.6;
    if (info.circle) {
      // Mączliki krążą wokół Sówki białą chmurką (każdy pod swoim kątem) i z krążenia uderzają.
      const angle = foe.t * COMBAT.circleSpin + foe.phase;
      const radius = COMBAT.circleRadius;
      moveToward(foe, owl.x + Math.cos(angle) * radius, owl.y + Math.sin(angle) * radius * 0.8, speed, dt, isFloor);
    } else if (distance > COMBAT.keep)
      moveToward(foe, owl.x - nx * COMBAT.keep - ny * side, owl.y - ny * COMBAT.keep + nx * side, speed, dt, isFloor);
    if (info.rush) foe.rushT = (foe.rushT || 0) + dt;
    if (distance <= COMBAT.reach && foe.cd <= 0) {
      foe.state = "wind";
      foe.windup = COMBAT.windup;
      foe.rushT = 0;
      events.push({ type: "warn", index: foe.index });
    }
  }
  stepSlime(combat, dt, owl, events);
  stepBoss(combat, dt, owl, events, isFloor);
  stepGoat(combat, dt, events, isFloor);
  // Gwiazdki z różdżki: lecą prosto, trafiają pierwszą ćmę na drodze (z kometą — dwie), odbijają się raz od ściany
  // (Iskierka „Odbita gwiazdka”), znikają za zasięgiem. Pocisk broni za Dziupaki po pierwszym trafieniu wypuszcza
  // pociski-dzieci (`born` — lecą od następnego kroku) albo kółko brokatu; liść bez celu wraca do Sówki (`harmless`).
  const born = [];
  for (const star of combat.stars) {
    const step = COMBAT.starSpeed * dt;
    star.spin = (star.spin || 0) + dt * 14;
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
    if (star.harmless) continue;
    for (const foe of combat.foes) {
      if (foe.gone || foe.under || star.left <= 0 || star.hit.includes(foe.index)) continue;
      if (dist(foe.x, foe.y, star.x, star.y) > COMBAT.radius) continue;
      star.hit.push(foe.index);
      hurtFoe(combat, foe, star.damage, events, { ranged: true });
      if (star.effect) starEffect(combat, star, foe, owl, born, events);
      star.pierce -= 1;
      if (star.pierce <= 0) star.left = 0;
    }
  }
  combat.stars = combat.stars.filter((star) => star.left > 0).concat(born);
  return events;
}

// Wygląd pocisków-dzieci broni za Dziupaki (punkt 6.13) i chmurki przy pierwszym trafieniu (render/world.js `burst`).
const CHILD_LOOK = Object.freeze({ ochlapanie: "piana", ziarenka: "ziarenko", bumerang: "shuriken" });
const EFFECT_BURST = Object.freeze({ ochlapanie: "piana", ziarenka: "popcorn", kolko: "brokat" });

// Pocisk w locie z punktu (x, y) do punktu (tx, ty): zasięg do celu z zapasem, bez przebicia i odbić.
function shot(x, y, tx, ty, damage, look, hit) {
  const distance = Math.max(0.01, dist(x, y, tx, ty));
  return {
    x,
    y,
    dx: (tx - x) / distance,
    dy: (ty - y) / distance,
    left: distance + 0.6,
    damage,
    pierce: 1,
    bounce: false,
    look,
    spin: 0,
    hit: [...hit],
    effect: null,
  };
}

/**
 * Pierwsze trafienie pocisku broni za Dziupaki (raz na pocisk): Pistolet na brokat — kółko brokatu wokół ćmy,
 * Różdżka-bańkownica — bańka piany do najbliższej innej ćmy, Armatka na popcorn — ziarenka do `stats.extra`
 * najbliższych, Shuriken — liść leci dalej do najbliższej ćmy albo (bez celu) wraca do Sówki bez obrażeń.
 */
function starEffect(combat, star, foe, owl, born, events) {
  const effect = star.effect;
  star.effect = null;
  const side = star.damage * star.side;
  if (EFFECT_BURST[effect]) events.push({ type: "burst", look: EFFECT_BURST[effect], x: foe.x, y: foe.y });
  if (effect === "kolko") {
    for (const other of nearestFoes(combat, foe.x, foe.y, star.burst + COMBAT.ring, Infinity, star.hit))
      hurtFoe(combat, other, side, events, { ranged: true });
    return;
  }
  const look = CHILD_LOOK[effect];
  if (!look) return;
  const targets = nearestFoes(combat, foe.x, foe.y, COMBAT.hop, effect === "ziarenka" ? star.extra || 1 : 1, star.hit);
  for (const other of targets) born.push(shot(foe.x, foe.y, other.x, other.y, side, look, star.hit));
  if (effect === "bumerang" && !targets.length)
    born.push({ ...shot(foe.x, foe.y, owl.x, owl.y - 0.2, 0, look, star.hit), harmless: true });
}

// Podciągnięcie ćmy do Sówki — najwyżej o `tug`, nie bliżej niż `keep` (tam ćmy i tak podlatują); boss się nie daje.
function tugToward(foe, owl, isFloor) {
  if (foe.kind === "boss" || foe.gone) return;
  const step = Math.min(COMBAT.tug, dist(foe.x, foe.y, owl.x, owl.y) - COMBAT.keep);
  if (step > 0) moveToward(foe, owl.x, owl.y, step, 1, isFloor);
}

/**
 * Drugie trafienie broni za Dziupaki z bliska (punkt 6.13): Wałek do ciasta — łuk zamachu w ćmy przy celu (przed
 * Sówką), Sznurek od prania — pętla w najbliższą ćmę przy celu; obie ćmy podciąga do Sówki.
 */
function sideHits(combat, foe, owl, stats, events, isFloor) {
  const side = stats.damage * (stats.side || 0);
  if (stats.effect === "luk") {
    const dx = foe.x - owl.x;
    const dy = foe.y - owl.y;
    for (const other of nearestFoes(combat, foe.x, foe.y, COMBAT.arc, Infinity, [foe.index]))
      if ((other.x - owl.x) * dx + (other.y - owl.y) * dy > 0) hurtFoe(combat, other, side, events);
    combat.swing = { look: "walek", left: COMBAT.swingTime, x: foe.x, y: foe.y, ox: owl.x, oy: owl.y };
  } else if (stats.effect === "petla") {
    const second = nearestFoes(combat, foe.x, foe.y, COMBAT.loop, 1, [foe.index])[0];
    if (second) hurtFoe(combat, second, side, events);
    combat.swing = {
      look: "sznurek",
      left: COMBAT.swingTime,
      x: foe.x,
      y: foe.y,
      ox: owl.x,
      oy: owl.y,
      x2: second ? second.x : null,
      y2: second ? second.y : null,
    };
    for (const pulled of [foe, second]) if (pulled) tugToward(pulled, owl, isFloor);
  }
}

/**
 * Śluz ślimaka i pajęczynki przędziorka (`kind: "web"`): bledną po `slimeLife` / `webLife` s; Sówka na nich zwalnia
 * (zdarzenie `slime` z rodzajem plamy, gdy właśnie weszła).
 */
function stepSlime(combat, dt, owl, events) {
  if (!combat.slime.length) return;
  for (const spot of combat.slime) spot.life -= dt;
  combat.slime = combat.slime.filter((spot) => spot.life > 0);
  const spot = combat.slime.find((item) => Math.abs(item.x - owl.x) < 0.45 && Math.abs(item.y - owl.y) < 0.35);
  if (spot) {
    if (combat.slow <= 0) events.push({ type: "slime", kind: spot.kind || "slime" });
    combat.slow = Math.max(combat.slow, COMBAT.slimeSlow);
  }
}

/** Obłoczki pyłku bossa: lecą do miejsca, gdzie była Sówka; dotknięcie — pół serduszka (bez `invuln`). */
function stepDust(combat, dt, owl, events) {
  for (const cloud of combat.dust) {
    cloud.x += cloud.dx * COMBAT.dustSpeed * dt;
    cloud.y += cloud.dy * COMBAT.dustSpeed * dt;
    cloud.life -= dt;
    // Pierwsze `dustSafe` s obłoczek dopiero się rozwija (nie rani) — Sówka tuż przy bossie nie dostaje „za darmo”.
    const ready = COMBAT.dustLife - cloud.life > COMBAT.dustSafe;
    if (cloud.life > 0 && ready && dist(cloud.x, cloud.y, owl.x, owl.y) < 0.45 && combat.invuln <= 0) {
      cloud.life = 0;
      combat.invuln = COMBAT.invuln;
      // Pyłek bossa — zawsze pół serduszka (da się go ominąć; boli szarża).
      events.push({ type: "hurt", amount: 1, kind: "pylek-bossa", front: true });
    }
  }
  combat.dust = combat.dust.filter((cloud) => cloud.life > 0);
}

/**
 * Boss: faza 1 — krąży nad areną i rzuca obłoczki pyłku (Królowa Bielinków — listki); faza 2 (≤ 66% sił) — raz
 * wzywa 3–5 pomocników (ćmy-pyłki; w lesie gąsieniczki — `PLACE_BOSS`); faza 3
 * (≤ 33%) — szarża: świeci i pokazuje kierunek (`charge.warn`), leci prosto, potem odpoczywa. Zdarzenia: `bossPhase`,
 * `summon`, `charge`, `hurt`.
 */
function stepBoss(combat, dt, owl, events, isFloor) {
  const boss = combat.foes.find((foe) => foe.kind === "boss" && !foe.gone);
  stepDust(combat, dt, owl, events);
  if (!boss) return;
  boss.t += dt;
  const share = boss.hp / boss.max;
  const phase = share <= BOSS.phases[1] ? 3 : share <= BOSS.phases[0] ? 2 : 1;
  if (phase !== boss.phase) {
    boss.phase = phase;
    events.push({ type: "bossPhase", phase });
  }
  if (phase >= 2 && !boss.called) {
    boss.called = true;
    const count = combat.rng.int(BOSS.summon.min, BOSS.summon.max);
    // Pomocnicy bossa miejsca: ćmy-pyłki (kopalnia), gąsieniczki (Ciemny Las).
    const helper = (PLACE_BOSS[combat.place] || PLACE_BOSS.kopalnia).summon;
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2;
      const hp = foeHp(helper, combat.level, { cozy: combat.cozy });
      combat.foes.push({
        index: BOSS_INDEX + combat.foes.length,
        kind: helper,
        x: boss.x + Math.cos(angle) * 1.2,
        y: boss.y + Math.sin(angle) * 0.8,
        homeX: boss.x,
        homeY: boss.y,
        hp,
        max: hp,
        state: "chase",
        t: 0,
        cd: 1 + index * 0.3,
        blink: 0,
        phase: angle,
        facing: 1,
        gone: false,
        summoned: true,
        breedT: 0,
        bred: true,
        shellT: 0,
        slimeT: COMBAT.slimeEvery,
        sleepT: 0,
        under: Boolean(FOES[helper]?.burrow),
        surfaceT: 0,
        rushT: 0,
      });
    }
    events.push({ type: "summon", count, kind: helper });
  }
  // Boss uśpiony Deszczykiem (krócej niż zwykłe ćmy) nie szarżuje i nie sypie pyłkiem.
  if (boss.sleepT > 0) {
    boss.sleepT = Math.max(0, boss.sleepT - dt);
    return;
  }
  const charge = boss.charge;
  if (charge) {
    charge.t -= dt;
    if (charge.stage === "warn" && charge.t <= 0) {
      charge.stage = "go";
      charge.t = COMBAT.chargeTime;
    } else if (charge.stage === "go") {
      const nx = boss.x + charge.dx * COMBAT.chargeSpeed * dt;
      const ny = boss.y + charge.dy * COMBAT.chargeSpeed * dt;
      if (isFloor(Math.floor(nx), Math.floor(ny))) {
        boss.x = nx;
        boss.y = ny;
      } else charge.t = 0;
      if (dist(boss.x, boss.y, owl.x, owl.y) < 0.9 && combat.invuln <= 0) {
        combat.invuln = COMBAT.invuln;
        events.push({
          type: "hurt",
          amount: foeDamage("boss", combat.level, { cozy: combat.cozy }),
          kind: "boss",
          front: true,
        });
      }
      if (charge.t <= 0) {
        charge.stage = "rest";
        charge.t = COMBAT.chargeRest;
      }
    } else if (charge.stage === "rest" && charge.t <= 0) boss.charge = null;
    return;
  }
  // Krążenie nad areną (ósemka wokół domu) i ataki.
  const orbit = boss.t * 0.6;
  const tx = boss.homeX + Math.sin(orbit) * 2.2;
  const ty = boss.homeY + Math.sin(orbit * 2) * 0.9;
  const step = Math.min(1, dt * 2);
  boss.x += (tx - boss.x) * step;
  boss.y += (ty - boss.y) * step;
  boss.cd -= dt;
  if (boss.cd > 0) return;
  if (phase === 3 && combat.rng.chance(0.6)) {
    const distance = Math.max(0.01, dist(owl.x, owl.y, boss.x, boss.y));
    boss.charge = {
      stage: "warn",
      t: COMBAT.chargeWarn,
      dx: (owl.x - boss.x) / distance,
      dy: (owl.y - boss.y) / distance,
      fromX: boss.x,
      fromY: boss.y,
    };
    boss.cd = 1;
    events.push({ type: "charge" });
    return;
  }
  boss.cd = COMBAT.dustEvery * (phase === 3 ? 0.8 : 1);
  // Sówka tuż przy bossie (walka wręcz) — w fazach 1–2 boss nie sypie pyłkiem (ryzyko to wezwane ćmy i szarża).
  if (phase < 3 && dist(owl.x, owl.y, boss.x, boss.y) < COMBAT.dustNear) return;
  const shots = phase === 1 ? 1 : 2;
  for (let shot = 0; shot < shots; shot += 1) {
    const spread = (shot - (shots - 1) / 2) * 0.35;
    const angle = Math.atan2(owl.y - boss.y, owl.x - boss.x) + spread;
    combat.dust.push({ x: boss.x, y: boss.y + 0.3, dx: Math.cos(angle), dy: Math.sin(angle), life: COMBAT.dustLife });
  }
  events.push({ type: "dust" });
}

/**
 * Obrona kózki: po `goatDelay` co `spiderEvery` s pająk wychodzi z losowej szczeliny i idzie do kózki; przy kózce
 * gryzie ją (pół serduszka co `biteEvery` s). Kózka cała do końca — `goatSaved`; bez serduszek — `goatFled`
 * (ucieka na powierzchnię, bez kary dla Sówki). Pająki nie atakują Sówki.
 */
function stepGoat(combat, dt, events, isFloor) {
  const goat = combat.goat;
  if (!goat || goat.done) return;
  goat.left -= dt;
  goat.spawn -= dt;
  const alive = combat.foes.filter((foe) => foe.goatSpider && !foe.gone);
  if (goat.spawn <= 0 && goat.left > 3 && goat.cracks.length && alive.length < COMBAT.spiderMax) {
    goat.spawn = COMBAT.spiderEvery;
    const crack = goat.cracks[combat.rng.int(0, goat.cracks.length - 1)];
    const hp = foeHp("pajak", combat.level, { cozy: combat.cozy });
    goat.spiders += 1;
    combat.foes.push({
      index: SPIDER_BASE + goat.spiders,
      kind: "pajak",
      goatSpider: true,
      x: crack.x,
      y: crack.y,
      homeX: crack.x,
      homeY: crack.y,
      hp,
      max: hp,
      state: "goat",
      t: 0,
      cd: COMBAT.biteEvery,
      facing: 1,
      gone: false,
      sleepT: 0,
    });
    events.push({ type: "spider" });
  }
  for (const spider of alive) {
    spider.t += dt;
    if (spider.sleepT > 0) {
      spider.sleepT = Math.max(0, spider.sleepT - dt);
      continue;
    }
    if (dist(spider.x, spider.y, goat.x, goat.y) > 0.55)
      moveToward(spider, goat.x, goat.y, (FOES.pajak.speed || 0.8) * (combat.cozy ? 0.75 : 1), dt, isFloor);
    else {
      spider.cd -= dt;
      if (spider.cd <= 0) {
        spider.cd = COMBAT.biteEvery;
        goat.hp -= 1;
        events.push({ type: "goatBite", hp: goat.hp });
      }
    }
  }
  if (goat.hp <= 0) {
    goat.done = true;
    for (const spider of alive) spider.gone = true;
    events.push({ type: "goatFled" });
  } else if (goat.left <= 0) {
    goat.done = true;
    for (const spider of combat.foes.filter((foe) => foe.goatSpider && !foe.gone)) spider.gone = true;
    events.push({ type: "goatSaved" });
  }
}

/**
 * Strzelba na skarpetki: środkowa skarpetka z pełną siłą i `extra` bocznych (na zmianę w lewo i w prawo, co `COMBAT.fan`
 * radianów) z siłą `side`; `tint` — numer koloru skarpetki.
 */
function sockFan(star) {
  const socks = [{ ...star, effect: null, tint: 0 }];
  for (let index = 1; index <= star.extra; index += 1) {
    const angle = Math.ceil(index / 2) * COMBAT.fan * (index % 2 ? 1 : -1);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    socks.push({
      ...star,
      dx: star.dx * cos - star.dy * sin,
      dy: star.dx * sin + star.dy * cos,
      damage: star.damage * star.side,
      effect: null,
      hit: [],
      tint: index,
    });
  }
  return socks;
}

/** Czy ćma `index` jest w zasięgu broni Sówki (od środka do środka, z zapasem na grubość ćmy). */
export function inReach(combat, index, owl, stats) {
  const foe = foeOf(combat, index);
  return (
    Boolean(foe) && dist(foe.x, foe.y, owl.x, owl.y) <= stats.range + (foe.kind === "boss" ? COMBAT.bossRadius : 0.35)
  );
}

/**
 * Atak Sówki na ćmę `index` bronią klasy: z bliska i biczem — od razu (bicz z kometą trafia też ćmę za nią), różdżką,
 * bronią klasy premium i Kapciem — pocisk w locie (`look` — jego wygląd); bronie za Dziupaki — z drugim trafieniem
 * (`sideHits`, `starEffect`). `isFloor` — ćma podciągnięta Sznurkiem nie wchodzi w ścianę.
 * → { ok, events } albo { ok: false, reason: "brak" | "odnowienie" | "daleko" }.
 */
export function owlAttack(combat, index, owl, stats, { isFloor = () => true } = {}) {
  const foe = foeOf(combat, index);
  if (!foe) return { ok: false, reason: "brak" };
  if (combat.attackCd > 0) return { ok: false, reason: "odnowienie" };
  if (!inReach(combat, index, owl, stats)) return { ok: false, reason: "daleko" };
  combat.attackCd = COMBAT.hitEvery;
  combat.target = index;
  const events = [];
  // Z dystansu (różdżki, bronie klas premium, Kapeć): pocisk w locie; starsze wywołania bez `ranged` — zasięg ≥ 4.
  if (stats.ranged ?? stats.range >= 4) {
    const distance = Math.max(0.01, dist(foe.x, foe.y, owl.x, owl.y));
    const star = {
      x: owl.x,
      y: owl.y - 0.2,
      dx: (foe.x - owl.x) / distance,
      dy: (foe.y - owl.y + 0.2) / distance,
      left: stats.range + 1,
      damage: stats.damage,
      pierce: stats.pierce || 1,
      bounce: Boolean(stats.bounce),
      look: stats.shot || "rozdzka",
      spin: 0,
      hit: [],
      effect: stats.effect || null,
      side: stats.side || 0,
      burst: stats.burst || 0,
      extra: stats.extra || 0,
    };
    if (stats.effect === "wachlarz") combat.stars.push(...sockFan(star));
    else combat.stars.push(star);
    events.push({ type: "star" });
    return { ok: true, events, ranged: true };
  }
  hurtFoe(combat, foe, stats.damage, events);
  if (stats.effect) sideHits(combat, foe, owl, stats, events, isFloor);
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
 * na ekranie — do `stats.stars`), Nosek do skarbów (raz na poziom — pokazuje drabinę i skrzynki); klasy premium:
 * Orbita (obrażenia w promieniu, ćmy odlatują, chwila bez ran), Abordaż (raz na poziom — skrzynki poziomu; `chests` —
 * ile ich jeszcze jest, bez nich nic się nie dzieje), Deszczyk (sen przeciwników w promieniu); klasa-nagroda: Wirowanie
 * MAX (wciąga przeciwników i kręci im się w głowach). Odnowienie × `stats.cooldown`; `isFloor` — ćmy odpychane Orbitą
 * i wciągane Wirowaniem nie wlatują w ściany.
 * → { ok, events, ability } albo { ok: false, reason: "odnowienie" | "juz" | "bez-skrzynek" }.
 */
export function useAbility(combat, owl, stats, { isFloor = () => true, chests = 1 } = {}) {
  const id = stats.ability;
  const ability = ABILITIES[id];
  if (!ability) return { ok: false, reason: "brak" };
  if (ability.perLevel) {
    // Raz na poziom (`combat.nosek` — ile razy użyta na tym poziomie; nowy poziom to nowa walka); `stats.perLevel` —
    // ile razy wolno (pąk „Czuły nosek” Sowiego Drzewka: 2).
    if (usedOnLevel(combat) >= (stats.perLevel || 1)) return { ok: false, reason: "juz" };
    if (id === "abordaz" && !(chests > 0)) return { ok: false, reason: "bez-skrzynek" };
    combat.nosek = usedOnLevel(combat) + 1;
    return { ok: true, ability: id, events: [{ type: id }] };
  }
  if (combat.abilityCd > 0) return { ok: false, reason: "odnowienie" };
  combat.abilityCd = ability.cooldown * (stats.cooldown || 1);
  const events = [];
  if (id === "huragan") {
    for (const foe of combat.foes)
      if (!foe.gone && dist(foe.x, foe.y, owl.x, owl.y) <= ability.radius + (stats.radius || 0))
        hurtFoe(combat, foe, stats.damage * 2, events);
  } else if (id === "orbita") {
    // Sówka okrąża pole walki: trafia wszystko w promieniu, odpycha ćmy (boss stoi), przez chwilę nic jej nie zrani.
    combat.orbit = 0.9;
    combat.invuln = Math.max(combat.invuln, ability.shield);
    for (const foe of combat.foes) {
      const distance = dist(foe.x, foe.y, owl.x, owl.y);
      if (foe.gone || foe.under || distance > ability.radius + (foe.kind === "boss" ? COMBAT.bossRadius : 0)) continue;
      hurtFoe(combat, foe, stats.damage * ability.power, events);
      if (foe.gone || foe.kind === "boss") continue;
      if (["wind", "aim", "dash"].includes(foe.state)) foe.state = "chase";
      foe.cd = Math.max(foe.cd, COMBAT.cooldown / 2);
      const nx = distance > 0.01 ? (foe.x - owl.x) / distance : 1;
      const ny = distance > 0.01 ? (foe.y - owl.y) / distance : 0;
      for (let step = 0; step < 8; step += 1) {
        const px = foe.x + (nx * ability.push) / 8;
        const py = foe.y + (ny * ability.push) / 8;
        if (!isFloor(Math.floor(px), Math.floor(py))) break;
        foe.x = px;
        foe.y = py;
      }
    }
    events.push({ type: "orbit" });
  } else if (id === "deszczyk") {
    // Chmurka nad Sówką: przeciwnicy w promieniu zasypiają (przerwany atak, boss — krócej, bez szarży).
    combat.rain = 1.4;
    let count = 0;
    for (const foe of combat.foes) {
      const distance = dist(foe.x, foe.y, owl.x, owl.y);
      if (foe.gone || distance > ability.radius + (foe.kind === "boss" ? COMBAT.bossRadius : 0)) continue;
      foe.sleepT = foe.kind === "boss" ? ability.bossSleep : stats.sleep || ability.sleep;
      if (foe.state === "wind") {
        foe.state = "chase";
        foe.cd = COMBAT.cooldown;
      }
      if (foe.charge) foe.charge = null;
      count += 1;
    }
    events.push({ type: "rain", count });
  } else if (id === "wirowanie") {
    // Wielka pralka na MAX: kto jest w promieniu, leci do Sówki i kręci mu się w głowie (przerwany atak; boss stoi).
    combat.whirl = 0.9;
    let count = 0;
    for (const foe of combat.foes) {
      const boss = foe.kind === "boss";
      if (foe.gone || foe.under) continue;
      if (dist(foe.x, foe.y, owl.x, owl.y) > ability.radius + (boss ? COMBAT.bossRadius : 0)) continue;
      foe.sleepT = Math.max(foe.sleepT || 0, boss ? ability.bossSleep : ability.sleep);
      foe.dizzy = true;
      if (["wind", "aim", "dash"].includes(foe.state)) {
        foe.state = "chase";
        foe.cd = COMBAT.cooldown;
      }
      if (foe.charge) foe.charge = null;
      count += 1;
      for (let step = 0; !boss && step < 12; step += 1) {
        const distance = dist(foe.x, foe.y, owl.x, owl.y);
        if (distance <= ability.keep) break;
        const move = Math.min(0.3, distance - ability.keep);
        const px = foe.x + ((owl.x - foe.x) / distance) * move;
        const py = foe.y + ((owl.y - foe.y) / distance) * move;
        if (!isFloor(Math.floor(px), Math.floor(py))) break;
        foe.x = px;
        foe.y = py;
      }
    }
    events.push({ type: "whirl", count });
  } else {
    const targets = combat.foes
      .filter((foe) => !foe.gone && !foe.under && foe.kind !== "pajak" && dist(foe.x, foe.y, owl.x, owl.y) <= 6)
      .sort((a, b) => dist(a.x, a.y, owl.x, owl.y) - dist(b.x, b.y, owl.x, owl.y));
    for (let index = 0; index < (stats.stars || ability.stars) && targets.length; index += 1) {
      const foe = targets[index % targets.length];
      hurtFoe(combat, foe, stats.damage, events, { ranged: true });
    }
  }
  return { ok: true, ability: id, events };
}

/** Ile razy umiejętność „raz na poziom” użyto na tym poziomie (starsze walki: `true` = 1). */
const usedOnLevel = (combat) => (combat.nosek === true ? 1 : Math.max(0, Number(combat.nosek) || 0));

/** Ile sekund do końca odnowienia umiejętności (0 — gotowa; Nosek — Infinity, gdy już użyty na tym poziomie). */
export function abilityLeft(combat, stats) {
  if (ABILITIES[stats.ability]?.perLevel) return usedOnLevel(combat) >= (stats.perLevel || 1) ? Infinity : 0;
  return combat.abilityCd;
}
