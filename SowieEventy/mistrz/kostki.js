// Event „Krytyczne Hu-hu” — kostki na srebrnej tacy Kozy Kamerdyner: rysunki, turlanie z odbijaniem i liźnięcie. Wynik jest
// znany przed rzutem (zasady.js), a taca tylko pokazuje, jak kostki do niego dochodzą. Bez animacji (ustawienie telefonu albo
// Sowich Gier) kostki od razu leżą. „Ekran” to Sów-Boy z gry „Wypad 2½”: zamiast kostek kręci się liczba od 1 do 100.
import { glowaKozy } from "../silnik/kamerdyner.js";
import { JEZOR_LIZE, oczyLizace } from "./koza.js";
import { k6, k10, k20 } from "./rzeczy.js";

export const spokojnie = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) ||
  document.documentElement.classList.contains("sowie-reduced-effects");

const KOLORY = Object.freeze({
  fiolet: ["#7a5bd0", "#b9a4f2"],
  koral: ["#e8604a", "#ffb3a3"],
  morska: ["#3a9d8f", "#9fe3d6"],
  roz: ["#ff9fb2", "#ffd9e1"],
  blekit: ["#4f9bd9", "#bfe0ff"],
  bialy: ["#ffffff", "#ffffff"],
  czerwony: ["#e8465a", "#ff8d9b"],
  zloto: ["#f0b429", "#ffe08a"],
  glebina: ["#2f7f8f", "#a6e0dc"],
  mul: ["#7fa653", "#d6ebb0"],
  noc: ["#5b4a8a", "#cdbff2"],
  barszcz: ["#c22f55", "#ffb3c4"],
});
// Kostki k10 w tych kolorach to dziesiątki („70”), a w tych — zwykłe liczby od 1 do 10; pozostałe pokazują jedności (0–9).
const DZIESIATKI = new Set(["roz", "glebina", "mul"]);
const OD_JEDEN = new Set(["noc", "barszcz"]);

/** Rysunek kostki (64 × 64) z wartością; `w` = 0 — kostka jeszcze nierzucona. */
export function rysunekKostki({ rodzaj, kolor }, w) {
  const [ciemny, jasny] = KOLORY[kolor] || KOLORY.fiolet;
  if (rodzaj === "k6")
    return k6(32, 32, 24, ciemny, Math.min(6, Math.max(1, w || 1)), 0, kolor === "czerwony" ? "#ffffff" : undefined);
  // Dziesiątki mają dwie cyfry („70”), jedności jedną.
  if (rodzaj === "k10")
    return k10(
      32,
      32,
      28,
      ciemny,
      jasny,
      DZIESIATKI.has(kolor) ? `${w}0` : OD_JEDEN.has(kolor) ? `${w || 10}` : `${w}`,
    );
  return k20(32, 32, 28, ciemny, jasny, w || "?");
}

