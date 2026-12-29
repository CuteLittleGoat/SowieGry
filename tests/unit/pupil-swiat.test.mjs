// Sowi Pupil — wszystko wokół zasad (Analiza 17, rozdz. 3–11): rzeczy z Kramiku, karma, pokoik, dotyk, samodzielne
// zachowanie, oprawa zabaw, dźwięki, zadania i osiągnięcia, obrazki menu i teksty. Bez przeglądarki.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { CHARACTERS, POSTCARDS, SPECIES, SPECIES_IDS, STAGES, dayKey } from "../../SowiPupil/config.js";
import { markCaredDay } from "../../SowiPupil/dorastanie.js";
import { STROKE, createStrokeMeter } from "../../SowiPupil/dotyk.js";
import { BITS, ICONS, needIcon } from "../../SowiPupil/ikony.js";
import { FOOD_IDS, foodSvg } from "../../SowiPupil/karma.js";
import {
  MESS_SPOTS,
  ROOM,
  bedSvg,
  messSvg,
  rainOn,
  roomItems,
  roomSvg,
  skyAt,
  toySpot,
} from "../../SowiPupil/pokoik.js";
import {
  FURNITURE,
  OUTFITS,
  SLOTS,
  TOYS,
  forSpecies,
  furnitureSvg,
  markFor,
  outfitFor,
  outfitSvg,
  toySvg,
  wornBy,
} from "../../SowiPupil/rzeczy.js";
import { adopt, defaultState, summaryOf } from "../../SowiPupil/state.js";
import { stickerSvg } from "../../SowiPupil/ui/album.js";
import { STEPS, toolSvg } from "../../SowiPupil/ui/apteczka.js";
import { postcardSvg } from "../../SowiPupil/ui/babcia.js";
import { WASHING } from "../../SowiPupil/ui/mycie.js";
import { trickSvg } from "../../SowiPupil/ui/sztuczki.js";
import { CHARACTER_TEXT } from "../../SowiPupil/ui/wielki-dzien.js";
import { createBehaviour } from "../../SowiPupil/zachowanie.js";
import { GAME_IDS } from "../../SowiPupil/zabawy/index.js";
import { gamePicture } from "../../SowiPupil/zabawy/obrazki.js";
import { drawPet } from "../../SowiPupil/zwierzak/widok.js";
import { recordText } from "../../shared/menu/games.js";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const manifest = JSON.parse(readFileSync(join(ROOT, "assets/audio/audio.json"), "utf8"));
const unique = (list) => assert.equal(new Set(list).size, list.length);
// Rysunek: jest, ma domknięte grupy i nie ma w nim śladu po błędzie w obliczeniach.
function drawn(svg, label) {
  assert.ok(typeof svg === "string" && svg.length > 40, `${label}: brak rysunku`);
  assert.doesNotMatch(svg, /NaN|undefined|null|Infinity|\p{Extended_Pictographic}/u, label);
  assert.equal([...svg.matchAll(/<g[ >]/g)].length, [...svg.matchAll(/<\/g>/g)].length, `${label}: grupy`);
}
// Wszystkie pliki gry jako tekst (bez dokumentacji).
const sources = Object.fromEntries(
  readdirSync(join(ROOT, "SowiPupil"), { recursive: true })
    .filter((name) => name.endsWith(".js") || name.endsWith(".html"))
    .map((name) => [name.replaceAll("\\", "/"), readFileSync(join(ROOT, "SowiPupil", name), "utf8")]),
);

test("Kramik: 20 ubranek, 12 zabawek i 24 rzeczy do pokoiku — nazwy, ceny, rysunki i miejsca", () => {
  assert.deepEqual([OUTFITS.length, TOYS.length, FURNITURE.length], [20, 12, 24]);
  unique([...OUTFITS, ...TOYS, ...FURNITURE].map(({ id }) => id));
  for (const thing of [...OUTFITS, ...TOYS, ...FURNITURE]) {
    assert.ok(thing.nazwa && Number.isInteger(thing.cena) && thing.cena >= 10 && thing.cena <= 150, thing.id);
    assert.ok(!thing.gatunek || SPECIES[thing.gatunek], thing.id);
  }
  for (const { id } of OUTFITS) drawn(outfitSvg(id), id);
  for (const { id } of TOYS) drawn(toySvg(id), id);
  for (const { id, miejsce } of FURNITURE) {
    assert.ok(SLOTS[miejsce], `${id}: miejsce ${miejsce}`);
    drawn(furnitureSvg(id), id);
  }
  // Każdy gatunek ma sześć zabawek (3 wspólne i 3 własne), a w pokoiku co najmniej siedem miejsc na rzeczy.
  for (const species of SPECIES_IDS) {
    const toys = forSpecies(TOYS, species);
    assert.equal(toys.length, 6);
    unique(toys.map(({ id }) => toySpot(id).join(":")));
    for (const [x, y] of toys.map(({ id }) => toySpot(id))) assert.ok(x > 0 && x < ROOM.width && y > ROOM.floor);
    const slots = new Set(forSpecies(FURNITURE, species).map(({ miejsce }) => miejsce));
    assert.ok(slots.size >= 7, `${species}: ${[...slots]}`);
  }
});

