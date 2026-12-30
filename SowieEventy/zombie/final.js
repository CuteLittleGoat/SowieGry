// Event „Noc Żywych Warzyw” — finał w Dziupli: umowa o pracę z Kozą Kamerdyner. W każdym z trzech punktów są dwie dobre
// odpowiedzi (wybór zmienia tylko to, co ona powie), a po ostatnim podpis: liźnięty znaczek. Opis nazw:
// silnik/podejrzani.js.

export const UMOWA = Object.freeze({
  wybor: ({ fabula: { umowa }, grafiki, event }) =>
    `<section class="se-umowa"><p class="se-kwestia"><strong>${event.gosc}</strong><span>${umowa.wstep}</span></p>
      <div class="se-umowa-papier"><h3>${umowa.tytul}</h3>${umowa.punkty
        .map(
          ({ id, tytul, wybor }) =>
            `<fieldset data-umowa="${id}"><legend>${tytul}</legend>${wybor
              .map(
                (opcja) =>
                  `<button type="button" class="se-umowa-opcja" data-umowa-opcja="${opcja.id}" aria-pressed="false">${opcja.nazwa}</button>`,
              )
              .join("")}</fieldset>`,
        )
        .join("")}<span class="se-umowa-znaczek" hidden>${grafiki.znaczekUmowy()}</span></div>
      <div class="se-umowa-koza"><span data-umowa-obraz>${grafiki.przyUmowie(false)}</span>
        <p class="se-kwestia" role="status"><strong>Koza Kamerdyner</strong><span data-event-odpowiedz>${umowa.brakuje}</span></p></div>
      <button type="button" class="se-przycisk is-glowny" data-event-akcja="podpisz" disabled>${umowa.podpisz}</button></section>`,

  podlacz(body, { fabula: { umowa }, grafiki }, { sound, zakoncz, poWidoku }) {
    const odpowiedz = body.querySelector("[data-event-odpowiedz]");
    const podpisz = body.querySelector('[data-event-akcja="podpisz"]');
    const wybrane = new Set();
    let zegar = 0;
    for (const { id, wybor } of umowa.punkty) {
      const punkt = body.querySelector(`[data-umowa="${id}"]`);
      punkt.addEventListener("click", (event) => {
        const button = event.target.closest("[data-umowa-opcja]");
        if (!button || zegar) return;
        for (const opcja of punkt.querySelectorAll("button"))
          opcja.setAttribute("aria-pressed", String(opcja === button));
        odpowiedz.textContent = wybor.find((opcja) => opcja.id === button.dataset.umowaOpcja).odpowiedz;
        wybrane.add(id);
        podpisz.disabled = wybrane.size < umowa.punkty.length;
        sound("szelest", { volume: 0.5 });
      });
    }
    podpisz.addEventListener("click", () => {
      podpisz.disabled = true;
      odpowiedz.textContent = umowa.pieczec;
      body.querySelector("[data-umowa-obraz]").innerHTML = grafiki.przyUmowie(true);
      body.querySelector(".se-umowa-znaczek").hidden = false;
      sound("siorb", { volume: 0.7 });
      zegar = setTimeout(zakoncz, 1500);
    });
    poWidoku(() => clearTimeout(zegar));
  },
});
