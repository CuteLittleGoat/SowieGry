// Sowie Eventy — zadania rodzaju `zbior` na liście (Analiza 16, rozdz. 7): jeden wiersz w arkuszu Dziupli i to samo w oknie
// rzeczy eventu w grze (np. kociołek w Sowiogrodzie). Gra wczytuje ten moduł przez `import()` dopiero po stuknięciu.
import { scenyEventu } from "../sceny.js";

export const STYLE = new URL("./eventy.css", import.meta.url).href;

/** Arkusz stylów (silnika albo eventu — pole `style` w sceny.js) — dołączany raz. → obietnica: wczytany albo błąd. */
export function dolaczStyle(href) {
  if (!href) return Promise.resolve();
  const jest = document.querySelector(`link[href="${href}"]`);
  if (jest) return Promise.resolve();
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  const gotowe = new Promise((resolve) => {
    link.onload = resolve;
    link.onerror = resolve;
  });
  document.head.append(link);
  return gotowe;
}

/** Wiersz zadania: rysunek napełniony według postępu, nazwa, podpowiedź (albo treść gotowego) i licznik „7 z 12”. */
export function zbiorHtml(zadanie, { zrobione, cel, gotowe }, { DOWODY }) {
  return `<li class="se-dowod se-zbior${gotowe ? " is-znaleziony" : ""}" data-wskazowka="${zadanie.id}"><span class="se-dowod-obraz">${DOWODY[zadanie.id](zrobione / cel)}</span>
          <span class="se-dowod-opis"><strong>${zadanie.tytul}</strong><span>${gotowe ? zadanie.tresc : zadanie.podpowiedz}</span></span>
          <strong class="se-licznik">${zrobione} z ${cel}</strong></li>`;
}

/**
 * Własne okno eventu w grze (pole `okno` w sceny.js) bez listy zbiorów, np. rozmowa przy portalu. `dane` dostaje okno razem
 * z fabułą i rysunkami. → uchwyt okna albo null.
 */
export async function pokazOkno(event, dane) {
  const sceny = scenyEventu(event.id);
  if (!sceny?.okno) return null;
  await Promise.all([dolaczStyle(STYLE), dolaczStyle(sceny.style)]);
  return sceny.okno({ ...dane, event, fabula: sceny.fabula, grafiki: sceny.grafiki });
}

/**
 * Okno z postępem zadań w grze. `zbiory` z `createTropy().zbiory()`, `show({ title, content, className, actions })` —
 * okno gry (np. `sheets.show` Farmy). Napisy: `fabula.kociolek`. `zjazd` — co robi dodatkowy przycisk (np. winda do
 * Neonowa); pokazuje się, gdy event ma na niego napis `fabula.kociolek.zjazd`. Event z własnym oknem (pole `okno` w
 * sceny.js, np. wanna) dostaje też `tropy` i `play(nazwa, opcje)` gry oraz `skrzynki()` — miejsca skrzynek, które już
 * spadły (np. ["farma", "miasto"]).
 */
export async function pokazZbiory(zbiory, { show, zjazd = null, tropy = null, play, skrzynki = () => [] }) {
  const sceny = zbiory && scenyEventu(zbiory.event.id);
  if (!sceny?.fabula.kociolek) return null;
  await Promise.all([dolaczStyle(STYLE), dolaczStyle(sceny.style)]);
  if (sceny.okno && tropy)
    return sceny.okno({ show, tropy, play, skrzynki, fabula: sceny.fabula, event: zbiory.event });
  const { tytul, wstep, komplet, zamknij, zjazd: napisZjazdu } = sceny.fabula.kociolek;
  const content = document.createElement("div");
  content.className = "se-zbiory";
  content.dataset.eventZbiory = zbiory.event.id;
  content.innerHTML = `<p>${zbiory.zadania.every((entry) => entry.gotowe) ? komplet : wstep}</p>
    <ul class="se-dowody">${zbiory.zadania.map((entry) => zbiorHtml(entry, entry, sceny.grafiki)).join("")}</ul>`;
  return show({
    title: tytul,
    content,
    className: `se-${zbiory.event.id}`,
    actions: [
      { label: zamknij, primary: !zjazd, onClick: (close) => close() },
      ...(zjazd && napisZjazdu
        ? [{ label: napisZjazdu, primary: true, data: { eventZjazd: "1" }, onClick: (close) => (close(), zjazd()) }]
        : []),
    ],
  });
}
