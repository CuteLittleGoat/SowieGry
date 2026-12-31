// Event „Krytyczne Hu-hu” — finał: Kalendarz, największy wróg każdej drużyny. Trzeba namówić cztery osoby na jeden termin:
// gracz wybiera jeden z trzech wylosowanych argumentów i rzuca złotą k20. Nieudany rzut daje +5 do następnego, więc nikt nie utknie. Z każdą osobą przy
// stole Kalendarz maleje. Ostatni rzut na „dziś” to zawsze jedynka, a Koza Kamerdyner zlizuje z niej okruszek i zostaje 20.
// Kto wyjdzie w trakcie, zaczyna finał od nowa; rozegrane przygody zostają.
import { createTaca } from "./kostki.js";
import { pokazRuchy } from "./stol.js";
import { kostka } from "./zasady.js";

/** Ile wystarczy wyrzucić: próg argumentu mniej 5 za każdy nieudany rzut, ale nie mniej niż 2. */
export const ileTrzeba = (prog, nieudane) => Math.max(2, prog - 5 * nieudane);

/** Trzy argumenty z puli, w kolejności z fabuły: za każdym razem trochę inna rozmowa. */
export function wylosujArgumenty(argumenty, los = Math.random) {
  const wybrane = argumenty
    .map((argument) => ({ argument, kolej: los() }))
    .sort((a, b) => a.kolej - b.kolej)
    .slice(0, 3)
    .map(({ argument }) => argument);
  return argumenty.filter((argument) => wybrane.includes(argument));
}

const zlotaKostka = () => [{ rodzaj: "k20", kolor: "zloto", wartosc: 0, dobra: false, polizana: false }];

