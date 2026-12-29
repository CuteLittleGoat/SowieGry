// Sowi Pupil — ruch zwierzątek (Analiza 17, rozdz. 5.3 i 5.4). Poza to zestaw przesunięć części rysunku:
// `{ część: [dx, dy, obrót, skala X, skala Y] }` i mina `{ oczy, buzia }`. Każda animacja to funkcja czasu; gatunki mają
// własne ruchy, a etapy własny temperament (`TEMPER`): Maluszek jest szybki i miękki, Dorosły spokojny. Czyste funkcje
// bez strony — widok.js łączy pozy i przestawia grupy SVG, a testy sprawdzają każdą animację każdego etapu.

const TAU = Math.PI * 2;
const wave = (t, period, phase = 0) => Math.sin((t / period + phase) * TAU);
const up = (t, period, phase = 0) => Math.abs(Math.sin((t / period + phase) * Math.PI));
const clamp01 = (value) => Math.min(1, Math.max(0, value));
// Płynne wejście i wyjście w odcinku [from, to].
const ease = (t, from, to) => {
  const x = clamp01((t - from) / (to - from));
  return x * x * (3 - 2 * x);
};
// Górka 0 → 1 → 0 w odcinku czasu.
const bump = (t, from, to) => Math.sin(clamp01((t - from) / (to - from)) * Math.PI);

// Temperament etapów: `speed` — tempo, `size` — zasięg ruchu, `squash` — miękkość, `wobble` — chwiejność.
export const TEMPER = Object.freeze([
  Object.freeze({ speed: 1.35, size: 0.7, squash: 1.7, wobble: 1.2 }),
  Object.freeze({ speed: 1.1, size: 1, squash: 1.25, wobble: 1.5 }),
  Object.freeze({ speed: 1.15, size: 1.3, squash: 0.9, wobble: 0.6 }),
  Object.freeze({ speed: 0.8, size: 0.9, squash: 0.65, wobble: 0.25 }),
]);

// Długość jednego przebiegu w sekundach; 0 — animacja trwa, aż zmieni ją gra.
export const ANIMATIONS = Object.freeze({
  stoi: 0,
  chodzi: 0,
  je: 2.6,
  glaskane: 0,
  radosc: 1.8,
  ziewa: 2.4,
  spi: 0,
  mycie: 0,
  zabawa: 0,
  kicha: 1.6,
  chore: 0,
  niesmaczne: 1.8,
  witaj: 2.4,
  prosi: 2.2,
  sztuczka: 2.4,
  popis: 3.2,
});
export const ANIMATION_IDS = Object.freeze(Object.keys(ANIMATIONS));

// Oddech wspólny dla wszystkich ruchów: ciało lekko puchnie, kotwica na podłodze.
const breathe = (t, m, rate = 3.2, depth = 0.018) => {
  const b = wave(t, rate / m.speed) * depth * m.squash;
  return [0, 0, 0, 1 - b * 0.6, 1 + b];
};
// Podskok: wysokość `h`, spłaszczenie przy ziemi. `x` — faza 0–1.
function hop(x, h, squash) {
  const air = Math.sin(clamp01(x) * Math.PI);
  const ground = 1 - clamp01(air * 4);
  return [0, -air * h, 0, 1 + 0.1 * squash * ground - 0.03 * air, 1 - 0.12 * squash * ground + 0.05 * air];
}
// Obrót części wokół jej środka, a nie wokół osi przy podłodze albo szyi. `center` — wysokość środka nad osią.
const turnAround = (x, y, turn, center) => {
  const angle = (turn / 360) * TAU;
  return [x - Math.sin(angle) * center, y - (1 - Math.cos(angle)) * center, turn, 1, 1];
};
// Środek całego ciała i środek główki Sówki nad ich osiami (kozka.js, sowka.js, humbak.js), na każdym etapie.
const OWL_BODY = [63, 74, 85, 88];
const OWL_HEAD = [59, 32, 36, 40];
const WHALE_BODY = [58, 66, 75, 81];
const face = (oczy, buzia = "usmiech") => ({ oczy, buzia });

// ---------- Ruchy wspólne (każdy gatunek dokłada swoje części) ----------

// Nazwy części, które u danego gatunku robią to samo: „ręce”, „uszy”, ogon i nogi.
const LIMBS = {
  koza: { arms: ["nogaL", "nogaP"], ears: ["uchoL", "uchoP"], tail: "ogon", armSize: 0.55, floats: false },
  sowa: { arms: ["skrzydloL", "skrzydloP"], ears: ["uchoL", "uchoP"], tail: "", armSize: 1.5, floats: false },
  humbak: { arms: ["pletwaL", "pletwaP"], ears: [], tail: "ogon", armSize: 1, floats: true },
};

function limbs(species, { arms = 0, ears = 0, tail = 0, armsPhase = [0, 0] }) {
  const own = LIMBS[species];
  const pose = {};
  own.arms.forEach((id, index) => {
    // Dodatni kąt = kończyna w górę, na zewnątrz.
    const side = index ? -1 : 1;
    pose[id] = [0, 0, side * (arms + armsPhase[index]) * own.armSize, 1, 1];
  });
  own.ears.forEach((id, index) => (pose[id] = [0, 0, (index ? -1 : 1) * ears, 1, 1]));
  if (own.tail) pose[own.tail] = [0, 0, tail, 1, 1];
  return pose;
}

// Leżąca Kózka na każdym etapie: o ile opada tułów i jak krótkie są podwinięte nogi (Maluszek leży zawsze).
const LYING = [
  [0, 1],
  [26, 0.41],
  [44, 0.31],
  [30, 0.42],
];