const SCIANKI = { k6: 6, k10: 10, k20: 20 };
const losowaScianka = ({ rodzaj, kolor }) => {
  const wartosc = 1 + Math.floor(Math.random() * SCIANKI[rodzaj]);
  return rodzaj === "k10" && !OD_JEDEN.has(kolor) ? wartosc - 1 : wartosc;
};
const srodek = (kostka, w) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${rysunekKostki(kostka, w)}</svg>`;

// Wielkość kostki (px) zależnie od rodzaju, liczby kostek i szerokości tacy.
function bok(rodzaj, ile, szerokosc) {
  if (rodzaj === "k6") return Math.round(Math.max(32, Math.min(46, szerokosc / (ile > 10 ? 8.6 : 7.4))));
  // Garść k10 (Sowampir): pięć w rzędzie.
  if (ile > 3) return Math.round(Math.min(60, szerokosc / 5.6));
  return Math.round(ile === 1 ? Math.min(104, szerokosc / 3) : Math.min(84, szerokosc / 3.8));
}

/**
 * createTaca(miejsce, { sound, stukniecie(index), rzut(impuls) }) — `stukniecie` po dotknięciu kostki, `rzut` po pstryknięciu
 * palcem po tacy ({ x, y } — kierunek i siła). → { ustaw(kostki), wyloz(kostki), rzuc(ktore, kostki, impuls),
 * odswiez(kostki), poliz(ktore), destroy() }; `rzuc` i `poliz` zwracają obietnicę końca ruchu.
 */
export function createTaca(miejsce, { sound = () => {}, stukniecie = () => {}, rzut = () => {} }) {
  miejsce.innerHTML = `<div class="se-taca" data-taca><div class="se-taca-kostki"></div><div class="se-lizawka" aria-hidden="true" hidden></div></div>`;
  const taca = miejsce.querySelector(".se-taca");
  const pole = miejsce.querySelector(".se-taca-kostki");
  const lizawka = miejsce.querySelector(".se-lizawka");
  let ciala = [];
  let klatka = 0;
  let zamknieta = false;
  const zegary = new Set();
  const czekaj = (ms) =>
    new Promise((resolve) => {
      const zegar = setTimeout(() => {
        zegary.delete(zegar);
        resolve();
      }, ms);
      zegary.add(zegar);
    });

  const wymiary = () => ({ w: pole.clientWidth || 280, h: pole.clientHeight || 160 });
  const ulozone = (cialo) => {
    cialo.node.style.transform = `translate(${(cialo.x - cialo.r).toFixed(1)}px, ${(cialo.y - cialo.r).toFixed(1)}px) rotate(${cialo.kat.toFixed(1)}deg)`;
  };
  const twarz = (cialo, w) => {
    cialo.twarz = w;
    cialo.obraz.innerHTML = srodek(cialo.kostka, w);
  };

  // Opis kostki dla czytnika ekranu.
  const opis = ({ rodzaj, kolor, wartosc, dobra }) =>
    `${rodzaj}${rodzaj !== "k10" ? "" : DZIESIATKI.has(kolor) ? ", dziesiątki" : kolor === "barszcz" ? ", głodna" : OD_JEDEN.has(kolor) ? "" : ", jedności"}: ${wartosc}${dobra ? ", dobra" : ""}`;

  function odswiez(kostki) {
    kostki.forEach((kostka, index) => {
      const cialo = ciala[index];
      if (!cialo) return;
      cialo.kostka = kostka;
      if (kostka.rodzaj === "ekran") {
        pokazEkran(cialo, kostka.wartosc, kostka.dobra);
        return;
      }
      if (cialo.twarz !== kostka.wartosc && cialo.rzucona) twarz(cialo, kostka.wartosc);
      cialo.node.classList.toggle("is-dobra", cialo.rzucona && kostka.dobra);
      cialo.node.classList.toggle("is-zla", cialo.rzucona && !kostka.dobra);
      cialo.node.classList.toggle("is-polizana", kostka.polizana);
      cialo.node.classList.toggle("is-odlozona", Boolean(kostka.odlozona));
      if (cialo.rzucona) cialo.node.setAttribute("aria-label", opis(kostka));
    });
  }

  // Sów-Boy: liczba, pasek procentów i kreska tam, gdzie wypadło.
  function pokazEkran(cialo, w, dobra) {
    const { liczba, kreska, znak } = cialo;
    liczba.textContent = w ? String(w).padStart(2, "0") : "--";
    kreska.style.left = `${w || 0}%`;
    kreska.hidden = !w;
    cialo.node.classList.toggle("is-dobra", Boolean(w) && dobra);
    cialo.node.classList.toggle("is-zla", Boolean(w) && !dobra);
    znak.textContent = w ? (dobra ? "TRAFIENIE" : "PUDŁO") : "C.E.L.U.J.";
  }

  /** Nowe kostki czekają na dole tacy. `prog` — szansa na pasku Sów-Boya. */
  function ustaw(kostki, prog = 0) {
    cancelAnimationFrame(klatka);
    pole.replaceChildren();
    taca.dataset.taca = kostki[0].rodzaj;
    if (kostki[0].rodzaj === "ekran") {
      const node = document.createElement("div");
      node.className = "se-sowboy";
      node.innerHTML = `<p class="se-sowboy-znak"></p><p class="se-sowboy-liczba" data-sowboy></p><div class="se-sowboy-pasek"><i style="width:${prog}%"></i><b hidden></b></div><p class="se-sowboy-opis">trafia od 1 do ${prog}</p>`;
      pole.append(node);
      const cialo = {
        node,
        kostka: kostki[0],
        znak: node.querySelector(".se-sowboy-znak"),
        liczba: node.querySelector(".se-sowboy-liczba"),
        kreska: node.querySelector("b"),
      };
      ciala = [cialo];
      pokazEkran(cialo, 0, false);
      return;
    }
    const { w, h } = wymiary();
    // Kostka barda (`odlozona`) nie zajmuje miejsca w rzędzie, dopóki nie wejdzie do gry.
    const leza = kostki.filter((kostka) => !kostka.odlozona).length;
    ciala = kostki.map((kostka, index) => {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "se-kostka";
      node.dataset.kostka = String(index);
      node.setAttribute("aria-label", `${kostka.rodzaj}, czeka na rzut`);
      const rozmiar = bok(kostka.rodzaj, leza, w);
      node.style.width = `${rozmiar}px`;
      node.style.height = `${rozmiar}px`;
      const obraz = document.createElement("span");
      node.append(obraz);
      node.addEventListener("click", () => stukniecie(index));
      pole.append(node);
      const wRzedzie = Math.max(1, Math.floor(w / (rozmiar * 1.05)));
      const rzedy = Math.ceil(leza / wRzedzie);
      const rzad = Math.floor(index / wRzedzie);
      const wTymRzedzie = Math.max(1, Math.min(wRzedzie, leza - rzad * wRzedzie));
      const cialo = {
        node,
        obraz,
        kostka,
        r: rozmiar / 2,
        x: w / 2 + ((index % wRzedzie) - (wTymRzedzie - 1) / 2) * rozmiar * 1.05,
        y: h - rozmiar * (0.55 + (rzedy - 1 - rzad) * 1.02),
        vx: 0,
        vy: 0,
        kat: ((index * 37) % 24) - 12,
        rzucona: false,
      };
      twarz(cialo, kostka.rodzaj === "k6" ? 1 + (index % 6) : kostka.rodzaj === "k10" ? 0 : 0);
      if (kostka.odlozona) Object.assign(cialo, { x: w / 2, y: cialo.r });
      node.classList.toggle("is-odlozona", Boolean(kostka.odlozona));
      ulozone(cialo);
      return cialo;
    });
  }

  /** Kostki, które dopiero wchodzą do gry (k6 barda), pojawiają się na tacy; pozostałe zostają, jak leżały. */
  function wyloz(kostki) {
    kostki.forEach((kostka, index) => ciala[index]?.node.classList.toggle("is-odlozona", Boolean(kostka.odlozona)));
  }

  // Liczba na Sów-Boyu kręci się coraz wolniej.
  async function krecEkranem(cialo, kostka) {
    if (!spokojnie())
      for (let krok = 0; krok < 13 && !zamknieta; krok += 1) {
        cialo.liczba.textContent = String(1 + Math.floor(Math.random() * 99)).padStart(2, "0");
        sound("klik", { volume: 0.25 });
        await czekaj(35 + krok * 9);
      }
    pokazEkran(cialo, kostka.wartosc, kostka.dobra);
  }

  /** Rzut kostkami `ktore`; reszta leży i może zostać trącona. → obietnica: wszystkie leżą. */
  function rzuc(ktore, kostki, impuls = null) {
    if (kostki[0].rodzaj === "ekran") return krecEkranem(ciala[0], kostki[0]);
    const { w, h } = wymiary();
    const ruszone = ktore.map((index) => ciala[index]);
    const wGrze = ciala.filter((cialo) => !cialo.kostka.odlozona);
    const cel = (cialo) => kostki[ciala.indexOf(cialo)].wartosc;
    for (const cialo of ruszone) cialo.rzucona = true;
    if (spokojnie()) {
      for (const cialo of ruszone) {
        cialo.kat = 0;
        twarz(cialo, cel(cialo));
        ulozone(cialo);
      }
      return Promise.resolve();
    }
    const dlugosc = Math.hypot(impuls?.x || 0, impuls?.y || 0);
    const kierunek = dlugosc > 0.05 ? Math.atan2(impuls.y, impuls.x) : -Math.PI / 2;
    const sila = Math.min(1500, Math.max(760, dlugosc * 900));
    for (const cialo of ruszone) {
      const kat = kierunek + (Math.random() - 0.5) * 1.5;
      const v = sila * (0.75 + Math.random() * 0.5);
      Object.assign(cialo, { vx: Math.cos(kat) * v, vy: Math.sin(kat) * v, droga: 0, stoi: false });
      cialo.node.classList.remove("is-dobra", "is-zla");
    }
    return new Promise((resolve) => {
      let ostatni = 0;
      let czas = 0;
      let stuk = 0;
      const odbicie = () => {
        if (czas - stuk < 0.09) return;
        stuk = czas;
        sound("klik", { volume: 0.4 });
      };
      function krok(teraz) {
        const dt = Math.min(0.032, Math.max(0, (teraz - (ostatni || teraz)) / 1000));
        ostatni = teraz;
        czas += dt;
        const tarcie = Math.exp(-dt * (1.5 + czas * 1.4));
        for (const cialo of wGrze) {
          if (!cialo.vx && !cialo.vy) continue;
          cialo.x += cialo.vx * dt;
          cialo.y += cialo.vy * dt;
          cialo.vx *= tarcie;
          cialo.vy *= tarcie;
          const predkosc = Math.hypot(cialo.vx, cialo.vy);
          if (cialo.x < cialo.r || cialo.x > w - cialo.r) {
            cialo.x = Math.min(w - cialo.r, Math.max(cialo.r, cialo.x));
            cialo.vx *= -0.82;
            odbicie();
          }
          if (cialo.y < cialo.r || cialo.y > h - cialo.r) {
            cialo.y = Math.min(h - cialo.r, Math.max(cialo.r, cialo.y));
            cialo.vy *= -0.82;
            odbicie();
          }
          if (ruszone.includes(cialo)) {
            cialo.kat += predkosc * dt * 1.1;
            cialo.droga += predkosc * dt;
            if (cialo.droga > 34) {
              cialo.droga = 0;
              twarz(cialo, losowaScianka(cialo.kostka));
            }
          }
          if (predkosc < 16) Object.assign(cialo, { vx: 0, vy: 0 });
        }
        for (let a = 0; a < wGrze.length; a += 1)
          for (let b = a + 1; b < wGrze.length; b += 1) zderz(wGrze[a], wGrze[b], odbicie, w, h);
        for (const cialo of wGrze) ulozone(cialo);
        const koniec = czas > 2.6 || wGrze.every((cialo) => !cialo.vx && !cialo.vy);
        if (!koniec && !zamknieta) {
          klatka = requestAnimationFrame(krok);
          return;
        }
        // Kostki leżą: każda prostuje się i pokazuje wynik.
        for (const cialo of wGrze) Object.assign(cialo, { vx: 0, vy: 0 });
        for (const cialo of ruszone) {
          cialo.kat = Math.round((Math.random() - 0.5) * 16);
          twarz(cialo, cel(cialo));
          ulozone(cialo);
        }
        sound("kamien", { volume: 0.35 });
        resolve();
      }
      klatka = requestAnimationFrame(krok);
    });
  }

  // Kostki się nie nakładają: rozsuwają się i oddają część prędkości.
  function zderz(a, b, odbicie, w, h) {
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const razem = (a.r + b.r) * 0.96;
    const dystans = Math.hypot(dx, dy) || 0.01;
    if (dystans >= razem) return;
    const [nx, ny] = [dx / dystans, dy / dystans];
    const pchniecie = (razem - dystans) / 2;
    for (const [cialo, znak] of [
      [a, -1],
      [b, 1],
    ]) {
      cialo.x = Math.min(w - cialo.r, Math.max(cialo.r, cialo.x + nx * pchniecie * znak));
      cialo.y = Math.min(h - cialo.r, Math.max(cialo.r, cialo.y + ny * pchniecie * znak));
    }
    const wzgledna = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (wzgledna >= 0) return;
    const przekaz = wzgledna * 0.9;
    a.vx += przekaz * nx;
    a.vy += przekaz * ny;
    b.vx -= przekaz * nx;
    b.vy -= przekaz * ny;
    odbicie();
  }

  /** Koza Kamerdyner pochyla się nad tacą i liże kostki `ktore` (kilka naraz — przejeżdża językiem po całej tacy). */
  async function poliz(ktore) {
    sound("siorb");
    if (spokojnie()) return;
    const { w } = wymiary();
    const cialo = ciala[ktore[0]];
    const hurtem = ktore.length > 1;
    const cel = cialo.r ? { x: cialo.x, y: cialo.y } : { x: w / 2, y: pole.clientHeight / 2 };
    lizawka.hidden = false;
    lizawka.className = `se-lizawka${hurtem ? " is-hurtem" : ""}`;
    lizawka.innerHTML = `<svg viewBox="0 0 128 124" focusable="false">${glowaKozy(oczyLizace, "")}<g class="se-jezor">${JEZOR_LIZE}</g></svg>`;
    lizawka.style.left = `${hurtem ? 0 : cel.x}px`;
    lizawka.style.top = `${hurtem ? pole.clientHeight * 0.5 : cel.y}px`;
    lizawka.style.setProperty("--se-przejazd", `${w}px`);
    await czekaj(hurtem ? 1300 : 1100);
    lizawka.hidden = true;
  }

  // Pstryknięcie palcem: kierunek i siła rzutu.
  let start = null;
  function dotyk(event) {
    if (event.type === "pointerdown") {
      start = { x: event.clientX, y: event.clientY, czas: event.timeStamp };
      return;
    }
    if (!start) return;
    const [dx, dy] = [event.clientX - start.x, event.clientY - start.y];
    const ms = Math.max(30, event.timeStamp - start.czas);
    start = null;
    if (event.type === "pointerup" && Math.hypot(dx, dy) > 24) rzut({ x: dx / ms, y: dy / ms });
  }
  taca.addEventListener("pointerdown", dotyk);
  window.addEventListener("pointerup", dotyk);
  window.addEventListener("pointercancel", dotyk);

  return Object.freeze({
    ustaw,
    wyloz,
    rzuc,
    odswiez,
    poliz,
    destroy() {
      zamknieta = true;
      cancelAnimationFrame(klatka);
      for (const zegar of zegary) clearTimeout(zegar);
      window.removeEventListener("pointerup", dotyk);
      window.removeEventListener("pointercancel", dotyk);
    },
  });
}
