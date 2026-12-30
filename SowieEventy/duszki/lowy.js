// Event „Pogotowie Duszkowe” — łapanie duszków na strychu: czyste zasady, bez strony i zegara (testy jednostkowe).
// Gracz prowadzi palcem krąg światła z rury odkurzacza, a duszek ucieka po swojemu. Póki jest w świetle, przybywa mu
// `postep`; w cieniu postęp stoi w miejscu, więc nic nie przepada. Nie ma czasu ani przegranej. Strych ma
// STRYCH.w × STRYCH.h jednostek, a rysuje go strych.js.

export const STRYCH = Object.freeze({ w: 320, h: 330, podloga: 292 });
/** Promień kręgu światła; „Pomóż mi” go powiększa i usypia duszka. */
export const SWIATLO = Object.freeze({ zwykle: 35, pomoc: 60 });
/** Ile razy wolniej duszek ucieka po „Pomóż mi”. */
export const SENNOSC = 0.45;

const BRZEG = 36;
const wPolu = (x) => Math.max(BRZEG, Math.min(STRYCH.w - BRZEG, x));
const wGorze = (y) => Math.max(48, Math.min(STRYCH.podloga - 34, y));
const odleglosc = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Miejsca, w które przeskakuje Buudzik, i skrzynki, z których wygląda Buurak.
const PRZYSTANKI = Object.freeze([
  [70, 90],
  [240, 80],
  [160, 150],
  [262, 196],
  [62, 204],
  [156, 66],
]);
export const SKRZYNKI = Object.freeze([
  [58, 246],
  [160, 258],
  [262, 246],
]);

const nowy = (id, x, y, extra = {}) => ({
  id,
  x,
  y,
  // Skąd i dokąd leci, licznik czasu, wygięcie do rysowania.
  t: 0,
  cel: null,
  schowany: false,
  zlapany: false,
  postep: 0,
  // Ile sekund w świetle trzeba, żeby usnął.
  czas: 5,
  znak: "",
  ...extra,
});

// Ruch w stronę celu z prędkością `v`; → czy już dotarł.
function lec(duch, cel, v, dt) {
  const dystans = odleglosc(duch, cel);
  if (dystans <= v * dt) {
    duch.x = cel.x;
    duch.y = cel.y;
    return true;
  }
  duch.x += ((cel.x - duch.x) / dystans) * v * dt;
  duch.y += ((cel.y - duch.y) / dystans) * v * dt;
  return false;
}

// Odskok od światła albo w losową stronę: `sila` jednostek w poziomie, w granicach strychu.
function odskok(duch, rura, sila, losuj) {
  const strona = rura.wlaczona && Math.abs(duch.x - rura.x) > 2 ? Math.sign(duch.x - rura.x) : losuj() < 0.5 ? -1 : 1;
  let x = duch.x + strona * sila;
  if (x < BRZEG || x > STRYCH.w - BRZEG) x = duch.x - strona * sila;
  duch.cel = { x: wPolu(x), y: wGorze(duch.y + (losuj() - 0.5) * 80) };
}