const COMMON = {
  // Stoi i oddycha. Podlotek przestępuje z nogi na nogę, młodsze się kiwają.
  stoi(t, m, s, stage) {
    const sway = wave(t, 4.6 / m.speed) * m.wobble;
    return {
      cialo: breathe(t, m),
      glowa: [sway * 0.8, wave(t, 3.2 / m.speed, 0.12) * 1.4, sway * 1.6, 1, 1],
      ...limbs(s, {
        arms: LIMBS[s].floats ? 6 + wave(t, 2.6 / m.speed) * 9 : 0,
        ears: wave(t, 5.4) > 0.94 ? 9 : 0,
        tail: wave(t, stage === 3 ? 2.6 : 0.9) * (stage === 3 ? 5 : 8),
      }),
      mina: face("otwarte"),
    };
  },
  // Senne ziewnięcie: głowa w górę, buzia szeroko, potem powolne opadnięcie. Brzdąc walczy ze snem.
  ziewa(t, m, s, stage) {
    const open = bump(t, 0.3, 1.7);
    const nod = stage === 1 ? wave(t, 0.7) * 3 * ease(t, 1.7, 2.1) : 0;
    return {
      cialo: [0, 0, 0, 1 - open * 0.03, 1 + open * 0.05 * m.squash],
      glowa: [0, -open * 5, -open * 7 * m.size + nod, 1, 1],
      ...limbs(s, { arms: open * 22 * m.size, ears: -open * 14 }),
      mina: face("zamkniete", open > 0.25 ? "ziew" : "usmiech"),
    };
  },
  // Sen: głowa niżej, wolny oddech. Podlotek czasem kopie przez sen.
  spi(t, m, s, stage) {
    const kick = stage === 2 && wave(t, 7) > 0.96 ? 10 : 0;
    const body = breathe(t, m, 4.6, 0.028);
    const pose = {
      cialo: body,
      glowa: [0, 6 + wave(t, 4.6 / m.speed) * 1.6, 7 + (stage === 1 ? wave(t, 6.5) * 3 : 0), 1, 1],
      ...limbs(s, { arms: kick, ears: -16, tail: 0 }),
      mina: face("zamkniete", "usmiech"),
    };
    // Kózka na nogach kładzie się: tułów opada, a nogi podwijają się pod niego.
    const [down, fold] = s === "koza" ? LYING[stage] : [0, 1];
    if (down) {
      body[1] = down;
      for (const id of ["nogaL", "nogaP", "nogaTL", "nogaTP"]) pose[id] = [0, 0, (pose[id]?.[2] || 0) * 0.4, 1, fold];
    }
    return pose;
  },
  // Kichnięcie: wdech, „a-psik!”, zdziwienie. Dorosły kicha dyskretnie.
  kicha(t, m, s, stage) {
    const inhale = ease(t, 0, 0.6) * (1 - ease(t, 0.7, 0.76));
    const sneeze = bump(t, 0.72, 1.02) * (stage === 3 ? 0.5 : 1);
    return {
      cialo: [0, 0, 0, 1 - inhale * 0.05 + sneeze * 0.07, 1 + inhale * 0.06 - sneeze * 0.12],
      glowa: [0, -inhale * 7 + sneeze * 13, -inhale * 10 + sneeze * 9, 1, 1],
      ...limbs(s, { arms: sneeze * 34 * m.size, ears: -inhale * 12 + sneeze * 24, tail: sneeze * 20 }),
      mina: t < 0.7 ? face("zamkniete", "otwarta") : t < 1.02 ? face("zamkniete", "ziew") : face("zdziwione", "kreska"),
    };
  },
  // Dolegliwość: spokojnie, trochę smutno, bardzo przytulaśnie.
  chore(t, m, s) {
    return {
      cialo: breathe(t, m, 3.8, 0.022),
      glowa: [wave(t, 5) * 1.5, 5, 6 + wave(t, 5) * 2, 1, 1],
      ...limbs(s, { ears: -20, tail: wave(t, 4) * 3 }),
      mina: face("smutne", "kreska"),
    };
  },
  // „Nie smakuje mi”: Maluszek wypycha językiem, starsze kręcą głową, Podlotek robi teatr, Dorosły odsuwa uprzejmie.
  niesmaczne(t, m, s, stage) {
    const shake = wave(t, 0.42) * bump(t, 0.35, 1.6) * [3, 9, 15, 4][stage];
    return {
      cialo: [0, 0, stage === 2 ? bump(t, 0.4, 1.6) * -7 : 0, 1, 1],
      glowa: [shake * 0.4, bump(t, 0.2, 1.6) * -3, shake, 1, 1],
      ...limbs(s, { arms: bump(t, 0.3, 1.5) * (stage === 3 ? 26 : 12), ears: -bump(t, 0.2, 1.6) * 18 }),
      mina: face(stage === 2 ? "zamkniete" : "smutne", stage === 3 ? "kreska" : "jezyk"),
    };
  },
  // Głaskanie: mruży oczy i przechyla się do palca (`lean` −1…1 dokłada widok).
  glaskane(t, m, s, stage) {
    const purr = wave(t, 0.34) * 0.5;
    const roll = [5, 9, 6, 3][stage];
    return {
      cialo: [purr, 0, wave(t, 2.4 / m.speed) * roll * 0.35, 1 + 0.02 * m.squash, 1 - 0.025 * m.squash],
      glowa: [0, 2, wave(t, 2.4 / m.speed) * roll, 1, 1],
      ...limbs(s, { arms: 5 + wave(t, 1.2) * 4, ears: -10 + wave(t, 1.2) * 5, tail: wave(t, 0.5) * 14 }),
      mina: face("radosne"),
    };
  },
  // Kąpiel i szczotka: Maluszek się dziwi, Podlotek chlapie, Dorosły nadstawia bok.
  mycie(t, m, s, stage) {
    const splash = stage === 2 ? up(t, 0.3) * 26 : 6 + wave(t, 0.8) * 8;
    return {
      cialo: [wave(t, 0.36) * 1.6, 0, stage === 3 ? 6 : wave(t, 1.6) * 3 * m.size, 1, 1],
      glowa: [0, stage === 1 ? -up(t, 0.8) * 5 : 0, wave(t, 1.6) * 6 * m.size, 1, 1],
      ...limbs(s, { arms: splash, ears: wave(t, 0.4) * 8, tail: wave(t, 0.6) * 12 }),
      mina: stage === 0 ? face("zdziwione", "otwarta") : face("radosne", stage === 3 ? "usmiech" : "otwarta"),
    };
  },
  // Prośba: patrzy wymownie, Maluszek popiskuje, Dorosły tylko unosi brwi.
  prosi(t, m, s, stage) {
    const call = [up(t, 0.55), up(t, 1.1), bump(t, 0.4, 1.6), bump(t, 0.8, 1.4)][stage];
    return {
      cialo: [0, 0, stage === 1 ? wave(t, 1.1) * 4 : 0, 1, 1 + call * 0.025 * m.squash],
      glowa: [0, -call * 4, 9 * ease(t, 0, 0.5) - call * 4, 1, 1],
      ...limbs(s, { arms: call * 16 * m.size, ears: -8 + call * 12, tail: call * 9 }),
      mina: face("smutne", call > 0.5 ? "otwarta" : "usmiech"),
    };
  },
};

