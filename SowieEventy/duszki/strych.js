// Event „Pogotowie Duszkowe” — łapanie duszków na strychu Dziupli: widok i sterowanie (zasady: lowy.js). Gracz prowadzi
// krąg światła palcem, myszą albo strzałkami; na telefonie światło jest nad palcem, żeby palec nie zasłaniał duszka. Nie ma
// czasu ani przegranej, a „Pomóż mi” najpierw powiększa światło, a za drugim razem samo prowadzi rurę.
import { BUULECZKI, BUURMISTRZ, DUCHY, KALOSZ } from "./duchy.js";
import { STRYCH, createLowy } from "./lowy.js";

export const spokojnie = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) ||
  document.documentElement.classList.contains("sowie-reduced-effects");

// O ile wyżej niż palec jest światło (w jednostkach strychu).
const NAD_PALCEM = 54;
// Prędkość światła prowadzonego strzałkami i przez Sowę Duszkołap (jednostki na sekundę).
const STRZALKI = 230;
const KIERUNKI = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
/** Dźwięk zdarzenia z lowy.js; `zlapany` — duszek usnął w kręgu. */
export const DZWIEKI = Object.freeze({
  dzwoni: "dzwonek",
  grzmi: "boss-faza",
  wyglada: "puf",
  kicha: "apsik",
  tupie: "tupot",
  zlapany: "gwiazdka",
});
const RURA = { x: 160, y: 330 };
const DRUGA_RURA = { x: 316, y: 322 };

// Rysunek postaci i jej szerokość w jednostkach strychu.
function postac(id) {
  if (id === "burmistrz") return { svg: BUURMISTRZ, bok: 128, szerokosc: 116 };
  if (id.startsWith("kalosz")) return { svg: KALOSZ, bok: 64, szerokosc: 50 };
  if (BUULECZKI[id]) return { svg: BUULECZKI[id], bok: 64, szerokosc: 52 };
  return { svg: DUCHY[id], bok: 64, szerokosc: 60 };
}

const obrys = 2 * Math.PI * 34;

/**
 * Strych w elemencie `miejsce`: `id` — duszek z lowy.js, `tlo` — rysunek strychu (grafiki.js), `skrzynki` — rysunek skrzynek
 * przed duszkiem, `zdarzenie(nazwa, stan)` — każde zdarzenie z lowy.js, `ruch(postep)` — co klatkę, `sound(nazwa)`.
 * → { pomoz() → ile razy proszono o pomoc, destroy() }.
 */
