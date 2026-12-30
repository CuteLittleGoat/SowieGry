// Event „Listy z Wysokiej Dziupli” — finał (Analiza 18, rozdz. 5): dziewiąty list jest bez adresu, więc gracz rzuca trzy
// zaklęcia. Łączy palcem ponumerowane gwiazdki na nocnym niebie (można też stukać je po kolei), a różdżka zostawia linię.
// Nie ma czasu, punktów ani przegranej: pomyłka i oderwanie palca nic nie kosztują. Kto wyjdzie w trakcie, zaczyna finał
// od nowa — doręczone listy zostają.

/**
 * Plansze zaklęć: `gwiazdki` — miejsca na niebie w procentach, `droga` — kolejne gwiazdki (wraca do pierwszej, żeby kształt
 * się zamknął), `czeka` — po ilu sekundach bez ruchu mruga następna. Współrzędne pasują do `OBRAZY` w grafiki.js.
 */
export const PLANSZE = Object.freeze({
  // Gwiazda jedną linią.
  swiec: Object.freeze({
    gwiazdki: Object.freeze([
      [50, 12],
      [73.5, 84.4],
      [12, 39.6],
      [88, 39.6],
      [26.5, 84.4],
    ]),
    droga: Object.freeze([0, 1, 2, 3, 4, 0]),
    czeka: 0,
  }),
  // Oko, które wszystko przeczyta.
  pokaz: Object.freeze({
    gwiazdki: Object.freeze([
      [10, 50],
      [32, 27],
      [68, 27],
      [90, 50],
      [68, 73],
      [32, 73],
    ]),
    droga: Object.freeze([0, 1, 2, 3, 4, 5, 0]),
    czeka: 3,
  }),
  // Głowa sowy z uszkami.
  otworz: Object.freeze({
    gwiazdki: Object.freeze([
      [16, 12],
      [38, 25],
      [62, 25],
      [84, 12],
      [89, 48],
      [74, 78],
      [50, 91],
      [26, 78],
      [11, 48],
    ]),
    droga: Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 0]),
    czeka: 3,
  }),
});

// Jak blisko gwiazdki musi przejść palec (w procentach planszy) — ok. 30 px na telefonie.
export const ZASIEG = 9;

/** Odległość punktu `p` od odcinka `a`–`b` (szybki ruch palca daje rzadkie punkty, więc liczy się cała droga). */
export function odOdcinka([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const dlugosc = dx * dx + dy * dy;
  const t = dlugosc ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / dlugosc)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

/**
 * Postęp zaklęcia (bez strony, do testów): `cel()` — numer następnej gwiazdki albo -1, `ruch(a, b)` — palec przesunął się
 * z `a` do `b`; → ile gwiazdek złapał, `dalej()` — sama następna, `zrobione()` — ile gwiazdek z drogi już jest.
 */
export function createZaklecie({ gwiazdki, droga }) {
  let krok = 0;
  const cel = () => (krok < droga.length ? droga[krok] : -1);
  return {
    cel,
    zrobione: () => krok,
    gotowe: () => krok >= droga.length,
    dalej() {
      if (krok < droga.length) krok += 1;
    },
    ruch(a, b) {
      const przed = krok;
      // Kolejne gwiazdki na jednym odcinku łapiemy po kolei, od miejsca poprzedniej.
      let od = a;
      while (krok < droga.length && odOdcinka(gwiazdki[cel()], od, b) <= ZASIEG) {
        od = gwiazdki[cel()];
        krok += 1;
        // Jedna gwiazdka na jedno dotknięcie w miejscu (bez ruchu nie ma dokąd iść dalej).
        if (a[0] === b[0] && a[1] === b[1]) break;
      }
      return krok - przed;
    },
  };
}

const spokojnie = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) ||
  document.documentElement.classList.contains("sowie-reduced-effects");

const punkty = (lista) => lista.map(([x, y]) => `${x},${y}`).join(" ");

/**
 * Niebo z gwiazdkami w elemencie `niebo`: `plansza` z PLANSZE, `mow(tekst)`, `sound(nazwa)`, `koniec()` — po połączeniu
 * wszystkich. → { pomoz(), destroy() }.
 */
