// Event „Krytyczne Hu-hu” — stół w Dziupli: jedna przygoda od „Siadamy!” do zakończenia (zadanie rodzaju `sesja`,
// silnik/dziupla.js). Kolejno: wstęp, wybór bohatera (w Młotku Fantasy losuje go tabela), trzy sceny po trzy pomysły, rzut
// na tacy (kostki.js, zasady.js) i zakończenie według liczby udanych scen. Zapis jest na końcu, a przerwana przygoda
// zaczyna się od nowa; to kilka minut i nie ma jak przegrać.
import { createTaca } from "./kostki.js";
import { PRZYGODY, punkty } from "./przygody.js";
import { CECHY, LIZNIECIA, createRzut, kostka, szansaSlowem } from "./zasady.js";

const NAZWY_CECH = Object.freeze(Object.fromEntries(CECHY.map(({ id, nazwa }) => [id, nazwa])));

/** Cechy bohatera: litery S.O.W.A. z kropkami (1–5). */
export const cechyHtml = (cechy) =>
  `<span class="se-cechy">${CECHY.map(
    ({ id, nazwa }) =>
      `<span class="se-cecha" title="${nazwa}"><b>${id.toUpperCase()}</b><i style="--ile:${cechy[id]}" role="img" aria-label="${nazwa} ${cechy[id]} na 5"></i></span>`,
  ).join("")}</span>`;

/** Przyciski, które zmieniają się podczas rzutu: [{ tekst, glowny, akcja, klik }]; fokus na głównym. */
export function pokazRuchy(miejsce, ruchy) {
  miejsce.replaceChildren(
    ...ruchy.map(({ tekst, glowny = false, akcja, klik, wylaczony = false }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `se-przycisk${glowny ? " is-glowny" : ""}`;
      button.dataset.eventAkcja = akcja;
      button.textContent = tekst;
      button.disabled = wylaczony;
      button.addEventListener("click", klik);
      return button;
    }),
  );
  miejsce.querySelector(".is-glowny")?.focus({ preventScroll: true });
}

