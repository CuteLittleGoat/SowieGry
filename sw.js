// Service worker SowieGry (PWA): start bez zasięgu i szybkie ponowne wejścia.
// Wersjonowana pamięć podręczna — przy każdej zmianie listy SHELL albo strategii podnieś VERSION.
// Od v18 (2026-11-29) ekranem startowym jest Sowia Dziupla (index.html): w SHELL są jej moduły (shared/dziupla/) i to,
// co importują (rysunki roślinek z SowieOgrody/ogrod/ i LaczIHoduj/config.js, od v20 — F9 — także rośliny Sowiej
// Farmy z SowiaFarma/; od v21 — 2026-12-06 — rysowane ikonki Sowiego Butiku shared/dziupla/butik-icons.js; od v22 —
// 2026-12-08 — rysowane ikonki osiągnięć shared/meta/achievement-icons.js; od v23 — 2026-12-14 — rysunki roślin-zwierzątek
// z Zagrody Farmy SowiaFarma/render/art/zagroda.js; od v24 — 2026-12-21 — rysunek Słomianego kapturka Farmy
// SowiaFarma/render/art/frost.js; od v25 — 2026-12-21, zadanie 6.12 — rysowane ikonki Sowiego Świata zamiast emoji
// shared/ui/world-icons.js; od v26 — 2026-12-28 — Sowie Eventy SowieEventy/; od v27 — 2026-12-29 — obrazki instrukcji
// Sowich Fiolek assets/svg/fiolki/; od v28 — 2026-12-29 — event Sowa Alchemik SowieEventy/alchemik/ i to, czego używa
// jego finał z gry Sowie Fiolki; od v29 — 2026-12-29 — karta i obrazki instrukcji Sowiego Pupila assets/svg/pupil/;
// od v30 — 2026-12-30 — event Sowa Czarodziej SowieEventy/czarodziej/; od v31 — 2026-12-30 — eventy Sowa Cyberpunk
// SowieEventy/cyberpunk/ i Sowa Postapo SowieEventy/postapo/; od v32 — 2026-12-30 — event „Sowiedźmin i Potwór
// z Grządek” SowieEventy/sowiedzmin/; od v33 — 2026-12-30 — event „Pogotowie Duszkowe” SowieEventy/duszki/; od v34 —
// 2026-12-30 — event „Noc Żywych Warzyw” SowieEventy/zombie/; od v35 — 2026-12-31 — event „Krytyczne Hu-hu”
// SowieEventy/mistrz/ i Złota k20 shared/dziupla/rzut-dnia.js; od v36 — 2026-12-31 — jego dodatek: trzy nowe przygody
// SowieEventy/mistrz/przygody/ i kwestie postaci SowieEventy/mistrz/kwestie/), a dawne menu — jako menu.html. Pliki gier
// trafiają do pamięci przy pierwszym wejściu do gry.
// Nie obsługuje żądań do Firestore (firestore.googleapis.com) — zapisami offline zajmuje się SDK (IndexedDB).
const VERSION = "sowiegry-v36";
const SHELL = [
  "./",
  "index.html",
  "menu.html",
  "demo.html",
  "manifest.webmanifest",
  "assets/icons/icon.svg",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-512.png",
  "assets/icons/apple-touch-icon.png",
  "assets/icons/favicon-32.png",
  "assets/fonts/fredoka-500.woff2",
  "assets/fonts/fredoka-700.woff2",
  "config/firebase-config.js",
  "shared/cute-ui.css",
  "shared/world/tokens.css",
  "shared/ui/ui.css",
  "shared/menu/menu.css",
  "shared/dziupla/dziupla.css",
  "shared/menu/demo.css",
  "shared/sowie-platform.js",
  "shared/sowie-cloud.js",
  "shared/password-gate.js",
  "shared/pwa.js",
  "shared/owl-gallery.js",
  "shared/menu/menu.js",
  "shared/menu/demo.js",
  "shared/menu/games.js",
  "shared/menu/gallery.js",
  "shared/menu/guides.js",
  "shared/menu/owl-tab.js",
  "shared/menu/install.js",
  "shared/menu/cloud-status.js",
  "shared/dziupla/main.js",
  "shared/dziupla/art.js",
  "shared/dziupla/bank.js",
  "shared/dziupla/butik.js",
  "shared/dziupla/butik-icons.js",
  "shared/dziupla/dekorator.js",
  "shared/dziupla/doladuj.js",
  "shared/dziupla/items.js",
  "shared/dziupla/plants.js",
  "shared/dziupla/rzut-dnia.js",
  "shared/dziupla/sheet.js",
  "shared/dziupla/state.js",
  "shared/dziupla/szafa.js",
  "SowieOgrody/ogrod/config.js",
  "SowieOgrody/ogrod/plants.js",
  "LaczIHoduj/config.js",
  "SowiaFarma/config.js",
  "SowiaFarma/data/plants.js",
  "SowiaFarma/render/crops.js",
  "SowiaFarma/render/art/kit.js",
  "SowiaFarma/render/art/plants.js",
  "SowiaFarma/render/art/zagroda.js",
  "SowiaFarma/render/art/frost.js",
  "shared/engine/assets.js",
  "shared/engine/audio.js",
  "shared/engine/loop.js",
  "shared/engine/quality.js",
  "shared/engine/rng.js",
  "shared/engine/perf-meter.js",
  "shared/engine/sprites.js",
  "shared/meta/guides-data.js",
  "shared/meta/academy.js",
  "shared/meta/achievement-icons.js",
  "shared/meta/progress.js",
  "shared/meta/progress-events.js",
  "shared/meta/missions.js",
  "shared/meta/shop.js",
  "shared/meta/wypluffki.js",
  "shared/ui/guide-view.js",
  "shared/ui/icons.js",
  "shared/ui/modal.js",
  "shared/ui/swatch.js",
  "shared/ui/toasts.js",
  "shared/ui/world-icons.js",
  "shared/world/catalog.js",
  "shared/world/owl.js",
  "shared/world/species.js",
  "shared/world/tokens.js",
  "SowieFiolki/board.js",
  "SowieFiolki/config.js",
  "SowieFiolki/render.js",
  "SowieFiolki/solver.js",
  "SowieFiolki/stojak.css",
  "SowieFiolki/tutorial.js",
  "SowieEventy/alchemik/alchemik.css",
  "SowieEventy/alchemik/event.js",
  "SowieEventy/alchemik/fabula.js",
  "SowieEventy/alchemik/final.js",
  "SowieEventy/alchemik/grafiki.js",
  "SowieEventy/cyberpunk/cyberpunk.css",
  "SowieEventy/cyberpunk/event.js",
  "SowieEventy/cyberpunk/fabula.js",
  "SowieEventy/cyberpunk/final.js",
  "SowieEventy/cyberpunk/grafiki.js",
  "SowieEventy/czarodziej/adresaci.js",
  "SowieEventy/czarodziej/czarodziej.css",
  "SowieEventy/czarodziej/event.js",
  "SowieEventy/czarodziej/fabula.js",
  "SowieEventy/czarodziej/final.js",
  "SowieEventy/czarodziej/grafiki.js",
  "SowieEventy/rejestr.js",
  "SowieEventy/sceny.js",
  "SowieEventy/duszki/duchy.js",
  "SowieEventy/duszki/duszki.css",
  "SowieEventy/duszki/event.js",
  "SowieEventy/duszki/fabula.js",
  "SowieEventy/duszki/final.js",
  "SowieEventy/duszki/grafiki.js",
  "SowieEventy/duszki/lowy.js",
  "SowieEventy/duszki/strych.js",
  "SowieEventy/mistrz/bohaterowie-dodatku.js",
  "SowieEventy/mistrz/bohaterowie.js",
  "SowieEventy/mistrz/event.js",
  "SowieEventy/mistrz/fabula.js",
  "SowieEventy/mistrz/final.js",
  "SowieEventy/mistrz/grafiki.js",
  "SowieEventy/mistrz/kostki.js",
  "SowieEventy/mistrz/koza.js",
  "SowieEventy/mistrz/kwestie/kapciulhu.js",
  "SowieEventy/mistrz/kwestie/lochy.js",
  "SowieEventy/mistrz/kwestie/mlotek.js",
  "SowieEventy/mistrz/kwestie/mlotek40.js",
  "SowieEventy/mistrz/kwestie/neurosowa.js",
  "SowieEventy/mistrz/kwestie/sowampir.js",
  "SowieEventy/mistrz/kwestie/wypad.js",
  "SowieEventy/mistrz/mistrz.css",
  "SowieEventy/mistrz/przygody.js",
  "SowieEventy/mistrz/przygody/budowa.js",
  "SowieEventy/mistrz/przygody/kapciulhu.js",
  "SowieEventy/mistrz/przygody/lochy.js",
  "SowieEventy/mistrz/przygody/mlotek.js",
  "SowieEventy/mistrz/przygody/mlotek40.js",
  "SowieEventy/mistrz/przygody/neurosowa.js",
  "SowieEventy/mistrz/przygody/sowampir.js",
  "SowieEventy/mistrz/przygody/wypad.js",
  "SowieEventy/mistrz/rzeczy.js",
  "SowieEventy/mistrz/sceny-dodatku.js",
  "SowieEventy/mistrz/sceny-klocki.js",
  "SowieEventy/mistrz/sceny-nowych-gier.js",
  "SowieEventy/mistrz/sceny-przygod.js",
  "SowieEventy/mistrz/sowa.js",
  "SowieEventy/mistrz/stol.js",
  "SowieEventy/mistrz/swiat.js",
  "SowieEventy/mistrz/zasady.js",
  "SowieEventy/noir/event.js",
  "SowieEventy/noir/fabula.js",
  "SowieEventy/noir/grafiki.js",
  "SowieEventy/postapo/event.js",
  "SowieEventy/postapo/fabula.js",
  "SowieEventy/postapo/final.js",
  "SowieEventy/postapo/grafiki.js",
  "SowieEventy/postapo/postapo.css",
  "SowieEventy/postapo/ubrania.js",
  "SowieEventy/postapo/wanna.js",
  "SowieEventy/silnik/dziupla.js",
  "SowieEventy/silnik/eventy.css",
  "SowieEventy/silnik/gra.js",
  "SowieEventy/silnik/kamerdyner.js",
  "SowieEventy/silnik/panel.js",
  "SowieEventy/silnik/podejrzani.js",
  "SowieEventy/silnik/rysunki.js",
  "SowieEventy/silnik/stan.js",
  "SowieEventy/silnik/zbiory.js",
  "SowieEventy/silnik/znajdzka.js",
  "SowieEventy/sowiedzmin/event.js",
  "SowieEventy/sowiedzmin/fabula.js",
  "SowieEventy/sowiedzmin/final.js",
  "SowieEventy/sowiedzmin/grafiki.js",
  "SowieEventy/sowiedzmin/ksiega.js",
  "SowieEventy/sowiedzmin/portal.js",
  "SowieEventy/sowiedzmin/rzeczy.js",
  "SowieEventy/sowiedzmin/sowiedzmin.css",
  "SowieEventy/sowiedzmin/swiat.js",
  "SowieEventy/sowiedzmin/zasadzka.js",
  "SowieEventy/zombie/badania.js",
  "SowieEventy/zombie/event.js",
  "SowieEventy/zombie/fabula.js",
  "SowieEventy/zombie/final.js",
  "SowieEventy/zombie/grafiki.js",
  "SowieEventy/zombie/lekarze.js",
  "SowieEventy/zombie/lokator.js",
  "SowieEventy/zombie/namiot.js",
  "SowieEventy/zombie/obrona.js",
  "SowieEventy/zombie/pole.js",
  "SowieEventy/zombie/swiat.js",
  "SowieEventy/zombie/warzywa.js",
  "SowieEventy/zombie/zombie.css",
  "assets/audio/audio.json",
  "assets/audio/sfx/klik.mp3",
  "assets/audio/sfx/hu-hu.mp3",
  "assets/audio/sfx/zakup.mp3",
  "assets/audio/sfx/rekord.mp3",
  "assets/audio/sfx/przelanie.mp3",
  "assets/audio/sfx/korek.mp3",
  "assets/audio/sfx/szelest.mp3",
  "assets/audio/sfx/gwiazdka.mp3",
  "assets/audio/sfx/krysztal.mp3",
  "assets/audio/sfx/dzwonek.mp3",
  "assets/audio/sfx/boss-faza.mp3",
  "assets/audio/sfx/puf.mp3",
  "assets/audio/sfx/apsik.mp3",
  "assets/audio/sfx/tupot.mp3",
  "assets/audio/sfx/siorb.mp3",
  "assets/audio/sfx/babelki.mp3",
  "assets/audio/sfx/fanfara.mp3",
  "assets/audio/sfx/fiu.mp3",
  "assets/audio/sfx/kamien.mp3",
  "assets/audio/sfx/nuta.mp3",
  "assets/audio/sfx/powerup-start.mp3",
  "assets/audio/sfx/tykanie.mp3",
  "assets/svg/amic/barierka.svg",
  "assets/svg/amic/cysterna.svg",
  "assets/svg/amic/dystrybutor.svg",
  "assets/svg/amic/kanister.svg",
  "assets/svg/amic/sterowiec.svg",
  "assets/svg/amic/wozek.svg",
  "assets/svg/amic/znak-cen.svg",
  "assets/svg/fiolki/gotowa.svg",
  "assets/svg/fiolki/mieszanka.svg",
  "assets/svg/fiolki/przelewanie.svg",
  "assets/svg/pupil/dorastanie.svg",
  "assets/svg/pupil/humbak.svg",
  "assets/svg/pupil/karma.svg",
  "assets/svg/pupil/koza.svg",
  "assets/svg/pupil/kramik.svg",
  "assets/svg/pupil/sowa.svg",
  "assets/svg/garderoba/babelek.svg",
  "assets/svg/garderoba/babelki.svg",
  "assets/svg/garderoba/czapka.svg",
  "assets/svg/garderoba/czapka-zimowa.svg",
  "assets/svg/garderoba/kapelusz-ogrodnika.svg",
  "assets/svg/garderoba/kokardka.svg",
  "assets/svg/garderoba/korona.svg",
  "assets/svg/garderoba/muszka.svg",
  "assets/svg/garderoba/okulary.svg",
  "assets/svg/garderoba/plecak-szelki.svg",
  "assets/svg/garderoba/plecak.svg",
  "assets/svg/garderoba/sluchawki.svg",
  "assets/svg/garderoba/szalik.svg",
  "assets/svg/garderoba/wianek.svg",
  "assets/svg/humbak/humbak.svg",
  "assets/svg/humbak/plusk.svg",
  "assets/svg/interfejs/serduszko-doniczka.svg",
  "assets/svg/interfejs/serduszko-puste.svg",
  "assets/svg/kozki/koza-magnes.svg",
  "assets/svg/kozki/koza-podwajaczka.svg",
  "assets/svg/kozki/koza-skok.svg",
  "assets/svg/kozki/koza-sprezynka.svg",
  "assets/svg/kozki/koza-tarcza.svg",
  "assets/svg/kozki/koza-turbo.svg",
  "assets/svg/kozki/koza.svg",
  "assets/svg/liscie/teczowy.svg",
  "assets/svg/liscie/zielony.svg",
  "assets/svg/liscie/zloty.svg",
  "assets/svg/pracu/budzik.svg",
  "assets/svg/pracu/dymek.svg",
  "assets/svg/pracu/mail.svg",
  "assets/svg/pracu/tablica.svg",
  "assets/svg/pracu/teczka.svg",
  "assets/svg/pracu/telefon.svg",
  "assets/svg/sowa/cialo.svg",
  "assets/svg/sowa/gwiazdki.svg",
  "assets/svg/sowa/oczy-oszolomione.svg",
  "assets/svg/sowa/oczy-radosc.svg",
  "assets/svg/sowa/oczy-zamkniete.svg",
  "assets/svg/sowa/oczy.svg",
  "assets/svg/sowa/skrzydlo-lewe.svg",
  "assets/svg/sowa/skrzydlo-prawe.svg",
  "assets/svg/sowa/stopa-lewa.svg",
  "assets/svg/sowa/stopa-prawa.svg",
  "assets/svg/sowa/zrenice.svg",
];
// Firebase JS SDK (przypięta wersja, pliki niezmienne) — pobierany w tle; błąd nie blokuje instalacji.
const SDK = [
  "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js",
  "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js",
];
const NETWORK_TIMEOUT_MS = 4000;
const STATIC = /\.(png|jpe?g|webp|gif|svg|ico|woff2?|mp3|ogg|wav)$/i;

