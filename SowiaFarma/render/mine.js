// Sowia Farma — rysowanie scen kopalni w klatce (Analiza 9; etap K3). Tło z pamięci (render/world.js — `ensureTerrain`
// z kluczem `scene.version`): jaskinia strefy, pajęczyny, szczeliny, drabiny, kamienie, skrzynki, grzyby, miejsca
// wydarzeń; w Przedsionku — ognisko, Skrzynia górnicza i tablica rekordów. Co klatkę: ćmy, pająki, boss, kózka
// i Kret Wiesław (unoszą się i machają skrzydłami — `time`), a po Sówce — ciemność poza „sowimi oczami” (półmrok dalej
// niż `light` kafelków; Ciemny poziom — bliżej). Rysunki z render/art/mine.js (grafiki K2, zaakceptowane 2026-12-03),
// a w Ciemnym Lesie (K5b, `scene.place === "las"`) — z render/art/forest.js: ściółka i korony drzew, przeszkody, grzyby
// leśne, szkodniki, śluz, listki i Królowa Bielinków; w Górskiej Grocie (`scene.place === "grota"`) — z render/art/
// grotto.js: skalne strefy, skałki z ziołami, zioła, turkucie (pod ziemią — kopczyk), opuchlaki, chrabąszcze, grudki
// ziemi i Turkuć Olbrzym; w Lochach pod starym zamkiem (`scene.place === "lochy"`) — z render/art/dungeon.js: posadzka
// i mury z pochodniami, gruz, beczki, kufry, zbroje, dawne monety, stonki (strzałka przed szarżą), przędziorki
// (pajęczynki), mączliki, wciornastki, krople spadzi i Królowa Mszyc; w Neonowie (event, `scene.place === "neonowo"`) —
// z render/art/neon.js: chodnik i wieżowce, kartony, kable, neony, latające reklamy, ciasteczka, odkurzacze (strzałka
// przed szarżą), drony, grzanki i Prezes Toster; w Przedsionku — drogowskaz miejsc wypraw.
import { PLACES } from "../data/mine.js";
import { COMBAT } from "../sim/combat.js";
import * as forest from "./art/forest.js";
import * as grotto from "./art/grotto.js";
import * as dungeon from "./art/dungeon.js";
import * as neon from "./art/neon.js";
import * as art from "./art/mine.js";
import { drawPigeon } from "./creatures.js";

// Szkodniki rysowane jako „pełzające” (render/art/forest.js `drawPest`); ćma bukszpanowa — jak ćmy.
const PESTS = new Set(["mszyca", "slimak", "gasienica"]);
const GROTTO_PESTS = new Set(grotto.GROTTO_PESTS);
const DUNGEON_PESTS = new Set(dungeon.DUNGEON_PESTS);
const NEON_FOES = new Set(neon.NEON_FOES);
// Kolory deseczek drogowskazu (kopalnia, las, grota, lochy, Neonowo).
const SIGN_COLORS = Object.freeze({
  kopalnia: "#c9c3d3",
  las: "#8ed16a",
  grota: "#8fc3ff",
  lochy: "#e8a0a0",
  neonowo: "#ff9ad2",
});

// Rysunki miejsc wypraw: tło poziomu (i strefa, gdy jej nie podano), przeszkody, rzeczy do zebrania, boss i to, czym
// rzuca. Nieznane miejsce rysuje się jak kopalnia.
const PLACE_ART = Object.freeze({
  kopalnia: {
    paint: art.paintCave,
    zone: "kamienna",
    rock: art.drawRock,
    pickup: art.drawMushroomPickup,
    boss: art.drawBossMoth,
    shot: art.drawDustCloud,
  },
  las: {
    paint: forest.paintForest,
    zone: "paprocie",
    rock: forest.drawObstacle,
    pickup: forest.drawForestPickup,
    boss: forest.drawQueen,
    shot: forest.drawLeafShot,
  },
  grota: {
    paint: grotto.paintGrotto,
    zone: "polki",
    rock: grotto.drawGrottoRock,
    pickup: grotto.drawGrottoPickup,
    boss: grotto.drawGiantMoleCricket,
    shot: grotto.drawClodShot,
  },
  lochy: {
    paint: dungeon.paintDungeon,
    zone: "piwnice",
    rock: dungeon.drawDungeonRock,
    pickup: dungeon.drawDungeonPickup,
    boss: dungeon.drawAphidQueen,
    shot: dungeon.drawHoneyShot,
  },
  neonowo: {
    paint: neon.paintNeon,
    zone: "aleja",
    rock: neon.drawNeonRock,
    pickup: art.drawMushroomPickup,
    boss: neon.drawToaster,
    shot: neon.drawToastShot,
  },
});
const placeArt = (scene) => PLACE_ART[scene.place] || PLACE_ART.kopalnia;

