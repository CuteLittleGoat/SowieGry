// Event „Ostatnia czysta skarpetka” — wanna na kółkach (Analiza 20): okno prania w Sowiej Farmie. Za jedną kostkę mydła gracz
// trze palcem plamy, a spod błota wychodzi ubranie. Otwiera je `pokazZbiory` (silnik/zbiory.js) po stuknięciu wanny w
// Sowiogrodzie. Postęp zapisuje `tropy.wypierz()`; przerwane szorowanie nie zużywa mydła.
import { UBRANIA } from "./ubrania.js";

const K = "#3b2f4a";
// Obszar szorowania: ubranie 120 × 110 wstawione w scenę 240 × 200 (punkt lewy górny i skala).
const POLE = Object.freeze({ x: 48, y: 6, skala: 1.2 });
/** Plamy na ubraniu (siatka 120 × 110): środek i promień. Razem zakrywają całe ubranie. */
export const PLAMY = Object.freeze(
  [
    [36, 26, 21],
    [80, 24, 21],
    [28, 62, 21],
    [62, 54, 22],
    [94, 62, 20],
    [42, 90, 20],
    [80, 90, 21],
  ].map(([x, y, r]) => Object.freeze({ x, y, r })),
);
// Ile drogi palca (w jednostkach siatki) czyści jedną plamę i ile zdejmuje jedno „Szoruj”.
export const DROGA = 90;
const PORCJA = 1 / 2;

/**
 * Szorowanie jednego ubrania: `brud` każdej plamy od 1 do 0. `trzyj(od, do)` — ruch palca w siatce ubrania; `porcja()` —
 * przycisk „Szoruj” (klawiatura): pół następnej plamy. → numery plam, które się zmieniły.
 */
export function createSzorowanie(plamy = PLAMY) {
  const brud = plamy.map(() => 1);
  return Object.freeze({
    brud: () => [...brud],
    czysto: () => brud.every((ile) => ile <= 0),
    trzyj(od, dokad) {
      const droga = Math.hypot(dokad.x - od.x, dokad.y - od.y);
      const kroki = Math.max(1, Math.ceil(droga / 4));
      const zmienione = new Set();
      for (let krok = 1; krok <= kroki; krok += 1) {
        const x = od.x + ((dokad.x - od.x) * krok) / kroki;
        const y = od.y + ((dokad.y - od.y) * krok) / kroki;
        plamy.forEach((plama, index) => {
          if (brud[index] <= 0 || Math.hypot(plama.x - x, plama.y - y) > plama.r) return;
          brud[index] -= droga / kroki / DROGA;
          if (brud[index] < 0.04) brud[index] = 0;
          zmienione.add(index);
        });
      }
      return [...zmienione];
    },
    porcja() {
      const index = brud.findIndex((ile) => ile > 0);
      if (index < 0) return [];
      brud[index] = Math.max(0, brud[index] - PORCJA);
      return [index];
    },
  });
}

const MYDLO = `<svg viewBox="0 0 40 30" aria-hidden="true"><rect x="3" y="8" width="34" height="19" rx="8" fill="#ffb3d6" stroke="${K}" stroke-width="3"/><rect x="9" y="12.6" width="22" height="9.6" rx="4.6" fill="none" stroke="#ffffff" stroke-width="2.2"/><circle cx="32" cy="6" r="3.6" fill="#ffffff" stroke="${K}" stroke-width="2"/></svg>`;

// Wanna w dole sceny (240 × 200): brzeg, piana i kółka zasłaniają dół ubrania.
const WANNA = `<g fill="#ffffff" stroke="${K}" stroke-width="3"><circle cx="40" cy="140" r="13"/><circle cx="66" cy="136" r="15"/><circle cx="96" cy="140" r="13"/><circle cx="126" cy="136" r="15"/><circle cx="156" cy="139" r="13"/><circle cx="184" cy="136" r="15"/><circle cx="206" cy="142" r="11"/></g>
  <path d="M26 142 H216 V152 H26 Z" fill="#ffffff"/>
  <path d="M22 146 H218 L206 180 Q203 188 194 188 H46 Q37 188 34 180 Z" fill="#f4efe4" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
  <rect x="14" y="142" width="212" height="12" rx="6" fill="#ffffff" stroke="${K}" stroke-width="3.6"/>
  <path d="M52 162 L66 178 M66 162 L52 178" stroke="#e0574a" stroke-width="4.4" stroke-linecap="round"/><path d="M92 168 H150 M104 177 H140" stroke="#d3c8b2" stroke-width="4" stroke-linecap="round"/>
  <g stroke="${K}" stroke-width="3.6"><circle cx="64" cy="190" r="9" fill="#6d6676"/><circle cx="176" cy="190" r="9" fill="#6d6676"/></g><circle cx="64" cy="190" r="2.6" fill="#ffe066"/><circle cx="176" cy="190" r="2.6" fill="#ffe066"/>`;