// ---------- Kózka ----------

const GOAT = {
  chodzi(t, m, _s, stage) {
    if (stage === 0) {
      // Pełznie na brzuszku.
      const x = wave(t, 0.8);
      return {
        cialo: [0, -up(t, 0.8) * 3, x * 4, 1 + up(t, 0.8) * 0.05, 1 - up(t, 0.8) * 0.05],
        nogaL: [0, -Math.max(0, x) * 8, 0, 1, 1],
        nogaP: [0, -Math.max(0, -x) * 8, 0, 1, 1],
        glowa: [0, 0, -x * 4, 1, 1],
        mina: face("otwarte", "usmiech"),
      };
    }
    const period = [0, 0.62, 0.5, 0.9][stage];
    const jump = stage === 2 ? 20 : 7;
    const x = (t / period) % 1;
    const step = wave(t, period * 2);
    // Brzdąc czasem siada na pupie.
    const oops = stage === 1 ? bump(t % 3.4, 2.5, 3.3) : 0;
    const body = hop(x, jump * (1 - oops), m.squash);
    return {
      cialo: [0, body[1] + oops * 9, step * 2.6 * m.wobble, body[3] + oops * 0.06, body[4] - oops * 0.12],
      glowa: [0, 0, -step * 4 + oops * 10, 1, 1],
      nogaL: [0, 0, step * 16, 1, 1],
      nogaP: [0, 0, -step * 16, 1, 1],
      nogaTL: [0, 0, -step * 14, 1, 1],
      nogaTP: [0, 0, step * 14, 1, 1],
      ogon: [0, 0, wave(t, 0.3) * 12, 1, 1],
      ...limbsEars(wave(t, period) * 12),
      mina: oops > 0.4 ? face("zdziwione", "kreska") : face("otwarte", stage === 2 ? "otwarta" : "usmiech"),
    };
  },
  je(t, m, _s, stage) {
    const munch = up(t, 0.34 / m.speed);
    const dip = stage === 0 ? 0 : ease(t, 0, 0.35) * (1 - ease(t, 1.5, 1.9));
    return {
      cialo: [0, 0, 0, 1 + munch * 0.012 * m.squash, 1 - munch * 0.015 * m.squash],
      glowa: [
        stage === 2 ? wave(t, 0.5) * 4 : 0,
        dip * [0, 24, 20, 14][stage] + munch * 3,
        stage === 2 ? wave(t, 0.5) * 6 : 0,
        1,
        1,
      ],
      ogon: [0, 0, wave(t, 0.4) * 15, 1, 1],
      ...limbsEars(munch * 6),
      mina:
        t > 2.1
          ? face("radosne", stage === 3 ? "jezyk" : "usmiech")
          : face(stage === 0 ? "otwarte" : "radosne", munch > 0.45 ? "otwarta" : "usmiech"),
    };
  },
  radosc(t, m, _s, stage) {
    if (stage === 0)
      return {
        cialo: hop((t / 0.36) % 1, 9, m.squash),
        glowa: [0, 0, wave(t, 0.36) * 7, 1, 1],
        nogaL: [0, -up(t, 0.18) * 7, 0, 1, 1],
        nogaP: [0, -up(t, 0.18, 0.5) * 7, 0, 1, 1],
        ogon: [0, 0, wave(t, 0.16) * 25, 1, 1],
        ...limbsEars(up(t, 0.36) * 26),
        mina: face("radosne", "otwarta"),
      };
    // Podlotek kręci się w kółko (obrót udaje zwężenie), pozostałe skaczą; Brzdąc ląduje na pupie.
    const spin = stage === 2 ? Math.cos((t / 0.9) * TAU) : 1;
    const x = (t / [0, 0.6, 0.45, 0.85][stage]) % 1;
    const body = hop(x, [0, 26, 22, 24][stage], m.squash);
    const sit = stage === 1 ? ease(t, 1.2, 1.3) : 0;
    return {
      cialo: [
        0,
        body[1] * (1 - sit) + sit * 10,
        wave(t, 1.2) * 4 * m.wobble,
        (body[3] + sit * 0.08) * (0.35 + 0.65 * Math.abs(spin)),
        body[4] - sit * 0.12,
      ],
      glowa: [0, 0, wave(t, 0.6) * 6, 1, 1],
      nogaL: [0, 0, -body[1] * 0.9, 1, 1],
      nogaP: [0, 0, body[1] * 0.9, 1, 1],
      nogaTL: [0, 0, body[1] * -0.7, 1, 1],
      nogaTP: [0, 0, body[1] * 0.7, 1, 1],
      ogon: [0, 0, wave(t, 0.2) * 22, 1, 1],
      ...limbsEars(-body[1] * 0.9),
      mina: sit > 0.6 ? face("zdziwione", "otwarta") : face("radosne", stage === 3 ? "usmiech" : "otwarta"),
    };
  },
  zabawa(t, m, s, stage) {
    // Bodzie: cofa się i szturcha głową.
    const push = bump((t * m.speed) % 1.4, 0.5, 0.95);
    const miss = stage === 1 ? wave(t, 1.4) * 6 : 0;
    return {
      cialo: [miss, -push * 4, -push * 4, 1 + push * 0.03, 1 - push * 0.04],
      glowa: [miss * 0.5, push * 17 * m.size, push * 13 * m.size, 1, 1],
      ...limbs(s, { arms: push * 14, ears: -push * 20, tail: wave(t, 0.25) * 18 }),
      mina: face(push > 0.5 ? "zamkniete" : "otwarte", "otwarta"),
    };
  },
  witaj(t, m, s, stage) {
    // Maluszek wyciąga raciczki, Brzdąc biegnie i się przewraca, Podlotek przez chwilę udaje obojętność.
    if (stage === 2 && t < 0.9)
      return { ...COMMON.stoi(t, m, s, stage), glowa: [0, -3, -14, 1, 1], mina: face("zamkniete", "kreska") };
    const fall = stage === 1 ? bump(t, 1.1, 2.2) : 0;
    const body = hop((t / 0.5) % 1, stage === 3 ? 4 : 13, m.squash);
    return {
      cialo: [0, body[1] * (1 - fall) + fall * 8, fall * 14 + (stage === 3 ? 5 : 0), body[3], body[4] - fall * 0.08],
      glowa: [0, 0, stage === 3 ? 12 : wave(t, 0.5) * 6, 1, 1],
      ...limbs(s, { arms: 18 + wave(t, 0.4) * 20 * m.size, ears: up(t, 0.4) * 16, tail: wave(t, 0.18) * 24 }),
      mina: fall > 0.5 ? face("oszolomione", "otwarta") : face("serduszka", "otwarta"),
    };
  },
  // Sztuczki: daj raciczkę, piruet, taniec na dwóch nogach (`which` 0–2).
  sztuczka(t, m, s, stage, which = 0) {
    const good = stage > which + 1 ? 1 : 0.72;
    if (which === 0) {
      const lift = ease(t, 0.2, 0.6) * (1 - ease(t, 1.8, 2.2));
      return {
        ...COMMON.stoi(t, m, s, stage),
        cialo: [0, 0, -lift * 5, 1, 1],
        nogaP: [lift * 6, -lift * 16, -lift * 62 * good + wave(t, 0.4) * lift * 8, 1, 1],
        glowa: [0, 0, lift * 8, 1, 1],
        mina: face("radosne", "usmiech"),
      };
    }
    if (which === 1) {
      const spin = Math.cos(ease(t, 0.3, 1.9) * TAU * 2);
      const body = hop((t / 0.4) % 1, 8, m.squash);
      return {
        cialo: [0, body[1], wave(t, 0.8) * 4 * (2 - good), 0.25 + 0.75 * Math.abs(spin), 1],
        glowa: [0, 0, 0, 1, 1],
        ogon: [0, 0, 25, 1, 1],
        ...limbsEars(24),
        mina: t > 1.9 ? face(good < 1 ? "oszolomione" : "gwiazdki", "otwarta") : face("radosne", "otwarta"),
      };
    }
    const rise = ease(t, 0.1, 0.4) * (1 - ease(t, 2, 2.3));
    return {
      cialo: [
        wave(t, 0.8) * 12 * rise,
        -rise * 12 - up(t, 0.4) * 6 * rise,
        wave(t, 0.8) * 9 * rise,
        1 - rise * 0.05,
        1 + rise * 0.07,
      ],
      glowa: [0, 0, -wave(t, 0.8) * 10 * rise, 1, 1],
      nogaL: [-4 * rise, -26 * rise, 75 * rise + wave(t, 0.4) * 20, 1, 1],
      nogaP: [4 * rise, -26 * rise, -75 * rise - wave(t, 0.4) * 20, 1, 1],
      ogon: [0, 0, wave(t, 0.2) * 25, 1, 1],
      ...limbsEars(12 + wave(t, 0.4) * 14),
      mina: face("gwiazdki", "otwarta"),
    };
  },
  popis(t, m, s, stage) {
    if (stage === 0) {
      // Próbuje wstać, siada na pupie i jest zdziwiona.
      const rise = bump(t, 0.2, 1.7);
      const thud = bump(t, 1.7, 2.1);
      return {
        cialo: [
          wave(t, 0.22) * 2 * rise,
          -rise * 20 + thud * 4,
          wave(t, 0.7) * 5 * rise,
          1 - rise * 0.06 + thud * 0.12,
          1 + rise * 0.1 - thud * 0.16,
        ],
        glowa: [0, 0, wave(t, 0.7) * 6 * rise, 1, 1],
        nogaL: [0, rise * 14, 0, 1, 1 + rise * 0.5],
        nogaP: [0, rise * 14, 0, 1, 1 + rise * 0.5],
        ogon: [0, 0, wave(t, 0.3) * 16, 1, 1],
        ...limbsEars(thud * 30),
        mina: t < 1.7 ? face("otwarte", "kreska") : face("zdziwione", "otwarta"),
      };
    }
    if (stage === 1) {
      // Skacze z czterech raciczek naraz.
      const body = hop((t / 0.64) % 1, 38, m.squash);
      return {
        cialo: [wave(t, 1.28) * 14, body[1], wave(t, 1.28) * 9, body[3], body[4]],
        glowa: [0, 0, wave(t, 0.64) * 6, 1, 1],
        ...four(-body[1] * 0.6),
        ogon: [0, 0, wave(t, 0.2) * 24, 1, 1],
        ...limbsEars(-body[1] * 0.8),
        mina: face("radosne", "otwarta"),
      };
    }
    if (stage === 2) {
      // Bodzie poduszkę, aż lecą pióra.
      const run = bump(t, 0.5, 1.2) + bump(t, 1.6, 2.3) * 1.2;
      return {
        cialo: [-run * 24, -run * 6, -run * 12, 1 + run * 0.04, 1 - run * 0.04],
        glowa: [-run * 8, run * 22, -run * 24, 1, 1],
        ...four(run * 24),
        ogon: [0, 0, wave(t, 0.22) * 22, 1, 1],
        ...limbsEars(-run * 26),
        mina: t > 2.5 ? face("radosne", "otwarta") : face(run > 0.4 ? "zamkniete" : "otwarte", "kreska"),
      };
    }
    // Wskakuje na szafę i patrzy na wszystkich z góry.
    const jump = ease(t, 0.4, 0.9) * (1 - ease(t, 2.6, 3));
    const crouch = bump(t, 0.1, 0.45);
    return {
      cialo: [
        jump * 26,
        -jump * 78 + crouch * 4,
        bump(t, 0.4, 0.9) * -10,
        1 + crouch * 0.06 - jump * 0.06,
        1 - crouch * 0.1 - jump * 0.06,
      ],
      glowa: [0, 0, jump * 10, 1, 1],
      ...four(bump(t, 0.4, 0.95) * 30),
      ogon: [0, 0, wave(t, 0.6) * 12, 1, 1],
      ...limbsEars(bump(t, 0.4, 0.95) * 24),
      mina: face(jump > 0.9 ? "zamkniete" : "otwarte", "usmiech"),
    };
  },
};
const limbsEars = (angle) => ({ uchoL: [0, 0, angle, 1, 1], uchoP: [0, 0, -angle, 1, 1] });
const four = (angle) => ({
  nogaL: [0, 0, angle, 1, 1],
  nogaP: [0, 0, -angle, 1, 1],
  nogaTL: [0, 0, angle * 0.7, 1, 1],
  nogaTP: [0, 0, -angle * 0.7, 1, 1],
});