/** Tło sceny kopalni (bez stworzeń) — do płótna z pamięci w jednostkach kafelka. */
export function paintMineScene(context, scene) {
  const look = placeArt(scene);
  look.paint(context, scene, scene.zone?.id || look.zone);
  for (const web of scene.webs || []) art.drawWeb(context, web.x + 0.5, web.y + 0.5);
  for (const crack of scene.event?.cracks || []) art.drawCrack(context, crack.x + 0.5, crack.y + 0.5);
  art.drawLadderUp(context, scene.start.x + 0.5, scene.start.y + 0.45);
  if (scene.kind === "przedsionek") {
    art.drawLadderDown(context, scene.ladder.x + 0.5, scene.ladder.y + 0.5, { glow: 0.6 });
    art.drawChest(context, scene.stash.x + 0.5, scene.stash.y + 0.5, { size: 1.15 });
    art.drawRecordBoard(context, scene.board.x + 0.5, scene.board.y + 0.6);
    if (scene.sign)
      forest.drawSignpost(
        context,
        scene.sign.x + 0.5,
        scene.sign.y + 0.45,
        // Miejsce eventu ma swoją deseczkę tylko wtedy, gdy jest otwarte.
        Object.keys(PLACES)
          .map((id) => ({ color: SIGN_COLORS[id], open: (scene.open || []).includes(id), event: PLACES[id].event }))
          .filter((place) => place.open || !place.event),
      );
    return;
  }
  if (scene.ladder.open) art.drawLadderDown(context, scene.ladder.x + 0.5, scene.ladder.y + 0.5);
  const things = [];
  scene.rocks.forEach((rock) => {
    if (!rock.done)
      things.push([rock.y, () => look.rock(context, rock.x + 0.5, rock.y + 0.5, rock.kind, { zone: scene.zone.id })]);
  });
  scene.chests.forEach((chest) =>
    things.push([chest.y, () => art.drawChest(context, chest.x + 0.5, chest.y + 0.5, { open: chest.done })]),
  );
  scene.pickups.forEach((item) => {
    if (item.done) return;
    things.push([item.y, () => look.pickup(context, item.x + 0.5, item.y + 0.5, item.key)]);
  });
  const event = scene.event;
  if (event?.spot) {
    const { x, y } = event.spot;
    if (event.kind === "zrodelko")
      things.push([y, () => art.drawSpring(context, x + 0.5, y + 0.5, { used: event.done })]);
    else if (event.kind === "zagadka") {
      things.push([y, () => art.drawChest(context, x + 0.5, y + 0.5, { open: event.done })]);
      // Rysunek ze znakami (K5): na najbliższej ścianie nad skrzynią (do 3 kafelków), bez ściany — na tabliczce
      // za skrzynią.
      const order = event.order || [];
      const floor = (tx, ty) => scene.tiles?.[ty * scene.w + tx] === 1;
      let wall = 0;
      for (let dy = 1; dy <= 3 && !wall; dy += 1) if (y - dy >= 0 && !floor(x, y - dy)) wall = dy;
      if (wall) things.push([y - wall, () => art.drawMural(context, x + 0.5, y - wall + 0.62, order)]);
      else things.push([y - 0.5, () => art.drawMural(context, x + 0.5, y - 0.3, order, { stand: true })]);
    }
  }
  things.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
}

