// PWA: manifest, ikony i service worker (Analiza 2, rozdz. 2.5 pkt 9; Analiza 3, E2a).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { DZWIEKI } from "../../SowieEventy/duszki/strych.js";

// Plik z repozytorium jako tekst.
const read = (file) => fs.readFileSync(file, "utf8");
const pages = [
  "index.html",
  "menu.html",
  "SowiaUcieczka/index.html",
  "SowieTory/index.html",
  "SowaWChmurach/index.html",
  "LaczIHoduj/index.html",
  "SowieOgrody/index.html",
  "lab/index.html",
];

// Szerokość i wysokość obrazka PNG z nagłówka.
function pngSize(file) {
  const data = fs.readFileSync(file);
  assert.equal(data.readUInt32BE(0), 0x89504e47, `${file} nie jest PNG`);
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
}

test("manifest: aplikacja samodzielna w pionie, po polsku, z ikonami 192/512 i maskable", () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.orientation, "portrait");
  assert.equal(manifest.lang, "pl");
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.ok(manifest.name && manifest.short_name && manifest.background_color && manifest.theme_color);
  const sizes = manifest.icons.map((icon) => `${icon.sizes}:${icon.purpose}`);
  for (const expected of ["192x192:any", "512x512:any", "512x512:maskable"])
    assert.ok(sizes.includes(expected), expected);
  for (const icon of manifest.icons) {
    assert.ok(fs.existsSync(icon.src), `brak ${icon.src}`);
    if (icon.type === "image/png") assert.deepEqual(pngSize(icon.src).map(String).join("x"), icon.sizes);
  }
  assert.deepEqual(pngSize("assets/icons/apple-touch-icon.png"), [180, 180]);
});

test("każda strona ma manifest, ikonę, tryb aplikacji na iPhonie i rejestrację service workera", () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /<link rel="manifest" href="(\.\.\/)?manifest\.webmanifest"/, page);
    assert.match(html, /rel="apple-touch-icon"/, page);
    assert.match(html, /name="apple-mobile-web-app-capable" content="yes"/, page);
    assert.match(html, /shared\/pwa\.js/, page);
  }
});

test("service worker: wersjonowana pamięć, pliki startowe istnieją, Firestore nie jest przechwytywany", () => {
  const sw = read("sw.js");
  assert.match(sw, /const VERSION = "sowiegry-v\d+";/);
  const shell = JSON.parse(`[${sw.match(/const SHELL = \[([\s\S]*?)\];/)[1].replace(/,\s*$/, "")}]`);
  assert.ok(shell.includes("./") && shell.includes("index.html") && shell.includes("menu.html"));
  for (const file of shell.filter((entry) => entry !== "./"))
    assert.ok(fs.existsSync(file), `brak pliku z listy SHELL: ${file}`);
  // Wszystkie skrypty i style ekranu startowego (Sowia Dziupla — index.html) i dawnego menu (menu.html) są w pamięci
  // startowej (start bez zasięgu).
  for (const page of ["index.html", "menu.html"]) {
    for (const [, file] of read(page).matchAll(/(?:src|href)="((?:shared|config)\/[^"]+)"/g)) {
      assert.ok(shell.includes(file), `${page} używa ${file}, którego nie ma w SHELL`);
    }
  }
  assert.match(sw, /firebasejs\/12\.19\.0\/firebase-app\.js/);
  assert.doesNotMatch(sw, /firestore\.googleapis\.com"/);
  assert.match(sw, /key\.startsWith\("sowiegry-"\) && key !== VERSION/);
});

// Wszystkie moduły ES menu (import … from "./…") — rekurencyjnie od shared/menu/menu.js.
function moduleGraph(entry) {
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, spec] of read(file).matchAll(/^\s*(?:import|export)\s[^;]*?from\s+"(\.[^"]+)"/gms)) {
      walk(path.posix.normalize(path.posix.join(path.posix.dirname(file), spec)));
    }
  };
  walk(entry);
  return [...seen];
}

