// Galeria Sów: 71 zdjęć JPEG z miniaturami WebP, licencje w dokumentacji, katalog nagród i warunków odblokowania
// (zdarzenia gier, poziomy, liczba osiągnięć) oraz ładowanie skryptu galerii przez menu i gry.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
// Plik z repozytorium jako tekst.
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const photoFiles = [
  "sowa-01-puchata.jpg",
  "sowa-02-zlota-plomykowka.jpg",
  "sowa-03-na-pniu.jpg",
  "sowa-04-portret.jpg",
  "sowa-05-na-dachu.jpg",
  "sowa-06-zielone-tlo.jpg",
  "sowa-07-spojrzenie.jpg",
  "sowa-08-na-trawie.jpg",
  "sowa-09-w-koszyku.jpg",
  "sowa-10-na-galezi.jpg",
  "sowa-11-dwie-uszate.jpg",
  "sowa-12-plomykowki-w-budce.jpg",
  "sowa-13-mloda-puszczykowata.jpg",
  "sowa-14-w-promieniach.jpg",
  "sowa-15-w-zieleni.jpg",
  "sowa-16-keila.jpg",
  "sowa-17-uralska.jpg",
  "sowa-18-na-konarku.jpg",
  "sowa-19-puszczyk.jpg",
  "sowa-20-na-trawie.jpg",
  "sowa-21-ciekawska.jpg",
  "sowa-22-sowka-na-blekicie.jpg",
  "sowa-23-uszata-na-ziemi.jpg",
  "sowa-24-lesny-maluch.jpg",
  "sowa-25-sniezna-na-polu.jpg",
  "sowa-26-w-dziupli.jpg",
  "sowa-27-kolumbijska.jpg",
  "sowa-28-puszczykowata-na-drzewie.jpg",
  "sowa-29-norkowa-na-lace.jpg",
  "sowa-30-wiosenna-rodzina.jpg",
  "sowa-31-oczy-puchacza.jpg",
  "sowa-32-plomykowka-w-locie.jpg",
  "sowa-33-puchacz-nad-laka.jpg",
  "sowa-34-zza-pnia.jpg",
  "sowa-35-sowka-w-cieniu.jpg",
  "sowa-36-kto-tam.jpg",
  "sowa-37-czarno-biala.jpg",
  "sowa-38-puchacz-wirginijski.jpg",
  "sowa-39-dwie-pojdzki.jpg",
  "sowa-40-norkowa-na-kamieniu.jpg",
  // Uwaga G7 (2026-11-23): nowe sowy, kozy, humbaki i rośliny ozdobne.
  "sowa-41-puszczak-mszarny.jpg",
  "sowa-42-syczek-w-rozwidleniu.jpg",
  "sowa-43-sniezna-z-bliska.jpg",
  "koza-44-usmiechniete-kozlatko.jpg",
  "koza-45-mala-wspinaczka.jpg",
  "koza-46-kozia-rodzina.jpg",
  "koza-47-laciata-na-lace.jpg",
  "humbak-48-w-skoku.jpg",
  "humbak-49-kto-tu-plywa.jpg",
  "humbak-50-mama-i-maluch.jpg",
  "humbak-51-ogon-nad-oceanem.jpg",
  "roslina-52-monstera-albo.jpg",
  "roslina-53-monstera-w-wazonie.jpg",
  "roslina-54-rozowy-storczyk.jpg",
  "roslina-55-bukiet-storczykow.jpg",
  // M5 Sowich Trójek (2026-11-23): zdjęcia za cele w Sowich Trójkach.
  "sowa-56-piskle-puszczyka.jpg",
  "roslina-57-fioletowy-storczyk.jpg",
  "koza-58-koziol-z-profilu.jpg",
  // F9 Sowiej Farmy (2026-12-01): zdjęcia za cele w Sowiej Farmie — także warchlak i gołąb (rodzaj „farma”).
  "sowa-59-na-plocie.jpg",
  "warchlak-60-na-grzbiecie-mamy.jpg",
  "golab-61-pomaranczowe-oko.jpg",
  "koza-62-dwie-kozki-na-lace.jpg",
  "roslina-63-rzodkiewki.jpg",
  "roslina-64-pole-slonecznikow.jpg",
  // K9 kopalni Sowiej Farmy (2026-12-06): sowa w dziupli, ćmy, geoda ametystu i kózka na skale.
  "sowa-65-puchacz-w-dziupli.jpg",
  "cma-66-ksiezycowa.jpg",
  "cma-67-atlas.jpg",
  "krysztaly-68-geoda-ametystu.jpg",
  "koza-69-na-skale.jpg",
  // P6 przyjaźni Sowiej Farmy (2026-12-08): sowy razem.
  "sowa-70-przytulone-soweczki.jpg",
  "sowa-71-sasiadki-z-dziupli.jpg",
];