export function pokazStrych(miejsce, { id, tlo, skrzynki = "", opis, zdarzenie, ruch = () => {}, sound }) {
  const lowy = createLowy(id);
  const { stan } = lowy;
  const cicho = spokojnie();
  miejsce.innerHTML = `<div class="se-strych" data-strych="${id}" tabindex="0" role="application" aria-label="${opis}">
      <svg class="se-strych-tlo" viewBox="0 0 ${STRYCH.w} ${STRYCH.h}" aria-hidden="true" focusable="false">${tlo}</svg>
      <svg class="se-strych-tlo" viewBox="0 0 ${STRYCH.w} ${STRYCH.h}" aria-hidden="true" focusable="false">
        <polygon class="se-snop is-drugi"/><circle class="se-krag is-drugi" r="0"/><polygon class="se-snop"/><circle class="se-krag" r="0"/></svg>
      ${stan.duchy
        .map((duch) => {
          const { svg, bok, szerokosc } = postac(duch.id);
          return `<div class="se-duch" data-duch="${duch.id}" style="width:${((szerokosc / STRYCH.w) * 100).toFixed(2)}%"><svg viewBox="-6 -6 ${bok + 12} ${bok + 12}" aria-hidden="true" focusable="false"><g class="se-duch-postac">${svg}</g></svg>
            <svg class="se-miernik" viewBox="-40 -40 80 80" aria-hidden="true"><circle r="34"/><circle r="34" class="is-pelny" stroke-dasharray="0 ${obrys.toFixed(1)}"/></svg>${
              duch.id === "busola"
                ? `<svg class="se-strzalka" viewBox="-20 -20 40 40" aria-hidden="true"><path d="M-14 -5 H2 V-13 L16 0 L2 13 V5 H-14 Z"/></svg>`
                : ""
            }</div>`;
        })
        .join("")}
      ${skrzynki ? `<svg class="se-strych-tlo" viewBox="0 0 ${STRYCH.w} ${STRYCH.h}" aria-hidden="true" focusable="false">${skrzynki}</svg>` : ""}
    </div>`;
  const strych = miejsce.querySelector(".se-strych");
  const [druga, moja] = [...strych.querySelectorAll(".se-krag")];
  const [snopDrugi, snopMoj] = [...strych.querySelectorAll(".se-snop")];
  const postacie = stan.duchy.map((duch) => {
    const node = strych.querySelector(`[data-duch="${duch.id}"]`);
    return {
      duch,
      node,
      miernik: node.querySelector(".is-pelny"),
      strzalka: node.querySelector(".se-strzalka"),
    };
  });
  let skala = 1;
  let pomoc = 0;
  let palec = null;
  let zegar = 0;
  let ostatni = 0;
  let czas = 0;
  const trzymane = new Set();

  const zmierz = () => {
    skala = strych.clientWidth / STRYCH.w || 1;
  };
  const obserwator = new ResizeObserver(zmierz);
  obserwator.observe(strych);
  zmierz();

  // Snop światła z rury do kręgu: trójkąt szeroki jak krąg.
  function snop(element, krag, skad, cel, r) {
    const kat = Math.atan2(cel.y - skad.y, cel.x - skad.x);
    const [dx, dy] = [Math.sin(kat) * r, -Math.cos(kat) * r];
    const punkt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
    element.setAttribute(
      "points",
      `${punkt(skad.x - dx * 0.12, skad.y - dy * 0.12)} ${punkt(cel.x - dx, cel.y - dy)} ${punkt(cel.x + dx, cel.y + dy)} ${punkt(skad.x + dx * 0.12, skad.y + dy * 0.12)}`,
    );
    krag.setAttribute("cx", cel.x.toFixed(1));
    krag.setAttribute("cy", cel.y.toFixed(1));
    krag.setAttribute("r", r.toFixed(1));
  }

  function maluj() {
    const r = lowy.promien();
    strych.classList.toggle("is-swiatlo", stan.rura.wlaczona);
    if (stan.rura.wlaczona) snop(snopMoj, moja, RURA, stan.rura, r);
    if (stan.druga) snop(snopDrugi, druga, DRUGA_RURA, stan.druga, r);
    for (const { duch, node, miernik, strzalka } of postacie) {
      const hustanie = cicho ? 0 : Math.sin(czas * 3 + (duch.numer || 0) * 2) * 3;
      node.style.transform = `translate3d(${(duch.x * skala).toFixed(1)}px, ${((duch.y + hustanie) * skala).toFixed(1)}px, 0) translate(-50%, -50%)`;
      node.classList.toggle("is-schowany", duch.schowany);
      node.classList.toggle("is-lapany", Boolean(duch.lapany));
      node.classList.toggle("is-zlapany", duch.zlapany);
      node.dataset.znak = duch.znak;
      miernik.setAttribute("stroke-dasharray", `${(duch.postep * obrys).toFixed(1)} ${obrys.toFixed(1)}`);
      if (strzalka) strzalka.style.rotate = `${duch.strzalka || 0}rad`;
    }
  }

  // Światło ze strzałek albo prowadzone przez Sowę Duszkołap (druga prośba o pomoc).
  function prowadz(dt) {
    const { rura } = stan;
    if (palec) return;
    if (pomoc > 1) {
      const cel = stan.druga || stan.duchy.find((duch) => !duch.zlapany && !duch.schowany);
      if (!cel) return;
      const [dx, dy] = [cel.x - rura.x, cel.y - rura.y];
      const dystans = Math.hypot(dx, dy) || 1;
      const krok = Math.min(dystans, STRZALKI * dt);
      lowy.swiec(rura.x + (dx / dystans) * krok, rura.y + (dy / dystans) * krok);
      return;
    }
    if (!trzymane.size) return;
    let [x, y] = [rura.x, rura.y];
    for (const klawisz of trzymane) {
      x += KIERUNKI[klawisz][0] * STRZALKI * dt;
      y += KIERUNKI[klawisz][1] * STRZALKI * dt;
    }
    lowy.swiec(x, y);
  }

  function klatka(teraz) {
    zegar = requestAnimationFrame(klatka);
    // Po powrocie do karty nie nadrabiamy czasu.
    const dt = Math.min(0.05, Math.max(0, (teraz - (ostatni || teraz)) / 1000));
    ostatni = teraz;
    czas += dt;
    prowadz(dt);
    for (const nazwa of lowy.krok(dt)) {
      const [rodzaj] = nazwa.split(":");
      if (DZWIEKI[rodzaj]) sound(DZWIEKI[rodzaj], { volume: 0.5 });
      zdarzenie(nazwa, stan);
    }
    maluj();
    ruch(lowy.postep());
    if (stan.koniec) cancelAnimationFrame(zegar);
  }

  function dotyk(event) {
    if (event.type === "pointerdown") {
      event.preventDefault();
      strych.setPointerCapture?.(event.pointerId);
      strych.focus({ preventScroll: true });
      palec = event.pointerId;
    }
    if (event.pointerId !== palec) {
      // Mysz prowadzi światło także bez wciskania.
      if (event.pointerType !== "mouse" || pomoc > 1) return;
    }
    const box = strych.getBoundingClientRect();
    const wyzej = event.pointerType === "touch" ? NAD_PALCEM : 0;
    lowy.swiec((event.clientX - box.left) / skala, (event.clientY - box.top) / skala - wyzej);
  }
  // Oderwany palec: światło zostaje tam, gdzie było.
  function koniecDotyku(event) {
    if (event.pointerId === palec) palec = null;
  }
  function klawisz(event) {
    if (!KIERUNKI[event.key]) return;
    event.preventDefault();
    if (event.type === "keydown") trzymane.add(event.key);
    else trzymane.delete(event.key);
  }
  strych.addEventListener("pointerdown", dotyk);
  strych.addEventListener("pointermove", dotyk);
  strych.addEventListener("pointerup", koniecDotyku);
  strych.addEventListener("pointercancel", koniecDotyku);
  strych.addEventListener("keydown", klawisz);
  strych.addEventListener("keyup", klawisz);
  strych.addEventListener("blur", () => trzymane.clear());
  // Bez przewijania arkusza i „rozpędzonego przewijania”, które połyka następne stuknięcie.
  strych.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false });
  maluj();
  zegar = requestAnimationFrame(klatka);

  return {
    pomoz() {
      pomoc += 1;
      lowy.pomoz();
      if (pomoc > 1) palec = null;
      return pomoc;
    },
    destroy() {
      cancelAnimationFrame(zegar);
      obserwator.disconnect();
    },
  };
}