// ---------- Sówka ----------

const wings = (angle, other = angle) => ({ skrzydloL: [0, 0, angle, 1, 1], skrzydloP: [0, 0, -other, 1, 1] });
const feet = (lift) => ({ nogaL: [0, -Math.max(0, lift), 0, 1, 1], nogaP: [0, -Math.max(0, -lift), 0, 1, 1] });

const OWL = {
  chodzi(t, m, _s, stage) {
    // Maluszek się turla, Brzdąc chwieje, Podlotek podskakuje, Dorosły kroczy.
    if (stage === 0)
      return {
        cialo: [0, -up(t, 0.7) * 3, wave(t, 1.4) * 16, 1, 1],
        ...feet(wave(t, 1.4) * 6),
        ...wings(18 + wave(t, 0.7) * 12),
        mina: face("otwarte", "usmiech"),
      };
    const period = [0, 0.66, 0.46, 1][stage];
    const step = wave(t, period * 2);
    const body = stage === 2 ? hop((t / period) % 1, 18, m.squash) : [0, -up(t, period) * 3, 0, 1, 1];
    return {
      cialo: [0, body[1], step * [0, 9, 2, 3.4][stage], body[3], body[4]],
      glowa: [step * 2, 0, -step * 4, 1, 1],
      ...feet(step * 9),
      ...wings(stage === 2 ? 20 - body[1] * 2 : 6 + step * 6, stage === 2 ? 20 - body[1] * 2 : 6 - step * 6),
      mina: face("otwarte", stage === 2 ? "otwarta" : "usmiech"),
    };
  },
  je(t, m, _s, stage) {
    const peck = up(t, 0.42 / m.speed);
    return {
      cialo: [0, 0, peck * 1.6, 1 + peck * 0.015 * m.squash, 1 - peck * 0.02 * m.squash],
      glowa: [0, peck * [3, 9, 12, 7][stage], stage === 2 ? wave(t, 0.8) * 7 : 0, 1, 1],
      ...wings(stage === 0 ? 12 + peck * 16 : 4),
      mina:
        t > 2.1
          ? face("radosne", "usmiech")
          : face(stage === 3 ? "zamkniete" : "otwarte", peck > 0.4 ? "otwarta" : "usmiech"),
    };
  },
  radosc(t, m, _s, stage) {
    const flap = up(t, stage === 3 ? 0.34 : 0.2);
    const x = (t / [0.34, 0.55, 0.5, 0.9][stage]) % 1;
    const body = hop(x, [8, 22, 26, 20][stage], m.squash);
    const sit = stage === 1 ? ease(t, 1.25, 1.35) : 0;
    const spin = stage === 2 ? 0.35 + 0.65 * Math.abs(Math.cos((t / 0.9) * TAU)) : 1;
    return {
      cialo: [
        0,
        body[1] * (1 - sit) + sit * 8,
        wave(t, 0.8) * 4 * m.wobble,
        body[3] * spin + sit * 0.06,
        body[4] - sit * 0.1,
      ],
      glowa: [0, 0, wave(t, 0.7) * 6, 1, 1],
      ...wings(24 + flap * 62 * m.size),
      ...feet(body[1] ? 6 : 0),
      mina: sit > 0.6 ? face("zdziwione", "otwarta") : face("radosne", stage === 3 ? "usmiech" : "otwarta"),
    };
  },
  zabawa(t, m, _s, stage) {
    // Poluje: przyczajka, kręcenie kuperkiem i skok.
    const cycle = (t * m.speed) % 2;
    const sneak = ease(cycle, 0, 0.5) * (1 - ease(cycle, 1.1, 1.2));
    const jump = bump(cycle, 1.15, 1.75);
    return {
      cialo: [
        wave(t, 0.24) * 3 * sneak + (stage === 1 ? jump * 12 : 0),
        sneak * 4 - jump * 26 * m.size,
        wave(t, 0.24) * 2.4 * sneak,
        1 + sneak * 0.05,
        1 - sneak * 0.08 + jump * 0.05,
      ],
      glowa: [0, sneak * 6, 0, 1, 1],
      ...wings(8 + jump * 70),
      ...feet(jump * 9),
      mina: face(jump > 0.3 ? "radosne" : "otwarte", jump > 0.3 ? "otwarta" : "kreska"),
    };
  },
  witaj(t, m, s, stage) {
    if (stage === 2 && t < 0.9)
      return { ...COMMON.stoi(t, m, s, stage), glowa: [0, -3, 14, 1, 1], mina: face("zamkniete", "kreska") };
    const fall = stage === 1 ? bump(t, 1.1, 2.2) : 0;
    const body = hop((t / 0.46) % 1, stage === 3 ? 4 : 12, m.squash);
    // Dorosły podchodzi i opiera głowę.
    return {
      cialo: [0, body[1] * (1 - fall) + fall * 6, fall * 18 + (stage === 3 ? 6 : 0), body[3], body[4]],
      glowa: [0, stage === 3 ? 4 : 0, stage === 3 ? 13 : wave(t, 0.46) * 5, 1, 1],
      ...wings(40 + wave(t, 0.36) * 24 * m.size),
      ...feet(wave(t, 0.46) * 7),
      mina: fall > 0.5 ? face("oszolomione", "otwarta") : face("serduszka", "otwarta"),
    };
  },
  // Ukłon, obrót głową, salto.
  sztuczka(t, m, s, stage, which = 0) {
    const good = stage > which + 1 ? 1 : 0.7;
    if (which === 0) {
      const bow = ease(t, 0.2, 0.7) * (1 - ease(t, 1.6, 2.1));
      return {
        cialo: [0, 0, wave(t, 0.5) * (1 - good) * 8 * bow, 1 + bow * 0.06, 1 - bow * 0.13],
        glowa: [0, bow * 20 * good, 0, 1, 1],
        ...wings(bow * 46 * m.size),
        mina: face(bow > 0.4 ? "zamkniete" : "radosne", "usmiech"),
      };
    }
    if (which === 1) {
      const turn = ease(t, 0.2, 1.7) * 360 * (good < 1 ? 0.96 : 1);
      return {
        cialo: breathe(t, m),
        glowa: turnAround(0, 0, t > 2.2 ? 0 : turn, OWL_HEAD[stage]),
        ...wings(8),
        mina: t > 1.7 ? face(good < 1 ? "oszolomione" : "radosne", "usmiech") : face("otwarte", "kreska"),
      };
    }
    const flip = ease(t, 0.5, 1.5);
    const jump = bump(t, 0.4, 1.6);
    return {
      cialo: turnAround(0, -jump * 70, flip * 360 * (t > 2.2 ? 0 : 1), OWL_BODY[stage]),
      glowa: [0, 0, 0, 1, 1],
      ...wings(jump * 60),
      mina: face(t > 1.6 ? "gwiazdki" : "radosne", "otwarta"),
    };
  },
  popis(t, m, _s, stage) {
    if (stage === 0) {
      // Chowa się w puchu: rozpłaszcza się w kulę i wychyla.
      const hide = ease(t, 0.3, 0.9) * (1 - ease(t, 2, 2.4));
      return {
        cialo: [wave(t, 0.2) * 1.5 * hide, 0, 0, 1 + hide * 0.12, 1 - hide * 0.2],
        glowa: [0, hide * 6, 0, 1, 1],
        ...wings(hide * 100),
        czubek: [0, 0, wave(t, 0.4) * 20 * hide, 1, 1 + hide * 0.4],
        mina: hide > 0.4 ? face("zamkniete", "usmiech") : face(t > 2.2 ? "gwiazdki" : "otwarte", "usmiech"),
      };
    }
    if (stage === 1) {
      // Obraca głowę za daleko i traci równowagę.
      const turn = ease(t, 0.2, 1.5);
      const fall = ease(t, 1.5, 1.8) * (1 - ease(t, 2.6, 3));
      return {
        cialo: [fall * 16, fall * 4, fall * 34, 1, 1],
        glowa: turnAround(0, 0, turn * 170 * (1 - ease(t, 1.8, 2.2)), OWL_HEAD[stage]),
        ...wings(fall * 70 + wave(t, 0.2) * 14 * fall),
        ...feet(fall * 12),
        mina: t > 1.5 ? face("oszolomione", "otwarta") : face("otwarte", "kreska"),
      };
    }
    if (stage === 2) {
      // Macha z całych sił i unosi się na pięć centymetrów.
      const lift = ease(t, 0.5, 1.4) * (1 - ease(t, 2.3, 2.6));
      return {
        cialo: [wave(t, 0.9) * 7 * lift, -lift * 22 + wave(t, 0.18) * 3, wave(t, 0.9) * 5, 1, 1],
        glowa: [0, 0, wave(t, 0.6) * 4, 1, 1],
        ...wings(30 + wave(t, 0.16) * 55),
        ...feet(wave(t, 0.24) * 8),
        mina: t > 2.6 ? face("gwiazdki", "otwarta") : face("zamkniete", "kreska"),
      };
    }
    // Przelatuje przez pokój i siada na ramie okna.
    const fly = ease(t, 0.3, 1.1) * (1 - ease(t, 2.4, 3));
    return {
      cialo: [
        Math.sin(ease(t, 0.3, 3) * TAU) * 46,
        -fly * 74 + wave(t, 0.36) * 4 * fly,
        Math.cos(ease(t, 0.3, 3) * TAU) * 9 * fly,
        1,
        1,
      ],
      glowa: [0, 0, 0, 1, 1],
      ...wings(fly * 52 + wave(t, 0.3) * 40 * fly),
      ...feet(fly * 7),
      mina: face(fly > 0.9 ? "zamkniete" : "otwarte", "usmiech"),
    };
  },
};

