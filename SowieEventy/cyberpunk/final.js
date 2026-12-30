// Event „Bunt Tostera 3000” — finał (Analiza 19): Prezes Toster pyta o hasło. Cztery przyciski migają po kolei, a gracz
// powtarza kolejność trzy razy (3, 4 i 5 mignięć). Pomyłka niczego nie zabiera: toster marudzi i pokazuje to samo jeszcze
// raz. Kto wyjdzie w trakcie, zaczyna finał od nowa — zadania z Neonowa zostają.

const NAZWY = Object.freeze(["grzanka", "serduszko", "piorun", "gwiazdka"]);
const MIGNIECIE = 420;
const PRZERWA = 200;

const spokojnie = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) ||
  document.documentElement.classList.contains("sowie-reduced-effects");

/**
 * Kolejność mignięć: `ile` numerów przycisków (0–3) z losowania `los()`; ten sam przycisk nigdy nie miga dwa razy pod
 * rząd, bo dwa mignięcia trudno wtedy odróżnić od jednego.
 */
export function losujHaslo(ile, los = Math.random) {
  const haslo = [];
  while (haslo.length < ile) {
    const wolne = [0, 1, 2, 3].filter((znak) => znak !== haslo[haslo.length - 1]);
    haslo.push(wolne[Math.min(wolne.length - 1, Math.floor(los() * wolne.length))]);
  }
  return haslo;
}

/** Wyświetlacz tostera: litery hasła, które już pasują, i kreski w miejscu brakujących. */
export function wyswietl(napis, trafione, ile) {
  const widac = Math.round((napis.length * trafione) / ile);
  return napis.slice(0, widac) + "_".repeat(napis.length - widac);
}

// Jedna rozgrywka w arkuszu; `koniec()` — po ostatnim haśle. Zwraca funkcję sprzątającą.
function graj(korzen, { haslo: teksty, grafiki, sound, koniec, los }) {
  const przyciski = [...korzen.querySelectorAll("[data-haslo-znak]")];
  const zdanie = korzen.querySelector("[data-haslo-zdanie]");
  const ekran = korzen.querySelector("[data-haslo-ekran]");
  const prezes = korzen.querySelector("[data-haslo-prezes]");
  const pokazButton = korzen.querySelector('[data-event-akcja="pokaz"]');
  const zegary = new Set();
  let numer = 0;
  let kolejnosc = [];
  let trafione = 0;
  let slucha = false;

  const potem = (akcja, ms) => {
    const zegar = setTimeout(() => {
      zegary.delete(zegar);
      akcja();
    }, ms);
    zegary.add(zegar);
  };
  const krok = () => teksty.kroki[numer];
  const mina = (nazwa) => {
    prezes.innerHTML = grafiki.prezes(nazwa);
  };
  const pokazEkran = () => {
    ekran.textContent = wyswietl(krok().napis, trafione, krok().ile);
  };
  function wlacz(tak) {
    slucha = tak;
    korzen.dataset.haslo = tak ? "powtorz" : "patrz";
    pokazButton.disabled = !tak;
    for (const przycisk of przyciski) przycisk.disabled = !tak;
  }
  function blysk(znak, ms = MIGNIECIE) {
    przyciski[znak].classList.add("is-swieci");
    potem(() => przyciski[znak].classList.remove("is-swieci"), ms);
    sound("klik", { pitch: 0.8 + znak * 0.25 });
  }

  // Toster miga całym hasłem, a potem czeka na gracza.
  function pokaz() {
    wlacz(false);
    trafione = 0;
    pokazEkran();
    zdanie.textContent = teksty.patrz;
    const tempo = MIGNIECIE + PRZERWA;
    kolejnosc.forEach((znak, index) => potem(() => blysk(znak), 700 + index * tempo));
    potem(
      () => {
        mina("zly");
        zdanie.textContent = teksty.powtorz;
        wlacz(true);
        przyciski[0].focus({ preventScroll: true });
      },
      700 + kolejnosc.length * tempo,
    );
  }
  function nowe() {
    kolejnosc = losujHaslo(krok().ile, los);
    korzen.dataset.hasloKrok = String(numer + 1);
    mina("zly");
    pokaz();
  }

  function stuknij(znak) {
    if (!slucha) return;
    blysk(znak, 220);
    if (znak !== kolejnosc[trafione]) {
      wlacz(false);
      korzen.dataset.haslo = "blad";
      mina("dumny");
      sound("hu-hu", { pitch: 0.7 });
      zdanie.textContent = teksty.blad;
      potem(pokaz, 1300);
      return;
    }
    trafione += 1;
    pokazEkran();
    if (trafione < kolejnosc.length) return;
    // Całe hasło: toster narzeka i chce dłuższego, a po ostatnim się poddaje.
    wlacz(false);
    sound("rekord");
    zdanie.textContent = krok().po;
    const ostatnie = numer === teksty.kroki.length - 1;
    mina(ostatnie ? "smutny" : "dumny");
    korzen.dataset.haslo = ostatnie ? "koniec" : "dobrze";
    if (ostatnie) potem(koniec, spokojnie() ? 1200 : 1900);
    else {
      numer += 1;
      potem(nowe, 2000);
    }
  }

  przyciski.forEach((przycisk, znak) => przycisk.addEventListener("click", () => stuknij(znak)));
  pokazButton.addEventListener("click", () => slucha && pokaz());
  nowe();
  return () => {
    for (const zegar of zegary) clearTimeout(zegar);
    zegary.clear();
  };
}