/** Przycisk „Pomóż mi” dla `pokaz` z silnik/dziupla.js: pierwsza prośba powiększa światło, druga prowadzi rurę. */
export function przyciskPomocy(slowa, pomoz, mow) {
  return {
    tekst: slowa.pomoz,
    akcja: "pomoz",
    klik(event) {
      const ile = pomoz();
      mow(ile > 1 ? slowa.prowadzi : slowa.pomoc);
      if (ile > 1) event.currentTarget.disabled = true;
      else event.currentTarget.textContent = slowa.pomozBardziej;
    },
  };
}

/** Zadanie `lowy` w arkuszu Dziupli (silnik/dziupla.js, `lowy`): strych z jednym duszkiem, zapis i słoik. */
export function lowyNaStrychu(body, { fabula, grafiki }, wskazowka, { sound, pokaz, zlapane, wroc, poWidoku }) {
  const { strych: slowa } = fabula;
  const { duszek, tytul, tresc } = wskazowka;
  const zdania = slowa.duszki[duszek];
  let widok = null;
  let zdanie = null;
  const mow = (tekst) => {
    if (tekst && zdanie) zdanie.textContent = tekst;
  };
  pokaz("lowy", {
    html: `<section class="se-lowy"><p class="se-kwestia"><strong>${tytul}</strong><span data-lowy-zdanie role="status">${zdania.start} ${slowa.zadanie}</span></p>
        <div data-lowy-strych></div></section>`,
    przyciski: [przyciskPomocy(slowa, () => widok.pomoz(), mow)],
  });
  zdanie = body.querySelector("[data-lowy-zdanie]");
  const zegary = [];
  widok = pokazStrych(body.querySelector("[data-lowy-strych]"), {
    id: duszek,
    tlo: grafiki.strych(),
    skrzynki: duszek === "burak" ? grafiki.skrzynki() : "",
    opis: slowa.klawisze,
    sound,
    zdarzenie(nazwa) {
      if (nazwa !== "koniec") {
        if (!nazwa.startsWith("zlapany") && nazwa !== "tupie") mow(zdania.znak);
        return;
      }
      zlapane();
      sound("krysztal");
      zegary.push(setTimeout(sloik, spokojnie() ? 0 : 700));
    },
  });
  // Duszek w słoiku: imię, żart i powrót do półki.
  function sloik() {
    pokaz("lowy", {
      html: `<section class="se-lowy is-zlapany" data-lowy-zlapany="${duszek}"><div class="se-sloik">${grafiki.sloik(duszek)}</div>
          <p class="se-kwestia" role="status"><strong>${tytul}</strong><span>${tresc} ${slowa.doSloika}</span></p></section>`,
      przyciski: [{ tekst: slowa.wroc, glowny: true, akcja: "wroc", klik: wroc }],
    });
  }
  poWidoku(() => {
    for (const zegar of zegary) clearTimeout(zegar);
    widok.destroy();
  });
}
