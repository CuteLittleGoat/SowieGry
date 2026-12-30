// Event „Noc Żywych Warzyw” — zasady nocnej obrony pola (bez strony i rysunków; widok: pole.js). Zombiaki idą z góry
// i szukają wolnej grządki, żeby się w niej wyspać. Gracz stuka w pole, a tam leci poduszka: trafiony zombiak usypia
// i dostaje nosze. Grządkę zajętą przez śpiocha zwalnia się dwiema poduszkami. Pole przegrywa dopiero, gdy wszystkie
// grządki chrapią naraz — wtedy ta sama noc zaczyna się od nowa i jest lżejsza. Ostatniej nocy zamiast poduszek jest
// konewka z lekiem: trafiony zdrowieje i sam wraca na miejsce.

/** Pole: szerokość, wysokość, skąd wychodzą zombiaki, gdzie są grządki i skąd rzuca Sówka. */
export const POLE = Object.freeze({
  w: 320,
  h: 380,
  start: 46,
  grzadkaY: 308,
  grzadki: Object.freeze([36, 98, 160, 222, 284]),
  sowka: Object.freeze({ x: 160, y: 356 }),
});

/** Poduszka: czas lotu, zasięg puchu i przerwa między rzutami (s). */
export const PODUSZKA = Object.freeze({ lot: 0.26, zasieg: 34, przerwa: 0.22 });
/** Lek z konewki moczy szerzej. */
export const LEK = Object.freeze({ lot: 0.3, zasieg: 44, przerwa: 0.22 });
/** Tyle poduszek zwalnia zajętą grządkę. */
export const POBUDKA = 2;
/** Co ile sekund rzuca dr Klekot, gdy gracz poprosi o pomoc. */
export const RZUT_KLEKOTA = 1.7;

/**
 * Warzywa: `hp` — ile poduszek do snu, `v` — szybkość (jednostki na sekundę), `r` — promień, `duza` — poduszka tylko się
 * odbija, usypia ją dopiero ziewnięcie Niekcieja, `kiwa` — szerokość kiwania na boki.
 */
export const WARZYWA = Object.freeze({
  marchewka: Object.freeze({ hp: 1, v: 27, r: 20, kiwa: 10 }),
  ziemniak: Object.freeze({ hp: 2, v: 19, r: 22, kiwa: 5 }),
  groszek: Object.freeze({ hp: 1, v: 35, r: 13, kiwa: 14 }),
  cebula: Object.freeze({ hp: 3, v: 20, r: 22, kiwa: 6 }),
  kalafior: Object.freeze({ hp: 2, v: 23, r: 21, kiwa: 12 }),
  dynia: Object.freeze({ hp: 3, v: 8, r: 46, kiwa: 4, duza: true }),
  sowa: Object.freeze({ hp: 1, v: 20, r: 26, kiwa: 8 }),
});

/** Ziewnięcie Niekcieja: fala idzie w górę pola, a kogo minie, ten ziewa (−1 do sił) i zwalnia. Potem Niekciej odpoczywa. */
export const ZIEWNIECIE = Object.freeze({ szybkosc: 260, zwolnienie: 0.45, trwa: 3.2, odpoczynek: 7 });

const fala = (od, co, ...kto) => kto.map(([rodzaj, x], numer) => ({ po: od + numer * co, rodzaj, x }));
// Rządek groszków idzie jeden za drugim.
const rzadek = (od, x, ile = 4) =>
  Array.from({ length: ile }, (_, numer) => ({ po: od + numer * 0.55, rodzaj: "groszek", x }));

