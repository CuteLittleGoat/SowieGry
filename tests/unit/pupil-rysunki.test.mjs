// Sowi Pupil — rysunki i ruch zwierzątek (Analiza 17, rozdz. 5.2–5.4 i 15): 12 postaci, osiem rodzajów oczu, pięć min,
// 16 animacji na każdym etapie, nieruchome obrazki. Wygląd w przeglądarce sprawdza tests/e2e/telefon/pupil.spec.js.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SPECIES, SPECIES_IDS, STAGES } from "../../SowiPupil/config.js";
import { ANIMATION_IDS, TEMPER, blinkAt, durationOf, poseAt } from "../../SowiPupil/zwierzak/ruch.js";
import { EYES } from "../../SowiPupil/zwierzak/rysunek.js";
import { colorsOf, drawPet, stillPet } from "../../SowiPupil/zwierzak/widok.js";

const MOUTHS = ["usmiech", "otwarta", "kreska", "jezyk", "ziew"];
const every = (check) => {
  for (const species of SPECIES_IDS)
    for (const stage of STAGES.keys()) check(species, stage, `${species}, etap ${stage}`);
};
const count = (text, pattern) => [...text.matchAll(pattern)].length;

test("12 postaci: każda ma własny rysunek, komplet oczu i min, osie części, miejsca i punkty na ubranka", () => {
  const drawings = new Set();
  every((species, stage, label) => {
    const art = drawPet(species, stage);
    drawings.add(art.svg);
    assert.equal(count(art.svg, /<g[ >]/g), count(art.svg, /<\/g>/g), `${label}: niezamknięta grupa`);
    assert.deepEqual(
      [...art.svg.matchAll(/data-oczy="(\w+)"/g)].map((match) => match[1]),
      [...EYES],
      label,
    );
    assert.deepEqual(
      [...art.svg.matchAll(/data-buzia="(\w+)"/g)].map((match) => match[1]),
      MOUTHS,
      label,
    );
    for (const [, id] of art.svg.matchAll(/data-cz="(\w+)"/g)) assert.equal(art.axes[id]?.length, 2, `${label}: ${id}`);
    for (const id of ["cialo", "glowa", "oczy", "zrenice", "buzia"]) assert.ok(art.axes[id], `${label}: brak ${id}`);
    assert.deepEqual(
      Object.keys(art.miejsca),
      SPECIES[species].miejsca.map(({ id }) => id),
      label,
    );
    assert.deepEqual(Object.keys(art.kotwice), ["glowa", "oczy", "szyja", "plecy"], label);
    for (const [x, y, size] of [...Object.values(art.miejsca), ...Object.values(art.kotwice)])
      assert.ok(x > 0 && x < 240 && y > 0 && y < 240 && size > 10, label);
    assert.doesNotMatch(art.svg, /NaN|undefined|\p{Extended_Pictographic}/u, label);
    assert.equal(Boolean(art.przod), species === "humbak", "naczynie ma tylko Humbaczek");
  });
  assert.equal(drawings.size, 12);
});

test("umaszczenia: te same co w config.js, każde daje inny rysunek", () => {
  for (const species of SPECIES_IDS) {
    const ids = SPECIES[species].umaszczenia.map(({ id }) => id);
    assert.deepEqual(Object.keys(colorsOf(species)), ids);
    assert.equal(new Set(ids.map((id) => drawPet(species, 3, id).svg)).size, 3);
    assert.equal(drawPet(species, 3, "nieznane").svg, drawPet(species, 3, ids[0]).svg);
  }
});