test("service worker: menu działa bez zasięgu — moduły, czcionki, grafiki postaci i dźwięki menu w SHELL", async () => {
  const sw = read("sw.js");
  const shell = JSON.parse(`[${sw.match(/const SHELL = \[([\s\S]*?)\];/)[1].replace(/,\s*$/, "")}]`);
  const modules = moduleGraph("shared/menu/menu.js");
  assert.ok(modules.length > 10);
  for (const file of modules) assert.ok(shell.includes(file), `moduł menu ${file} nie jest w SHELL`);
  // Sowia Dziupla (ekran startowy od 2026-11-29) — razem z rysunkami roślinek z gier, które importuje.
  const dziupla = moduleGraph("shared/dziupla/main.js");
  assert.ok(dziupla.includes("SowieOgrody/ogrod/plants.js"));
  for (const file of dziupla) assert.ok(shell.includes(file), `moduł Dziupli ${file} nie jest w SHELL`);
  // Sowie Eventy (Analiza 15): Dziupla wczytuje je na żądanie (`import()`), a gry statycznie — bez wpisu w SHELL gra
  // z nowym importem nie ruszyłaby bez zasięgu.
  for (const file of fs.readdirSync("SowieEventy", { recursive: true, encoding: "utf8" }))
    if (/\.(js|css)$/.test(file))
      assert.ok(shell.includes(`SowieEventy/${file}`), `SowieEventy/${file} nie jest w SHELL`);
  // Dźwięki rozmów i finałów eventów w Dziupli.
  for (const file of fs.readdirSync("SowieEventy", { recursive: true, encoding: "utf8" }))
    if (/(final|dziupla|podejrzani|strych)\.js$/.test(file))
      for (const [, name] of read(`SowieEventy/${file}`).matchAll(/\bsound\("([^"]+)"\)/g))
        assert.ok(shell.includes(`assets/audio/sfx/${name}.mp3`), `dźwięk eventu ${name} nie jest w SHELL`);
  // Stół „Krytycznego Hu-hu”: nazwa dźwięku bywa wybierana w nawiasie, więc liczy się każda, która tam stoi.
  for (const file of ["final", "kostki", "stol"])
    for (const [, dzwieki] of read(`SowieEventy/mistrz/${file}.js`).matchAll(/\bsound\(([^;]+)\);/g))
      for (const [, name] of dzwieki.matchAll(/"([a-z-]+)"/g))
        assert.ok(shell.includes(`assets/audio/sfx/${name}.mp3`), `dźwięk stołu ${name} nie jest w SHELL`);
  for (const name of Object.values(DZWIEKI))
    assert.ok(shell.includes(`assets/audio/sfx/${name}.mp3`), `dźwięk strychu ${name} nie jest w SHELL`);
  // Finał Nocy Żywych Warzyw jest w Dziupli; obrona i badania dzieją się na Farmie, która ma swoje dźwięki.
  for (const [, name] of read("SowieEventy/zombie/final.js").matchAll(/sound\("([a-z-]+)"/g))
    assert.ok(shell.includes(`assets/audio/sfx/${name}.mp3`), `dźwięk umowy ${name} nie jest w SHELL`);
  // Finał eventu Sowa Alchemik używa modułów i stylów gry Sowie Fiolki.
  for (const file of moduleGraph("SowieEventy/silnik/dziupla.js"))
    assert.ok(shell.includes(file), `moduł eventu ${file} nie jest w SHELL`);
  for (const [, css] of read("SowieEventy/alchemik/alchemik.css").matchAll(/@import url\("\.\.\/\.\.\/([^"]+)"\)/g))
    assert.ok(shell.includes(css), `styl eventu ${css} nie jest w SHELL`);
  for (const [, font] of read("shared/world/tokens.css").matchAll(/url\("?\.\.\/\.\.\/([^")]+)"?\)/g)) {
    assert.ok(shell.includes(font), `czcionka ${font} nie jest w SHELL`);
  }
  const { SPRITES } = await import("../../shared/world/catalog.js");
  const { svgFiles } = await import("../../shared/engine/sprites.js");
  for (const file of svgFiles(SPRITES)) assert.ok(shell.includes(`assets/svg/${file}`), `grafika ${file}`);
  const sounds = JSON.parse(read("shared/menu/menu.js").match(/const MENU_SOUNDS = (\[[^\]]*\]);/)[1]);
  for (const name of sounds) assert.ok(shell.includes(`assets/audio/sfx/${name}.mp3`), `dźwięk ${name}`);
  assert.ok(shell.includes("assets/audio/audio.json"));
});
