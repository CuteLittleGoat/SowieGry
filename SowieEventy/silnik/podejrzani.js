// Sowie Eventy — finał „kto jest winny” (Analiza 15, rozdz. 3): gdy gracz ma wszystkie wskazówki, na górze Teczki są
// podejrzani z `fabula.podejrzani` i rysunki `grafiki.PODEJRZANI`. Zły podejrzany odpowiada żartem, właściwy kończy sprawę.
//
// Finał eventu to obiekt: `wybor(dane)` → HTML nad listą dowodów, `podlacz(body, dane, { sound, zakoncz, … })` — klikanie;
// `zakoncz()` zapisuje rozwiązanie z nagrodami i pokazuje ostatnią rozmowę.

export const PODEJRZANI = Object.freeze({
  wybor: ({ fabula, grafiki }) =>
    `<section class="se-wybor"><h3>${fabula.pytanie}</h3><div class="se-podejrzani">${fabula.podejrzani
      .map(
        ({ id, nazwa }) =>
          `<button type="button" class="se-podejrzany" data-podejrzany="${id}">${grafiki.PODEJRZANI[id]}<span>${nazwa}</span></button>`,
      )
      .join("")}</div><p class="se-odpowiedz" data-event-odpowiedz role="status"></p></section>`,

  podlacz(body, { fabula }, { sound, zakoncz }) {
    for (const button of body.querySelectorAll("[data-podejrzany]"))
      button.addEventListener("click", () => {
        const podejrzany = fabula.podejrzani.find((entry) => entry.id === button.dataset.podejrzany);
        if (podejrzany.winny) {
          zakoncz();
          return;
        }
        button.classList.add("is-niewinny");
        body.querySelector("[data-event-odpowiedz]").textContent = `${podejrzany.nazwa}: „${podejrzany.odpowiedz}”`;
        sound("hu-hu");
      });
  },
});