// Sztuczki: jak każdy duszek ucieka. `dt` jest już zwolnione przez „Pomóż mi”; `znak` mówi rysunkowi, co się dzieje
// (dzwoni, grzmi, kicha, tupie, idzie), a zdarzenie z tą samą nazwą wychodzi raz, na początku.
const SZTUCZKI = {
  // Siedzi, dzwoni i przeskakuje w następne miejsce.
  budzik(duch, { dt, losuj, zdarzenia }) {
    if (duch.cel) {
      if (lec(duch, duch.cel, 420, dt)) {
        duch.cel = null;
        duch.t = 0;
        duch.znak = "";
      }
      return;
    }
    duch.t += dt;
    if (duch.t > 1.9 && duch.znak !== "dzwoni") {
      duch.znak = "dzwoni";
      zdarzenia.push("dzwoni");
    }
    if (duch.t < 2.5) return;
    const inne = PRZYSTANKI.filter(([x, y]) => Math.hypot(x - duch.x, y - duch.y) > 60);
    const [x, y] = inne[Math.floor(losuj() * inne.length) % inne.length];
    duch.cel = { x, y };
  },
  // Leci zawsze odwrotnie, niż pokazuje strzałka (`strzalka` — kąt do rysunku).
  busola(duch, { dt, losuj }) {
    if (!duch.cel || lec(duch, duch.cel, 62, dt)) {
      let x = 0;
      let y = 0;
      do {
        x = BRZEG + losuj() * (STRYCH.w - 2 * BRZEG);
        y = 60 + losuj() * 180;
      } while (Math.hypot(x - duch.x, y - duch.y) < 90);
      duch.cel = { x, y };
      duch.strzalka = Math.atan2(duch.y - y, duch.x - x);
    }
  },
  // Buja się, a co kilka sekund grzmi i sama od siebie odskakuje.
  burza(duch, { dt, rura, losuj, zdarzenia }) {
    duch.t += dt;
    if (duch.cel) {
      if (lec(duch, duch.cel, 330, dt)) {
        duch.cel = null;
        duch.t = 0;
        duch.znak = "";
      }
      return;
    }
    duch.x = wPolu(duch.x + Math.cos(duch.t * 1.7) * 34 * dt);
    if (duch.t > 2.7) {
      duch.znak = "grzmi";
      zdarzenia.push("grzmi");
      odskok(duch, rura, 110, losuj);
    }
  },
  // Wygląda z jednej z trzech skrzynek; w ziemi nie da się go złapać.
  burak(duch, { dt, losuj, zdarzenia }) {
    duch.t += dt;
    if (duch.schowany ? duch.t > 0.75 : duch.t > 2.1) {
      duch.t = 0;
      duch.schowany = !duch.schowany;
      if (!duch.schowany) {
        const inne = SKRZYNKI.filter(([x]) => x !== duch.x);
        const [x, y] = inne[Math.floor(losuj() * inne.length) % inne.length];
        duch.x = x;
        duch.y = y - 34;
        zdarzenia.push("wyglada");
      }
    }
  },
  // Lata powoli, ale co chwilę kicha i odrzuca go do tyłu.
  bukiet(duch, { dt, rura, losuj, zdarzenia }) {
    duch.t += dt;
    if (duch.znak === "kicha") {
      if (lec(duch, duch.cel, 260, dt)) {
        duch.znak = "";
        duch.cel = null;
        duch.t = 0;
      }
      return;
    }
    if (duch.t > 2.6) {
      duch.znak = "kicha";
      zdarzenia.push("kicha");
      odskok(duch, rura, 84, losuj);
      return;
    }
    if (!duch.cel || lec(duch, duch.cel, 30, dt))
      duch.cel = { x: wPolu(duch.x + (losuj() - 0.5) * 140), y: wGorze(duch.y + (losuj() - 0.5) * 100) };
  },
  // Trzy bułeczki krążą razem; złapana wypada z kółka, a pozostałe zwalniają, bo tęsknią.
  buleczka(duch, { dt, stan }) {
    const zostalo = stan.duchy.filter((inny) => !inny.zlapany).length;
    duch.t += dt * (zostalo === 3 ? 1.15 : zostalo === 2 ? 0.8 : 0.5);
    const kat = duch.t + duch.numer * ((Math.PI * 2) / 3);
    duch.x = 160 + Math.cos(kat) * 94;
    duch.y = 146 + Math.sin(kat) * 66;
  },
  // Kalosze tuptają po podłodze: podskok za podskokiem, przy ścianie zawracają.
  buty(duch, { dt, zdarzenia }) {
    duch.t += dt;
    const skok = 0.62;
    if (duch.t >= skok) {
      duch.t -= skok;
      zdarzenia.push("tupie");
    }
    duch.x += duch.strona * 66 * dt;
    if (duch.x <= BRZEG || duch.x >= STRYCH.w - BRZEG) {
      duch.x = wPolu(duch.x);
      duch.strona *= -1;
    }
    duch.y = duch.ziemia - Math.sin((duch.t / skok) * Math.PI) * 40;
  },
  // Sam leci do światła, bo chce dać buziaka.
  buziak(duch, { dt, rura }) {
    const cel = rura.wlaczona ? { x: wPolu(rura.x), y: wGorze(rura.y) } : { x: 160, y: 210 };
    const dotarl = lec(duch, cel, rura.wlaczona ? 88 : 40, dt);
    if (rura.wlaczona && odleglosc(duch, cel) < 12) duch.znak = "caluje";
    else if (!dotarl) duch.znak = "";
  },
  // Buurmistrz jest za duży dla jednej rury: łapie się tylko tam, gdzie światło gracza spotyka światło Duszkołapa.
  burmistrz(duch, { dt, stan }) {
    duch.t += dt;
    duch.x = 160 + Math.sin(duch.t * 0.7) * 46;
    duch.y = 132 + Math.sin(duch.t * 1.1) * 16;
    const druga = stan.druga;
    druga.x = duch.x + Math.sin(duch.t * 0.52 + 1) * 58;
    druga.y = duch.y + Math.cos(duch.t * 0.83) * 34;
  },
};