function rysuj(niebo, plansza, { rozdzka, mow, sound, koniec }) {
  const { gwiazdki, droga, czeka } = plansza;
  const zaklecie = createZaklecie(plansza);
  niebo.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g data-zaklecie-obraz></g>
      <polyline class="se-slad is-blask"/><polyline class="se-slad"/><polyline class="se-slad is-palec"/></svg>
    ${gwiazdki
      .map(
        ([x, y], index) =>
          `<button type="button" class="se-gwiazdka" style="left:${x}%;top:${y}%" data-gwiazdka="${index}" aria-label="Gwiazdka ${index + 1}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="m20 3 5 11 12 1.4 -8.8 8.2 2.3 11.9 -10.5 -5.9 -10.5 5.9 2.3 -11.9 L3 15.4 15 14 Z"/></svg><span>${index + 1}</span></button>`,
      )
      .join("")}<span class="se-rozdzka" aria-hidden="true">${rozdzka}</span>`;
  const slady = niebo.querySelectorAll(".se-slad:not(.is-palec)");
  const nic = niebo.querySelector(".is-palec");
  const kij = niebo.querySelector(".se-rozdzka");
  const przyciski = [...niebo.querySelectorAll(".se-gwiazdka")];
  let palec = null;
  let zlapane = 0;
  let zegar = 0;

  const ustaw = ([x, y]) => {
    kij.style.left = `${x}%`;
    kij.style.top = `${y}%`;
  };
  // Następna gwiazdka mruga: w pierwszym zaklęciu od razu, potem po chwili bez ruchu.
  function podpowiedz(od = czeka) {
    clearTimeout(zegar);
    for (const button of przyciski) button.classList.remove("is-cel");
    if (zaklecie.gotowe()) return;
    const pokaz = () => przyciski[zaklecie.cel()].classList.add("is-cel");
    if (od) zegar = setTimeout(pokaz, od * 1000);
    else pokaz();
  }
  // Maluje linię i zapalone gwiazdki; po ostatniej kończy zaklęcie.
  function odswiez() {
    const zrobione = droga.slice(0, zaklecie.zrobione());
    for (const slad of slady) slad.setAttribute("points", punkty(zrobione.map((index) => gwiazdki[index])));
    przyciski.forEach((button, index) => button.classList.toggle("is-zapalona", zrobione.includes(index)));
    if (zrobione.length && !palec) ustaw(gwiazdki[zrobione[zrobione.length - 1]]);
    if (!palec) nic.setAttribute("points", "");
  }
  function postep() {
    odswiez();
    sound("gwiazdka");
    if (!zaklecie.gotowe()) {
      const ile = zaklecie.zrobione();
      mow(ile < gwiazdki.length ? `Gwiazdki: ${ile} z ${gwiazdki.length}` : "A teraz wróć do gwiazdki 1.");
      podpowiedz();
      return;
    }
    palec = null;
    podpowiedz();
    odswiez();
    niebo.classList.add("is-gotowe");
    koniec();
  }
  const pomylka = (index) => {
    przyciski[index].animate?.(
      [{ translate: "0" }, { translate: "-4px" }, { translate: "4px" }, { translate: "0" }],
      spokojnie() ? 0 : 260,
    );
    mow(`Teraz gwiazdka ${zaklecie.cel() + 1}.`);
    podpowiedz(0);
  };

  const miejsce = (event) => {
    const box = niebo.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100];
  };
  function dotyk(event) {
    if (zaklecie.gotowe() || (event.type === "pointermove" && !palec)) return;
    const teraz = miejsce(event);
    if (event.type === "pointerdown") {
      event.preventDefault();
      niebo.setPointerCapture?.(event.pointerId);
      zlapane = 0;
    }
    const zlapal = zaklecie.ruch(palec || teraz, teraz);
    palec = teraz;
    zlapane += zlapal;
    ustaw(teraz);
    if (zlapal) postep();
    // Linia od ostatniej gwiazdki do palca.
    if (palec && zaklecie.zrobione())
      nic.setAttribute("points", punkty([gwiazdki[droga[zaklecie.zrobione() - 1]], palec]));
  }
  function koniecDotyku(event) {
    if (!palec) return;
    const tu = palec;
    palec = null;
    odswiez();
    // Stuknięcie w inną gwiazdkę niż następna: mówimy, która teraz.
    if (event.type !== "pointerup" || zlapane) return;
    const inna = gwiazdki.findIndex((gwiazdka) => odOdcinka(gwiazdka, tu, tu) <= ZASIEG);
    if (inna >= 0 && inna !== droga[zaklecie.zrobione() - 1]) pomylka(inna);
  }
  // Klawiatura i czytnik ekranu: gwiazdki to przyciski (kliknięcie bez wskaźnika).
  function klik(event) {
    const button = event.target.closest("[data-gwiazdka]");
    if (!button || event.detail || zaklecie.gotowe()) return;
    const index = Number(button.dataset.gwiazdka);
    if (index !== zaklecie.cel()) {
      pomylka(index);
      return;
    }
    zaklecie.dalej();
    postep();
  }
  niebo.addEventListener("pointerdown", dotyk);
  niebo.addEventListener("pointermove", dotyk);
  niebo.addEventListener("pointerup", koniecDotyku);
  niebo.addEventListener("pointercancel", koniecDotyku);
  niebo.addEventListener("click", klik);
  // Szybko oderwany palec to dla przeglądarki „rozpędzone przewijanie”, które połyka następne stuknięcie (przycisk
  // „Następne zaklęcie” działałby dopiero za drugim razem). Bez gestów na niebie nic się nie rozpędza.
  niebo.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false });
  // Różdżka czeka na środku, żeby nie zasłaniać pierwszej gwiazdki.
  ustaw([46, 44]);
  podpowiedz(0);

  return {
    // Różdżka sama prowadzi do następnej gwiazdki.
    pomoz() {
      if (zaklecie.gotowe()) return;
      palec = null;
      zaklecie.dalej();
      postep();
    },
    destroy: () => clearTimeout(zegar),
  };
}

/** Finał dla silnik/dziupla.js (opis nazw: silnik/podejrzani.js). */
export const ZAKLECIA = Object.freeze({
  wybor: ({ fabula: { zaklecia }, grafiki, event }) =>
    `<section class="se-czary-wstep"><div class="se-koperta">${grafiki.koperta(0)}</div>
      <p class="se-kwestia"><strong>${event.gosc}</strong><span>${zaklecia.wstep}</span></p></section>`,

  // Przycisk pod kwestią Sowy Czarodziej, trzy zaklęcia i ostatnia rozmowa (`zakoncz`).
  podlacz(body, { fabula: { zaklecia }, grafiki }, { sound, pokaz, zakoncz, poWidoku }) {
    function plansza(numer) {
      const { id, nazwa, po } = zaklecia.lista[numer];
      const ostatnia = numer === zaklecia.lista.length - 1;
      pokaz("zaklecie", {
        html: `<section class="se-czary" data-zaklecie="${id}"><header><div class="se-koperta" data-zaklecie-koperta>${grafiki.koperta(numer)}</div>
            <div><h3>${nazwa}</h3><p data-zaklecie-zdanie role="status">${zaklecia.zadanie}</p></div></header>
          <div class="se-niebo" data-zaklecie-niebo></div></section>`,
        przyciski: [{ tekst: zaklecia.pomoz, akcja: "pomoz", klik: () => niebo.pomoz() }],
      });
      const korzen = body.querySelector(".se-czary");
      const zdanie = korzen.querySelector("[data-zaklecie-zdanie]");
      const mow = (tekst) => {
        zdanie.textContent = tekst;
      };
      const zegary = [];
      const niebo = rysuj(korzen.querySelector("[data-zaklecie-niebo]"), PLANSZE[id], {
        rozdzka: grafiki.rozdzka(),
        mow,
        sound,
        koniec() {
          korzen.querySelector("[data-zaklecie-obraz]").innerHTML = grafiki.OBRAZY[id];
          korzen.querySelector("[data-zaklecie-koperta]").innerHTML = grafiki.koperta(numer + 1);
          mow(po);
          sound("krysztal");
          const button = body.querySelector('[data-event-akcja="pomoz"]');
          if (ostatnia) {
            button.disabled = true;
            zegary.push(setTimeout(zakoncz, spokojnie() ? 600 : 1800));
            return;
          }
          const dalej = document.createElement("button");
          dalej.type = "button";
          dalej.className = "se-przycisk is-glowny";
          dalej.dataset.eventAkcja = "dalej";
          dalej.textContent = zaklecia.dalej;
          dalej.addEventListener("click", () => plansza(numer + 1));
          button.replaceWith(dalej);
          dalej.focus({ preventScroll: true });
        },
      });
      poWidoku(() => {
        for (const zegar of zegary) clearTimeout(zegar);
        niebo.destroy();
      });
    }
    const zacznij = document.createElement("button");
    zacznij.type = "button";
    zacznij.className = "se-przycisk is-glowny";
    zacznij.dataset.eventAkcja = "czaruj";
    zacznij.textContent = zaklecia.zacznij;
    zacznij.addEventListener("click", () => {
      sound("hu-hu");
      plansza(0);
    });
    body.querySelector(".se-czary-wstep").after(zacznij);
    zacznij.focus({ preventScroll: true });
  },
});