/** Noce: kto i kiedy wychodzi (`po` — sekunda), `lek` — konewka zamiast poduszek, `niekciej` — śpi na pufie przy polu. */
export const NOCE = Object.freeze({
  "noc-1": Object.freeze({
    zombiaki: Object.freeze([
      ...fala(0.6, 1.1, ["marchewka", 160], ["ziemniak", 70]),
      ...fala(8, 0.9, ["marchewka", 250], ["marchewka", 110], ["ziemniak", 200]),
      ...fala(17, 0.7, ["marchewka", 50], ["ziemniak", 160], ["marchewka", 280]),
    ]),
  }),
  "noc-2": Object.freeze({
    zombiaki: Object.freeze([
      ...fala(0.6, 1, ["cebula", 160], ["marchewka", 60]),
      ...rzadek(8, 250),
      ...fala(11, 1, ["kalafior", 100], ["cebula", 200]),
      ...rzadek(20, 70),
      ...fala(23, 0.9, ["marchewka", 170], ["kalafior", 270], ["cebula", 120]),
    ]),
  }),
  "noc-3": Object.freeze({
    niekciej: true,
    zombiaki: Object.freeze([
      ...fala(0.6, 1, ["marchewka", 90], ["kalafior", 230]),
      ...fala(6, 1, ["dynia", 160]),
      ...rzadek(10, 60, 3),
      ...fala(15, 1, ["ziemniak", 260], ["marchewka", 100], ["cebula", 200]),
      ...rzadek(25, 240, 3),
    ]),
  }),
  leczenie: Object.freeze({
    lek: true,
    zombiaki: Object.freeze([
      ...fala(0.6, 0.8, ["marchewka", 160], ["ziemniak", 70], ["cebula", 250]),
      ...rzadek(6, 120),
      ...fala(9, 0.8, ["kalafior", 230], ["marchewka", 60], ["dynia", 160], ["ziemniak", 280]),
      ...rzadek(17, 240),
      ...fala(20, 1, ["marchewka", 90], ["sowa", 160]),
    ]),
  }),
});

const odleglosc = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * createObrona(id, { proba }) — jedna noc; `proba` — która to próba (0 — pierwsza): każda następna jest wolniejsza. Czas
 * posuwa `krok(dt)` i zwraca zdarzenia: `rzut`, `puch` (nic nie trafione), `trafiony:<rodzaj>`, `odbita` (poduszka od
 * Wielkiej Dyni), `spi:<rodzaj>`, `zdrowy:<rodzaj>`, `zajeta`, `wolna`, `ziew` (szturchnięty Niekciej), `koniec`, `chrapanie` (wszystkie zajęte).
 */
