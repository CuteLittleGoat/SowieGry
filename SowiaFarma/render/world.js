// Sowia Farma — rysowanie świata farmy w klatce (Analiza 8, rozdz. 16.3): kamera za Sówką, tylko widoczne kafelki,
// rośliny jako gotowe obrazki (render/crops.js), co klatkę tylko to, co się rusza (Sówka, szkodniki, cząsteczki,
// pogoda). Kolejność: podłoże → budynki i obiekty → grządki, urządzenia i rośliny (rzędami, z góry na dół — niższe
// rośliny zasłaniają wyższe) → dzikie nasiona → szkodniki → biała kropkowana ścieżka przeciągnięcia → cząsteczki →
// Sówka (w locie wyżej, z cieniem na ziemi) → pogoda i pora dnia → świecenie roślin niezwykłych i nasionka-sówki
// (render/magic.js, Analiza 12 R6). Rysowanie na żądanie: main.js woła `draw` tylko,
// gdy coś się zmieniło albo rusza (Analiza 6).
import { createParticles } from "../../shared/engine/particles.js";
import { drawShadow } from "../../shared/engine/sprites.js";
import { drawOwl } from "../../shared/world/owl.js";
import { stageOf, plantById } from "../data/plants.js";
import { isReady } from "../sim/actions.js";
import { tilesOf } from "../sim/areas.js";
import { areaTop, boarTiles, forageTile, pigeonTile } from "../world/tilemap.js";
import { boarPose, drawBoar, drawPigeon, paintBoar, paintPigeon, pigeonPose } from "./creatures.js";
import { drawInterior, drawSlot } from "./interior.js";
import { caseDoctor, clinicOpen } from "../sim/clinic.js";
import { DOCTOR_BOX, drawDoctor, drawDoctorCall, drawSnooze, plasterMark } from "./art/clinic.js";
import { drawLaundryActors } from "./laundry.js";
import { laundryOpen } from "../sim/laundry.js";
import { createMagicLayer, glowStrength } from "./magic.js";
import { STILL, poseKey, residentPose, whalePose } from "./art/pose.js";
import { balloonMark, drawResident, drawTown, giftMark, npcWhale } from "./town.js";
import { drawMineActors, drawMineDarkness, drawMineEffects, paintMineScene } from "./mine.js";
import { drawWoods, goatBush, woodsKey } from "./woods.js";
import { bush, impPose, paintImp } from "./art/woods.js";
import { lanternBranch } from "./art/moths.js";
import { paintItemIcon, paintTruffle } from "./art/items.js";
import { forageTileOf, impTile, truffleTile } from "../world/forest-scene.js";
import { gladeOpen, lanternHung } from "../sim/forest.js";
import { drawOutfit } from "./art/outfits.js";
import { roundRectPath, shadow } from "./art/kit.js";
import { festivalToday, rank, shopOpen } from "../sim/economy.js";
import { farmMarks, farmVisitors, goatBells, streetMarks, streetPeople, visitorIds } from "../sim/friends.js";
import { ownedRewards } from "../sim/lodger.js";
import { visitorOn } from "../sim/visitors.js";
import { treeView } from "../sim/tree.js";
import { DECOR_SLOTS, itemInfo } from "../data/items.js";
import { objectShown } from "../data/maps.js";
import { AREAS, seasonOf } from "../config.js";
import {
  drawAreaTile,
  drawBuilding,
  drawFarmDecor,
  drawDevice,
  drawObject,
  drawPen,
  drawPlantBadges,
  drawTerrain,
  drawTree,
  sparkle,
} from "./ground.js";

// Wysokość Sówki na farmie (w kafelkach) — trochę mniejsza niż w grach zręcznościowych, żeby stała na jednej grządce.
export const OWL_HEIGHT = 1.05;

/** Klucz Sowiego Drzewka do pamięci tła chatki (P8): listki, rozwinięte pąki i „pąk czeka”. */
const treeKey = (state) => {
  const view = treeView(state);
  return `${view.total}:${view.buds.join(" ")}:${view.ready ? 1 : 0}`;
};