test("16 animacji na każdym etapie: dobre liczby, istniejące miny, ruch w granicach pokoiku", () => {
  assert.equal(ANIMATION_IDS.length, 16);
  assert.equal(TEMPER.length, STAGES.length);
  every((species, stage, label) => {
    const known = new Set(STAGES.flatMap((_stage, index) => Object.keys(drawPet(species, index).axes)));
    for (const animation of ANIMATION_IDS)
      for (const which of animation === "sztuczka" ? [0, 1, 2] : [0])
        for (let step = 0; step <= 80; step += 1) {
          const t = step * 0.09;
          const { mina, ...pose } = poseAt(species, stage, animation, t, which);
          const name = `${label}, ${animation} ${which}, ${t.toFixed(2)} s`;
          assert.ok(EYES.includes(mina.oczy) && MOUTHS.includes(mina.buzia), name);
          for (const [id, values] of Object.entries(pose)) {
            assert.ok(known.has(id), `${name}: nieznana część ${id}`);
            assert.equal(values.length, 5, `${name}: ${id}`);
            assert.ok(values.every(Number.isFinite), `${name}: ${id} ${values}`);
          }
          const [dx, dy, , sx, sy] = pose.cialo;
          assert.ok(Math.abs(dx) <= 60 && dy >= -100 && dy <= 60, `${name}: ${dx}, ${dy}`);
          assert.ok(sx > 0.2 && sx < 1.35 && sy > 0.6 && sy < 1.35, `${name}: skala ${sx}, ${sy}`);
        }
  });
});

test("każdy etap rusza się po swojemu, a popisowych animacji jest 12 różnych", () => {
  const sample = (species, stage, animation) =>
    JSON.stringify([0.2, 0.7, 1.1, 1.6, 2.2].map((t) => poseAt(species, stage, animation, t)));
  for (const species of SPECIES_IDS)
    for (const animation of ANIMATION_IDS) {
      // Sztuczek uczy się dopiero Brzdąc.
      const stages = [...STAGES.keys()].slice(animation === "sztuczka" ? 1 : 0);
      const kinds = new Set(stages.map((stage) => sample(species, stage, animation)));
      assert.equal(kinds.size, stages.length, `${species}: ${animation}`);
    }
  const shows = SPECIES_IDS.flatMap((species) => [...STAGES.keys()].map((stage) => sample(species, stage, "popis")));
  assert.equal(new Set(shows).size, 12);
});

test("czas animacji: jednorazowe się kończą, pozostałe trwają; nieznana to zwykłe stanie", () => {
  const endless = ANIMATION_IDS.filter((id) => !durationOf(id));
  assert.deepEqual(endless, ["stoi", "chodzi", "glaskane", "spi", "mycie", "zabawa", "chore"]);
  for (const id of ANIMATION_IDS) assert.ok(durationOf(id) <= 3.5);
  assert.equal(durationOf("nieznana"), 0);
  assert.deepEqual(poseAt("sowa", 1, "nieznana", 1), poseAt("sowa", 1, "stoi", 1));
  assert.deepEqual([blinkAt(0, 1), Math.round(blinkAt(1.08, 1)), Math.round(blinkAt(2, 1))], [0, 1, 0]);
});

test("nieruchomy obrazek: jedna mina, ubranko we właściwej warstwie, podpis dla czytnika", () => {
  every((species, stage, label) => {
    const still = stillPet({ species, stage, eyes: "radosne", mouth: "otwarta", label: "Beza, Kózka" });
    assert.equal(count(still, /data-oczy=/g), 1, label);
    assert.match(still, /data-oczy="radosne"/);
    assert.match(still, /role="img" aria-label="Beza, Kózka"/);
    for (const warstwa of ["glowa", "oczy", "szyja", "plecy"]) {
      const dressed = stillPet({ species, stage, outfit: { svg: "<b/>", warstwa } });
      assert.equal(count(dressed, /data-ubranko/g), 1, `${label}: ${warstwa}`);
      assert.equal(count(dressed, /<g[ >]/g), count(dressed, /<\/g>/g), `${label}: ${warstwa}`);
      const [item, head, body] = ["data-ubranko", 'data-cz="glowa"', 'data-cz="cialo"'].map((mark) =>
        dressed.indexOf(mark),
      );
      if (warstwa === "plecy") assert.ok(item > body && item < head, `${label}: plecak za zwierzątkiem`);
      else assert.ok(item > head, `${label}: ${warstwa} przed głową`);
    }
  });
});