test("ubranka i znaki charakterów pasują na wszystkie 12 postaci", () => {
  for (const species of SPECIES_IDS)
    for (const etap of STAGES.keys()) {
      const { kotwice } = drawPet(species, etap);
      for (const { id } of OUTFITS) {
        const worn = outfitFor(id, kotwice);
        drawn(worn.svg, `${species} ${etap} ${id}`);
        const scale = Number(worn.svg.match(/scale\(([\d.]+)\)/)[1]);
        assert.ok(scale > 0.2 && scale < 3, `${species} ${etap} ${id}: skala ${scale}`);
      }
      for (const { id } of CHARACTERS) drawn(markFor(id, kotwice).svg, id);
    }
  const { kotwice } = drawPet("koza", 3);
  assert.equal(outfitFor("nie-ma-takiego", kotwice), null);
  assert.equal(markFor("", kotwice), null);
  // Szalik i serduszko na szyi się wykluczają (zostaje ubranko); korona i serduszko — nie.
  assert.equal(wornBy({ charakter: "przytulak", ubranko: "szalik" }, kotwice).length, 1);
  assert.equal(wornBy({ charakter: "przytulak", ubranko: "korona" }, kotwice).length, 2);
});

test("karma, sztuczki, zabawy, Apteczka, naklejki, pocztówki i ikonki: każda rzecz z config.js ma rysunek", () => {
  const foods = SPECIES_IDS.flatMap((id) => SPECIES[id].karma.map((food) => food.id));
  assert.deepEqual([...FOOD_IDS].sort(), [...foods].sort());
  for (const id of foods) drawn(foodSvg(id), id);
  const games = SPECIES_IDS.flatMap((id) => SPECIES[id].zabawy.map((game) => game.id));
  assert.deepEqual([...GAME_IDS].sort(), [...games].sort());
  for (const id of games) drawn(gamePicture(id), id);
  for (const species of SPECIES_IDS) {
    for (const etap of [1, 2, 3])
      for (const index of SPECIES[species].sztuczki.keys())
        drawn(trickSvg({ gatunek: species, etap }, index), `${species} ${etap}, sztuczka ${index}`);
    for (const ailment of SPECIES[species].dolegliwosci) {
      drawn(stickerSvg(ailment), ailment.id);
      assert.ok([2, 3].includes(ailment.kroki.length), `${ailment.id}: dwa albo trzy kroki`);
      for (const id of ailment.kroki) {
        drawn(toolSvg(id), id);
        assert.ok(STEPS[id], id);
      }
    }
    assert.ok(WASHING[SPECIES[species].mycie], species);
    for (const id of ["bobki", "piorka", "kaluze"]) drawn(messSvg(id), id);
  }
  for (const { id } of POSTCARDS) drawn(postcardSvg(id), id);
  for (const { id } of CHARACTERS) assert.ok(CHARACTER_TEXT[id], id);
  for (const [id, svg] of [...Object.entries(ICONS), ...Object.entries(BITS)]) drawn(svg, id);
  for (const id of ["brzuszek", "humor", "czystosc", "energia"]) drawn(needIcon(id, 50), id);
});