// Rysowanie świata w klatce: tło z pamięci, grządki z roślinami, szkodniki, kózki, Sówka, cząsteczki, pora dnia i
// pogoda.
export function createWorldRenderer({
  createCanvas = (width, height) => Object.assign(document.createElement("canvas"), { width, height }),
  canvas,
  view,
  camera,
  atlas,
  crops,
  weather,
  reducedMotion = () => false,
  particleScale = () => 1,
  // Wskazówka Sowiego Eventu (SowieEventy/silnik/znajdzka.js) albo null.
  clue = null,
  kettle = null,
  // Koza Kamerdyner w domu (ui/lodger.js) albo null.
  lodger = null,
}) {
  // Płótno nieprzezroczyste: każda klatka zamalowuje cały ekran (trawa albo żywopłot), więc przeglądarka nie musi
  // mieszać go z tłem strony (Analiza 6).
  const context = canvas.getContext("2d", { alpha: false });
  const particles = createParticles({ max: 220 });
  // Rośliny niezwykłe (etap R6): poświata, iskierki i nasionka-sówki; `magicItems` — gotowe rośliny z `magic` w klatce.
  const magic = createMagicLayer({ createCanvas });
  let magicItems = [];
  let stats = { frames: 0, tiles: 0, plants: 0, magic: 0, parts: {} };
  // Czas części klatki (ms, średnia krocząca) — do pomiarów wydajności (`renderStats`, Analiza 6).
  const timed = (name, fn) => {
    const start = performance.now();
    fn();
    const spent = performance.now() - start;
    stats.parts[name] = (stats.parts[name] ?? spent) * 0.9 + spent * 0.1;
  };

  /** Prostokąt świata widoczny na ekranie (jednostki świata). */
  function visibleRect() {
    const layout = view.layout();
    const w = layout.worldWidth / (camera.zoom || 1);
    const h = layout.worldHeight / (camera.zoom || 1);
    return { x: camera.x - w / 2, y: camera.y - h / 2, w, h };
  }

  /** Kamera za Sówką, w granicach mapy (gdy mapa mniejsza od ekranu — na środku). */
  /**
   * Kamera za Sówką (miękko, `stiffness 7`), w granicach mapy. → true, gdy kamera w tej klatce jeszcze się przesunęła
   * (o więcej niż 0,001 kafelka) — wtedy gra rysuje pełną płynnością, a nie jak „w spokoju” (inaczej ekran dociągał
   * po wylądowaniu Sówki skokami, 4–12 klatek na sekundę).
   */
  function follow(scene, owl, dt, instant = false) {
    const rect = visibleRect();
    const target = { x: owl.x, y: owl.y - 0.5 };
    const beforeX = camera.x;
    const beforeY = camera.y;
    if (instant) {
      camera.x = target.x;
      camera.y = target.y;
    } else camera.follow(target.x, target.y, dt, 7);
    const halfW = rect.w / 2;
    const halfH = rect.h / 2;
    camera.x = scene.w <= rect.w ? scene.w / 2 : Math.max(halfW, Math.min(scene.w - halfW, camera.x));
    camera.y = scene.h <= rect.h ? scene.h / 2 : Math.max(halfH, Math.min(scene.h - halfH, camera.y));
    // Ostatnie ułamki drogi kamera pokonuje od razu (bez niewidocznego „pełzania” przez kolejne sekundy).
    const restX = (scene.w <= rect.w ? camera.x : Math.max(halfW, Math.min(scene.w - halfW, target.x))) - camera.x;
    const restY = (scene.h <= rect.h ? camera.y : Math.max(halfH, Math.min(scene.h - halfH, target.y))) - camera.y;
    if (Math.abs(restX) < 0.004 && Math.abs(restY) < 0.004) {
      camera.x += restX;
      camera.y += restY;
    }
    return Math.abs(camera.x - beforeX) + Math.abs(camera.y - beforeY) > 0.001;
  }

  // Podgląd zasięgu urządzeń (etap F6): kolorowa nakładka na kafelkach, które już podlewają zraszacze (niebieska) albo
  // pilnują strachy (fioletowa) — gdy w ręku jest zraszacz albo strach.
  const COVERAGE_TINT = Object.freeze({ zraszacz: "rgba(92, 200, 232, 0.38)", strach: "rgba(167, 123, 217, 0.32)" });

  // Podświetlenie kafelka w zasięgu urządzenia (podgląd przy stawianiu).
  function drawCoverage(item, coverage) {
    if (!coverage || !coverage.areas[item.areaId]?.has(item.index)) return;
    context.fillStyle = COVERAGE_TINT[coverage.kind] || COVERAGE_TINT.zraszacz;
    roundRectPath(context, item.x + 0.06, item.y + 0.06, 0.88, 0.88, 0.16);
    context.fill();
  }

  // Grządki i miejsca nazwane w widoku, rzędami od góry (dalsze najpierw), z roślinami.
  function drawAreas(scene, state, rect, ppu, time, coverage = null) {
    const rows = [];
    for (const [areaId, origin] of Object.entries(scene.areas)) {
      const area = state.areas[areaId];
      const top = areaTop(scene, state, areaId);
      tilesOf(area).forEach((tile, index) => {
        const x = origin.x + (index % area.w);
        const y = top + Math.floor(index / area.w);
        if (x < rect.x - 1 || x > rect.x + rect.w + 1 || y < rect.y - 2 || y > rect.y + rect.h + 1) return;
        rows.push({ areaId, tile, x, y, index });
      });
    }
    // Wnętrza: doniczki na parapetach i półkach, donice, palmiarnia, staw (miejsca nazwane z zapisu).
    for (const slot of scene.slots || []) {
      const tile = tilesOf(state.areas[slot.areaId]).find((item) => item.id === slot.id);
      if (!tile || slot.x < rect.x - 1 || slot.x > rect.x + rect.w + 1) continue;
      rows.push({ areaId: slot.areaId, tile, x: slot.x, y: slot.y, slot });
    }
    rows.sort((a, b) => a.y - b.y || a.x - b.x);
    for (const item of rows) {
      if (item.slot) drawSlot(context, item.slot, item.tile);
      else {
        drawAreaTile(context, item.x, item.y, item.tile, ppu, AREAS[item.areaId]?.pen ? "pen" : "");
        drawCoverage(item, coverage);
      }
    }
    for (const item of rows) {
      const { tile, x, y, areaId } = item;
      if (tile.obj) drawDevice(context, x, y, tile.obj, reducedMotion() ? 0 : time);
      if (tile.plant) {
        const entry = plantById(tile.plant);
        // Mrozy (Analiza 14, M1): roślina pod Słomianym kapturkiem jest schowana (zimą — kapturek w śniegu).
        if (tile.cover) crops.drawCover(context, x, y, ppu, seasonOf(state.day) === "zima");
        else crops.draw(context, tile.plant, entry ? stageOf(entry, tile.age || 0) : 1, x, y, ppu, time);
        drawPlantBadges(context, state, areaId, tile, x, y, reducedMotion() ? 0 : time, isReady(tile));
        if (entry?.magic && isReady(tile)) magicItems.push({ x, y, entry });
        stats.plants += 1;
      }
    }
    stats.tiles += rows.length;
  }

  // ---------- Podłoże z pamięci (Analiza 8, rozdz. 16.3; Analiza 6) ----------
  // Trawa, ścieżki, las, płot, budynki, obiekty i drzewa rysują się RAZ do osobnego płótna całej mapy (w gęstości
  // ekranu, najwyżej ok. 4,5 mln pikseli), a w klatce jest jedno `drawImage` widocznego kawałka — zamiast setek kształtów
  // i kilku zamalowań całego ekranu. Płótno odświeża się tylko po zmianie gęstości, płotu, szklarni, domu, widocznych
  // obiektów albo chorągiewki skrzynki na listy.
  // Gęstość obrazka tła = gęstość ekranu (piksele na kafelek), a kamera stoi na pełnych pikselach — wtedy kopiowanie
  // tła to przepisanie pikseli 1:1, bez skalowania i wygładzania (najszybsza droga bez karty graficznej). Większa mapa
  // niż limit pikseli (komputer, duży ekran) — obrazek mniejszy i skalowany.
  const MAX_TERRAIN_PIXELS = 5_500_000;
  let terrain = null;

  // Gęstość tła z pamięci (ograniczona, żeby płótno tła nie było za duże).
  function terrainUnit(scene, ppu) {
    const limit = Math.sqrt(MAX_TERRAIN_PIXELS / (scene.w * scene.h));
    return Math.max(8, Math.min(ppu, limit));
  }

  // Tło sceny z pamięci (teren, budynki, obiekty); rysowane od nowa, gdy zmieni się klucz (ulepszenia, ozdoby, pora
  // roku…).
  function ensureTerrain(scene, state, letters, ppu) {
    const unit = terrainUnit(scene, ppu);
    const owned = ownedRewards(state);
    const objects = scene.objects.filter((object) => objectShown(object, state.levels, owned));
    const indoor = ["dom", "szklarnia", "pralnia", "przychodnia"].includes(scene.kind);
    const key = [
      scene.id,
      unit,
      state.levels.plot || 0,
      state.levels.szklarnia || 0,
      state.levels.dom || 0,
      state.levels.antena || 0,
      // Zagroda (etap 4, Z2): płotek, podwórko i wiata według poziomu; tabliczka przed budową i po niej.
      state.levels.zagroda || 0,
      objects.map((object) => object.id).join(","),
      letters ? 1 : 0,
      // Pora roku (F8): trawa, drzewa, las, śnieg na dachach farmy i ulicy.
      seasonOf(state.day || 1),
      // Ozdoby z Gniazdka — wszystkie sloty (dom, farma, szklarnia, Sowiogród; F8 i F12).
      DECOR_SLOTS.map((slot) => state.decor?.[slot] || "").join(","),
      indoor ? `${state.weather?.today}:${state.weather?.upcoming?.[0]}` : "",
      // Pralnia (PR5): żelazko parowe na desce albo magiel zamiast deski (poziom `zelazko` nie zmienia sceny).
      scene.kind === "pralnia" ? state.levels.zelazko || 0 : "",
      // Przychodnia „Anty-Bul”: dyplom na ścianie.
      scene.kind === "przychodnia" && state.przychodnia?.diploma ? 1 : "",
      // Kopalnia (etap K3): poziom i to, co na nim zrobiono (rozbite kamienie, otwarte skrzynki, drabina).
      scene.mine ? scene.version : "",
      // Dom: kalendarz na ścianie pokazuje dzień pory roku (uwaga z 2026-12-02), gablota — skamieniałości (K6).
      // Sowie Drzewko (P8): listki, rozwinięte pąki i złoty listek „pąk czeka”.
      scene.kind === "dom"
        ? `${state.day || 1}:${state.levels.gablota || 0}:${(state.fossils || []).length}:${treeKey(state)}`
        : "",
      // Ulica Sowiogrodu: zamknięte sklepy (Ranga), karteczki na tablicy, hit dnia na straganie, niebo.
      scene.kind === "miasto"
        ? [
            rank(state),
            // Kuźnia Kozy Bogny (K6) otwiera się razem z kopalnią (nie według Rangi).
            shopOpen(state, "kuznia") ? 1 : 0,
            state.town?.orders?.length || 0,
            state.market?.hit || "",
            state.weather?.today,
            festivalToday(state) ? 1 : 0,
            // Wędrowny gość na Placu wędrowców (P5a) i chorągiewki z Gniazdka (bez latarenek placu).
            visitorOn(state) || "",
            state.decor?.["choragiewki-miasto"] ? 1 : 0,
            // Pralnia pod Bąbelkiem (etap 4): fasada zabita deskami albo odnowiona (PR3), szyld z bąbelkiem (PR5).
            laundryOpen(state) ? 1 : 0,
            state.levels.szyld ? 1 : 0,
            // Przychodnia „Anty-Bul”: zabita deskami albo otwarta (list Wujka).
            clinicOpen(state) ? 1 : 0,
          ].join(",")
        : "",
      // Farma: dzwoneczki kózek pod okapem domu (P4b-2b). Goście i kózka-pomocnica ruszają się — co klatkę.
      scene.kind === "farma" ? goatBells(state).length : "",
      // Las za farmą (Analiza 13, L2): odzyskane polany, stos maili, kopalnia, korytko, krzak z kózką.
      scene.kind === "las" ? woodsKey(scene, state) : "",
    ].join("|");
    if (terrain?.key === key) return terrain;
    const image = createCanvas(Math.ceil(scene.w * unit), Math.ceil(scene.h * unit));
    const paint = image.getContext("2d", { alpha: false });
    paint.setTransform(unit, 0, 0, unit, 0, 0);
    if (indoor) drawInterior(paint, scene, state);
    else if (scene.kind === "miasto") drawTown(paint, scene, state);
    else if (scene.kind === "las") drawWoods(paint, scene, state);
    else if (scene.mine) paintMineScene(paint, scene);
    else {
      drawTerrain(paint, scene, state, 0, 0, scene.w - 1, scene.h - 1, 0);
      drawPen(paint, scene, state);
      for (const building of scene.buildings) drawBuilding(paint, building, state);
      for (const object of objects.filter((item) => item.kind !== "helperGoat"))
        drawObject(paint, object, {
          mail: object.kind === "mailbox" && letters,
          decor: state.decor,
          levels: state.levels,
        });
      for (const [x, y] of scene.trees) drawTree(paint, x, y);
      drawFarmDecor(paint, scene, state);
    }
    terrain = { image, unit, key };
    stats.terrainBuilds = (stats.terrainBuilds || 0) + 1;
    return terrain;
  }

  // Kopiuje widoczny kawałek tła z pamięci na ekran.
  function drawGround(scene, state, rect, letters, ppu) {
    const { image, unit } = ensureTerrain(scene, state, letters, ppu);
    // Ta sama gęstość — bez wygładzania (kopiowanie pikseli); inna — z wygładzaniem.
    context.imageSmoothingEnabled = Math.abs(unit - ppu) > 0.01;
    const left = Math.max(0, Math.floor(rect.x));
    const top = Math.max(0, Math.floor(rect.y));
    const right = Math.min(scene.w, Math.ceil(rect.x + rect.w));
    const bottom = Math.min(scene.h, Math.ceil(rect.y + rect.h));
    if (right <= left || bottom <= top) return;
    context.drawImage(
      image,
      left * unit,
      top * unit,
      (right - left) * unit,
      (bottom - top) * unit,
      left,
      top,
      right - left,
      bottom - top,
    );
    context.imageSmoothingEnabled = true;
  }

  // Gołębie i dziki z pamięci (etap F8 — płynność): każda poza (kilka kroków kiwania, dziobania, oddechu, dymka) rysuje
  // się raz do małego płótna w gęstości ekranu, a w klatce jest jedno drawImage — jak rośliny. Pudełko obrazka (kafelki,
  // względem stóp zwierzaka): od −0,7 do +1,0 w poziomie (dymki „Gru!” i „Zzz”) i od −1,15 do +0,15 w pionie.
  const CREATURE_BOX = Object.freeze({ left: 0.7, top: 1.15, width: 1.7, height: 1.3 });
  // Mieszkańcy są wyżsi (uszka Puchacza, czułki Fryderyka, uniesione skrzydło) — osobne pudełko.
  const PERSON_BOX = Object.freeze({ left: 0.75, top: 1.4, width: 1.5, height: 1.5 });
  const creatureCache = new Map();
  // Dymki mają czcionkę Fredoka — do jej wczytania obrazki z dymkiem dostają osobny klucz (sprawdzanie czcionki jest
  // drogie, więc po pierwszym „gotowa” już go nie powtarzamy).
  let fontReady = false;
  const fontsLoaded = () =>
    fontReady || (fontReady = typeof document === "undefined" || document.fonts?.check?.("700 12px Fredoka") !== false);

  // Obrazek gołębia, dzika albo mieszkańca z pamięci (przed wczytaniem czcionki dymków — osobny klucz).
  function creatureSprite(key, ppu, paint, box = CREATURE_BOX) {
    const px = Math.max(8, Math.round(ppu));
    const id = `${key}|${px}|${fontsLoaded() ? 1 : 0}`;
    let image = creatureCache.get(id);
    if (!image) {
      if (creatureCache.size >= 240) creatureCache.clear();
      image = createCanvas(Math.ceil(box.width * px), Math.ceil(box.height * px));
      const paintContext = image.getContext("2d");
      paintContext.setTransform(px, 0, 0, px, box.left * px, box.top * px);
      paint(paintContext);
      creatureCache.set(id, image);
      stats.creaturesDrawn = (stats.creaturesDrawn || 0) + 1;
    }
    return image;
  }

  // Stawia obrazek gołębia, dzika albo mieszkańca w punkcie (x, y) świata.
  function putCreature(image, x, y, box = CREATURE_BOX) {
    context.drawImage(image, x - box.left, y - box.top, box.width, box.height);
  }

  // Dzikie nasiona, gołębie i dziki na farmie.
  function drawPests(scene, state, time, scared, ppu) {
    // Szkodniki i dzikie nasiona są tylko na farmie (we wnętrzach ich nie ma).
    if (scene.kind !== "farma") return;
    state.forage.forEach((item, at) => {
      const tile = forageTile(scene, at);
      context.fillStyle = "#fff6e3";
      context.strokeStyle = "#3b2f4a";
      context.lineWidth = 0.04;
      context.beginPath();
      context.roundRect?.(tile.x + 0.3, tile.y + 0.4, 0.4, 0.42, 0.08);
      context.fill();
      context.stroke();
      sparkle(context, tile.x + 0.72, tile.y + 0.32, 0.08);
    });
    for (const pigeon of state.pests.pigeons) {
      const tile = pigeonTile(scene, state, pigeon);
      if (!tile) continue;
      const x = tile.x + 0.5;
      const y = tile.y + 0.85;
      const flip = (tile.x + tile.y) % 2 === 0;
      const pose = pigeonPose(x, y, { time, reducedMotion: reducedMotion() });
      const key = `p|${flip ? 1 : 0}|${pose.bob}|${pose.peck}|${pose.blink ? 1 : 0}|${pose.coo}`;
      putCreature(
        creatureSprite(key, ppu, (paint) => paintPigeon(paint, 0, 0, pose, { flip })),
        x,
        y,
      );
    }
    for (const tile of boarTiles(scene, state)) {
      const x = tile.x + 0.5;
      const y = tile.y + 0.9;
      const options = { piglet: tile.piglet, sleeping: true, time, reducedMotion: reducedMotion() };
      const pose = boarPose(x, options);
      const key = `b|${tile.piglet ? 1 : 0}|${pose.breath}|${pose.zzz}`;
      putCreature(
        creatureSprite(key, ppu, (paint) => paintBoar(paint, 0, 0, pose, options)),
        x,
        y,
      );
    }
    // Uciekające po „Hu-hu!” zwierzaki (krótka animacja — podskok i odlot).
    for (const escape of scared) {
      const p = escape.t / escape.duration;
      if (escape.kind === "pigeon") {
        // Gołąb podskakuje z uniesionymi skrzydłami i odlatuje (bez gruchania).
        drawPigeon(context, escape.x + p * 3, escape.y - p * 4, {
          time,
          scared: Math.min(1, p * 3),
          reducedMotion: true,
          coo: false,
        });
      } else {
        // Dziki truchtają do lasu — przebierają nóżkami (bez ruchu przy ograniczonym ruchu).
        drawBoar(context, escape.x - p * 2, escape.y - p * 3, {
          piglet: escape.piglet,
          sleeping: false,
          time,
          reducedMotion: reducedMotion(),
        });
      }
    }
  }

  /**
   * Las za farmą (Analiza 13, L2–L4) co klatkę: runo na ściółce (ikona rzeczy z iskierką), trufla przy legowisku,
   * rodzinka dzików drzemiąca przed norą (gdy Dziczy zakątek odzyskany), krzak z zabłąkaną kózką (trzęsie się,
   * dzwoneczek), chochliki Pracu Pracu (z pamięci, jak gołębie) i uciekające po „Hu-hu!” chochliki.
   */
  function drawWoodsActors(scene, state, time, scared, ppu, evening = 0) {
    const las = state.las || {};
    const loot = (key, paint, x, y) => putCreature(creatureSprite(key, ppu, paint), x, y);
    const icon = (draw) => (paint) => {
      paint.translate(-0.32, -0.6);
      paint.scale(0.64, 0.64);
      draw(paint);
    };
    for (const spot of las.spots || []) {
      const tile = forageTileOf(scene, spot.glade, spot.slot);
      if (!tile) continue;
      loot(
        `f|${spot.key}`,
        icon((paint) => paintItemIcon(paint, itemInfo(spot.key))),
        tile.x + 0.5,
        tile.y + 0.88,
      );
      sparkle(context, tile.x + 0.78, tile.y + 0.3, 0.07);
    }
    const truffle = truffleTile(scene, state);
    if (truffle) {
      loot("t|", icon(paintTruffle), truffle.x + 0.5, truffle.y + 0.88);
      sparkle(context, truffle.x + 0.76, truffle.y + 0.32, 0.08);
    }
    const den = scene.objects.find((object) => object.kind === "den");
    if (den && gladeOpen(state, den.glade || "zakatek")) {
      for (const [dx, piglet] of [
        [0.55, false],
        [1.3, true],
        [1.65, true],
      ]) {
        const x = den.x + dx;
        const options = { piglet, sleeping: true, time, reducedMotion: reducedMotion() };
        const pose = boarPose(x, options);
        loot(
          `b|${piglet ? 1 : 0}|${pose.breath}|${pose.zzz}`,
          (paint) => paintBoar(paint, 0, 0, pose, options),
          x,
          den.y + den.h - 0.02,
        );
      }
    }
    // Ćmia polanka (L5): gałąź na latarenkę co klatkę — zawieszona latarenka kołysze się i świeci, a wieczorem krążą
    // przy niej dwie małe ćmy. Za mgiełką (polana nieodzyskana) jej nie widać.
    const branch = scene.objects.find((object) => object.kind === "lanternBranch");
    if (branch && gladeOpen(state, branch.glade))
      lanternBranch(context, branch.x, branch.y, {
        hung: lanternHung(state),
        time,
        reducedMotion: reducedMotion(),
        evening: evening > 0.35,
      });
    const shaking = goatBush(scene, state);
    if (shaking) {
      const shake = reducedMotion() ? 0 : Math.round(Math.sin(time * 22) * Math.max(0, Math.sin(time * 1.7)) * 4) / 100;
      bush(context, shaking.x, shaking.y, seasonOf(state.day || 1), { shake, bell: true });
    }
    for (const imp of las.imps || []) {
      const tile = impTile(scene, state, imp);
      if (!tile) continue;
      const pose = impPose(tile.x, tile.y, { time, reducedMotion: reducedMotion() });
      const ring = imp.kind === "telefon" ? pose.ring : 0;
      loot(
        `i|${imp.kind}|${pose.bob}|${pose.blink ? 1 : 0}|${ring}|${pose.talk}`,
        (paint) => paintImp(paint, 0, 0, imp.kind, { ...pose, ring }),
        tile.x + 0.5,
        tile.y + 0.9,
      );
    }
    // Uciekające chochliki: podskok i odlot w las (coraz mniejsze, znikają).
    for (const escape of scared) {
      if (escape.kind !== "imp") continue;
      const p = escape.t / escape.duration;
      context.save();
      context.globalAlpha = Math.max(0, 1 - p);
      paintImp(
        context,
        escape.x + escape.dir * p * 2.4,
        escape.y - p * 1.6,
        escape.imp,
        impPose(0, 0, { reducedMotion: true }),
        {
          size: 0.7 * (1 - p * 0.4),
          flee: 1,
        },
      );
      context.restore();
    }
  }

  // Ile postaci (mieszkańcy, kózki, goście, Henio) było w ostatniej klatce w widoku — gdy choć jedna, ulica i farma
  // „żyją” (main.js, `ambient`).
  let peopleSeen = 0;

  /** Czy kafelek (x, y) jest w widoku (z zapasem na wysokość postaci). */
  const inView = (rect, x, y) =>
    x > rect.x - 2 && x < rect.x + rect.w + 1 && y > rect.y - 1 && y < rect.y + rect.h + 1.5;

  /** Czy Sówka stoi obok kafelka (x, y) — postać macha na powitanie. */
  const owlNear = (owl, x, y) =>
    owl?.mode !== "fly" && Math.abs((owl?.x ?? -9) - (x + 0.5)) < 1.6 && Math.abs((owl?.y ?? -9) - (y + 0.5)) < 1.6;

  /**
   * Postać na kafelku (x, y) w ruchu (render/art/pose.js): cień na ziemi, obrazek pozy z pamięci przesunięty o `step`
   * i `hop`. Kózki — z atlasu Sowiego Świata (`kozka-<id>`), z tą samą pozą jako przechyłem i podskokiem.
   */
  function drawPerson(person, paint, { time, ppu, near = false, flip = false }) {
    const pose = residentPose(person.id, { time, reducedMotion: reducedMotion(), near });
    const x = person.x + 0.5 + pose.step;
    const y = person.y + 0.88;
    peopleSeen += 1;
    if (person.goat) {
      if (!atlas.ready()) return;
      drawShadow(context, x, y + 0.02, 0.7, { lift: pose.hop });
      atlas.draw(context, `kozka-${person.id}`, x, y + 0.04 - pose.hop, {
        width: 0.95,
        flipX: flip,
        scaleY: 1 + pose.breath * 0.02,
        rotation: (pose.tilt + (pose.wave ? pose.wave * 2 - 3 : 0)) * 0.035,
      });
      return;
    }
    drawShadow(context, x, y, 0.62, { lift: pose.hop });
    putCreature(
      creatureSprite(`o|${person.id}|${poseKey(pose)}`, ppu, (sprite) => paint(sprite, pose), PERSON_BOX),
      x,
      y - pose.hop,
      PERSON_BOX,
    );
  }

  /**
   * Postacie na ulicy Sowiogrodu i na farmie (prośba właściciela z 2026-12-23 — ruszają się, a nie stoją): mieszkańcy
   * otwartych sklepów, wędrowny gość i dwie z pięciu kózek z tablicy zamówień (sim/friends.js, `streetPeople`; druga
   * kózka patrzy w lewo), humbak Henio na falach; na farmie — goście z odwiedzinami (P4b) i kózka-pomocnica.
   */
  function drawTownPeople(scene, state, time, { rect, ppu, owl }) {
    const farm = scene.kind === "farma";
    peopleSeen = 0;
    if (scene.kind !== "miasto" && !farm) return;
    let goats = 0;
    for (const person of farm ? farmVisitors(state) : streetPeople(state)) {
      const flip = person.goat && goats % 2 === 1;
      if (person.goat) goats += 1;
      if (!inView(rect, person.x, person.y)) continue;
      drawPerson(person, (sprite, pose) => drawResident(sprite, person.id, 0, 0, pose, false), {
        time,
        ppu,
        near: owlNear(owl, person.x, person.y),
        flip,
      });
    }
    for (const object of scene.objects) {
      if (object.kind === "whale" && inView(rect, object.x + 1, object.y)) {
        peopleSeen += 1;
        npcWhale(context, object.x + 1, object.y + 1.1, whalePose({ time, reducedMotion: reducedMotion() }));
      } else if (
        object.kind === "helperGoat" &&
        objectShown(object, state.levels, ownedRewards(state)) &&
        inView(rect, object.x, object.y)
      ) {
        peopleSeen += 1;
        const near = owlNear(owl, object.x, object.y);
        drawObject(context, object, {
          pose: residentPose(object.id, { time, reducedMotion: reducedMotion(), near }),
        });
      } else if (object.kind === "clue" && inView(rect, object.x, object.y)) {
        clue?.rysuj(context, object.x + 0.5, object.y + 0.5, 0.85, reducedMotion() ? 0 : time);
      } else if (object.kind === "kettle" && inView(rect, object.x, object.y)) {
        kettle?.rysuj(context, object.x + 0.5, object.y + 0.3, 1.25, reducedMotion() ? 0 : time * 0.5);
      }
    }
    // Znaczki (etap P3): prezent nad tymi, którzy nie dostali dziś prezentu, balonik w urodziny — delikatnie
    // podskakują (przy ograniczonym ruchu stoją). Henio — nad fontanną.
    for (const mark of farm ? farmMarks(state) : streetMarks(state)) {
      const bob = reducedMotion() ? 0 : Math.sin(time * 2.6 + mark.x * 0.7) * 0.06;
      const cx = mark.whale ? mark.x + 1.15 : mark.x + 0.5;
      const cy = (mark.whale ? mark.y - 0.05 : mark.y - 0.45) + bob;
      if (mark.mark === "balloon") balloonMark(context, cx, cy - 0.1);
      else if (mark.mark === "plaster" || mark.mark === "medicine")
        plasterMark(context, cx, cy, mark.mark === "medicine");
      else giftMark(context, cx, cy);
    }
  }

  /**
   * Lekarze Przychodni „Anty-Bul” (2026-12-23) na swoich stanowiskach — ruszają się jak mieszkańcy (render/art/pose.js);
   * Niekciejowi nie kce się machać ani dreptać (tylko oddycha i przysypia, nad nim „z z z”). Nad lekarzem, do którego
   * Sówka ma teraz sprawę pacjenta — podskakujący wykrzyknik.
   */
  function drawClinicPeople(scene, state, time, { ppu, owl }) {
    const wanted = caseDoctor(state);
    const still = reducedMotion();
    for (const object of scene.objects) {
      if (object.kind !== "doctor") continue;
      const id = object.doctor;
      const lazy = id === "niekciej";
      const near = !lazy && owlNear(owl, object.x + 0.5, object.y + 1);
      const full = residentPose(id, { time: lazy ? time * 0.5 : time, reducedMotion: still, near });
      const pose = lazy ? { ...STILL, breath: full.breath, blink: full.blink, tilt: full.tilt ? 1 : 0 } : full;
      const x = object.x + object.w / 2 + pose.step;
      const y = object.y + object.h - 0.14;
      shadow(context, x, y, lazy ? 0.58 : 0.42, 0.08);
      putCreature(
        creatureSprite(
          `lek|${id}|${poseKey(pose)}`,
          ppu,
          (sprite) => drawDoctor(sprite, id, 0, 0, pose, false),
          DOCTOR_BOX,
        ),
        x,
        y - pose.hop,
        DOCTOR_BOX,
      );
      if (lazy) drawSnooze(context, x, y, still ? 0 : time);
      if (wanted === id) drawDoctorCall(context, x - 0.62, y - 1.5 + (still ? 0 : Math.sin(time * 3) * 0.06));
    }
  }

  // Koza Kamerdyner w domu (nagroda eventu, ui/lodger.js): stoi obok Sowiego Drzewka, macha, gdy Sówka jest blisko.
  function drawLodger(scene, state, time, { rect, owl }) {
    const object = scene.objects.find((item) => item.kind === "lodger");
    if (!lodger || !object || !objectShown(object, state.levels, ownedRewards(state))) return;
    if (!inView(rect, object.x, object.y)) return;
    shadow(context, object.x + 0.5, object.y + 0.9, 0.42, 0.08);
    lodger.draw(context, object, { time: reducedMotion() ? 0 : time, near: owlNear(owl, object.x, object.y) });
  }

  // Kropki drogi przeciągnięcia.
  function drawPath(path) {
    if (!path.length) return;
    context.fillStyle = "rgba(255, 255, 255, 0.9)";
    for (const tile of path) {
      context.beginPath();
      context.arc(tile.x + 0.5, tile.y + 0.5, 0.09, 0, Math.PI * 2);
      context.fill();
    }
  }

  // Obwódka kafelka celu.
  function drawTarget(target) {
    if (!target) return;
    context.strokeStyle = "rgba(255, 255, 255, 0.95)";
    context.lineWidth = 0.06;
    context.setLineDash?.([0.12, 0.1]);
    context.strokeRect(target.x + 0.06, target.y + 0.06, 0.88, 0.88);
    context.setLineDash?.([]);
  }

  // Sówka na mapie: cień, w kopalni strój klasy (za Sówką i na niej), uniesienie przy zjeździe Wagonikiem-rakietą.
  function drawOwlOnMap(owl, animator, cosmetic, outfit = null, time = 0) {
    const ground = { x: owl.x, y: owl.y + 0.35 };
    // Zjazd Wagonikiem-rakietą (K8): Sówka z wagonikiem jeszcze `ride.up` kafelków nad miejscem startu.
    const up = outfit?.look?.ride?.up || 0;
    drawShadow(context, ground.x, ground.y, OWL_HEIGHT * 0.7, { lift: owl.lift + up });
    if (!atlas.ready()) return;
    const pose = animator.state();
    // Kopalnia: strój klasy (rozdz. 6.4) — warstwa za Sówką i na niej, w tej samej pozie; od K8 z wyglądem z Butiku.
    const dress = (layer) =>
      outfit?.cls &&
      drawOutfit(context, ground.x, ground.y - owl.lift - up, {
        cls: outfit.cls,
        layer,
        loadout: outfit.loadout,
        look: outfit.look,
        time,
        size: OWL_HEIGHT,
        state: pose,
        flipX: owl.facing < 0,
      });
    dress("behind");
    drawOwl(context, atlas, ground.x, ground.y - owl.lift - up, {
      size: OWL_HEIGHT,
      state: pose,
      cosmetic,
      flipX: owl.facing < 0,
      shadow: false,
    });
    dress("front");
  }

  return {
    particles,
    visibleRect,
    follow,
    /**
     * Cząsteczki czynności: krople (podlanie), grudki (przekop), iskierki (zbiór), piórka (Hu-hu!), płatki (prezent),
     * światełka (latarenka w Lesie).
     */
    burst(kind, x, y) {
      particles.setDensity(particleScale() * (reducedMotion() ? 0.3 : 1));
      const presets = {
        water: { count: 10, tint: "#5cc8e8", speed: 2.4, fall: 7, radius: 0.06 },
        hoe: { count: 8, tint: "#ad7647", speed: 2.2, fall: 8, radius: 0.06 },
        harvest: { count: 12, tint: "#f4c542", speed: 3, fall: 3, radius: 0.07 },
        sow: { count: 5, tint: "#fff6e3", speed: 1.4, fall: 6, radius: 0.04 },
        shoo: { count: 10, tint: "#c9d3e0", speed: 3, fall: 1.5, radius: 0.07 },
        // Pogłaskanie roślinki w Zagrodzie (etap 4, Z2): różowe kuleczki unoszą się nad główką.
        pet: { count: 7, tint: "#ff9fb2", speed: 1.4, fall: -1.2, radius: 0.06 },
        // Bronie za Dziupaki w kopalni (punkt 6.13): bańki piany unoszą się, popcorn podskakuje i spada.
        piana: { count: 9, tint: "#e8f6ff", speed: 1.8, fall: -1, radius: 0.08 },
        popcorn: { count: 8, tint: "#fff3c4", speed: 2.8, fall: 6, radius: 0.07 },
        // Zawieszona latarenka (Las za farmą, L5): ciepłe iskierki unoszą się nad latarenką.
        latarenka: { count: 9, tint: "#fff1a8", speed: 1.5, fall: -1.4, radius: 0.05 },
      };
      // Nasionka-sówki po zbiorze Sowiego puchowca (etap R6) — osobna warstwa (render/magic.js).
      if (kind === "puch") {
        magic.puff(x, y, reducedMotion());
        return;
      }
      // Kółko brokatu (Pistolet na brokat, punkt 6.13): różowe, złote, fioletowe i białe drobinki szeroko dookoła.
      if (kind === "brokat") {
        for (const tint of ["#ff9fb2", "#f4c542", "#b48ce0", "#ffffff"])
          particles.emit(x + 0.5, y + 0.5, { count: 5, tint, speed: 3.4, fall: 0.8, radius: 0.05, lifetime: 1.1 });
        return;
      }
      // Kartki ze stosu maili po huknięciu (Las za farmą, L3): kremowe, liliowe i czerwone — fruwają jak liście.
      if (kind === "kartki") {
        for (const tint of ["#fffbe8", "#f4f0ff", "#ff8f8f"])
          particles.emit(x + 0.5, y + 0.5, { count: 5, tint, speed: 3.2, fall: 1.4, radius: 0.08, lifetime: 1.3 });
        return;
      }
      // Płatki po prezencie (etap 3, P3): różowe, żółte i fioletowe, wolniej opadają.
      if (kind === "petals") {
        for (const tint of ["#ff9fb2", "#f4c542", "#b48ce0"])
          particles.emit(x + 0.5, y + 0.5, { count: 6, tint, speed: 2.6, fall: 2.2, radius: 0.08, lifetime: 1.4 });
        return;
      }
      particles.emit(x + 0.5, y + 0.5, presets[kind] || presets.sow);
    },
    update(dt) {
      particles.update(dt);
      magic.update(dt);
    },
    animating: () => particles.count() > 0 || magic.active(),
    /** Czy w ostatniej klatce była w widoku postać, która się rusza (mieszkaniec, kózka, gość, Henio). */
    peopleInView: () => peopleSeen > 0,
    /** Czy punkt świata jest teraz w kadrze. */
    inFrame(x, y) {
      const rect = visibleRect();
      return x > rect.x && x < rect.x + rect.w && y > rect.y && y < rect.y + rect.h;
    },
    draw({
      scene,
      state,
      owl,
      animator,
      cosmetic,
      time,
      path = [],
      target = null,
      scared = [],
      letters = false,
      evening = 0,
      coverage = null,
      crates = [],
      event = null,
      mine = null,
    }) {
      const layout = view.layout();
      const ppu = layout.scale * layout.pixelRatio * (camera.zoom || 1);
      // Transformacja świata jak `view.apply`, ale z przesunięciem zaokrąglonym do pełnych pikseli płótna (różnica
      // < 1 piksel urządzenia) — tło z pamięci kopiuje się wtedy bez wygładzania.
      context.setTransform(
        ppu,
        0,
        0,
        ppu,
        Math.round(canvas.width / 2 - (camera.x + (camera.shakeX || 0)) * ppu),
        Math.round(canvas.height / 2 - (camera.y + (camera.shakeY || 0)) * ppu),
      );
      const rect = visibleRect();
      stats.tiles = 0;
      stats.plants = 0;
      magicItems = [];
      const frameStart = performance.now();
      timed("teren", () => {
        // Poza mapą (szeroki ekran, a farma ma 18 kafelków): ciemniejszy żywopłot zamiast pustego tła.
        const outside = rect.x < 0 || rect.y < 0 || rect.x + rect.w > scene.w || rect.y + rect.h > scene.h;
        if (outside) {
          context.fillStyle = scene.mine
            ? "#1d1724"
            : scene.kind === "farma"
              ? "#6fae5c"
              : scene.kind === "las"
                ? "#256847"
                : scene.kind === "miasto"
                  ? "#8fd27a"
                  : "#5a4030";
          context.fillRect(rect.x - 1, rect.y - 1, rect.w + 2, rect.h + 2);
        }
        drawGround(scene, state, rect, letters, ppu);
      });
      timed("grzadki", () => drawAreas(scene, state, rect, ppu, reducedMotion() ? 0 : time, coverage));
      timed("szkodniki", () =>
        scene.mine
          ? drawMineActors(context, scene, {
              time,
              reducedMotion: reducedMotion(),
              scared: mine?.scared,
              hits: mine?.hits,
              fight: mine?.fight,
              nose: mine?.nose,
              bossVariant: mine?.bossVariant ?? 0,
              helper: mine?.helper ?? null,
              atlas,
            })
          : scene.kind === "pralnia"
            ? drawLaundryActors(context, scene, state, reducedMotion() ? 0 : time)
            : scene.kind === "przychodnia"
              ? drawClinicPeople(scene, state, time, { ppu, owl })
              : scene.kind === "las"
                ? drawWoodsActors(scene, state, time, scared, ppu, evening)
                : scene.kind === "dom"
                  ? drawLodger(scene, state, time, { rect, owl })
                  : (drawPests(scene, state, time, scared, ppu),
                    drawTownPeople(scene, state, time, { rect, ppu, owl })),
      );
      // Skrzynki z zapasami Sowiego Eventu (`main.js` — `cratesHere`): rysunek znajdźki działającego eventu.
      for (const { x, y } of crates)
        if (inView(rect, x, y)) clue?.rysuj(context, x + 0.5, y + 0.5, 0.95, reducedMotion() ? 0 : time);
      // Portal Sowiedźmina z ekwipunkiem i śladami albo namiot „Anty-Bul” (ui/event-place.js).
      event?.rysuj(context, { time, inView: (x, y) => inView(rect, x, y) });
      drawTarget(target);
      drawPath(path);
      particles.render(context);
      timed("sowka", () => {
        // Po ranie w kopalni Sówka miga (chwila bez ran — etap K4).
        if (mine?.blink) context.globalAlpha = 0.45;
        drawOwlOnMap(owl, animator, cosmetic, mine?.outfit, reducedMotion() ? 0 : time);
        context.globalAlpha = 1;
      });
      if (scene.mine && mine?.fight)
        drawMineEffects(context, mine.fight, owl, { time, reducedMotion: reducedMotion() });
      if (scene.mine) drawMineDarkness(context, scene, owl, rect, mine?.light ?? 3);
      timed("pogoda", () =>
        // We wnętrzach nie pada i nie latają motyle (pogodę widać za oknem — w tle z pamięci); zostaje tylko pora dnia
        // („wnetrze” — pogoda bez efektów).
        weather.draw(
          context,
          rect,
          !scene.mine && ["farma", "miasto", "las"].includes(scene.kind) ? state.weather.today : "wnetrze",
          {
            time,
            density: particleScale(),
            reduced: reducedMotion(),
            evening,
          },
        ),
      );
      // Świecenie i iskierki roślin niezwykłych nad porą dnia i pogodą; w kopalni i na ulicy roślin nie ma.
      timed("magia", () => {
        stats.magic = magic.draw(context, magicItems, {
          strength: glowStrength({
            evening,
            weather: scene.kind === "farma" ? state.weather.today : "",
            indoor: scene.kind === "szklarnia",
          }),
          time,
          reduced: reducedMotion(),
        });
        magic.drawFluffs(context);
      });
      event?.nakladka(context, rect, { time });
      const spent = performance.now() - frameStart;
      stats.drawMs = (stats.drawMs ?? spent) * 0.9 + spent * 0.1;
      stats.frames += 1;
    },
    stats: () => ({ ...stats, crops: crops.stats(), particles: particles.count(), fluffs: magic.fluffCount() }),
  };
}