/** Finał dla silnik/dziupla.js (opis nazw: silnik/podejrzani.js). */
export const HASLO = Object.freeze({
  wybor: ({ fabula: { haslo }, grafiki, event }) =>
    `<section class="se-haslo-wstep"><div class="se-scena">${grafiki.scena("przemowa")}</div>
      <p class="se-kwestia"><strong>${event.gosc}</strong><span>${haslo.wstep}</span></p></section>`,

  // Przycisk pod kwestią, a po nim toster z hasłem i ostatnia rozmowa (`zakoncz`).
  podlacz(body, { fabula: { haslo }, grafiki }, { sound, pokaz, zakoncz, poWidoku, los = Math.random }) {
    const zacznij = document.createElement("button");
    zacznij.type = "button";
    zacznij.className = "se-przycisk is-glowny";
    zacznij.dataset.eventAkcja = "haslo";
    zacznij.textContent = haslo.zacznij;
    zacznij.addEventListener("click", () => {
      sound("hu-hu");
      pokaz("haslo", {
        html: `<section class="se-haslo" data-haslo="patrz">
          <div class="se-haslo-prezes" data-haslo-prezes></div>
          <output class="se-haslo-ekran" data-haslo-ekran aria-label="Wyświetlacz tostera"></output>
          <p class="se-haslo-zdanie" data-haslo-zdanie role="status"></p>
          <div class="se-haslo-znaki">${NAZWY.map(
            (nazwa, index) =>
              `<button type="button" class="se-haslo-znak is-${nazwa}" data-haslo-znak="${index}" aria-label="${nazwa}">${grafiki.znak(index)}</button>`,
          ).join("")}</div></section>`,
        przyciski: [{ tekst: haslo.pokaz, akcja: "pokaz" }],
      });
      const korzen = body.querySelector(".se-haslo");
      // Przycisk silnika jest obok sekcji, więc przenosimy go do niej razem z paskiem.
      korzen.append(body.querySelector(".se-przyciski"));
      poWidoku(graj(korzen, { haslo, grafiki, sound, koniec: zakoncz, los }));
    });
    body.querySelector(".se-haslo-wstep").after(zacznij);
    zacznij.focus({ preventScroll: true });
  },
});
