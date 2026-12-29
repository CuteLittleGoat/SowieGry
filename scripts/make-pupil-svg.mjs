// Obrazki Sowiego Pupila dla karty gry i „Jak grać” (assets/svg/pupil/*.svg, 128 × 128) — składane z tych samych
// rysunków, które widać w grze (SowiPupil/), więc nigdy się od nich nie różnią. Uruchomienie po zmianie rysunków:
//   node scripts/make-pupil-svg.mjs [folder]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SPECIES_IDS } from "../SowiPupil/config.js";
import { foodSvg } from "../SowiPupil/karma.js";
import { bedSvg } from "../SowiPupil/pokoik.js";
import { outfitFor, toySvg } from "../SowiPupil/rzeczy.js";
import { drawPet, stillPet } from "../SowiPupil/zwierzak/widok.js";

const OUT = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), "../assets/svg/pupil");

// Rysunek z gry (samodzielny <svg>) wstawiony w pole (x, y, bok) obrazka 128 × 128.
const put = (svg, x, y, width, height = width) =>
  svg
    // Znaczniki dla strony nie są potrzebne, a atrybut bez wartości to błąd w pliku SVG (menu nie wczytałoby grafik).
    .replace(/ (?:class|role|aria-[\w-]+|data-[\w-]+)(?:="[^"]*")?/g, "")
    .replace("<svg", `<svg x="${x}" y="${y}" width="${width}" height="${height}"`);
const file = (name, comment, body) =>
  writeFileSync(
    join(OUT, `${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">\n  <!-- Sowi Pupil: ${comment} (scripts/make-pupil-svg.mjs). -->\n  ${body}\n</svg>\n`,
  );
const pet = (species, stage, extra = {}) => stillPet({ species, stage, ...extra });

mkdirSync(OUT, { recursive: true });
const NAMES = { koza: "Kózka", sowa: "Sówka", humbak: "Humbaczek" };
for (const id of SPECIES_IDS)
  file(
    id,
    `Maluszek w koszyku — ${NAMES[id]}`,
    put(pet(id, 0), 0, 0, 128) +
      put(bedSvg(id, 0).przod.replace(/viewBox="[^"]+"/, 'viewBox="70 162 260 260"'), 0, 0, 128),
  );
file(
  "dorastanie",
  "Kózka jako Maluszek i jako Dorosła",
  put(pet("koza", 3, { colors: "karmel" }), 38, 2, 92) + put(pet("koza", 0, { colors: "karmel" }), 0, 62, 62),
);
file(
  "karma",
  "smakołyki",
  put(foodSvg("marchewka"), 4, 8, 60) + put(foodSvg("karton"), 64, 4, 60) + put(foodSvg("sianko"), 30, 60, 66),
);
const { kotwice } = drawPet("sowa", 2);
file(
  "kramik",
  "Sówka w nowym ubranku i zabawki",
  put(pet("sowa", 2, { outfit: outfitFor("kwiatek", kotwice), eyes: "radosne", mouth: "otwarta" }), 14, 0, 104) +
    put(toySvg("pilka"), 0, 84, 42) +
    put(toySvg("klocki"), 88, 84, 42),
);