test("folder Obrazki zawiera 71 poprawnych, zoptymalizowanych plików JPEG (z miniaturami WebP)", () => {
  for (const filename of photoFiles) {
    const file = path.join(root, "Obrazki", filename);
    assert.equal(fs.existsSync(file), true, `Brak ${filename}`);
    const data = fs.readFileSync(file);
    assert.equal(data[0], 0xff, `${filename} nie ma nagłówka JPEG`);
    assert.equal(data[1], 0xd8, `${filename} nie ma nagłówka JPEG`);
    assert.equal(data.at(-2), 0xff, `${filename} nie ma końca JPEG`);
    assert.equal(data.at(-1), 0xd9, `${filename} nie ma końca JPEG`);
    assert.ok(data.length > 15_000, `${filename} jest podejrzanie mały`);
    assert.ok(data.length < 900_000, `${filename} nie został wystarczająco zoptymalizowany`);
    for (const width of [400, 600]) {
      const thumb = path.join(root, "assets", "gallery-thumbs", `${filename.replace(/\.jpg$/, "")}-${width}.webp`);
      assert.equal(fs.existsSync(thumb), true, `Brak miniatury ${width} px dla ${filename}`);
    }
  }
  assert.equal(fs.readdirSync(path.join(root, "Obrazki")).filter((name) => name.endsWith(".jpg")).length, 71);
});

