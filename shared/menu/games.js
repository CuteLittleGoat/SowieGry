// Zakładka „Gry”: karty gier z rejestru (SowiePlatform.GAME_REGISTRY) na krętej ścieżce przez „Sowi Świat”.
// Karta: ilustracja z postaciami (płótno + atlas), nazwa, opis, rekord osobisty z profilu, „Graj” i „Jak grać?”.
// Używają: shared/menu/menu.js (menu główne), shared/menu/demo.js (wersja demo), shared/dziupla/main.js (karty gier
// w Dziupli), shared/menu/owl-tab.js (rekordy) i atlas grafik (Uzyte_Grafiki/sekcje/dziupla.js).
import { drawShadow } from "../engine/sprites.js";
import { ICONS } from "../ui/icons.js";
import { createOwlAnimator, drawOwl } from "../world/owl.js";
import { COLORS } from "../world/tokens.js";

// Dane menu dla gier z rejestru: przystanek na ścieżce, opis i kolory biomu.
export const MENU_GAMES = Object.freeze({
  runner: {
    station: "Łąka",
    description: "Uciekaj przed Chmurą Pracu: skacz, szybuj, ślizgaj się i łap skaczące kózki.",
    biome: [COLORS.nieboGora, COLORS.monsteraJasna],
  },
  jumper: {
    station: "Chmury",
    description: "Odbijaj się od chmurek i wspinaj coraz wyżej.",
    biome: [COLORS.niebieski, COLORS.wodaJasna],
  },
  sowa3: {
    station: "Miasto",
    description: "Pędź trzema torami przez sklep, festiwal, blokowisko i stację.",
    biome: [COLORS.policzki, COLORS.sowaBrzuszek],
  },
  ogrody: {
    station: "Ogród",
    description: "Zbieraj liście, sadź rośliny i rozwijaj swój ogród — także gdy Cię nie ma.",
    biome: [COLORS.nieboDol, COLORS.monsteraJasna],
  },
  szklarnia: {
    station: "Szklarnia",
    description: "Łącz rośliny na półkach szklarni i spełniaj zamówienia sowich sąsiadek.",
    biome: [COLORS.wodaJasna, COLORS.monsteraJasna],
  },
  trojki: {
    station: "Las",
    description: "Układaj trójki liści, humbaków i kózek — Sówka kibicuje Ci z gałęzi!",
    biome: [COLORS.monsteraJasna, COLORS.nieboDol],
  },
  // Sowia Farma (Analiza 8, etap F9): przytulna farma bez zegara.
  farma: {
    station: "Farma",
    description: "Siej, podlewaj i zbieraj plony, przepędzaj gołębie i sprzedawaj zbiory w Sowiogrodzie.",
    biome: [COLORS.nieboGora, COLORS.zloto],
  },
  // Sowi Pupil (Analiza 17): kózka, sówka albo humbaczek pod opieką gracza.
  pupil: {
    station: "Pokoik",
    description: "Przygarnij kózkę, sówkę albo humbaczka: karm, głaszcz, baw się i patrz, jak rośnie.",
    biome: ["#ffe3d3", "#fff4c7"],
  },
  // Sowie Fiolki (Analiza 16): nagroda za event Sowa Alchemik — karta pojawia się dopiero po jej zdobyciu.
  fiolki: {
    station: "Pracownia",
    description: "Przelewaj kolorowe eliksiry, aż każdy kolor trafi do swojej fiolki.",
    biome: ["#d8c6f2", COLORS.nieboDol],
  },
});

// Liczby po polsku („12 345”), dla kart, zakładki „Sowa” i Dziupli. Celowo bez importu `formatNumber` z
// shared/ui/hud.js (wynik ten sam): hud.js nie jest w pamięci startowej PWA (lista SHELL w sw.js).
export const formatNumber = (value) => Math.floor(Number(value) || 0).toLocaleString("pl-PL");
const DIFFICULTIES = ["chill", "arcade", "chaos"];

// Polska liczba mnoga („1 gwiazdka”, „2 gwiazdki”, „5 gwiazdek”) — jak `plural` w SowiaFarma/config.js; tu bez importu
// (moduł menu w pamięci startowej PWA).
function countText(value, forms) {
  const n = Math.abs(Math.floor(Number(value) || 0));
  const units = n % 10;
  const tens = n % 100;
  const form = n === 1 ? forms[0] : units >= 2 && units <= 4 && (tens < 12 || tens > 14) ? forms[1] : forms[2];
  return `${formatNumber(n)} ${form}`;
}