/** Finał dla silnik/dziupla.js (opis nazw: silnik/podejrzani.js). */
export const KALENDARZ = Object.freeze({
  wybor: ({ fabula: { kalendarz }, grafiki, event }) =>
    `<section class="se-kalendarz-wstep"><div class="se-scena">${grafiki.scena("cien")}</div>
      <p class="se-kwestia"><strong>${event.gosc}</strong><span>${kalendarz.wstep}</span></p></section>`,

  podlacz(body, { event, fabula: { kalendarz: slowa, stol }, grafiki }, { sound, rozmowa, pokaz, zakoncz, poWidoku }) {
    const { druzyna } = slowa;
    const zebrani = [];
    const kwestia = (kto, tekst, klasa = "") =>
      `<p class="se-kwestia${klasa}" role="status"><strong>${kto}</strong><span>${tekst}</span></p>`;
    // Kalendarz i osoba, z którą rozmawia gracz, mówią w jednym dymku (mieści się na małym telefonie).
    const widokWalki = (osoba) =>
      `<div class="se-scena">${grafiki.walka(zebrani.length, zebrani, osoba?.id ?? null)}</div>
      <div class="se-kwestia is-scena" role="status">${[
        { kto: "Kalendarz", tekst: slowa.zdania[zebrani.length] },
        ...(osoba ? [{ kto: osoba.kto, tekst: osoba.wymowka }] : []),
      ]
        .map(({ kto, tekst }) => `<p><strong>${kto}</strong><span>${tekst}</span></p>`)
        .join("")}</div>`;

    // Kto następny: wymówka i trzy argumenty; po czwartej osobie zostaje „dziś”.
    function runda() {
      const osoba = druzyna[zebrani.length];
      if (!osoba) {
        pokaz("kalendarz", {
          html: widokWalki(null),
          przyciski: [{ tekst: slowa.dzis, glowny: true, akcja: "dzis", klik: rzutNaDzis }],
        });
        return;
      }
      const argumenty = wylosujArgumenty(osoba.argumenty);
      pokaz("kalendarz", {
        html: `${widokWalki(osoba)}
          <div class="se-pomysly" role="group" aria-label="${slowa.wybierz}">${argumenty
            .map(
              ({ tekst, prog }, index) =>
                `<button type="button" class="se-pomysl" data-argument="${index}"><b aria-hidden="true">${index + 1}</b><span>${tekst}</span><small>${slowa.trzeba} ${prog}</small></button>`,
            )
            .join("")}</div>`,
      });
      for (const button of body.querySelectorAll("[data-argument]"))
        button.addEventListener("click", () => {
          sound("klik");
          namawiaj(osoba, argumenty[Number(button.dataset.argument)]);
        });
    }

    // Taca ze złotą k20: naglowek nad tacą, stan pod tacą; `rzuc` dostaje siłę pstryknięcia.
    function tacaZeZlota(naglowek, zdanie, rzuc) {
      pokaz("kalendarz", {
        html: `${naglowek}<div data-taca-miejsce></div><p class="se-stan-rzutu" data-stan role="status">${zdanie}</p><div class="se-ruchy" data-ruchy></div>`,
      });
      const kostki = zlotaKostka();
      const taca = createTaca(body.querySelector("[data-taca-miejsce]"), { sound, rzut: rzuc });
      taca.ustaw(kostki);
      poWidoku(() => taca.destroy());
      return {
        kostki,
        taca,
        stan: body.querySelector("[data-stan]"),
        ruchy: body.querySelector("[data-ruchy]"),
      };
    }

    function namawiaj(osoba, argument) {
      let nieudane = 0;
      let trwa = false;
      const trzeba = () => `<b>${slowa.trzeba} ${ileTrzeba(argument.prog, nieudane)}</b>`;
      const stol20 = tacaZeZlota(
        kwestia(`${osoba.kto} ${slowa.slucha}`, `„${argument.tekst}”.`, " is-pomysl"),
        trzeba(),
        (sila) => rzuc(sila),
      );
      const { kostki, taca, stan, ruchy } = stol20;
      const doRzutu = () =>
        pokazRuchy(ruchy, [{ tekst: slowa.rzuc, glowny: true, akcja: "rzuc", klik: () => rzuc(null) }]);
      async function rzuc(sila) {
        if (trwa) return;
        trwa = true;
        pokazRuchy(ruchy, []);
        const wartosc = kostka(20, Math.random);
        const udany = wartosc >= ileTrzeba(argument.prog, nieudane);
        Object.assign(kostki[0], { wartosc, dobra: udany });
        await taca.rzuc([0], kostki, sila);
        taca.odswiez(kostki);
        if (!udany) {
          nieudane += 1;
          sound("babelki");
          stan.innerHTML = `${trzeba()}<span>${osoba.kto}: ${osoba.nie} ${slowa.premia}</span>`;
          trwa = false;
          doRzutu();
          return;
        }
        // `trwa` zostaje: po udanym rzucie taca już nie przyjmuje kolejnych.
        sound("gwiazdka");
        stan.innerHTML = `<b>${osoba.kto}: ${argument.tak}</b>${osoba.dopisek ? `<span>${event.gosc}: ${osoba.dopisek}</span>` : ""}`;
        pokazRuchy(ruchy, [
          {
            tekst: zebrani.length + 1 < druzyna.length ? slowa.dalej : slowa.ostatni,
            glowny: true,
            akcja: "dalej",
            klik() {
              zebrani.push(osoba.id);
              runda();
            },
          },
        ]);
      }
      doRzutu();
    }

    function rzutNaDzis() {
      let trwa = false;
      const { kostki, taca, stan, ruchy } = tacaZeZlota(
        kwestia("Kalendarz", slowa.zdania.at(-1), " is-pomysl"),
        `<b>${slowa.dzisRzut}</b>`,
        (sila) => rzuc(sila),
      );
      async function rzuc(sila) {
        if (trwa) return;
        trwa = true;
        pokazRuchy(ruchy, []);
        Object.assign(kostki[0], { wartosc: 1, dobra: false });
        await taca.rzuc([0], kostki, sila);
        taca.odswiez(kostki);
        sound("boss-faza");
        stan.innerHTML = `<b>Kalendarz: ${slowa.jedynka}</b>`;
        pokazRuchy(ruchy, [{ tekst: slowa.lizPrzycisk, glowny: true, akcja: "poliz", klik: polizZlota }]);
      }
      async function polizZlota() {
        pokazRuchy(ruchy, []);
        stan.innerHTML = `<b>${stol.mistrz}</b><span>${slowa.liz}</span>`;
        await taca.poliz([0]);
        Object.assign(kostki[0], { wartosc: 20, dobra: true, polizana: true });
        taca.odswiez(kostki);
        sound("krysztal");
        stan.innerHTML = `<b>${stol.mistrz}</b><span>${slowa.dwadziescia}</span>`;
        pokazRuchy(ruchy, [{ tekst: slowa.koniec, glowny: true, akcja: "termin", klik: zakoncz }]);
      }
      pokazRuchy(ruchy, [{ tekst: slowa.rzuc, glowny: true, akcja: "rzuc", klik: () => rzuc(null) }]);
    }

    const wejdz = document.createElement("button");
    wejdz.type = "button";
    wejdz.className = "se-przycisk is-glowny";
    wejdz.dataset.eventAkcja = "kalendarz";
    wejdz.textContent = slowa.wejdz;
    wejdz.addEventListener("click", () => {
      sound("boss-faza");
      rozmowa(slowa.rozmowa, [{ tekst: slowa.zacznij, glowny: true, akcja: "boj", klik: runda }]);
    });
    body.querySelector(".se-kalendarz-wstep").after(wejdz);
    wejdz.focus({ preventScroll: true });
  },
});