// Kto lata po strychu: identyfikator duszka z event.js → postacie z ich sztuczkami.
const OBSADA = {
  budzik: () => [nowy("budzik", 160, 150)],
  busola: () => [nowy("busola", 90, 120, { strzalka: 0 })],
  burza: () => [nowy("burza", 200, 110)],
  burak: () => [nowy("burak", SKRZYNKI[1][0], SKRZYNKI[1][1] - 34)],
  bukiet: () => [nowy("bukiet", 120, 140)],
  buleczki: () =>
    ["kajzerka", "grahamka", "bagietka"].map((id, numer) =>
      nowy(id, 160, 146, { numer, sztuczka: "buleczka", czas: 2.2 }),
    ),
  buty: () => [
    nowy("kalosz-lewy", 90, STRYCH.podloga - 22, {
      sztuczka: "buty",
      strona: 1,
      ziemia: STRYCH.podloga - 22,
      czas: 2.8,
    }),
    nowy("kalosz-prawy", 230, STRYCH.podloga - 22, {
      sztuczka: "buty",
      strona: -1,
      ziemia: STRYCH.podloga - 22,
      t: 0.31,
      czas: 2.8,
    }),
  ],
  buziak: () => [nowy("buziak", 160, 90, { czas: 4 })],
  burmistrz: () => [nowy("burmistrz", 160, 132, { czas: 9 })],
};

/** Identyfikatory duszków, które da się łapać (z Buurmistrzem). */
export const NA_STRYCHU = Object.freeze(Object.keys(OBSADA));

/**
 * createLowy(id, { losuj }) → { stan, swiec(x, y), zgas(), pomoz(), krok(dt) }.
 * `stan`: { duchy: [{ id, x, y, schowany, zlapany, postep (0–1), znak, strzalka? }], rura: { x, y, wlaczona }, druga (światło
 * Duszkołapa przy Buurmistrzu) albo null, pomoc, koniec }. `krok(dt)` → zdarzenia: „dzwoni”, „grzmi”, „wyglada”, „kicha”, „tupie”,
 * „zlapany:<id>” i „koniec”. `losuj` — źródło liczb 0–1 (w testach stałe).
 */
export function createLowy(id, { losuj = Math.random } = {}) {
  const stan = {
    id,
    duchy: OBSADA[id](),
    rura: { x: 160, y: 200, wlaczona: false },
    druga: id === "burmistrz" ? { x: 200, y: 130 } : null,
    pomoc: false,
    koniec: false,
  };
  const promien = () => (stan.pomoc ? SWIATLO.pomoc : SWIATLO.zwykle);

  /** Czy duszek jest teraz w świetle (Buurmistrz: tylko tam, gdzie światła się krzyżują). */
  function wSwietle(duch) {
    if (!stan.rura.wlaczona || duch.zlapany || duch.schowany) return false;
    if (stan.druga) return odleglosc(stan.rura, stan.druga) < promien();
    return odleglosc(stan.rura, duch) < promien();
  }

  function krok(dt) {
    const zdarzenia = [];
    if (stan.koniec) return zdarzenia;
    const zwolnione = dt * (stan.pomoc ? SENNOSC : 1);
    for (const duch of stan.duchy) {
      if (duch.zlapany) continue;
      SZTUCZKI[duch.sztuczka || duch.id](duch, { dt: zwolnione, rura: stan.rura, losuj, stan, zdarzenia });
      duch.lapany = wSwietle(duch);
      if (!duch.lapany) continue;
      duch.postep = Math.min(1, duch.postep + dt / duch.czas);
      if (duch.postep < 1) continue;
      duch.zlapany = true;
      duch.lapany = false;
      zdarzenia.push(`zlapany:${duch.id}`);
    }
    if (stan.duchy.every((duch) => duch.zlapany)) {
      stan.koniec = true;
      zdarzenia.push("koniec");
    }
    return zdarzenia;
  }

  return {
    stan,
    krok,
    wSwietle,
    promien,
    swiec(x, y) {
      stan.rura.x = Math.max(0, Math.min(STRYCH.w, x));
      stan.rura.y = Math.max(0, Math.min(STRYCH.h, y));
      stan.rura.wlaczona = true;
    },
    zgas() {
      stan.rura.wlaczona = false;
    },
    pomoz() {
      stan.pomoc = true;
    },
    /** Postęp całego łapania 0–1. */
    postep: () => stan.duchy.reduce((suma, duch) => suma + duch.postep, 0) / stan.duchy.length,
  };
}