// Sowi Pupil: jedno zwierzątko — jego etap („Twój Pupil: Podlotek”), więcej — ile ich jest.
const petsText = ({ pets, stageName }) =>
  pets > 1 ? countText(pets, ["zwierzątko", "zwierzątka", "zwierzątek"]) : `Twój Pupil: ${stageName}`;

// Rekord osobisty na karcie (z profil.records — bez dodatkowego odczytu z bazy); null = jeszcze bez gry. Sam tekst, bez
// emoji (zadanie 6.12, 2026-12-21: dawniej „⭐ 30” i „🪙 12 500”) — gwiazdki i Dziupaki słowami.
export function recordText(gameId, records = {}) {
  const entry = records[gameId] || {};
  // Najlepsza wartość pola `key` z trzech trybów trudności.
  const best = (key) => Math.max(0, ...DIFFICULTIES.map((difficulty) => Number(entry[difficulty]?.[key]) || 0));
  if (gameId === "runner") return best("bestDistance") ? `Rekord: ${formatNumber(best("bestDistance"))} m` : null;
  if (gameId === "jumper") return best("bestHeight") ? `Rekord: ${formatNumber(best("bestHeight"))} m` : null;
  if (gameId === "sowa3") return best("bestScore") ? `Rekord: ${formatNumber(best("bestScore"))} pkt` : null;
  if (gameId === "ogrody") return entry.lifetimeLeaves ? `Liście: ${formatNumber(entry.lifetimeLeaves)}` : null;
  if (gameId === "szklarnia") return entry.rooms ? `Pomieszczenia: ${formatNumber(entry.rooms)}` : null;
  if (gameId === "trojki")
    return entry.level
      ? `Poziom ${formatNumber(entry.level)} · ${countText(entry.stars, ["gwiazdka", "gwiazdki", "gwiazdek"])}`
      : null;
  if (gameId === "farma")
    return entry.day
      ? `Dzień ${formatNumber(entry.day)} · ${countText(entry.money, ["Dziupak", "Dziupaki", "Dziupaków"])}`
      : null;
  if (gameId === "pupil") return entry.pets ? petsText(entry) : null;
  if (gameId === "fiolki") return entry.solved ? `Ułożone plansze: ${formatNumber(entry.solved)}` : null;
  return null;
}

// ---------- Ilustracje kart (płótno, jednostki świata jak w grach) ----------

// Podskok co `period` s: łuk paraboli o wysokości `height` przez 60% okresu, potem odpoczynek.
const hop = (time, period, height) => {
  const t = (time % period) / period;
  return t < 0.6 ? 4 * height * (t / 0.6) * (1 - t / 0.6) : 0;
};

// Biała chmurka z trzech elips (środek x, y; szerokość `width`).
function cloud(context, x, y, width) {
  context.fillStyle = "rgba(255, 255, 255, 0.95)";
  context.beginPath();
  context.ellipse(x, y, width / 2, width / 6, 0, 0, Math.PI * 2);
  context.ellipse(x - width / 5, y - width / 10, width / 5, width / 6, 0, 0, Math.PI * 2);
  context.ellipse(x + width / 6, y - width / 8, width / 4, width / 5, 0, 0, Math.PI * 2);
  context.fill();
}

// Pas ziemi od wysokości `y` w dół.
function ground(context, width, y, color) {
  context.fillStyle = color;
  context.fillRect(0, y, width, 10);
}

