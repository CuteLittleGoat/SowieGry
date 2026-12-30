// Event „Pogotowie Duszkowe” — finał: Buurmistrz strychu jest za duży na jedną rurę, więc trzeba złamać zasadę numer
// jeden i skrzyżować rury. Światło Sowy Duszkołap lata samo, a gracz trzyma na nim swoje (lowy.js, `burmistrz`). Nie ma
// przegranej: postęp nie spada, a „Pomóż mi” działa jak przy duszkach. Kto wyjdzie w trakcie, zaczyna finał od nowa —
// złapane duszki zostają.
import { pokazStrych, przyciskPomocy, spokojnie } from "./strych.js";

/** Zdanie Buurmistrza dla postępu 0–1 (`zdania` z fabula.js, rosnąco). */
export const zdanieDla = (zdania, postep) => zdania.filter(([od]) => postep >= od).at(-1)[1];

/** Finał dla silnik/dziupla.js (opis nazw: silnik/podejrzani.js). */
export const BUURMISTRZ = Object.freeze({
  wybor: ({ fabula: { buurmistrz }, grafiki, event }) =>
    `<section class="se-buurmistrz-wstep"><div class="se-scena">${grafiki.scena("cien")}</div>
      <p class="se-kwestia"><strong>${event.gosc}</strong><span>${buurmistrz.wstep}</span></p></section>`,

  // Przycisk pod sceną z cieniem, rozmowa z Buurmistrzem, krzyżowanie rur i ostatnia rozmowa (`zakoncz`).
  podlacz(body, { fabula: { buurmistrz, strych: slowa }, grafiki }, { sound, rozmowa, pokaz, zakoncz, poWidoku }) {
    function walka() {
      let widok = null;
      let zdanie = null;
      let teraz = "";
      const zegary = [];
      const mow = (tekst) => {
        if (zdanie && tekst !== teraz) zdanie.textContent = tekst;
        teraz = tekst;
      };
      pokaz("buurmistrz", {
        html: `<section class="se-lowy"><p class="se-kwestia"><strong>Buurmistrz</strong><span data-lowy-zdanie role="status"></span></p>
            <div data-lowy-strych></div><p class="se-podpowiedz" data-lowy-pomoc>${buurmistrz.zadanie}</p></section>`,
        przyciski: [
          przyciskPomocy(
            slowa,
            () => widok.pomoz(),
            (tekst) => {
              body.querySelector("[data-lowy-pomoc]").textContent = tekst;
            },
          ),
        ],
      });
      zdanie = body.querySelector("[data-lowy-zdanie]");
      widok = pokazStrych(body.querySelector("[data-lowy-strych]"), {
        id: "burmistrz",
        tlo: grafiki.strych(),
        opis: slowa.klawisze,
        sound,
        ruch: (postep) => mow(zdanieDla(buurmistrz.zdania, postep)),
        zdarzenie(nazwa) {
          if (nazwa !== "koniec") return;
          sound("krysztal");
          body.querySelector(".se-strych").classList.add("is-jasno");
          body.querySelector("[data-lowy-pomoc]").textContent = buurmistrz.po;
          zegary.push(setTimeout(zakoncz, spokojnie() ? 600 : 1900));
        },
      });
      poWidoku(() => {
        for (const zegar of zegary) clearTimeout(zegar);
        widok.destroy();
      });
    }
    const wejdz = document.createElement("button");
    wejdz.type = "button";
    wejdz.className = "se-przycisk is-glowny";
    wejdz.dataset.eventAkcja = "strych";
    wejdz.textContent = buurmistrz.wejdz;
    wejdz.addEventListener("click", () => {
      sound("boss-faza");
      rozmowa(buurmistrz.rozmowa, [{ tekst: buurmistrz.zacznij, glowny: true, akcja: "krzyzuj", klik: walka }]);
    });
    body.querySelector(".se-buurmistrz-wstep").after(wejdz);
    wejdz.focus({ preventScroll: true });
  },
});