// Instalacja: cała powłoka (SHELL) z pominięciem pamięci HTTP; SDK Firebase — jeśli się uda (bez sieci pominięte).
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION).then(async (cache) => {
      await cache.addAll(SHELL.map((path) => new Request(path, { cache: "reload" })));
      await cache.addAll(SDK).catch(() => {});
      await self.skipWaiting();
    }),
  );
});

// Aktywacja: usuwa pamięci starszych wersji SowieGry (tylko klucze „sowiegry-…”) i przejmuje otwarte strony.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith("sowiegry-") && key !== VERSION).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Zapisuje udaną odpowiedź (własna domena albo CORS) w pamięci bieżącej wersji.
async function store(request, response) {
  if (response && response.ok && (response.type === "basic" || response.type === "cors")) {
    const cache = await caches.open(VERSION);
    await cache.put(request, response.clone());
  }
  return response;
}

// Kod i strony: najpierw sieć (aktualizacje z GitHub Pages od razu), przy braku sieci lub po 4 s — pamięć.
async function networkFirst(request) {
  const cached = caches.match(request, { ignoreSearch: request.mode === "navigate" });
  try {
    const response = await Promise.race([
      fetch(request),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), NETWORK_TIMEOUT_MS)),
    ]);
    return await store(request, response);
  } catch (error) {
    const hit = await cached;
    if (hit) return hit;
    if (request.mode === "navigate") {
      const menu = await caches.match("./");
      if (menu) return menu;
    }
    throw error;
  }
}

// Obrazki, czcionki, dźwięki i SDK: najpierw pamięć.
async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  return store(request, await fetch(request));
}

// Tylko żądania GET: własne pliki (statyczne — najpierw pamięć, reszta — najpierw sieć) i SDK Firebase z CDN.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Panel admina Sowiego Banku (Analiza 7b, W2) — zawsze z sieci, nigdy z pamięci aplikacji.
  if (url.origin === self.location.origin && url.pathname.includes("/Admin/")) return;
  if (url.origin === self.location.origin) {
    event.respondWith(STATIC.test(url.pathname) ? cacheFirst(request) : networkFirst(request));
  } else if (url.href.startsWith("https://www.gstatic.com/firebasejs/12.19.0/")) {
    event.respondWith(cacheFirst(request));
  }
});