test("pokoik: pora dnia, deszcz, łóżko na każdy etap i meble z zapisu", () => {
  const at = (hour) => skyAt(new Date(2026, 5, 1, hour));
  assert.deepEqual([4, 5, 8, 18, 21].map(at), ["noc", "swit", "dzien", "wieczor", "noc"]);
  const rainy = Array.from({ length: 28 }, (_, day) => rainOn(new Date(2026, 0, day + 1))).filter(Boolean).length;
  assert.equal(rainy, 7);
  for (const species of SPECIES_IDS) {
    const items = Object.fromEntries(forSpecies(FURNITURE, species).map(({ id, miejsce }) => [miejsce, id]));
    for (const sky of ["swit", "dzien", "wieczor", "noc"]) drawn(roomSvg({ species, items, sky, rain: true }), sky);
    for (const etap of STAGES.keys()) {
      const bed = bedSvg(species, etap);
      // Humbaczek śpi w swoim naczyniu z wodą (jest częścią jego rysunku).
      assert.equal(Boolean(bed.tyl || bed.przod), species !== "humbak", `${species} ${etap}`);
      for (const part of [bed.tyl, bed.przod].filter(Boolean)) drawn(part, `${species} ${etap}`);
    }
  }
  assert.equal(MESS_SPOTS.length, 3);
  // Zapis z cudzym, niekupionym albo nieznanym meblem nic nie psuje — miejsce jest puste.
  const own = FURNITURE.find(({ gatunek }) => gatunek === "koza");
  const state = { kupione: [own.id], pokoik: { koza: { [own.miejsce]: own.id }, sowa: { [own.miejsce]: own.id } } };
  assert.deepEqual(roomItems(state, "koza"), { [own.miejsce]: own.id });
  assert.deepEqual(roomItems(state, "sowa"), {});
  assert.deepEqual(roomItems({ kupione: [], pokoik: state.pokoik }, "koza"), {});
  assert.deepEqual(roomItems({ kupione: [], pokoik: {} }, "koza"), {});
});

test("głaskanie liczy drogę palca, a nie liczbę zdarzeń", () => {
  const strokes = (steps) => {
    const meter = createStrokeMeter();
    meter.start(0, 0);
    let count = 0;
    for (let index = 1; index <= steps; index += 1) count += meter.move((STROKE * 5 * index) / steps, 0);
    return count;
  };
  assert.equal(strokes(5), 5);
  assert.equal(strokes(500), 5);
  const meter = createStrokeMeter();
  assert.equal(meter.move(500, 0), 0, "bez dotknięcia nic się nie liczy");
  meter.start(0, 0);
  assert.ok(meter.move(5000, 0) <= 2, "zgubiony palec to nie głaskanie");
  meter.stop();
  assert.equal(meter.move(0, 0), 0);
});

test("zwierzątko samo chodzi, prosi, ziewa i bawi się; Humbaczek nie wychodzi z wody", () => {
  const run = (species, { needs = 90, energia = 90, reduced = false, toys = [] } = {}) => {
    const seen = new Set();
    const spots = [];
    let seed = 1;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const potrzeby = { brzuszek: needs, humor: 90, czystosc: 90, energia };
    const life = createBehaviour({
      view: { play: (id) => seen.add(id), lookAt: () => seen.add("patrzy") },
      scene: { place: ({ x }) => spots.push(x), spot: () => ({ x: spots.at(-1) ?? 200, y: 398 }) },
      pet: () => ({ gatunek: species, etap: 1, dolegliwosc: null, potrzeby }),
      toys: () => toys,
      reducedMotion: () => reduced,
      onToy: () => seen.add("zabawka"),
      onNeed: (id) => seen.add(`prosi:${id}`),
      random,
    });
    for (let step = 0; step < 20_000; step += 1) life.update(0.1, true);
    return { seen, spots };
  };
  const goat = run("koza", { toys: ["pilka"] });
  for (const id of ["chodzi", "popis", "patrzy", "zabawka"]) assert.ok(goat.seen.has(id), id);
  assert.ok(goat.spots.every((x) => x === undefined || (x >= 120 && x <= 280)));
  assert.ok(run("sowa", { needs: 40 }).seen.has("prosi:brzuszek"));
  assert.ok(run("sowa", { energia: 25 }).seen.has("ziewa"));
  assert.ok(!run("humbak").seen.has("chodzi"));
  assert.ok(!run("koza", { reduced: true }).seen.has("chodzi"), "„Mniej ruchu”: bez spacerów");
});

test("dźwięki: każdy użyty w grze istnieje, muzyka pokoiku ma 8 taktów, wszystko razem poniżej 800 KB", () => {
  const used = new Set();
  for (const [file, text] of Object.entries(sources)) {
    for (const [, id] of text.matchAll(/\b(?:sound|dzwiek)\(\s*"([a-z-]+)"/g)) used.add(id);
    for (const [, id] of text.matchAll(/\bdzwiek: "([a-z-]+)"/g)) used.add(id);
    if (file === "main.js")
      for (const [, id] of text.match(/GAME_SOUNDS = \[([^\]]+)\]/)[1].matchAll(/"([a-z-]+)"/g)) used.add(id);
  }
  for (const id of ["chrup", "siorb", "apsik", "czkawka", "fanfara", "nuta", "szczotka", "piana"]) used.add(id);
  assert.ok(used.size > 20, `znalezione: ${[...used]}`);
  const licenses = readFileSync(join(ROOT, "assets/audio/LICENSES.md"), "utf8");
  for (const id of used) assert.ok(manifest.sfx[id], `brak dźwięku ${id}`);
  const music = manifest.music.pupil;
  assert.ok(music.loop && Math.abs(music.duration - (8 * 4 * 60) / music.bpm) < 0.01);
  assert.ok(licenses.includes(music.file));
  const total = [...used].reduce((sum, id) => sum + manifest.sfx[id].bytes, music.bytes);
  assert.ok(total < 800 * 1024, `Sowi Pupil: ${total} B`);
});

