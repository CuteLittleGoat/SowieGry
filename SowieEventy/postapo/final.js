// Event „Ostatnia czysta skarpetka” — finał (Analiza 20): jedenaście czystych skarpetek, pięć par i jedna bez pary. Gracz
// stuka dwie takie same. Pomyłka niczego nie zabiera, a ostatnia skarpetka okazuje się rękawem kurtki. Kto wyjdzie
// w trakcie, zaczyna parowanie od nowa — zapasy i pranie zostają.
import { PARY, skarpetka } from "./ubrania.js";

/** Kosz skarpetek w losowej kolejności: każdy wzór z `PARY` dwa razy i `rekaw` raz. */
export function losujKosz(los = Math.random) {
  const kosz = [...PARY, ...PARY, "rekaw"];
  for (let index = kosz.length - 1; index > 0; index -= 1) {
    const inny = Math.min(index, Math.floor(los() * (index + 1)));
    [kosz[index], kosz[inny]] = [kosz[inny], kosz[index]];
  }
  return kosz;
}

const rysunek = (id) => `<svg viewBox="-2 -2 66 76" aria-hidden="true">${skarpetka(id)}</svg>`;

// Jedna rozgrywka w arkuszu; `koniec()` — po odkryciu, że ostatnia skarpetka to rękaw.
function graj(korzen, { skarpetki: teksty, sound, koniec }) {
  const przyciski = [...korzen.querySelectorAll("[data-skarpetka]")];
  const zdanie = korzen.querySelector("[data-skarpetki-zdanie]");
  const sznurek = korzen.querySelector("[data-skarpetki-pary]");
  const odkryj = korzen.querySelector('[data-event-akcja="odkryj"]');
  let wybrana = null;
  let pary = 0;

  function odznacz() {
    wybrana?.setAttribute("aria-pressed", "false");
    wybrana = null;
  }
  function stuknij(przycisk) {
    const wzor = przycisk.dataset.skarpetka;
    if (przycisk === wybrana) {
      odznacz();
      zdanie.textContent = teksty.patrz;
      return;
    }
    if (!wybrana) {
      wybrana = przycisk;
      przycisk.setAttribute("aria-pressed", "true");
      sound("klik", { pitch: 1.1 });
      zdanie.textContent = wzor === "rekaw" ? teksty.skorzana : teksty.jedna;
      return;
    }
    if (wybrana.dataset.skarpetka !== wzor) {
      odznacz();
      sound("hu-hu", { pitch: 0.8 });
      zdanie.textContent = teksty.zle;
      return;
    }
    // Para: obie skarpetki idą na sznurek.
    for (const skonczona of [wybrana, przycisk]) {
      skonczona.disabled = true;
      skonczona.classList.add("is-para");
      skonczona.setAttribute("aria-pressed", "false");
    }
    wybrana = null;
    sznurek.insertAdjacentHTML("beforeend", `<li>${rysunek(wzor)}${rysunek(wzor)}</li>`);
    zdanie.textContent = teksty.pary[pary];
    pary += 1;
    korzen.dataset.skarpetki = String(pary);
    sound("zakup", { pitch: 0.9 + pary * 0.1 });
    if (pary < PARY.length) return;
    korzen.dataset.skarpetki = "ostatnia";
    zdanie.textContent = `${teksty.pary[pary - 1]} ${teksty.ostatnia}`;
    const ostatnia = przyciski.find((entry) => entry.dataset.skarpetka === "rekaw");
    ostatnia.classList.add("is-ostatnia");
    ostatnia.disabled = true;
    odkryj.hidden = false;
    odkryj.focus({ preventScroll: true });
  }
  for (const przycisk of przyciski) przycisk.addEventListener("click", () => stuknij(przycisk));
  odkryj.addEventListener("click", koniec);
  zdanie.textContent = teksty.patrz;
  przyciski[0].focus({ preventScroll: true });
}

/** Finał dla silnik/dziupla.js (opis nazw: silnik/podejrzani.js). */
export const SKARPETKI = Object.freeze({
  wybor: ({ fabula: { skarpetki }, grafiki, event }) =>
    `<section class="se-skarpetki-wstep"><div class="se-scena">${grafiki.scena("skarpetki")}</div>
      <p class="se-kwestia"><strong>${event.gosc}</strong><span>${skarpetki.wstep}</span></p></section>`,

  // Przycisk pod kwestią, a po nim kosz skarpetek i ostatnia rozmowa (`zakoncz`).
  podlacz(body, { fabula: { skarpetki } }, { sound, pokaz, zakoncz, los = Math.random }) {
    const zacznij = document.createElement("button");
    zacznij.type = "button";
    zacznij.className = "se-przycisk is-glowny";
    zacznij.dataset.eventAkcja = "skarpetki";
    zacznij.textContent = skarpetki.zacznij;
    zacznij.addEventListener("click", () => {
      sound("hu-hu");
      pokaz("skarpetki", {
        html: `<section class="se-skarpetki" data-skarpetki="0">
          <ul class="se-skarpetki-pary" data-skarpetki-pary aria-label="Gotowe pary"></ul>
          <p class="se-skarpetki-zdanie" data-skarpetki-zdanie role="status"></p>
          <div class="se-skarpetki-kosz">${losujKosz(los)
            .map(
              (wzor) =>
                `<button type="button" class="se-skarpetka" data-skarpetka="${wzor}" aria-pressed="false" aria-label="${skarpetki.nazwy[wzor]}">${rysunek(wzor)}</button>`,
            )
            .join("")}</div>
          <button type="button" class="se-przycisk is-glowny" data-event-akcja="odkryj" hidden>${skarpetki.odkryj}</button></section>`,
      });
      graj(body.querySelector(".se-skarpetki"), { skarpetki, sound, koniec: zakoncz });
    });
    body.querySelector(".se-skarpetki-wstep").after(zacznij);
    zacznij.focus({ preventScroll: true });
  },
});