const plamaSvg = ({ x, y, r }, index) =>
  `<path data-plama="${index}" transform="translate(${x} ${y}) rotate(${index * 51}) scale(${(r / 25).toFixed(2)})" d="M-19 -3 C-20 -14 -9 -20 0 -18 C10 -22 20 -13 18 -3 C23 6 15 19 4 17 C-5 23 -17 17 -17 8 C-20 5 -20 0 -19 -3 Z" fill="#7a5638"/>`;

/** Scena prania: ubranie `ubranie` w wannie; `brudne` — z warstwą błota i plamami. */
export function scenaPrania(ubranie, { brudne = true, id = "se-bloto" } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 200" width="240" height="200" role="img" aria-label="${brudne ? "Brudne ubranie w wannie" : "Czyste ubranie w wannie"}">
    <ellipse cx="120" cy="78" rx="112" ry="74" fill="#fff6e3" opacity=".7"/>
    <g transform="translate(${POLE.x} ${POLE.y}) scale(${POLE.skala})">${ubranie.rysunek}${
      brudne
        ? `<clipPath id="${id}"><path d="${ubranie.ksztalt}"/></clipPath><path data-warstwa="" d="${ubranie.ksztalt}" fill="#c4a27c" stroke="${K}" stroke-width="3.4" stroke-linejoin="round"/><g clip-path="url(#${id})">${PLAMY.map(plamaSvg).join("")}</g><path d="${ubranie.ksztalt}" fill="none" stroke="${K}" stroke-width="3.4" stroke-linejoin="round"/>`
        : `<g fill="#ffffff" stroke="${K}" stroke-width="1.4"><path d="M8 12 l2.6 7 7 2.6 -7 2.6 -2.6 7 -2.6 -7 -7 -2.6 7 -2.6 Z"/><path d="M112 34 l2.2 6 6 2.2 -6 2.2 -2.2 6 -2.2 -6 -6 -2.2 6 -2.2 Z"/></g>`
    }</g>${WANNA}</svg>`;
}

// Sznurek z praniem: uprane ubrania wiszą na klamerkach, reszta miejsc jest pusta.
const sznurekHtml = (uprane) =>
  `<ul class="se-sznurek" aria-label="Czyste ubrania">${UBRANIA.map(({ rysunek }, index) =>
    index < uprane
      ? `<li class="is-czyste"><svg viewBox="-2 0 124 110" aria-hidden="true">${rysunek}</svg></li>`
      : "<li></li>",
  ).join("")}</ul>`;

/**
 * Okno wanny (`okno` w sceny.js): `show` — okno Farmy, `tropy` — `createTropy()` gry, `play(nazwa, opcje)` — dźwięki gry,
 * `skrzynki()` — miejsca skrzynek, które już spadły (`farma`, `miasto`, `las`), `fabula` — teksty eventu.
 */
export function oknoWanny({ show, tropy, play = () => {}, skrzynki = () => [], fabula, event }) {
  const slowa = fabula.wanna;
  const content = document.createElement("div");
  content.className = "se-zbiory se-wanna";
  content.dataset.eventZbiory = event.id;
  const przycisk = (akcja, tekst, klik) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "se-przycisk";
    button.dataset.wannaAkcja = akcja;
    button.textContent = tekst;
    button.addEventListener("click", klik);
    return button;
  };

  // Góra okna: kostki mydła, licznik i sznurek z praniem.
  const goraHtml = ({ mydlo, uprane, cel }) =>
    `<div class="se-wanna-gora"><span class="se-mydla" data-wanna-mydlo="${mydlo}" role="img" aria-label="${slowa.mydlo}: ${mydlo}">${
      MYDLO.repeat(Math.min(3, mydlo)) || `<span class="se-mydlo-brak">${MYDLO}</span>`
    }<strong>× ${mydlo}</strong></span><strong class="se-licznik">${uprane} z ${cel}</strong></div>${sznurekHtml(uprane)}`;

  // Bez mydła: gdzie leżą skrzynki, które już spadły.
  function brak(stan) {
    content.dataset.wanna = "brak";
    const leza = [...new Set(skrzynki().map((miejsce) => slowa.miejsca[miejsce]))];
    const [spadly, noc] = slowa.zostaly;
    content.innerHTML = `${goraHtml(stan)}<p class="se-wanna-zdanie" role="status">${slowa.brak} ${leza.length ? `${spadly} ${leza.join(", ")}.` : noc}</p><p class="se-wanna-rada">${slowa.brakPralnia}</p>`;
  }

  function koniec(stan) {
    content.dataset.wanna = "koniec";
    content.innerHTML = `${goraHtml(stan)}<p class="se-wanna-zdanie" role="status">${slowa.komplet}</p>`;
  }

  // Ubranie numer `uprane`: szorowanie, a po ostatniej plamie nazwa i zapis.
  function pranie(stan) {
    const ubranie = UBRANIA[stan.uprane];
    const opis = slowa.ubrania[ubranie.id];
    const szorowanie = createSzorowanie();
    content.dataset.wanna = "pranie";
    content.innerHTML = `${goraHtml(stan)}<div class="se-wanna-pole" data-wanna-pole>${scenaPrania(ubranie)}</div>
      <p class="se-wanna-zdanie" role="status">${slowa.zagadka}</p><div class="se-przyciski"></div>`;
    const pole = content.querySelector("[data-wanna-pole]");
    const svg = pole.querySelector("svg");
    const zdanie = content.querySelector(".se-wanna-zdanie");
    const pasek = content.querySelector(".se-przyciski");
    let palec = null;
    let plusk = 0;

    // Punkt ekranu → siatka ubrania.
    const punkt = ({ clientX, clientY }) => {
      const box = svg.getBoundingClientRect();
      const skala = Math.min(box.width / 240, box.height / 200) || 1;
      const x = (clientX - box.left - (box.width - 240 * skala) / 2) / skala;
      const y = (clientY - box.top - (box.height - 200 * skala) / 2) / skala;
      return { x: (x - POLE.x) / POLE.skala, y: (y - POLE.y) / POLE.skala };
    };
    function odswiez(zmienione) {
      if (!zmienione.length) return;
      const brud = szorowanie.brud();
      for (const index of zmienione) svg.querySelector(`[data-plama="${index}"]`).style.opacity = brud[index];
      const ile = brud.reduce((suma, wartosc) => suma + wartosc, 0) / brud.length;
      svg.querySelector("[data-warstwa]").style.opacity = Math.max(0, Math.min(1, ile * 1.15)).toFixed(3);
      content.dataset.wannaBrud = String(Math.round(ile * 100));
      if (ile < 0.75 && zdanie.textContent === slowa.zagadka) zdanie.textContent = slowa.dalej;
      if (Date.now() - plusk > 420) {
        plusk = Date.now();
        play("babelki", { volume: 0.5, pitch: 0.9 + (1 - ile) * 0.5 });
      }
      if (szorowanie.czysto()) czyste();
    }
    function czyste() {
      const po = tropy.wypierz();
      if (!po) {
        odNowa();
        return;
      }
      content.dataset.wanna = "czyste";
      play("zbior", { volume: 0.5, pitch: 1.2 });
      pole.innerHTML = scenaPrania(ubranie, { brudne: false });
      content.querySelector(".se-wanna-gora").outerHTML = goraHtml(po).split('<ul class="se-sznurek"')[0];
      content.querySelector(".se-sznurek").outerHTML = sznurekHtml(po.uprane);
      zdanie.innerHTML = `<strong>${opis.nazwa}!</strong> ${opis.po}`;
      pasek.replaceChildren(...(po.gotowe ? [] : [przycisk("nastepne", slowa.nastepne, odNowa)]));
      if (po.gotowe) zdanie.insertAdjacentHTML("beforeend", ` ${slowa.komplet}`);
      pasek.querySelector("button")?.focus({ preventScroll: true });
    }

    pole.addEventListener("pointerdown", (zdarzenie) => {
      if (szorowanie.czysto()) return;
      zdarzenie.preventDefault();
      pole.setPointerCapture?.(zdarzenie.pointerId);
      palec = punkt(zdarzenie);
      // Samo stuknięcie też odrobinę czyści.
      odswiez(szorowanie.trzyj(palec, { x: palec.x + 6, y: palec.y }));
    });
    pole.addEventListener("pointermove", (zdarzenie) => {
      if (!palec || szorowanie.czysto()) return;
      const teraz = punkt(zdarzenie);
      odswiez(szorowanie.trzyj(palec, teraz));
      palec = teraz;
    });
    for (const nazwa of ["pointerup", "pointercancel"]) pole.addEventListener(nazwa, () => (palec = null));
    pasek.append(
      przycisk("szoruj", slowa.szoruj, () => {
        if (!szorowanie.czysto()) odswiez(szorowanie.porcja());
      }),
    );
  }

  function odNowa() {
    const stan = tropy.pranie();
    if (!stan || stan.gotowe) koniec(stan || { mydlo: 0, uprane: UBRANIA.length, cel: UBRANIA.length });
    else if (stan.mydlo) pranie(stan);
    else brak(stan);
  }
  odNowa();
  return show({
    title: slowa.tytul,
    content,
    className: `se-${event.id}`,
    actions: [{ label: slowa.zamknij, onClick: (close) => close() }],
  });
}