test("podsumowanie do Akademii i Rekordów: smaki, zabawy, zadbane dni i tekst na karcie", () => {
  const now = Date.UTC(2026, 11, 29, 12);
  let { state } = adopt(defaultState(), { gatunek: "sowa", imie: "Pestka" }, now, () => 0);
  const id = state.aktywny;
  assert.equal(recordText("pupil", { pupil: summaryOf(state) }), "Twój Pupil: Maluszek");
  assert.equal(recordText("pupil", {}), null);
  const cared = { ...state.zwierzaki[id].potrzeby, brzuszek: 90, humor: 90, czystosc: 90 };
  const day = markCaredDay({ ...state.zwierzaki[id], potrzeby: cared }, dayKey(now));
  assert.equal(day.pet.liczniki.zadbane, 1);
  assert.equal(markCaredDay(day.pet, dayKey(now)).pet.liczniki.zadbane, 1, "najwyżej raz dziennie");
  const pet = { ...day.pet, odkryte: SPECIES.sowa.karma.map((food) => food.id) };
  state = { ...state, zwierzaki: { [id]: pet, drugi: { ...pet, gatunek: "koza", odkryte: ["sianko"], etap: 3 } } };
  const summary = summaryOf(state);
  assert.deepEqual([summary.tastes, summary.cared, summary.species, summary.stage], [1, 2, 2, 4]);
  assert.equal(recordText("pupil", { pupil: summary }), "2 zwierzątka");
  assert.equal(recordText("pupil", { pupil: { ...summary, pets: 5 } }), "5 zwierzątek");
});

test("obrazki karty i instrukcji są takie same jak rysunki w grze (scripts/make-pupil-svg.mjs)", () => {
  const folder = mkdtempSync(join(tmpdir(), "pupil-"));
  try {
    execFileSync(process.execPath, [join(ROOT, "scripts/make-pupil-svg.mjs"), folder]);
    const names = readdirSync(folder).sort();
    assert.deepEqual(names, readdirSync(join(ROOT, "assets/svg/pupil")).sort());
    for (const name of names) {
      const svg = readFileSync(join(folder, name), "utf8");
      drawn(svg, name);
      // Poprawny XML: każdy atrybut z wartością i bez powtórzeń, żadnych obrazków z zewnątrz (plik wczytuje się sam).
      for (const [tag, attributes] of [...svg.matchAll(/<[a-z]+((?:\s[^<>]*)?)>/g)].map((match) => [...match])) {
        const names = [...attributes.matchAll(/([\w:-]+)="[^"]*"/g)].map((match) => match[1]);
        unique(names);
        assert.equal(
          attributes
            .replace(/[\w:-]+="[^"]*"/g, "")
            .replace("/", "")
            .trim(),
          "",
          `${name}: ${tag}`,
        );
      }
      assert.doesNotMatch(svg, /<image|href=/, name);
      assert.equal(svg, readFileSync(join(ROOT, "assets/svg/pupil", name), "utf8"), `${name}: uruchom skrypt`);
    }
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test("teksty gry: bez emoji, bez cudzej nazwy, bez zgadywania płci gracza i bez kopytek", () => {
  for (const [file, text] of Object.entries(sources)) {
    assert.doesNotMatch(text, /\p{Emoji_Presentation}/u, file);
    if (file !== "config.js") assert.doesNotMatch(text, /tamagotchi/i, file);
    assert.doesNotMatch(text, /kopyt/i, `${file}: kozy mają raciczki`);
    assert.doesNotMatch(text, /\b(?:był[ae]ś|zrobił[ae]ś|wróci[lł][ae]ś|mógł[ae]?ś|mogłaś)\b/, file);
    assert.doesNotMatch(text, /localStorage/, `${file}: zapis tylko przez SowieCloud`);
  }
});
