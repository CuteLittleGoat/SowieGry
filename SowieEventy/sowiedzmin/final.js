// Event „Sowiedźmin i Potwór z Grządek” — finał w Dziupli (Analiza 21): przyłapana Koza Kamerdyner i wyrok gracza. Zły
// wyrok kończy się jej odpowiedzią, dobry (własna grządka) zamyka sprawę. Opis nazw: silnik/podejrzani.js.

export const WYROK = Object.freeze({
  wybor: ({ fabula: { wyrok }, grafiki }) =>
    `<section class="se-wyrok"><div class="se-scena">${grafiki.scena("przylapana")}</div>
      <p class="se-kwestia"><strong>${wyrok.kto}</strong><span>${wyrok.tekst}</span></p></section>
    <section class="se-wybor"><h3>${wyrok.pytanie}</h3><div class="se-podejrzani">${wyrok.wybor
      .map(
        ({ id, nazwa }) =>
          `<button type="button" class="se-podejrzany" data-wyrok="${id}">${grafiki.WYROKI[id]}<span>${nazwa}</span></button>`,
      )
      .join("")}</div><p class="se-odpowiedz" data-event-odpowiedz role="status"></p></section>`,

  podlacz(body, { fabula: { wyrok } }, { sound, zakoncz }) {
    for (const button of body.querySelectorAll("[data-wyrok]"))
      button.addEventListener("click", () => {
        const wybrany = wyrok.wybor.find((entry) => entry.id === button.dataset.wyrok);
        if (wybrany.dobry) {
          zakoncz();
          return;
        }
        button.classList.add("is-niewinny");
        body.querySelector("[data-event-odpowiedz]").textContent = `${wyrok.kto}: „${wybrany.odpowiedz}”`;
        sound("hu-hu", { pitch: 0.8 });
      });
  },
});