// Chmura Pracu (Sowia Ucieczka): szaro-fioletowa chmura z groźnymi oczami, unosi się przy lewej krawędzi.
function workCloud(context, x, y, size, time) {
  const top = y + Math.sin(time * 2) * 0.05;
  context.fillStyle = "#6d6480";
  context.beginPath();
  context.ellipse(x, top, size * 0.6, size * 0.36, 0, 0, Math.PI * 2);
  context.ellipse(x - size * 0.4, top + size * 0.06, size * 0.34, size * 0.26, 0, 0, Math.PI * 2);
  context.ellipse(x + size * 0.28, top - size * 0.16, size * 0.36, size * 0.3, 0, 0, Math.PI * 2);
  context.fill();
  for (const dx of [0.1, 0.34]) {
    context.fillStyle = COLORS.bialy;
    context.beginPath();
    context.arc(x + dx * size, top, size * 0.09, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = COLORS.kontur;
    context.beginPath();
    context.arc(x + dx * size + size * 0.03, top + size * 0.01, size * 0.045, 0, Math.PI * 2);
    context.fill();
  }
  context.strokeStyle = COLORS.kontur;
  context.lineWidth = size * 0.05;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(x + 0.02 * size, top - size * 0.16);
  context.lineTo(x + 0.18 * size, top - size * 0.1);
  context.moveTo(x + 0.26 * size, top - size * 0.1);
  context.lineTo(x + 0.42 * size, top - size * 0.16);
  context.stroke();
}

// Każda scena rysuje w jednostkach świata: szerokość w (zwykle ok. 5–6 j.), wysokość 2,3 j.
// Kafelek Sowich Trójek na karcie: tło-kształt w kolorze rodzaju (jak w grze) i obrazek ze wspólnego atlasu.
const TROJKI_TILES = Object.freeze({
  lisc: { color: COLORS.zloto, sprite: "lisc-zielony", width: 0.62 },
  zloty: { color: COLORS.niebieski, sprite: "lisc-zloty", width: 0.62 },
  humbak: { color: COLORS.policzki, sprite: "humbak", width: 0.8 },
});

// Kafelek Sowich Trójek: kształt tła (kwadrat z zaokrągleniem, koło dla złotego liścia, serce dla humbaka) z konturem i
// obrazkiem z atlasu.
function trojkiTile(context, atlas, kind, x, y, size, { scale = 1, alpha = 1 } = {}) {
  const info = TROJKI_TILES[kind];
  const r = (size / 2) * 0.86 * scale;
  context.save();
  context.globalAlpha *= Math.max(0, alpha);
  context.beginPath();
  if (kind === "zloty") context.arc(x, y, r, 0, Math.PI * 2);
  else if (kind === "humbak") {
    context.moveTo(x, y + r * 0.9);
    context.bezierCurveTo(x - r * 1.25, y, x - r * 0.75, y - r * 1.05, x, y - r * 0.45);
    context.bezierCurveTo(x + r * 0.75, y - r * 1.05, x + r * 1.25, y, x, y + r * 0.9);
  } else {
    const half = r * 0.92;
    const corner = r * 0.3;
    context.moveTo(x - half + corner, y - half);
    context.arcTo(x + half, y - half, x + half, y + half, corner);
    context.arcTo(x + half, y + half, x - half, y + half, corner);
    context.arcTo(x - half, y + half, x - half, y - half, corner);
    context.arcTo(x - half, y - half, x + half, y - half, corner);
  }
  context.closePath();
  context.fillStyle = info.color;
  context.fill();
  context.lineWidth = 0.035;
  context.strokeStyle = COLORS.kontur;
  context.stroke();
  atlas.draw(context, info.sprite, x, y, { width: size * info.width * scale });
  context.restore();
}

// Sceny ilustracji kart: identyfikator gry → rysowanie(context, atlas, czas, szerokość w jednostkach, stan animacji).
const SCENES = {
  // Sowia Ucieczka: biegnąca sowa, Chmura Pracu z lewej, liście i dymek Pracu.
  runner(context, atlas, time, w, state) {
    ground(context, w, 2.05, COLORS.monstera);
    // Sowia Ucieczka: sowa ucieka przed Chmurą Pracu.
    workCloud(context, 0.2, 1.35, 0.95, time);
    state.owl.set("bieg");
    drawOwl(context, atlas, 1.45, 2.05, { state: state.owl.state(), size: 1.05, cosmetic: state.cosmetic });
    for (let index = 0; index < 3; index += 1) {
      const x = 2.5 + index * 0.55;
      const y = 1.2 - Math.sin((index / 2) * Math.PI) * 0.45 + Math.sin(time * 3 + index) * 0.05;
      atlas.draw(context, "lisc-zielony", x, y, { width: 0.42, rotation: Math.sin(time * 2 + index) * 0.2 });
    }
    atlas.draw(context, "pracu-dymek", w - 0.9, 0.95 + Math.sin(time * 2.4) * 0.12, { width: 0.95 });
  },
  // Sowa w Chmurach: sowa podskakuje na chmurce (z cieniem), złoty liść i sterowiec Amica w tle.
  jumper(context, atlas, time, w, state) {
    atlas.draw(context, "amic-sterowiec", w - 1.3 - Math.sin(time * 0.3) * 0.2, 0.55, { width: 1.8, alpha: 0.75 });
    cloud(context, 1.2, 2.0, 1.6);
    cloud(context, w - 1.4, 1.75, 1.2);
    const height = hop(time, 1.4, 0.7);
    state.owl.set(height > 0.02 ? "skok" : "stoi");
    drawShadow(context, 1.2, 1.95, 0.7, { lift: height / 0.7 });
    drawOwl(context, atlas, 1.2, 1.95 - height, {
      state: state.owl.state(),
      size: 1.05,
      cosmetic: state.cosmetic,
      shadow: false,
    });
    atlas.draw(context, "lisc-zloty", 2.6, 0.7 + Math.sin(time * 2) * 0.08, { width: 0.45 });
  },
  // Sowie Tory: trzy tory w perspektywie, przeszkody Pracu jadą ku sowie, kózka przeskakuje między torami, humbak
  // przy horyzoncie.
  sowa3(context, atlas, time, w, state) {
    // Trzy tory w perspektywie.
    context.fillStyle = COLORS.kozaCien;
    context.beginPath();
    context.moveTo(w / 2 - 0.35, 0.35);
    context.lineTo(w / 2 + 0.35, 0.35);
    context.lineTo(w / 2 + 1.9, 2.3);
    context.lineTo(w / 2 - 1.9, 2.3);
    context.closePath();
    context.fill();
    context.strokeStyle = "rgba(255, 255, 255, 0.9)";
    context.lineWidth = 0.05;
    for (const side of [-1, 1]) {
      context.beginPath();
      context.moveTo(w / 2 + side * 0.12, 0.35);
      context.lineTo(w / 2 + side * 0.63, 2.3);
      context.stroke();
    }
    const approach = (time % 2.4) / 2.4;
    atlas.draw(context, "pracu-telefon-magda", w / 2 + approach * 0.7, 0.55 + approach * 0.9, {
      width: 0.3 + approach * 0.7,
    });
    // Lewy tor: teczka Pracu z łukiem liści nad nią (znak, że trzeba skoczyć).
    const near = ((time + 1.2) % 2.4) / 2.4;
    const scale = 0.25 + near * 0.75;
    const leftX = w / 2 - 0.34 - near * 0.48;
    const leftY = 0.55 + near * 0.9;
    atlas.draw(context, "pracu-teczka", leftX, leftY, { width: 0.45 * scale });
    for (let index = -1; index <= 1; index += 1) {
      atlas.draw(
        context,
        "lisc-zielony",
        leftX + index * 0.22 * scale,
        leftY - (0.5 - Math.abs(index) * 0.18) * scale,
        {
          width: 0.22 * scale,
        },
      );
    }
    // Meta przy horyzoncie: humbak wynurza się z basenu (finał każdej planszy).
    atlas.draw(context, "humbak", w / 2, 0.24 + Math.sin(time * 1.6) * 0.03, { width: 0.75 });
    atlas.draw(context, "amic-dystrybutor", w - 0.55, 2.1, { width: 0.9 });
    // Kózka przeskakuje łukiem z lewego toru na prawy przed sową i z powrotem.
    const leap = (time % 3) / 3;
    const across = leap < 0.5 ? leap * 2 : 2 - leap * 2;
    const height = Math.sin(Math.PI * ((leap * 2) % 1)) * 0.45;
    atlas.draw(
      context,
      height > 0.05 ? "kozka-sprezynka-skok" : "kozka-sprezynka",
      w / 2 - 0.9 + across * 1.8,
      1.75 - height,
      {
        width: 0.6,
        flipX: leap >= 0.5,
      },
    );
    state.owl.set("bieg");
    drawOwl(context, atlas, w / 2 - 0.1, 2.25, { state: state.owl.state(), size: 0.95, cosmetic: state.cosmetic });
  },
  // Sowie Ogrody: sowa, doniczka z serduszkiem, kołyszące się liście i skacząca kózka.
  ogrody(context, atlas, time, w, state) {
    ground(context, w, 2.05, COLORS.monsteraCiemna);
    state.owl.set("stoi");
    drawOwl(context, atlas, 1.0, 2.05, { state: state.owl.state(), size: 1.05, cosmetic: state.cosmetic });
    atlas.draw(context, "zycie", 2.1, 1.75, { width: 0.6 });
    for (let index = 0; index < 3; index += 1) {
      atlas.draw(context, "lisc-zielony", 2.8 + index * 0.45, 1.75 - (index % 2) * 0.25, {
        width: 0.45,
        rotation: Math.sin(time * 1.5 + index) * 0.25,
      });
    }
    const height = hop(time + 0.5, 1.6, 0.45);
    atlas.draw(context, height > 0.02 ? "kozka-podwajaczka-skok" : "kozka-podwajaczka", w - 0.8, 2.05 - height, {
      width: 0.95,
      flipX: true,
    });
  },
  // Łącz i Hoduj: łuki szklarni, sowa na zmianę stoi i się cieszy, tęczowy liść i skacząca kózka.
  szklarnia(context, atlas, time, w, state) {
    // Łuk szklarni.
    context.strokeStyle = "rgba(255, 255, 255, 0.95)";
    context.lineWidth = 0.06;
    for (let index = 0; index < 3; index += 1) {
      context.beginPath();
      context.arc(w / 2, 2.4, 1.3 + index * 0.55, Math.PI, 0);
      context.stroke();
    }
    ground(context, w, 2.05, COLORS.monstera);
    const cheer = Math.floor(time / 2.2) % 2 === 1;
    state.owl.set(cheer ? "radosc" : "stoi");
    drawOwl(context, atlas, w / 2, 2.05, { state: state.owl.state(), size: 1.05, cosmetic: state.cosmetic });
    atlas.draw(context, "lisc-teczowy", w / 2 - 1.5, 1.2 + Math.sin(time * 2) * 0.08, { width: 0.5 });
    const height = hop(time, 1.2, 0.5);
    atlas.draw(context, height > 0.02 ? "kozka-sprezynka-skok" : "kozka-sprezynka", w / 2 + 1.6, 2.05 - height, {
      width: 0.95,
    });
  },
};

// Sowie Trójki: plansza 3 × 3, środkowa kolumna to trójka Liści Monstery — pęka, z góry spadają nowe kafelki,
// a Sówka podskakuje z radości (cykl 2,4 s).
SCENES.trojki = function trojki(context, atlas, time, w, state) {
  ground(context, w, 2.05, COLORS.monstera);
  const cycle = time % 2.4;
  const pop = cycle > 1.6 && cycle < 2.0 ? (cycle - 1.6) / 0.4 : 0;
  const fall = cycle >= 2.0 ? Math.min(1, (cycle - 2.0) / 0.35) : 1;
  const cheering = pop > 0 || cycle >= 2.0;
  state.owl.set(cheering ? "radosc" : "stoi");
  const lift = cheering ? Math.abs(Math.sin((cycle - 1.6) * Math.PI * 2.5)) * 0.22 : 0;
  drawOwl(context, atlas, 0.95, 2.05 - lift, { state: state.owl.state(), size: 1.0, cosmetic: state.cosmetic });
  const size = 0.5;
  const step = 0.56;
  const x0 = Math.max(1.95, w / 2 - 0.35);
  const y0 = 0.42;
  const rows = [
    ["zloty", "lisc", "humbak"],
    ["humbak", "lisc", "zloty"],
    ["zloty", "lisc", "humbak"],
  ];
  context.save();
  context.beginPath();
  context.rect(x0 - size, y0 - size / 2 - 0.02, step * 3 + size, step * 3 + 0.04);
  context.clip();
  rows.forEach((row, rowIndex) => {
    row.forEach((kind, col) => {
      const x = x0 + col * step;
      let y = y0 + rowIndex * step;
      let scale = 1;
      let alpha = 1;
      if (col === 1 && pop > 0) {
        scale = 1 + pop * 0.35;
        alpha = 1 - pop;
      } else if (col === 1 && fall < 1) {
        const eased = 1 - (1 - fall) * (1 - fall);
        y -= (1 - eased) * step * 3;
      }
      trojkiTile(context, atlas, kind, x, y, size, { scale, alpha });
    });
  });
  context.restore();
};

// Sowia Farma: trzy grządki, na których rzodkiewki rosną w cyklu 4 s (kiełek → liście → czerwona bulwa), czerwona
// stodoła po prawej, gołąb przelatuje górą; Sówka cieszy się, gdy plony są gotowe.
function farmBed(context, x, y, width) {
  context.fillStyle = "#8a5a3b";
  context.beginPath();
  context.ellipse(x, y, width / 2, 0.13, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = COLORS.kontur;
  context.lineWidth = 0.035;
  context.stroke();
  context.strokeStyle = "rgba(59, 47, 74, 0.35)";
  context.lineWidth = 0.025;
  context.beginPath();
  context.moveTo(x - width * 0.32, y - 0.02);
  context.lineTo(x + width * 0.32, y - 0.02);
  context.stroke();
}

// Rzodkiewka na grządce w fazie `growth` 0–1 (kiełek → liście → bulwa).
function radish(context, x, y, growth) {
  const leaf = 0.08 + growth * 0.2;
  context.fillStyle = COLORS.monsteraCiemna;
  context.strokeStyle = COLORS.kontur;
  context.lineWidth = 0.025;
  for (const side of [-1, 1]) {
    context.beginPath();
    context.ellipse(x + side * leaf * 0.45, y - leaf * 0.75, leaf * 0.3, leaf * 0.62, side * 0.5, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  if (growth > 0.66) {
    const r = 0.07 + (growth - 0.66) * 0.18;
    context.fillStyle = COLORS.pracu;
    context.beginPath();
    context.arc(x, y - r * 0.3, r, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
}

// Czerwona stodoła z białymi belkami (prawy dolny róg w x, y).
function barn(context, x, y) {
  context.fillStyle = COLORS.amicCzerwony;
  context.strokeStyle = COLORS.kontur;
  context.lineWidth = 0.04;
  context.beginPath();
  context.moveTo(x - 0.55, y);
  context.lineTo(x - 0.55, y - 0.75);
  context.lineTo(x, y - 1.2);
  context.lineTo(x + 0.55, y - 0.75);
  context.lineTo(x + 0.55, y);
  context.closePath();
  context.fill();
  context.stroke();
  context.fillStyle = COLORS.koza;
  context.fillRect(x - 0.2, y - 0.55, 0.4, 0.55);
  context.strokeRect(x - 0.2, y - 0.55, 0.4, 0.55);
  context.beginPath();
  context.moveTo(x - 0.2, y - 0.55);
  context.lineTo(x + 0.2, y);
  context.moveTo(x + 0.2, y - 0.55);
  context.lineTo(x - 0.2, y);
  context.stroke();
}

// Szary gołąb z machającymi skrzydłami.
function pigeon(context, x, y, time) {
  const flap = Math.sin(time * 14) * 0.08;
  context.fillStyle = COLORS.szary;
  context.strokeStyle = COLORS.kontur;
  context.lineWidth = 0.03;
  context.beginPath();
  context.ellipse(x, y, 0.16, 0.09, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.beginPath();
  context.moveTo(x - 0.04, y - 0.02);
  context.quadraticCurveTo(x - 0.1, y - 0.2 - flap, x + 0.08, y - 0.04);
  context.fill();
  context.stroke();
  context.fillStyle = COLORS.dziobek;
  context.beginPath();
  context.moveTo(x - 0.16, y - 0.02);
  context.lineTo(x - 0.24, y + 0.01);
  context.lineTo(x - 0.16, y + 0.03);
  context.fill();
}

SCENES.farma = function farma(context, atlas, time, w, state) {
  ground(context, w, 2.05, COLORS.monstera);
  barn(context, w - 0.75, 2.05);
  const growth = Math.min(1, (time % 4) / 3);
  const ripe = growth >= 1;
  for (let index = 0; index < 3; index += 1) {
    const x = 2.05 + index * 0.62;
    farmBed(context, x, 1.98, 0.5);
    radish(context, x, 1.96, growth);
  }
  // Gołąb przelatuje nad polem (od prawej do lewej co 6 s).
  const flight = (time % 6) / 6;
  if (flight < 0.5) pigeon(context, w + 0.3 - flight * 2 * (w + 0.6), 0.55 + Math.sin(flight * 12) * 0.06, time);
  state.owl.set(ripe ? "radosc" : "stoi");
  drawOwl(context, atlas, 0.95, 2.05 - (ripe ? hop(time, 0.5, 0.12) : 0), {
    state: state.owl.state(),
    size: 1.0,
    cosmetic: state.cosmetic,
  });
};

// Sowie Fiolki: fiolka z porcjami eliksiru od dna (`[kolor, ile z porcji]`), dno w (x, y); `tilt` — obrót wokół wylotu.
const VIAL = Object.freeze({ width: 0.46, height: 1.2, portion: 0.33 });
function vial(context, x, y, portions, { tilt = 0, cork = 0 } = {}) {
  const { width, height, portion } = VIAL;
  const r = width / 2;
  const glass = () => {
    context.beginPath();
    context.moveTo(-r, 0);
    context.lineTo(-r, height - r);
    context.arc(0, height - r, r, Math.PI, 0, true);
    context.lineTo(r, 0);
    context.closePath();
  };
  context.save();
  context.translate(x, y - height);
  context.rotate(tilt);
  context.lineJoin = "round";
  context.lineCap = "round";
  glass();
  context.fillStyle = "rgba(255, 255, 255, 0.8)";
  context.fill();
  context.save();
  context.clip();
  let bottom = height;
  for (const [color, amount] of portions) {
    context.fillStyle = color;
    context.fillRect(-r, bottom - portion * amount, width, portion * amount + 0.01);
    bottom -= portion * amount;
  }
  context.restore();
  glass();
  context.strokeStyle = COLORS.kontur;
  context.lineWidth = 0.045;
  context.stroke();
  context.strokeStyle = "rgba(255, 255, 255, 0.9)";
  context.lineWidth = 0.05;
  context.beginPath();
  context.moveTo(-r * 0.5, 0.2);
  context.lineTo(-r * 0.5, height * 0.62);
  context.stroke();
  if (cork > 0) {
    context.globalAlpha *= cork;
    context.fillStyle = COLORS.rogi;
    context.strokeStyle = COLORS.kontur;
    context.lineWidth = 0.04;
    context.beginPath();
    context.rect(-r * 0.68, -0.17 - (1 - cork) * 0.25, r * 1.36, 0.2);
    context.fill();
    context.stroke();
    context.globalAlpha /= cork;
  }
  context.fillStyle = COLORS.wodaJasna;
  context.strokeStyle = COLORS.kontur;
  context.lineWidth = 0.04;
  context.beginPath();
  context.rect(-r - 0.05, -0.04, width + 0.1, 0.1);
  context.fill();
  context.stroke();
  context.restore();
}

// Pracownia: lewa fiolka unosi się i przelewa złotą porcję do środkowej, ta się zapełnia i dostaje korek, a Sówka
// podskakuje z radości (cykl 4 s).
SCENES.fiolki = function fiolki(context, atlas, time, w, state) {
  ground(context, w, 2.05, COLORS.rogi);
  const cycle = time % 4;
  const ease = (from, to) => {
    const t = Math.min(1, Math.max(0, (cycle - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };
  const lift = ease(0.4, 1) - ease(2, 2.5);
  const poured = ease(1, 1.9);
  const cork = ease(2.1, 2.4);
  const step = 0.72;
  const x0 = Math.max(2.05, w / 2 - 0.15);
  const y = 2;
  const { height, portion } = VIAL;
  const target = [x0 + step, y];
  vial(context, target[0], target[1], [[COLORS.zloto, 2 + poured]], { cork });
  vial(context, x0 + step * 2, y, [
    [COLORS.policzki, 2],
    [COLORS.niebieski, 1],
  ]);
  // Strumień wpada do środkowej fiolki, dopóki porcja się przelewa.
  if (poured > 0 && poured < 1) {
    context.strokeStyle = COLORS.zloto;
    context.lineWidth = 0.09;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(target[0], y - height - 0.12);
    context.lineTo(target[0], y - portion * (2 + poured));
    context.stroke();
  }
  // Przelewana fiolka: nad środkową, przechylona w prawo (obrót wokół wylotu).
  vial(
    context,
    x0 + (step - 0.12) * lift,
    y - 0.22 * lift,
    [
      [COLORS.niebieski, 2],
      [COLORS.zloto, 1 - poured],
    ],
    { tilt: 1.75 * lift },
  );
  const cheering = cycle > 2.3;
  state.owl.set(cheering ? "radosc" : "stoi");
  drawOwl(context, atlas, 0.95, 2.05 - (cheering ? hop(cycle - 2.3, 0.6, 0.14) : 0), {
    state: state.owl.state(),
    size: 1.0,
    cosmetic: state.cosmetic,
  });
};

// Pokoik: trzy koszyki z Maluszkami (Kózka, Sówka, Humbaczek) — co 1,2 s podskakuje następny i lecą nad nim serduszka;
// Sówka się cieszy.
SCENES.pupil = function pupil(context, atlas, time, w, state) {
  ground(context, w, 1.86, COLORS.rogi);
  const first = w < 4.2 ? 1.72 : 2.2;
  const step = Math.min(1.16, (w - first - 0.55) / 2);
  const cheering = Math.floor(time / 1.2) % 3;
  ["pupil-koza", "pupil-sowa", "pupil-humbak"].forEach((sprite, index) => {
    const x = first + step * index;
    const lift = index === cheering ? hop(time, 1.2, 0.14) : 0;
    atlas.draw(context, sprite, x, 2.12 - lift, { width: 1.28 });
    if (index !== cheering) return;
    const t = (time % 1.2) / 1.2;
    context.save();
    context.globalAlpha *= 1 - t;
    context.fillStyle = COLORS.policzki;
    context.translate(x + 0.34, 1.12 - t * 0.5);
    context.beginPath();
    context.moveTo(0, 0.13);
    context.bezierCurveTo(-0.24, -0.04, -0.12, -0.2, 0, -0.08);
    context.bezierCurveTo(0.12, -0.2, 0.24, -0.04, 0, 0.13);
    context.fill();
    context.restore();
  });
  state.owl.set("radosc");
  drawOwl(context, atlas, w < 4.2 ? 0.66 : 0.95, 2.05, {
    state: state.owl.state(),
    size: 1.0,
    cosmetic: state.cosmetic,
  });
};

// Rysuje ilustrację karty gry `gameId`: płótno skalowane tak, by wysokość miała 2,3 jednostki świata.
export function drawCardArt(context, atlas, gameId, time, cssWidth, cssHeight, state) {
  const unit = cssHeight / 2.3;
  context.save();
  context.scale(unit, unit);
  SCENES[gameId]?.(context, atlas, time, cssWidth / unit, state);
  context.restore();
}

// ---------- Karty ----------

// `include(game)` — które gry pokazać: wersja demo pomija gry z `demo: false` w rejestrze (np. Sowią Farmę), a Dziupla
// i menu gry do zdobycia, których gracz jeszcze nie ma. `odkryj()` sprawdza to jeszcze raz (np. po wczytaniu profilu albo
// po finale eventu), dokłada nowe karty na ich miejsce z rejestru i zwraca je.
export function renderGameCards({ root, platform, onGuide, include = () => true }) {
  root.replaceChildren();
  const cards = [];

  function createCard(game) {
    const position = platform.GAME_REGISTRY.indexOf(game);
    const info = MENU_GAMES[game.id] || { station: "", description: "", biome: [COLORS.nieboGora, COLORS.nieboDol] };
    const card = document.createElement("article");
    card.className = "game-card";
    card.dataset.game = game.id;
    card.setAttribute("aria-labelledby", `game-${game.id}-title`);
    card.style.setProperty("--biom-gora", info.biome[0]);
    card.style.setProperty("--biom-dol", info.biome[1]);
    card.innerHTML = `
      <div class="game-card-art">
        <canvas aria-hidden="true"></canvas>
        <span class="game-card-station">${position + 1}. ${info.station}</span>
        ${game.rebuilt ? '<span class="game-card-new">Nowe!</span>' : ""}
      </div>
      <div class="game-card-body">
        <h3 id="game-${game.id}-title">${game.name}</h3>
        <p class="game-card-desc">${info.description}</p>
        <p class="game-card-record is-loading" data-record>…</p>
        <div class="game-card-actions">
          <a class="menu-button is-primary" href="${game.path}" data-play="${game.id}">${ICONS.play}<span>Graj</span></a>
          <button type="button" class="menu-button" data-guide="${game.id}" aria-label="Jak grać w ${game.name}?">Jak grać?</button>
          ${game.preview ? `<a class="menu-button is-preview" href="${game.preview.path}" data-preview="${game.id}">${ICONS.play}<span>Wypróbuj nową wersję: ${game.preview.name}</span></a>` : ""}
        </div>
      </div>`;
    card.querySelector("[data-guide]").addEventListener("click", (event) => onGuide(game.id, event.currentTarget));
    const entry = { game, card, canvas: card.querySelector("canvas"), visible: true };
    const next = cards.findIndex((item) => platform.GAME_REGISTRY.indexOf(item.game) > position);
    if (next < 0) {
      root.appendChild(card);
      cards.push(entry);
    } else {
      cards[next].card.before(card);
      cards.splice(next, 0, entry);
    }
    return entry;
  }

  const odkryj = () =>
    platform.GAME_REGISTRY.filter((game) => include(game) && !cards.some((item) => item.game === game)).map(createCard);
  odkryj();

  const line = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  line.setAttribute("class", "menu-path-line");
  line.setAttribute("aria-hidden", "true");
  line.innerHTML = "<path></path>";
  root.prepend(line);

  // Kręta ścieżka: krzywa przez środki kart, na przemian bliżej lewej i prawej krawędzi.
  function layoutPath() {
    const box = root.getBoundingClientRect();
    if (!box.width) return;
    line.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    const points = cards.map(({ card }, index) => {
      const rect = card.getBoundingClientRect();
      return [index % 2 ? box.width * 0.72 : box.width * 0.28, rect.top - box.top + rect.height / 2];
    });
    let d = `M ${box.width / 2} 0`;
    let previous = [box.width / 2, 0];
    for (const point of points) {
      const middle = (previous[1] + point[1]) / 2;
      d += ` C ${previous[0]} ${middle}, ${point[0]} ${middle}, ${point[0]} ${point[1]}`;
      previous = point;
    }
    d += ` C ${previous[0]} ${previous[1] + 40}, ${box.width / 2} ${box.height - 20}, ${box.width / 2} ${box.height}`;
    line.querySelector("path").setAttribute("d", d);
  }

  // Wpisuje rekordy osobiste na karty (do czasu wczytania profilu — szary pasek „ładowania”).
  function updateRecords(records, ready) {
    for (const { game, card } of cards) {
      const node = card.querySelector("[data-record]");
      node.classList.toggle("is-loading", !ready);
      if (!ready) continue;
      const text = recordText(game.id, records);
      node.innerHTML = text
        ? `${ICONS.star}<span>${text}</span>`
        : "<span>Jeszcze bez rekordu — zagraj pierwszy raz!</span>";
    }
  }

  return { cards, layoutPath, updateRecords, odkryj };
}

// Stan animacji ilustracji (osobna sowa na każdą kartę, żeby mrugały niezależnie).
export function createArtState(random = Math.random) {
  return { owl: createOwlAnimator({ random }), cosmetic: "none" };
}