/** Sesja w arkuszu Dziupli; `narzedzia` opisane w silnik/dziupla.js (`sesja`). */
export function sesjaPrzyStole(body, { fabula, grafiki }, wskazowka, { sound, pokaz, koniec, wroc, poWidoku }) {
  const { stol: slowa } = fabula;
  const { przygoda: gra } = wskazowka;
  const przygoda = PRZYGODY[gra];
  const los = Math.random;
  // Stan przygody.
  let bohater = null;
  let numer = 0;
  let udane = 0;
  let krytyki = 0;
  let liz = LIZNIECIA;
  let lizZdanie = Math.floor(los() * slowa.liz.length);
  let akcje = 2;

  const kwestia = (kto, tekst, klasa = "") =>
    `<p class="se-kwestia${klasa}" role="status"><strong>${kto}</strong><span>${tekst}</span></p>`;
  const obraz = (svg) => `<div class="se-scena">${svg}</div>`;

  function wstep() {
    udane = krytyki = numer = 0;
    liz = LIZNIECIA;
    akcje = 2;
    pokaz("sesja", {
      html: `${obraz(grafiki.stolik(gra))}${kwestia(slowa.mistrz, przygoda.wstep)}`,
      przyciski: [
        {
          tekst: slowa.dalej,
          glowny: true,
          akcja: "dalej",
          klik: () =>
            pokaz("sesja", {
              html: `${obraz(grafiki.stolik(gra))}${kwestia(przygoda.powitanie.kto, przygoda.powitanie.tekst)}`,
              przyciski: [
                {
                  tekst: slowa.siadamy,
                  glowny: true,
                  akcja: "siadamy",
                  klik: () => (przygoda.losowani ? losujBohatera() : wybierzBohatera()),
                },
              ],
            }),
        },
      ],
    });
  }

  // ---------- Bohater ----------

  const kartaBohatera = ({ id, imie, opis, cechy }) =>
    `<span class="se-bohater-obraz">${grafiki.postac(id)}</span><span class="se-bohater-opis"><strong>${imie}</strong><small>${opis}</small>${cechyHtml(cechy)}</span>`;

  function wybierzBohatera() {
    pokaz("sesja", {
      html: `<h3 class="se-naglowek">${slowa.wybierz}</h3><div class="se-bohaterowie">${przygoda.bohaterowie
        .map(
          (entry) =>
            `<button type="button" class="se-bohater" data-bohater="${entry.id}">${kartaBohatera(entry)}</button>`,
        )
        .join("")}</div>`,
    });
    for (const button of body.querySelectorAll("[data-bohater]"))
      button.addEventListener("click", () => {
        bohater = przygoda.bohaterowie.find((entry) => entry.id === button.dataset.bohater);
        sound("hu-hu");
        scena();
      });
  }

  // Młotek Fantasy: profesję wskazuje rzut k10.
  function losujBohatera() {
    let taca = null;
    let trwa = false;
    const stan = [{ rodzaj: "k10", kolor: "blekit", wartosc: 0, dobra: true, polizana: false }];
    pokaz("sesja", {
      html: `<h3 class="se-naglowek is-losowanie">${slowa.wybierz}</h3><div data-taca-miejsce></div><div data-wylosowany></div><div class="se-ruchy" data-ruchy></div>`,
    });
    const ruchy = body.querySelector("[data-ruchy]");
    const wylosowany = body.querySelector("[data-wylosowany]");
    async function rzuc(impuls) {
      if (trwa) return;
      trwa = true;
      pokazRuchy(ruchy, []);
      stan[0].wartosc = kostka(10, los) - 1;
      await taca.rzuc([0], stan, impuls);
      taca.odswiez(stan);
      bohater = przygoda.bohaterowie[stan[0].wartosc % przygoda.bohaterowie.length];
      wylosowany.innerHTML = `<p class="se-podpowiedz-stolu" role="status">${slowa.wylosowano}</p><div class="se-bohater is-karta" data-bohater="${bohater.id}">${kartaBohatera(bohater)}</div>`;
      sound("fiu");
      trwa = false;
      pokazRuchy(ruchy, [
        { tekst: slowa.gram, glowny: true, akcja: "gram", klik: () => scena() },
        { tekst: slowa.losujJeszcze, akcja: "losuj", klik: () => rzuc(null) },
      ]);
    }
    taca = createTaca(body.querySelector("[data-taca-miejsce]"), { sound, rzut: rzuc });
    taca.ustaw(stan);
    pokazRuchy(ruchy, [{ tekst: slowa.losuj, glowny: true, akcja: "losuj", klik: () => rzuc(null) }]);
    poWidoku(() => taca.destroy());
  }

  // ---------- Sceny ----------

  const teraz = () => przygoda.sceny[numer];

  function scena() {
    const { id, tytul, tekst, pomysly } = teraz();
    const drugaProba = gra === "wypad" && akcje < 2;
    pokaz("sesja", {
      html: `${obraz(grafiki.przygoda(id, undefined, bohater.id))}
        <p class="se-kwestia is-scena" role="status"><strong>${slowa.scena} ${numer + 1} z ${przygoda.sceny.length}: ${tytul}</strong><span>${drugaProba ? slowa.drugaProba : tekst}</span></p>
        <div class="se-pomysly" role="group" aria-label="${slowa.coRobisz}">${pomysly
          .map(
            ({ cecha, tekst: napis }, index) =>
              `<button type="button" class="se-pomysl" data-pomysl="${index}"><b aria-label="${NAZWY_CECH[cecha]}">${cecha.toUpperCase()}</b><span>${napis}</span><small>${szansaSlowem(gra, bohater.cechy[cecha])}</small></button>`,
          )
          .join("")}</div>`,
    });
    for (const button of body.querySelectorAll("[data-pomysl]"))
      button.addEventListener("click", () => {
        sound("klik");
        rzut(pomysly[Number(button.dataset.pomysl)]);
      });
  }

  // Rzut na pomysł: taca, stan rzutu jednym zdaniem i przyciski, które teraz mają sens.
  function rzut(pomysl) {
    const zasada = createRzut({ gra, cecha: bohater.cechy[pomysl.cecha], los, czerwone: bohater.czerwone });
    const { stan } = zasada;
    let trwa = false;
    let taca = null;
    pokaz("sesja", {
      html: `<p class="se-kwestia is-pomysl"><strong>${NAZWY_CECH[pomysl.cecha]} ${bohater.cechy[pomysl.cecha]}: ${pomysl.tekst}</strong><span>${przygoda.zasada}</span></p>
        <div data-taca-miejsce></div><p class="se-stan-rzutu" data-stan role="status"></p><div class="se-ruchy" data-ruchy></div>`,
    });
    const ruchy = body.querySelector("[data-ruchy]");
    const zdanie = body.querySelector("[data-stan]");

    // Zdanie pod tacą: próg i co leży.
    function opis(dopisek = "") {
      const czesci = [];
      if (gra === "neurosowa") {
        czesci.push(`${slowa.prog}: ${stan.prog}`);
        if (stan.faza === "po") czesci.push(`${slowa.dobre}: ${stan.ile} z 2`);
        czesci.push(`${slowa.wprawa}: ${stan.wprawa}`);
      } else if (gra === "wypad") czesci.push(`${slowa.szansa}: ${stan.prog}%`, `${slowa.akcje}: ${akcje}`);
      else if (gra === "mlotek") {
        czesci.push(`${slowa.prog}: ${stan.prog}`);
        if (stan.faza === "po") czesci.push(`Wypadło: ${stan.liczba}`);
      } else {
        czesci.push(`Rzut ${stan.etap} z 2`);
        if (stan.faza === "po") czesci.push(`${slowa.dobre}: ${stan.ile}`);
      }
      zdanie.innerHTML = `<b>${czesci.join(" · ")}</b>${dopisek ? `<span>${dopisek}</span>` : ""}`;
    }

    // Co można zrobić po rzucie.
    function poRzucie(dopisek = "") {
      trwa = false;
      taca.odswiez(stan.kostki);
      if (zasada.maDrugiRzut()) {
        opis(dopisek);
        pokazRuchy(ruchy, [{ tekst: slowa.rzucZnowu, glowny: true, akcja: "rzuc", klik: () => drugiRzut() }]);
        return;
      }
      if (stan.udany) {
        sound("gwiazdka");
        opis(stan.krytyk ? przygoda.krytyk : slowa.udane);
        pokazRuchy(ruchy, [{ tekst: slowa.dalej, glowny: true, akcja: "wynik", klik: () => wynik(pomysl, stan) }]);
        return;
      }
      const pudlo = gra === "wypad" ? przygoda.pudlo[Number(stan.prog >= 70)] : "";
      const rada = stan.starczy ? slowa.wprawaOpis : stan.warto ? slowa.wartoZamienic : liz ? "" : slowa.suchy;
      opis([dopisek || pudlo || slowa.nieudane, rada].filter(Boolean).join(" "));
      const lista = [];
      if (gra === "mlotek" && stan.zamiana)
        lista.push({
          tekst: slowa.zamien,
          glowny: stan.warto,
          akcja: "zamien",
          klik() {
            zasada.zamien();
            sound("fiu");
            poRzucie();
          },
        });
      if (liz)
        lista.push({
          tekst: `${slowa.poliz} (${liz})`,
          glowny: !stan.warto && !stan.starczy,
          akcja: "poliz",
          klik: () => lizniecie(),
        });
      lista.push(
        gra === "wypad" && akcje > 1
          ? {
              tekst: slowa.inaczej,
              glowny: !liz,
              akcja: "druga",
              klik() {
                akcje -= 1;
                scena();
              },
            }
          : { tekst: slowa.trudno, glowny: !liz && !stan.warto, akcja: "trudno", klik: () => wynik(pomysl, stan) },
      );
      pokazRuchy(ruchy, lista);
    }

    async function rzuc(impuls = null) {
      if (trwa || stan.faza !== "przed") return;
      trwa = true;
      pokazRuchy(ruchy, []);
      const ktore = zasada.rzuc();
      await taca.rzuc(ktore, stan.kostki, impuls);
      poRzucie();
    }
    // Młotek 40 000: odpadłe kostki znikają z tacy i od razu leci drugi rzut.
    function drugiRzut(impuls = null) {
      if (trwa || !zasada.dalej()) return;
      taca.odswiez(stan.kostki);
      opis();
      rzuc(impuls);
    }
    async function lizniecie() {
      if (trwa || !liz || !zasada.moznaPolizac()) return;
      trwa = true;
      liz -= 1;
      lizZdanie += 1;
      pokazRuchy(ruchy, []);
      const ktore = zasada.poliz();
      zdanie.innerHTML = `<b>${slowa.mistrz}</b><span>${gra === "wypad" ? slowa.lizEkran : gra === "mlotek40" ? slowa.lizWiadro : slowa.liz[lizZdanie % slowa.liz.length]}</span>`;
      await taca.poliz(ktore);
      await taca.rzuc(ktore, stan.kostki, null);
      poRzucie(stan.udany ? "" : slowa.nieudane);
    }

    taca = createTaca(body.querySelector("[data-taca-miejsce]"), {
      sound,
      // Neurosowa: stuknięcie złej kostki wydaje punkt wprawy.
      stukniecie(index) {
        if (trwa || !zasada.obniz(index)) return;
        sound("tykanie");
        poRzucie();
      },
      rzut: (impuls) => (zasada.maDrugiRzut() ? drugiRzut(impuls) : rzuc(impuls)),
    });
    taca.ustaw(stan.kostki, stan.prog);
    opis(gra === "wypad" ? slowa.rzucEkran : slowa.rzucPalcem);
    pokazRuchy(ruchy, [{ tekst: slowa.rzuc, glowny: true, akcja: "rzuc", klik: () => rzuc() }]);
    poWidoku(() => taca.destroy());
  }

  // Skutek pomysłu, głos kogoś przy stole i następna scena albo zakończenie.
  function wynik(pomysl, { udany, krytyk }) {
    const { id, glos } = teraz();
    if (udany) udane += 1;
    if (krytyk) krytyki += 1;
    akcje = 2;
    sound(udany ? "powerup-start" : "babelki");
    pokaz("sesja", {
      html: `${obraz(grafiki.przygoda(id, udany, bohater.id))}${kwestia(udany ? slowa.udane : slowa.nieudane, udany ? pomysl.udany : pomysl.nieudany, udany ? " is-udany" : " is-nieudany")}
        <div class="se-glos"><span class="se-glos-obraz">${grafiki.przyStole(glos.kto)}</span><p><strong>${glos.kto}</strong><span>${glos.tekst}</span>${
          glos.dopisek ? `<small>${slowa.mistrz}: ${glos.dopisek}</small>` : ""
        }</p></div>`,
      przyciski: [
        {
          tekst: slowa.dalej,
          glowny: true,
          akcja: "dalej",
          klik() {
            numer += 1;
            if (numer < przygoda.sceny.length) scena();
            else zakonczenie();
          },
        },
      ],
    });
  }

  function zakonczenie() {
    koniec(udane);
    sound(udane > 1 ? "fanfara" : "nuta");
    pokaz("sesja", {
      html: `${obraz(grafiki.zakonczenie(gra, bohater.id))}${kwestia(slowa.mistrz, przygoda.konce[udane])}
        <p class="se-karta-postaci" data-sesja-wynik="${udane}">${grafiki.wynikSesji(udane)}<span class="se-karta-opis"><strong>${bohater.imie}</strong><span>${slowa.udaneSceny}: ${udane} z ${przygoda.sceny.length}</span><span>${slowa.punkty}: ${punkty(udane, krytyki)}</span></span></p>`,
      przyciski: [
        { tekst: slowa.wroc, glowny: true, akcja: "wroc", klik: wroc },
        { tekst: slowa.jeszczeRaz, akcja: "jeszcze-raz", klik: wstep },
      ],
    });
  }

  wstep();
}