/** Stworzenia i postaci wydarzeń (co klatkę). `scared` — mapa indeks → 0–1 (przepędzane właśnie ćmy). */
export function drawMineActors(
  context,
  scene,
  {
    time = 0,
    reducedMotion = false,
    scared = new Map(),
    hits = new Map(),
    atlas = null,
    fight = null,
    nose = [],
    bossVariant = 0,
    helper = null,
  } = {},
) {
  if (scene.kind === "przedsionek") {
    art.drawCampfire(context, scene.fire.x + 0.5, scene.fire.y + 0.5, { time: reducedMotion ? 0 : time });
    return;
  }
  // Boss miejsca: Ćma Księżycowa, Królowa Bielinków, Turkuć Olbrzym, Królowa Mszyc, Prezes Toster — i to, czym rzuca.
  const look = placeArt(scene);
  const drawBoss = look.boss;
  // Kamienie (w lesie — przeszkody), w które Sówka już uderzyła — z pęknięciami (na wierzchu tła z pamięci).
  for (const [index, crack] of hits) {
    const rock = scene.rocks[index];
    if (!rock || rock.done) continue;
    look.rock(context, rock.x + 0.5, rock.y + 0.5, rock.kind, { zone: scene.zone.id, crack });
  }
  const event = scene.event;
  if (event?.kind === "kupiec" && event.spot)
    art.drawMole(context, event.spot.x + 0.3, event.spot.y + 0.9, { size: 0.75 });
  if (event?.kind === "golab" && event.spot && !event.done) {
    drawPigeon(context, event.spot.x + 0.5, event.spot.y + 0.85, { time, reducedMotion, coo: false });
    art.drawLetter(context, event.spot.x + 0.75, event.spot.y + 0.35, 0.2);
  }
  // Kózka (obrona przed pająkami, K5): stoi, dopóki ma serduszka; uciekła — znika. Bez walki — dopóki trwa wydarzenie.
  const goatHere = fight?.goat ? fight.goat.hp > 0 : event?.goat && !event.done;
  if (event?.goat && goatHere && atlas?.ready())
    atlas.draw(context, "kozka-tarcza", event.goat.x + 0.5, event.goat.y + 0.92, { width: 1.05 });
  // Kózka-górniczka (K5): mała kózka z magnesem (zbiera łupy) za Sówką.
  if (helper && atlas?.ready())
    atlas.draw(context, "kozka-magnes", helper.x, helper.y, { width: 0.8, flipX: helper.facing < 0 });
  // Nosek do skarbów: złote iskierki nad drabiną (także ukrytą pod kamieniem) i skrzynkami.
  for (const point of nose) {
    const pulse = reducedMotion ? 1 : 0.8 + Math.sin(time * 6) * 0.2;
    art.warnSparkle(context, point.x + 0.5, point.y + 0.15, 0.22 * pulse);
  }
  if (fight) {
    // Śluz ślimaków i pajęczynki przędziorków (K5b) — pod stworzeniami.
    for (const spot of fight.slime || [])
      if (spot.kind === "web") dungeon.drawWebSpot(context, spot.x, spot.y + 0.32, spot.life / COMBAT.webLife);
      else forest.drawSlime(context, spot.x, spot.y + 0.32, spot.life / COMBAT.slimeLife);
    // Walka (etap K4): ćmy w swoich położeniach (latają poza siatką), świecące przed atakiem, przepędzone — odlatują.
    for (const foe of fight.foes) {
      const fading = scared.get(foe.index);
      if (foe.gone && fading === undefined) continue;
      const options = {
        time: time + foe.index * 0.7,
        flip: foe.facing < 0,
        reducedMotion,
        scared: fading ?? 0,
        warn: foe.state === "wind" && !foe.gone,
      };
      if (foe.kind === "boss") {
        // Boss (K5): duża ćma w swoim położeniu; przed szarżą świeci i pokazuje strzałkę, którędy poleci.
        const charge = foe.charge;
        if (charge?.stage === "warn" && !foe.gone) {
          const reach = COMBAT.chargeSpeed * COMBAT.chargeTime;
          art.drawChargeWarning(
            context,
            foe.x,
            foe.y,
            foe.x + charge.dx * reach,
            foe.y + charge.dy * reach,
            reducedMotion ? 1 : 0.6 + 0.4 * Math.sin(time * 12),
          );
        }
        drawBoss(context, foe.x, foe.y + 1.55, {
          variant: bossVariant,
          phase: foe.phase,
          charge: charge?.stage === "warn" ? 1 : 0,
          time,
          reducedMotion,
          size: 2.6,
          scared: fading ?? 0,
        });
      } else if (foe.kind === "pajak") art.drawSpider(context, foe.x, foe.y + 0.35, options);
      else if (PESTS.has(foe.kind))
        forest.drawPest(context, foe.x, foe.y + 0.35, foe.kind, {
          ...options,
          shell: foe.shellT > 0,
          sister: Boolean(foe.sister),
        });
      else if (GROTTO_PESTS.has(foe.kind))
        grotto.drawGrottoPest(context, foe.x, foe.y + 0.35, foe.kind, {
          ...options,
          under: Boolean(foe.under) && !foe.gone,
          rush: Math.min(1, (foe.rushT || 0) / 2),
        });
      else if (DUNGEON_PESTS.has(foe.kind) || NEON_FOES.has(foe.kind)) {
        // Stonka albo odkurzacz celuje: świecąca strzałka pokazuje, którędy zaraz pobiegnie (jak przed szarżą bossa).
        const aim = foe.state === "aim" && !foe.gone;
        if (aim) {
          const reach = COMBAT.dashSpeed * COMBAT.dashTime;
          art.drawChargeWarning(
            context,
            foe.x,
            foe.y,
            foe.x + foe.dx * reach,
            foe.y + foe.dy * reach,
            reducedMotion ? 1 : 0.6 + 0.4 * Math.sin(time * 12),
          );
        }
        const draw = NEON_FOES.has(foe.kind) ? neon.drawNeonFoe : dungeon.drawDungeonPest;
        draw(context, foe.x, foe.y + 0.35, foe.kind, {
          ...options,
          aim,
          dash: foe.state === "dash" && !foe.gone,
        });
      } else art.drawMoth(context, foe.x, foe.y + 0.35, foe.kind, options);
      // Uśpiony Deszczykiem (klasa premium) — „zzz” nad głową; po Wirowaniu MAX — krążące gwiazdki.
      if (foe.sleepT > 0 && !foe.gone)
        (foe.dizzy ? art.drawDizzyMark : art.drawSleepMark)(
          context,
          foe.x + 0.25,
          foe.y - (foe.kind === "boss" ? 1.4 : 0.45),
          reducedMotion ? 0 : time,
        );
    }
    for (const cloud of fight.dust) look.shot(context, cloud.x, cloud.y, { time, reducedMotion });
    // Pociski z dystansu: gwiazdka z różdżki, gwiezdny pył, konfetti, kropla, kapeć (`look`).
    for (const star of fight.stars)
      art.drawStarShot(context, star.x, star.y, star.dx, star.dy, {
        look: star.look,
        tint: star.tint || 0,
        spin: reducedMotion ? 0 : star.spin || 0,
      });
  } else {
    scene.foes.forEach((foe, index) => {
      const fading = scared.get(index);
      if (foe.done && fading === undefined) return;
      const options = { time: time + index * 0.7, flip: (foe.x + foe.y) % 2 === 1, reducedMotion, scared: fading ?? 0 };
      if (foe.kind === "pajak") art.drawSpider(context, foe.x + 0.5, foe.y + 0.85, options);
      else if (PESTS.has(foe.kind)) forest.drawPest(context, foe.x + 0.5, foe.y + 0.85, foe.kind, options);
      else if (GROTTO_PESTS.has(foe.kind))
        grotto.drawGrottoPest(context, foe.x + 0.5, foe.y + 0.85, foe.kind, {
          ...options,
          under: foe.kind === "turkuc",
        });
      else if (DUNGEON_PESTS.has(foe.kind))
        dungeon.drawDungeonPest(context, foe.x + 0.5, foe.y + 0.85, foe.kind, options);
      else if (NEON_FOES.has(foe.kind)) neon.drawNeonFoe(context, foe.x + 0.5, foe.y + 0.85, foe.kind, options);
      else art.drawMoth(context, foe.x + 0.5, foe.y + 0.85, foe.kind, options);
    });
  }
  if (!fight && event?.kind === "boss" && event.boss && !event.done) {
    drawBoss(context, event.boss.x + 0.5, event.boss.y + 2.6, {
      time,
      reducedMotion,
      size: 2.6,
      scared: scared.get("boss") ?? 0,
    });
  }
}