test("dokumentacja podaje licencję i źródło każdego zdjęcia", () => {
  const documentation = read("Obrazki/README.md");
  assert.match(documentation, /Pexels License/);
  assert.match(documentation, /https:\/\/www\.pexels\.com\/license\//);
  for (const filename of photoFiles) assert.match(documentation, new RegExp(filename.replaceAll(".", "\\.")));
});

test("katalog galerii ma 71 trwałych nagród i warunki z siedmiu gier", () => {
  const source = read("shared/owl-gallery.js");
  assert.equal((source.match(/id: "owl-\d\d"/g) || []).length, 71);
  assert.match(source, /profile\?\.\(\)\.gallery/);
  assert.match(source, /profile\.gallery = stored/);
  assert.match(source, /const VERSION = 2/);
  for (const metric of [
    "runnerDistance",
    "jumperHeight",
    "sowa3Combo",
    "ogrodyBuys",
    "szklarniaRooms",
    "trojkiLevels",
    "farmaHarvest",
  ]) {
    assert.match(source, new RegExp(metric));
  }
  assert.match(source, /gallery:complete/);
  // Okno Galerii w grach (dok) usunięte w E9a — Galeria jest w zakładce menu (shared/menu/gallery.js).
  assert.doesNotMatch(source, /data-gallery-fab|ensureModal/);
});

test("menu i wszystkie gry ładują skrypt galerii; gry także jej okno (style)", () => {
  for (const file of [
    "index.html",
    "menu.html",
    "SowiaUcieczka/index.html",
    "SowieTory/index.html",
    "SowaWChmurach/index.html",
    "LaczIHoduj/index.html",
    "SowieOgrody/index.html",
    "SowieTrojki/index.html",
    "SowiaFarma/index.html",
  ]) {
    assert.match(read(file), /owl-gallery\.js/, file);
    // Okno Galerii z owl-gallery.css miały tylko dawne gry; dziś Galeria jest w zakładce menu głównego.
    assert.doesNotMatch(read(file), /owl-gallery\.css/, file);
  }
  // Menu ma własną zakładkę „Galeria” (shared/menu/gallery.js) zamiast okna z owl-gallery.css.
  assert.doesNotMatch(read("menu.html"), /owl-gallery\.css/);
  assert.match(read("shared/menu/gallery.js"), /thumbUrl\(photo, 400\)/);
});

test("jednorazowy workflow pobierania obrazów nie pozostaje w repozytorium", () => {
  for (const workflow of ["fetch-owl-gallery.yml", "fetch-more-owls.yml"]) {
    assert.equal(fs.existsSync(path.join(root, ".github/workflows", workflow)), false);
  }
});

// Uruchamia shared/owl-gallery.js w piaskownicy (bez przeglądarki) i zwraca window.SowieOwlGallery.
async function loadGallery() {
  const vm = await import("node:vm");
  const element = () => ({ dataset: {}, setAttribute() {}, addEventListener() {}, appendChild() {}, append() {} });
  const window = { addEventListener() {}, dispatchEvent() {} };
  const document = {
    currentScript: { src: "https://example.test/shared/owl-gallery.js" },
    readyState: "complete",
    getElementById: () => null,
    querySelector: () => null,
    createElement: element,
    body: element(),
  };
  const context = vm.createContext({ window, document, URL, CustomEvent: class {}, console });
  vm.runInContext(read("shared/owl-gallery.js"), context);
  return window.SowieOwlGallery;
}

test("cele galerii są danymi: warunek odblokowania i postęp do paska", async () => {
  const gallery = await loadGallery();
  assert.equal(gallery.PHOTOS.length, 71);
  // Zdjęcia 31–40 (uwaga G4): wymagania z nowych treści — Mgławica, Olimp, Sowie Zaświaty, rozdziały Ogrodów, diamentowa
  // i tęczowa roślina, nowe pomieszczenia Łącz i Hoduj.
  // Kopia JSON — tablice z piaskownicy `vm` mają inny prototyp niż tablice testu.
  const goalsOf = (id) => JSON.parse(JSON.stringify(gallery.PHOTOS.find((photo) => photo.id === id).goals));
  assert.deepEqual(goalsOf("owl-31"), [["jumperHeight", 1900]]);
  assert.deepEqual(goalsOf("owl-33"), [["jumperHeight", 5100]]);
  assert.deepEqual(goalsOf("owl-36"), [["ogrodyChapters", 14]]);
  assert.deepEqual(goalsOf("owl-38"), [["szklarniaBest", 7]]);
  assert.deepEqual(goalsOf("owl-40"), [
    ["szklarniaRooms", 16],
    ["level", 10],
  ]);
  assert.equal(new Set(gallery.PHOTOS.map((photo) => photo.file)).size, 71);
  assert.equal(new Set(gallery.PHOTOS.map((photo) => photo.id)).size, 71);
  // Każda fotografia jest inna — 26 i 65 miały do 2026-12-24 to samo źródło.
  assert.equal(new Set(gallery.PHOTOS.map((photo) => photo.sourceUrl)).size, 71);
  // Zdjęcia 41–55 (uwaga G7): rodzaje sowa / koza / humbak / roslina (filtr w zakładce), wymagania z kózek, humbaków
  // i roślin we wszystkich grach; zdjęcia 1–40 bez pola `kind` to sowy.
  const kindCount = (kind) => gallery.PHOTOS.filter((photo) => gallery.kindOf(photo) === kind).length;
  assert.deepEqual(JSON.parse(JSON.stringify(gallery.KINDS.map((entry) => entry.id))), [
    "sowa",
    "koza",
    "humbak",
    "roslina",
    "farma",
  ]);
  assert.deepEqual(
    [kindCount("sowa"), kindCount("koza"), kindCount("humbak"), kindCount("roslina"), kindCount("farma")],
    [48, 7, 4, 7, 5],
  );
  // Zdjęcia 59–64 (F9): cele w Sowiej Farmie; „Odwiedź każdą z ośmiu gier” — także Farma i Pupil.
  assert.deepEqual(goalsOf("owl-60"), [["farmaShooed", 10]]);
  assert.deepEqual(goalsOf("owl-64"), [["farmaDays", 113]]);
  // Zdjęcia 65–69 (K9): kopalnia Sowiej Farmy.
  assert.deepEqual(goalsOf("owl-65"), [["farmaMineDepth", 5]]);
  assert.deepEqual(goalsOf("owl-66"), [["farmaBosses", 1]]);
  assert.deepEqual(goalsOf("owl-67"), [["farmaMoths", 100]]);
  assert.deepEqual(goalsOf("owl-68"), [["farmaMineDepth", 20]]);
  assert.deepEqual(goalsOf("owl-69"), [["farmaGoatsSaved", 3]]);
  // Zdjęcia 70–71 (P6): przyjaźnie Sowiej Farmy.
  assert.deepEqual(goalsOf("owl-70"), [["farmaFriends", 1]]);
  assert.deepEqual(goalsOf("owl-71"), [["farmaGifts", 30]]);
  assert.ok(goalsOf("owl-26").some(([source]) => source === "farmaVisits"));
  assert.ok(goalsOf("owl-26").some(([source]) => source === "pupilVisits"));
  assert.deepEqual(goalsOf("owl-44"), [["goatsCaught", 40]]);
  assert.deepEqual(goalsOf("owl-48"), [["whaleRides", 15]]);
  assert.deepEqual(goalsOf("owl-49"), [["sowa3Finishes", 3]]);
  assert.deepEqual(goalsOf("owl-56"), [["trojkiOwlets", 10]]);
  assert.deepEqual(goalsOf("owl-58"), [["trojkiLevels", 45]]);
  assert.deepEqual(goalsOf("owl-55"), [
    ["ogrodyChapters", 22],
    ["szklarniaRooms", 16],
  ]);
  for (const photo of gallery.PHOTOS.filter((entry) => Number(entry.id.slice(4)) > 40)) {
    assert.match(photo.sourceUrl, /^https:\/\/www\.pexels\.com\/photo\/\d+\/$/, photo.id);
    assert.notEqual(photo.photographer, "", photo.id);
    assert.ok(photo.requirement.endsWith("."), photo.id);
  }
  for (const photo of gallery.PHOTOS) {
    assert.ok(Array.isArray(photo.goals), photo.id);
    for (const [source, target] of photo.goals) {
      // Od E9d bez salda piórek (wydaje się je w Sowim Butiku): poziom, liczba osiągnięć albo metryka Akademii.
      assert.match(
        source,
        /^(level|achievements|leaves|goatsCaught|nearMisses|whaleRides|[a-z0-9]+[A-Z]\w+)$/,
        `${photo.id}: ${source}`,
      );
      assert.ok(target > 0, photo.id);
    }
  }
  // Obiekty z piaskownicy vm porównujemy po JSON (inne prototypy tablic).
  const plain = (value) => JSON.parse(JSON.stringify(value));
  assert.deepEqual(plain(gallery.PHOTOS[0].goals), []);
  const academy = { level: 5, feathers: 15, metrics: { runnerDistance: 500 } };
  assert.equal(gallery.progressOf("owl-01", academy).share, 1);
  assert.equal(gallery.progressOf("owl-03", academy).share, 0.5);
  assert.equal(gallery.progressOf("owl-03", academy).done, false);
  const both = gallery.progressOf("owl-30", { ...academy, achievements: { zbieraczka: 1, wytrwala: 2 } });
  assert.deepEqual(plain(both.goals.map((goal) => [goal.source, goal.value, goal.target, goal.done])), [
    ["achievements", 2, 8, false],
    ["level", 5, 8, false],
  ]);
  assert.equal(both.share, (2 / 8 + 5 / 8) / 2);
  assert.equal(gallery.progressOf("owl-08", { level: 1, achievements: { a: 1, b: 1, c: 1 } }).done, true);
  assert.equal(gallery.progressOf("owl-27", { level: 1, metrics: { nearMisses: 20, whaleRides: 2 } }).done, false);
  assert.equal(gallery.progressOf("owl-26", { level: 1, feathers: 0, metrics: {} }).goals.length, 8);
  assert.equal(gallery.progressOf("nie-ma", academy), null);
});

test("miniatury WebP 400 i 600 px dla każdego zdjęcia, siatka poniżej 1,3 MB", async () => {
  const gallery = await loadGallery();
  let total400 = 0;
  for (const photo of gallery.PHOTOS) {
    for (const width of [400, 600]) {
      const url = gallery.thumbUrl(photo, width);
      assert.equal(url, `https://example.test/assets/gallery-thumbs/${photo.file.replace(".jpg", "")}-${width}.webp`);
      const data = fs.readFileSync(path.join(root, new URL(url).pathname));
      assert.equal(data.toString("latin1", 0, 4), "RIFF");
      assert.equal(data.toString("latin1", 8, 12), "WEBP");
      if (width === 400) total400 += data.length;
    }
  }
  // Od F9 (64 zdjęcia, ok. 18 KB na miniaturę) limit 1,2 MB — wcześniej 1 MB dla 58 zdjęć; od K9 (69 zdjęć —
  // ćmy, geoda i sowa w dziupli mają dużo drobnych szczegółów) 1,3 MB, tyle samo na zdjęcie co przy 64; od P6
  // (71 zdjęć) wciąż 1,3 MB (ok. 1,25 MiB).
  assert.ok(total400 < 1.3 * 1024 * 1024, `miniatury 400 px: ${total400} B`);
  assert.equal(fs.readdirSync(path.join(root, "assets/gallery-thumbs")).length, 142);
});

test("każdy cel zdjęcia powstaje ze zdarzeń gier (Sowia Akademia, E9d) albo to poziom / liczba osiągnięć", async () => {
  const gallery = await loadGallery();
  const { academyCalls } = await import("../../shared/meta/academy.js");
  const { EVENTS } = await import("../../shared/meta/progress-events.js");
  const run = { leaves: 1, goats: 1, nearMisses: 1, whales: 1, fevers: 1 };
  const events = [
    [EVENTS.RUN_ENDED, { gameId: "runner", score: 1, distance: 1, bestChain: 1, run }],
    [EVENTS.RUN_ENDED, { gameId: "jumper", score: 1, height: 1, bestStreak: 1, run }],
    [EVENTS.RUN_ENDED, { gameId: "sowa3", score: 1, bestCombo: 1, finished: true, run }],
    [
      EVENTS.IDLE,
      { gameId: "ogrody", lifetimeLeaves: 1, clicks: 1, buys: 1, watering: 1, prestiges: 1, plants: 1, chapters: 1 },
    ],
    [EVENTS.IDLE, { gameId: "szklarnia", rooms: 1, plants: 1, goats: 1, hybrids: 1, best: 1 }],
    [EVENTS.IDLE, { gameId: "trojki", levels: 1, stars: 1, three: 1, wins: 1, owlets: 1, combo: 1 }],
    [
      EVENTS.IDLE,
      {
        gameId: "farma",
        days: 1,
        species: 1,
        rank: 1,
        mineBest: 1,
        mineRuns: 1,
        bosses: 1,
        goatsSaved: 1,
        moths: 1,
        fossils: 1,
        runDepth: 1,
        friends: 1,
        gifts: 1,
        gains: { harvested: 1, sold: 1, shooed: 1, orders: 1 },
      },
    ],
    ...["runner", "jumper", "sowa3", "ogrody", "szklarnia", "trojki", "farma", "pupil"].map((gameId) => [
      EVENTS.VISIT,
      { gameId },
    ]),
  ];
  const metrics = new Set(events.flatMap(([type, detail]) => academyCalls(type, detail).map((call) => call[1])));
  for (const photo of gallery.PHOTOS) {
    for (const [source] of photo.goals) {
      assert.ok(["level", "achievements"].includes(source) || metrics.has(source), `${photo.id}: ${source}`);
    }
  }
});

test("zapis Galerii nie gubi zdjęć nieznanych tej wersji (np. z nowszej wersji na innym urządzeniu)", async () => {
  const vm = await import("node:vm");
  const element = () => ({ dataset: {}, setAttribute() {}, addEventListener() {}, appendChild() {}, append() {} });
  let saved = null;
  const stored = { unlocked: ["owl-01", "owl-02", "owl-99"], viewed: ["owl-99"], favorite: null, background: null };
  const cloud = {
    ready: Promise.resolve(),
    onProfileReload() {},
    profile: () => ({ gallery: stored }),
    updateProfile(mutate) {
      const profile = {};
      mutate(profile);
      saved = profile.gallery;
    },
  };
  const window = { addEventListener() {}, dispatchEvent() {}, SowieCloud: cloud };
  const document = {
    currentScript: { src: "https://example.test/shared/owl-gallery.js" },
    readyState: "complete",
    getElementById: () => null,
    querySelector: () => null,
    createElement: element,
    body: element(),
  };
  const context = vm.createContext({ window, document, URL, CustomEvent: class {}, console });
  vm.runInContext(read("shared/owl-gallery.js"), context);
  await Promise.resolve();
  await Promise.resolve();
  const gallery = window.SowieOwlGallery;
  assert.equal(gallery.isLoaded(), true);
  // Liczniki i lista — tylko znane zdjęcia.
  // Kopie JSON — tablice z piaskownicy `vm` mają inny prototyp niż tablice testu.
  const plain = (value) => JSON.parse(JSON.stringify(value));
  assert.deepEqual(plain(gallery.snapshot().unlocked), ["owl-01", "owl-02"]);
  assert.equal(gallery.snapshot().unlockedCount, 2);
  // Zapis (np. ulubione) zachowuje nieznany identyfikator.
  assert.equal(gallery.setFavorite("owl-02"), true);
  assert.deepEqual(plain(saved.unlocked), ["owl-01", "owl-02", "owl-99"]);
  assert.deepEqual(plain(saved.viewed), ["owl-99"]);
});
