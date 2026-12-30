// Event „Sowiedźmin i Potwór z Grządek” — Księga Potworów (Analiza 21, rozdz. 5.3): sześć stron z potworami. Ze śladem w ręku
// gracz skreśla potwora, który do śladu nie pasuje; zły wybór kończy się żartobliwym protestem i nic nie kosztuje. Skreślone
// potwory wynikają z zapisanych śladów, więc Księga niczego sama nie zapisuje.

/** Potwory skreślone przez zbadane ślady: Set identyfikatorów. `zbadane` — identyfikatory zadań z event.js. */
export const skresleni = (ksiega, zbadane) => new Set(zbadane.map((id) => ksiega.slady[id]?.potwor).filter(Boolean));

const strona = ({ id, nazwa, nogi, opis }, { ksiega, grafiki, skreslony, wybor }) => {
  const tresc = `<span class="se-potwor-obraz">${grafiki.POTWORY[id]}</span>
    <span class="se-potwor-opis"><strong>${nazwa}</strong><small>${ksiega.nogi}: ${nogi}</small><span>${opis}</span></span>${
      skreslony ? `<span class="se-potwor-znak">${ksiega.skreslony}</span>` : ""
    }`;
  const klasa = `se-potwor${skreslony ? " is-skreslony" : ""}`;
  return wybor && !skreslony
    ? `<li><button type="button" class="${klasa}" data-potwor="${id}">${tresc}</button></li>`
    : `<li><div class="${klasa}" data-potwor-strona="${id}">${tresc}</div></li>`;
};

/**
 * Strony Księgi. `slad` — identyfikator śladu do zbadania (potwory są wtedy przyciskami) albo null; `nowy` — potwór skreślony
 * przed chwilą: tylko jego strona (i pusta, gdy to ostatni), a nad nią `odpowiedz`.
 */
export function ksiegaHtml({ fabula, grafiki, zbadane, slad = null, nowy = "", odpowiedz = "" }) {
  const { ksiega } = fabula;
  const skreslone = skresleni(ksiega, zbadane);
  const dane = slad ? ksiega.slady[slad] : null;
  const gora = dane
    ? `<section class="se-slad" data-event-slad="${slad}"><span class="se-slad-obraz">${grafiki.DOWODY[slad]}</span>
        <p><span>${dane.opis}</span><strong>${dane.pytanie}</strong></p></section>`
    : "";
  const pusta =
    skreslone.size === ksiega.potwory.length
      ? `<li><div class="se-potwor is-pusta" data-potwor-strona="pusta"><span class="se-potwor-obraz" aria-hidden="true">?</span>
          <span class="se-potwor-opis"><strong>${ksiega.pusta.nazwa}</strong><span>${ksiega.pusta.opis}</span></span></div></li>`
      : "";
  const napis = slad || odpowiedz ? `<p class="se-odpowiedz" data-event-odpowiedz role="status">${odpowiedz}</p>` : "";
  return `${gora}${napis}<ul class="se-ksiega${nowy ? " is-nowy" : ""}">${nowy ? "" : pusta}${ksiega.potwory
    .filter(({ id }) => !nowy || id === nowy)
    .map((potwor) => strona(potwor, { ksiega, grafiki, skreslony: skreslone.has(potwor.id), wybor: Boolean(dane) }))
    .join("")}${nowy ? pusta : ""}</ul>`;
}

/**
 * Klikanie potworów przy śladzie `slad`: `dobrze(dane)` — właściwy (zapis i nowy widok robi okno), `play` — dźwięki gry.
 */
export function podlaczKsiege(content, { fabula, slad, play, dobrze }) {
  const { ksiega } = fabula;
  const dane = ksiega.slady[slad];
  for (const button of content.querySelectorAll("button[data-potwor]"))
    button.addEventListener("click", () => {
      if (button.dataset.potwor === dane.potwor) {
        dobrze(dane);
        return;
      }
      const { nazwa, protest } = ksiega.potwory.find((entry) => entry.id === button.dataset.potwor);
      for (const inny of content.querySelectorAll(".is-protest")) inny.classList.remove("is-protest");
      button.classList.add("is-protest");
      content.querySelector("[data-event-odpowiedz]").textContent = `${nazwa}: „${protest}”`;
      play("hu-hu", { volume: 0.4, pitch: 0.7 });
    });
}