// ---------- Humbaczek ----------

const fins = (angle, other = angle) => ({ pletwaL: [0, 0, angle, 1, 1], pletwaP: [0, 0, -other, 1, 1] });
const bob = (t, m) => wave(t, 2.8 / m.speed) * 3;

const WHALE = {
  chodzi(t, m, _s, stage) {
    // Zostaje w wodzie: płynie na boki, chlapie i kołysze naczyniem.
    const side = wave(t, [1.2, 1.5, 1.1, 2.2][stage]);
    return {
      cialo: [
        side * [8, 10, 14, 9][stage],
        bob(t, m) - (stage === 2 ? up(t, 0.55) * 10 : 0),
        side * [9, 11, 8, 5][stage],
        1,
        1,
      ],
      ...fins(14 + side * 26, 14 - side * 26),
      ogon: [0, 0, -side * 24, 1, 1],
      mina: face("otwarte", stage === 2 ? "otwarta" : "usmiech"),
    };
  },
  je(t, m, _s, stage) {
    const gulp = up(t, 0.5 / m.speed);
    return {
      cialo: [
        0,
        bob(t, m) - gulp * [3, 7, 9, 4][stage],
        stage === 2 ? wave(t, 0.8) * 4 : 0,
        1 + gulp * 0.02 * m.squash,
        1 - gulp * 0.025 * m.squash,
      ],
      ...fins(16 + gulp * 26),
      ogon: [0, 0, wave(t, 0.5) * 16, 1, 1],
      mina:
        t > 2.1
          ? face("radosne", "usmiech")
          : face(stage === 3 ? "radosne" : "otwarte", gulp > 0.35 ? "otwarta" : "usmiech"),
    };
  },
  radosc(t, m, _s, stage) {
    const jump = up(t, [0.36, 0.6, 0.5, 0.9][stage]);
    const spin = stage === 2 ? 0.4 + 0.6 * Math.abs(Math.cos((t / 0.9) * TAU)) : 1;
    return {
      cialo: [
        0,
        -jump * [9, 18, 24, 20][stage],
        wave(t, 0.8) * 5 * m.wobble,
        (1 - jump * 0.03 * m.squash) * spin,
        1 + jump * 0.05 * m.squash,
      ],
      ...fins(24 + wave(t, 0.3) * 38 * m.size),
      ogon: [0, 0, wave(t, 0.3) * 26, 1, 1],
      mina: face("radosne", "otwarta"),
    };
  },
  zabawa(t, m, _s, stage) {
    // Podrzuca nosem.
    const toss = bump((t * m.speed) % 1.2, 0.3, 0.8);
    return {
      cialo: [
        stage === 1 ? wave(t, 1.2) * 8 : 0,
        bob(t, m) + 6 - toss * 26 * m.size,
        -toss * 6,
        1 - toss * 0.03,
        1 + toss * 0.06,
      ],
      ...fins(10 + toss * 36),
      ogon: [0, 0, toss * 24, 1, 1],
      mina: face(toss > 0.4 ? "radosne" : "otwarte", "otwarta"),
    };
  },
  witaj(t, m, s, stage) {
    if (stage === 2 && t < 0.9)
      return { ...COMMON.stoi(t, m, s, stage), cialo: [0, 8, -9, 1, 1], mina: face("zamkniete", "kreska") };
    const slip = stage === 1 ? bump(t, 1.1, 2) : 0;
    return {
      cialo: [0, bob(t, m) - up(t, 0.5) * 12 * m.size + slip * 34, slip * 12 + (stage === 3 ? 8 : 0), 1, 1],
      ...fins(38 + wave(t, 0.34) * 34 * m.size),
      ogon: [0, 0, wave(t, 0.34) * 26, 1, 1],
      mina: slip > 0.5 ? face("zdziwione", "otwarta") : face("serduszka", "otwarta"),
    };
  },
  // Machnij płetwą, bańka-serce, skok przez obręcz.
  sztuczka(t, m, s, stage, which = 0) {
    const good = stage > which + 1 ? 1 : 0.7;
    if (which === 0) {
      const lift = ease(t, 0.2, 0.5) * (1 - ease(t, 2, 2.3));
      return {
        cialo: [0, bob(t, m), -lift * 6, 1, 1],
        pletwaL: [0, 0, 8, 1, 1],
        pletwaP: [0, 0, -(lift * 70 + wave(t, 0.36) * 26 * lift) * good, 1, 1],
        ogon: [0, 0, wave(t, 0.7) * 10, 1, 1],
        mina: face("radosne", "otwarta"),
      };
    }
    if (which === 1) {
      const blow = ease(t, 0.3, 0.8) * (1 - ease(t, 1.6, 1.9));
      return {
        cialo: [0, bob(t, m), 0, 1 + blow * 0.05, 1 - blow * 0.03],
        ...fins(12 + blow * 14),
        ogon: [0, 0, wave(t, 0.6) * 9, 1, 1],
        mina: t > 1.8 ? face("serduszka", "usmiech") : face("zamkniete", blow > 0.3 ? "ziew" : "usmiech"),
      };
    }
    const jump = bump(t, 0.5, 1.7);
    return {
      cialo: turnAround(
        Math.sin(ease(t, 0.5, 1.7) * TAU) * 16,
        bob(t, m) - jump * 88,
        ease(t, 0.5, 1.7) * 360 * (t > 2.2 ? 0 : 1),
        WHALE_BODY[stage],
      ),
      ...fins(20 + jump * 60),
      ogon: [0, 0, wave(t, 0.25) * 26, 1, 1],
      mina: face(t > 1.7 ? "gwiazdki" : "radosne", "otwarta"),
    };
  },
  popis(t, m, _s, stage) {
    if (stage === 0) {
      // Puszcza nosem jedną bańkę i zezuje na nią.
      const blow = bump(t, 0.3, 1.4);
      return {
        cialo: [0, bob(t, m) - blow * 3, 0, 1 + blow * 0.05, 1 - blow * 0.03],
        ...fins(12 + blow * 10),
        ogon: [0, 0, wave(t, 0.6) * 10, 1, 1],
        zrenice: [0, -blow * 3, 0, 1 - blow * 0.16, 1],
        mina: t > 2.3 ? face("zdziwione", "otwarta") : face("otwarte", blow > 0.3 ? "kreska" : "usmiech"),
      };
    }
    if (stage === 1) {
      // Chlapie ogonem i sam się tego boi.
      const slap = bump(t, 0.4, 0.7) + bump(t, 0.9, 1.2);
      const hide = ease(t, 1.4, 1.6) * (1 - ease(t, 2.4, 2.9));
      return {
        cialo: [0, bob(t, m) + hide * 42, wave(t, 0.14) * 2 * hide, 1, 1],
        ...fins(8 + hide * 40),
        ogon: [0, 0, slap * 62, 1, 1],
        mina: hide > 0.3 ? face("zdziwione", "kreska") : face("otwarte", "otwarta"),
      };
    }
    if (stage === 2) {
      // Staje na ogonie i macha.
      const rise = ease(t, 0.3, 0.9) * (1 - ease(t, 2.5, 3));
      return {
        cialo: [
          wave(t, 0.9) * 5 * rise,
          bob(t, m) - rise * 20,
          wave(t, 0.9) * 8 * rise,
          1 - rise * 0.06,
          1 + rise * 0.17,
        ],
        pletwaL: [0, 0, 20 * rise, 1, 1],
        pletwaP: [0, 0, -(rise * 74 + wave(t, 0.34) * 26 * rise), 1, 1],
        ogon: [0, 0, wave(t, 0.5) * 14, 1, 1],
        mina: face("radosne", "otwarta"),
      };
    }
    // Fontanna z małą tęczą (wodę i tęczę rysuje rekwizyty.js).
    const deep = bump(t, 0.1, 0.8);
    const blow = ease(t, 0.8, 1) * (1 - ease(t, 2.4, 2.8));
    return {
      cialo: [0, bob(t, m) + deep * 24 - blow * 10, 0, 1 + deep * 0.05, 1 - deep * 0.05 + blow * 0.03],
      ...fins(18 + blow * 44),
      ogon: [0, 0, wave(t, 0.8) * 12, 1, 1],
      mina: face(blow > 0.4 ? "radosne" : "zamkniete", blow > 0.4 ? "otwarta" : "usmiech"),
    };
  },
};

const OWN = { koza: GOAT, sowa: OWL, humbak: WHALE };

/**
 * Poza w chwili `t` (sekundy od początku animacji). `which` — numer sztuczki (0–2). Humbaczek zawsze lekko kołysze się
 * na wodzie. Nieznana animacja → zwykłe stanie.
 */
export function poseAt(species, stage, animation, t, which = 0) {
  const m = TEMPER[stage];
  const draw = OWN[species]?.[animation] || COMMON[animation] || COMMON.stoi;
  const pose = draw(t, m, species, stage, which);
  if (species === "humbak" && COMMON[animation]) {
    const [x, y, ...rest] = pose.cialo || [0, 0, 0, 1, 1];
    pose.cialo = [x, y + bob(t, m), ...rest];
  }
  return pose;
}

/** Długość animacji w sekundach dla etapu (starsze robią to samo wolniej); 0 — bez końca. */
export const durationOf = (animation) => ANIMATIONS[animation] ?? 0;

/** Mrugnięcie: 0 (oczy otwarte) … 1 (zamknięte); `next` — kiedy zacząć. */
export const blinkAt = (t, next) => bump(t, next, next + 0.16);