export function createObrona(id, { proba = 0 } = {}) {
  const noc = NOCE[id];
  const pocisk = noc.lek ? LEK : PODUSZKA;
  const stan = {
    noc: id,
    lek: Boolean(noc.lek),
    czas: 0,
    zombiaki: [],
    // Kto śpi na grządce: null albo { rodzaj, pobudka }.
    grzadki: POLE.grzadki.map(() => null),
    lecace: [],
    przerwa: 0,
    pomocnik: 0,
    tempo: Math.max(0.55, 1 - proba * 0.15),
    niekciej: noc.niekciej ? { fala: null, odpoczywa: 0, ziewniecia: 0 } : null,
    wszystkich: noc.zombiaki.length,
    uspione: 0,
    wynik: "",
  };
  const kolejka = noc.zombiaki.map((wpis, numer) => ({ ...wpis, numer }));

  const idace = () => stan.zombiaki.filter(({ stoi }) => !stoi);
  // Najbliższa grządka, na której nikt nie śpi i do której nikt bliżej nie idzie.
  function wolnaGrzadka({ x }) {
    const wolne = POLE.grzadki.map((gx, numer) => ({ gx, numer })).filter(({ numer }) => !stan.grzadki[numer]);
    return wolne.sort((a, b) => Math.abs(a.gx - x) - Math.abs(b.gx - x))[0] || null;
  }

  function uspij(zombiak, zdarzenia) {
    zombiak.stoi = noc.lek ? "zdrowy" : "spi";
    zombiak.odkad = 0;
    stan.uspione += 1;
    zdarzenia.push(`${zombiak.stoi}:${zombiak.rodzaj}`);
  }

  // Gdzie spadła poduszka (albo lek): zombiaki w zasięgu i śpioch na grządce.
  function wyladuj({ x, y }, zdarzenia) {
    let trafione = 0;
    for (const zombiak of idace()) {
      if (odleglosc(zombiak, { x, y }) > pocisk.zasieg + zombiak.r * 0.5) continue;
      trafione += 1;
      if (WARZYWA[zombiak.rodzaj].duza && !noc.lek) {
        zombiak.drga = 0.3;
        zdarzenia.push("odbita");
        continue;
      }
      // Kropla leku wystarcza każdemu; tylko Wielka Dynia pije trzy.
      zombiak.hp -= noc.lek && !WARZYWA[zombiak.rodzaj].duza ? zombiak.hp : 1;
      zombiak.drga = 0.3;
      if (zombiak.hp <= 0) uspij(zombiak, zdarzenia);
      else zdarzenia.push(`trafiony:${zombiak.rodzaj}`);
    }
    if (trafione) return;
    const numer = POLE.grzadki.findIndex(
      (gx, at) => stan.grzadki[at] && Math.abs(gx - x) < 32 && Math.abs(POLE.grzadkaY - y) < 34,
    );
    if (numer < 0) {
      zdarzenia.push("puch");
      return;
    }
    const spioch = stan.grzadki[numer];
    spioch.pobudka += 1;
    if (spioch.pobudka < POBUDKA) {
      zdarzenia.push("trafiony:spioch");
      return;
    }
    stan.grzadki[numer] = null;
    stan.uspione += 1;
    zdarzenia.push("wolna");
  }

  function ruszaj(zombiak, dt, zdarzenia) {
    zombiak.drga = Math.max(0, zombiak.drga - dt);
    zombiak.ziewa = Math.max(0, zombiak.ziewa - dt);
    if (zombiak.stoi) {
      zombiak.odkad += dt;
      return;
    }
    const { v, kiwa } = WARZYWA[zombiak.rodzaj];
    const cel = wolnaGrzadka(zombiak);
    if (!cel) return;
    zombiak.faza += dt;
    const szybkosc = v * stan.tempo * (zombiak.ziewa ? ZIEWNIECIE.zwolnienie : 1);
    zombiak.y += szybkosc * dt;
    // Do grządki skręca łagodnie, dopiero w dolnej połowie pola.
    const blisko = Math.max(0, (zombiak.y - POLE.h * 0.42) / (POLE.grzadkaY - POLE.h * 0.42));
    zombiak.tor += (cel.gx - zombiak.tor) * Math.min(1, blisko * blisko * 2.4 * dt);
    zombiak.x = zombiak.tor + Math.sin(zombiak.faza * 1.7 + zombiak.numer) * kiwa * (1 - blisko * 0.8);
    if (zombiak.y < POLE.grzadkaY - 6) return;
    // Dotarł: zdrowieć może i na grządce, więc podczas leczenia odbija się i próbuje jeszcze raz.
    if (noc.lek) {
      zombiak.y = POLE.h * 0.5;
      zombiak.tor = zombiak.x;
      return;
    }
    // Wielka Dynia nie mieści się na grządce: siada przed nią i czeka na ziewnięcie.
    if (WARZYWA[zombiak.rodzaj].duza) {
      zombiak.y = POLE.grzadkaY - 6;
      return;
    }
    stan.zombiaki = stan.zombiaki.filter((entry) => entry !== zombiak);
    stan.grzadki[cel.numer] = { rodzaj: zombiak.rodzaj, pobudka: 0 };
    zdarzenia.push("zajeta");
  }

  function ziewaj(dt, zdarzenia) {
    const { niekciej } = stan;
    if (!niekciej) return;
    niekciej.odpoczywa = Math.max(0, niekciej.odpoczywa - dt);
    if (niekciej.fala === null) return;
    const przed = niekciej.fala;
    niekciej.fala -= ZIEWNIECIE.szybkosc * dt;
    for (const zombiak of idace()) {
      if (!(zombiak.y <= przed && zombiak.y > niekciej.fala)) continue;
      zombiak.ziewa = ZIEWNIECIE.trwa;
      zombiak.hp -= 1;
      if (zombiak.hp <= 0) uspij(zombiak, zdarzenia);
    }
    if (niekciej.fala < 0) niekciej.fala = null;
  }

  /** Zombiak, który jest najbliżej grządek (do rzutu z klawiatury i dla pomocnika), albo zajęta grządka. */
  function najblizszy() {
    const cel = idace()
      .filter(({ rodzaj }) => noc.lek || !WARZYWA[rodzaj].duza)
      .sort((a, b) => b.y - a.y)[0];
    if (cel) return { x: cel.x, y: cel.y };
    const numer = stan.grzadki.findIndex(Boolean);
    return numer < 0 ? null : { x: POLE.grzadki[numer], y: POLE.grzadkaY };
  }

  /** Stuknięty Niekciej ziewa, jeśli już odpoczął. → czy ziewnął. */
  function ziewnij() {
    const { niekciej } = stan;
    if (!niekciej || stan.wynik || niekciej.odpoczywa > 0) return false;
    Object.assign(niekciej, { fala: POLE.h, odpoczywa: ZIEWNIECIE.odpoczynek, ziewniecia: niekciej.ziewniecia + 1 });
    return true;
  }

  const dodajRzut = (x, y, skad) => stan.lecace.push({ x, y, skad, lot: 0 });

  return Object.freeze({
    stan,
    najblizszy,

    /** Rzut w miejsce (x, y): → czy poduszka poleciała (między rzutami jest krótka przerwa). */
    rzuc(x, y) {
      if (stan.wynik || stan.przerwa > 0) return false;
      stan.przerwa = pocisk.przerwa;
      dodajRzut(Math.min(POLE.w, Math.max(0, x)), Math.min(POLE.h, Math.max(0, y)), "sowka");
      return true;
    },

    ziewnij,

    /** Prośba o pomoc: dr Klekot rzuca sam, co `RZUT_KLEKOTA` sekund, i szturcha Niekcieja; druga prośba zwalnia zombiaki. */
    pomoz() {
      if (stan.pomocnik) stan.tempo *= 0.65;
      stan.pomocnik ||= RZUT_KLEKOTA;
    },

    postep: () => stan.uspione / stan.wszystkich,

    krok(dt) {
      if (stan.wynik) return [];
      const zdarzenia = [];
      stan.czas += dt;
      stan.przerwa = Math.max(0, stan.przerwa - dt);
      while (kolejka.length && kolejka[0].po <= stan.czas) {
        const { rodzaj, x, numer } = kolejka.shift();
        const { hp, r } = WARZYWA[rodzaj];
        stan.zombiaki.push({
          rodzaj,
          numer,
          x,
          tor: x,
          y: POLE.start,
          r,
          hp,
          faza: 0,
          drga: 0,
          ziewa: 0,
          stoi: "",
          odkad: 0,
        });
      }
      if (stan.pomocnik) {
        stan.pomocnik -= dt;
        if (stan.pomocnik <= 0) {
          stan.pomocnik = RZUT_KLEKOTA;
          const cel = najblizszy();
          if (cel && cel.y > 90) dodajRzut(cel.x, cel.y, "pomocnik");
          if (ziewnij()) zdarzenia.push("ziew");
        }
      }
      for (const rzut of stan.lecace) rzut.lot += dt / pocisk.lot;
      const spadly = stan.lecace.filter(({ lot }) => lot >= 1);
      stan.lecace = stan.lecace.filter(({ lot }) => lot < 1);
      for (const rzut of spadly) wyladuj(rzut, zdarzenia);
      ziewaj(dt, zdarzenia);
      for (const zombiak of [...stan.zombiaki]) ruszaj(zombiak, dt, zdarzenia);
      // Uśpionych wynoszą nosze, wyleczeni odchodzą w podskokach.
      stan.zombiaki = stan.zombiaki.filter(({ stoi, odkad }) => !stoi || odkad < (stoi === "zdrowy" ? 2.2 : 1.3));
      if (stan.grzadki.every(Boolean)) stan.wynik = "chrapanie";
      else if (!kolejka.length && !stan.zombiaki.length && !stan.grzadki.some(Boolean)) stan.wynik = "koniec";
      if (stan.wynik) zdarzenia.push(stan.wynik);
      return zdarzenia;
    },
  });
}