/**
 * Efekty umiejętności klas premium i klasy-nagrody przy Sówce (po Sówce, przed ciemnością): pierścień Orbity, chmurka
 * Deszczyku i wir Wirowania MAX — póki trwają (`fight.orbit`, `fight.rain`, `fight.whirl` w sekundach).
 */
export function drawMineEffects(context, fight, owl, { time = 0, reducedMotion = false } = {}) {
  if (!fight || !owl) return;
  const clock = reducedMotion ? 0 : time;
  // Zamach Wałka do ciasta albo Sznurka od prania (bronie za Dziupaki, punkt 6.13) — gaśnie przez `swingTime` s.
  if (fight.swing) art.drawSwing(context, fight.swing, fight.swing.left / COMBAT.swingTime);
  if (fight.orbit > 0) art.drawOrbit(context, owl.x, owl.y - 0.35, Math.min(1, fight.orbit / 0.3), clock);
  if (fight.rain > 0) art.drawRainCloud(context, owl.x, owl.y - 0.2, Math.min(1, fight.rain / 0.3), clock);
  if (fight.whirl > 0) art.drawWhirl(context, owl.x, owl.y - 0.25, Math.min(1, fight.whirl / 0.3), clock);
}

/**
 * Ciemność poza „sowimi oczami” — półmrok dalej niż `light` kafelków od Sówki (rozdz. 3.3). W Neonowie świecą neony,
 * więc półmrok jest lekki, dopóki nie ma „Awarii prądu”.
 */
export function drawMineDarkness(context, scene, owl, rect, light = 3) {
  if (scene.kind === "przedsionek") return;
  const radius = scene.dark ? Math.max(1.5, light - 1.5) : light;
  const gradient = context.createRadialGradient(owl.x, owl.y, radius * 0.6, owl.x, owl.y, radius * 2.2);
  gradient.addColorStop(0, "rgba(20, 14, 28, 0)");
  const far = scene.dark ? 0.82 : scene.place === "neonowo" ? 0.28 : 0.6;
  gradient.addColorStop(1, `rgba(20, 14, 28, ${far})`);
  context.fillStyle = gradient;
  context.fillRect(rect.x - 1, rect.y - 1, rect.w + 2, rect.h + 2);
}
