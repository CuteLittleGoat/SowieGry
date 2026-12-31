// Event „Krytyczne Hu-hu” — stół w Dziupli: jedna przygoda od „Siadamy!” do zakończenia (zadanie rodzaju `sesja`,
// silnik/dziupla.js). Kolejno: wstęp i powitanie gościa, wybór bohatera (w Młotku Fantasy losuje go tabela) i cztery sceny:
// pierwsza, dwie wybrane na rozdrożach i ostatnia. W scenie są cztery pomysły, rozmowa („Zagadaj”: +1 do jednej cechy) i talent
// bohatera (raz w przygodzie, bez rzutu). Każdy bohater ma w każdej scenie własny pomysł i własną odpowiedź (kwestie/*.js),
// a szansa pomysłu i odpowiedzi zależy od jego cech: jest na przycisku, w procentach i słowem.
// Rzut jest na tacy (kostki.js, zasady.js), a zakończenie zależy od liczby udanych scen.
// Stan zapisuje się po wyborze bohatera, wyborze drogi i po każdej scenie, więc przerwaną przygodę można dokończyć później
// („Gram dalej”). Przegrać się nie da.
import { createTaca } from "./kostki.js";
import {
  KWESTIE,
  PRZYGODY,
  ROZDROZA,
  SCEN_W_SESJI,
  drogi,
  gwiazdki,
  odpowiedziBohatera,
  pomyslyBohatera,
  punkty,
  scenySprzedRozbudowy,
  wczytajGre,
} from "./przygody.js";
import { CECHY, LIZNIECIA, NAJWYZSZA, ZASADY, createRzut, kostka, opisSzansy, szansaRozmowy } from "./zasady.js";

/** Po tylu losowaniach profesji w Młotku Fantasy pojawia się wybór postaci. */
export const PROB_LOSU = 3;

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

/** Sceny, które gracz już zna w tej przygodzie: z zapisu, a po sesji sprzed rozbudowy eventu — tamte trzy. */
export const poznaneSceny = (przygoda, poznane, rozegrana) =>
  poznane.length || !rozegrana ? poznane : scenySprzedRozbudowy(PRZYGODY[przygoda]);

/** Sesja w arkuszu Dziupli; `narzedzia` opisane w silnik/dziupla.js (`sesja`). */
export function sesjaPrzyStole(
  body,
  { fabula, grafiki },
  wskazowka,
  { sound, pokaz, koniec, wroc, poWidoku, rozegrana, stol, zapamietaj },
) {
  const { stol: slowa } = fabula;
  const { przygoda: gra } = wskazowka;
  const przygoda = PRZYGODY[gra];
  const los = Math.random;
  const poznane = [...poznaneSceny(gra, stol.poznane, rozegrana)];
  let lizZdanie = Math.floor(los() * slowa.liz.length);
  // Młotek Fantasy: ile razy gracz losował profesję przy tym stole (po PROB_LOSU może ją wybrać).
  let losowania = 0;

  // Stan przygody, który trafia do zapisu (opis pól: wczytajGre w przygody.js).
  let stan = null;
  let bohater = null;
  // Stan sceny: punkty akcji (Wypad) i reakcja z rozmowy, która właśnie padła: { kto, tekst, dopisek }. Wynik rozmowy jest w zapisie
  // (`stan.rozmowa`: podniesiona cecha albo "-"), więc wstanie od stołu nie daje drugiej próby.
  let akcje = 2;
  let reakcja = null;

  const kwestia = (kto, tekst, klasa = "") =>
    `<p class="se-kwestia${klasa}" role="status"><strong>${kto}</strong><span>${tekst}</span></p>`;
  const obraz = (svg) => `<div class="se-scena">${svg}</div>`;
  const znajdzScene = (id) => przygoda.sceny.find((entry) => entry.id === id);
  const naKlik = (selektor, klik) => {
    for (const button of body.querySelectorAll(selektor)) button.addEventListener("click", () => klik(button));
  };
  const zapisz = () => zapamietaj({ gra: stan, poznane });
  const nowaScena = () => {
    akcje = 2;
    reakcja = null;
  };

  // ---------- Początek ----------

  // Przerwana przygoda czeka na stole: dalej albo od początku.
  function poczatek() {
    const zapisana = wczytajGre(przygoda, stol.gra);
    if (!zapisana) {
      wstep();
      return;
    }
    pokaz("sesja", {
      html: `${obraz(grafiki.stolik(gra))}${kwestia(slowa.mistrz, slowa.herbata)}`,
      przyciski: [
        {
          tekst: slowa.gramDalej,
          glowny: true,
          akcja: "gram-dalej",
          klik() {
            stan = zapisana;
            bohater = przygoda.bohaterowie.find(({ id }) => id === stan.bohater);
            nowaScena();
            nastepna();
          },
        },
        { tekst: slowa.odPoczatku, akcja: "od-poczatku", klik: wstep },
      ],
    });
  }

  function wstep() {
    stan = { bohater: "", sceny: [], wyniki: [], krytyki: 0, liz: LIZNIECIA, talent: false, teraz: "", rozmowa: "" };
    nowaScena();
    pokaz("sesja", {
      html: `${obraz(grafiki.stolik(gra))}${kwestia(slowa.mistrz, przygoda.wstep)}`,
      przyciski: [{ tekst: slowa.dalej, glowny: true, akcja: "dalej", klik: () => powitanie() }],
    });
  }

  // Gość mówi swoje, a gracz może odpowiedzieć: `padly` — odpowiedzi, które już padły (ostatnia ma reakcję).
  function powitanie(padly = []) {
    const { kto, tekst, odpowiedzi } = przygoda.powitanie;
    const ostatnia = padly.at(-1);
    pokaz("sesja", {
      html: `${obraz(grafiki.stolik(gra))}${kwestia(kto, ostatnia === undefined ? tekst : odpowiedzi[ostatnia].reakcja)}
        <div class="se-pomysly is-rozmowa" role="group" aria-label="${slowa.odpowiedz}">${odpowiedzi
          .map((entry, index) =>
            padly.includes(index)
              ? ""
              : `<button type="button" class="se-pomysl is-zart" data-zart="${index}"><span>${entry.tekst}</span></button>`,
          )
          .join("")}</div>`,
      przyciski: [
        {
          tekst: slowa.siadamy,
          glowny: true,
          akcja: "siadamy",
          klik: () => (przygoda.losowani ? losujBohatera() : wybierzBohatera()),
        },
      ],
    });
    naKlik("[data-zart]", (button) => {
      sound("klik");
      powitanie([...padly, Number(button.dataset.zart)]);
    });
  }

  // ---------- Bohater ----------

  const kartaBohatera = ({ id, imie, opis, cechy, talent }) =>
    `<span class="se-bohater-obraz">${grafiki.postac(id)}</span><span class="se-bohater-opis"><strong>${imie}</strong><small>${opis}</small>${cechyHtml(cechy)}<small class="se-talent"><b>${slowa.talent}: ${talent.nazwa}</b> (${slowa.raz})</small></span>`;

  // Bohater wybrany: od tej chwili przygodę można przerwać.
  function graj() {
    stan.bohater = bohater.id;
    sound("hu-hu");
    zapisz();
    nastepna();
  }

  // Sześć postaci: stuknięta pokazuje swoją kartę, a „Gram!” zaczyna przygodę. `pierwszy` — kto jest zaznaczony na początku.
  function wybierzBohatera(pierwszy = przygoda.bohaterowie[Math.floor(los() * przygoda.bohaterowie.length)].id) {
    pokaz("sesja", {
      html: `<h3 class="se-naglowek">${slowa.wybierz}</h3><div class="se-bohater is-karta" data-karta role="status"></div>
        <div class="se-postacie" role="group" aria-label="${slowa.wybierz}">${przygoda.bohaterowie
          .map(
            ({ id, imie }) =>
              `<button type="button" class="se-postac" data-bohater="${id}" aria-label="${imie}">${grafiki.postac(id)}</button>`,
          )
          .join("")}</div>`,
      przyciski: [{ tekst: slowa.gram, glowny: true, akcja: "gram", klik: () => graj() }],
    });
    const karta = body.querySelector("[data-karta]");
    function wybierz(id) {
      bohater = przygoda.bohaterowie.find((entry) => entry.id === id);
      karta.innerHTML = kartaBohatera(bohater);
      for (const button of body.querySelectorAll("[data-bohater]"))
        button.setAttribute("aria-pressed", String(button.dataset.bohater === id));
    }
    naKlik("[data-bohater]", (button) => {
      sound("klik");
      wybierz(button.dataset.bohater);
    });
    wybierz(pierwszy);
  }

  // Młotek Fantasy: profesję wskazuje rzut k10. Po trzech losowaniach można też wybrać postać jak w innych grach.
  function losujBohatera() {
    let taca = null;
    let trwa = false;
    const kostki = [{ rodzaj: "k10", kolor: "blekit", wartosc: 0, dobra: true, polizana: false }];
    pokaz("sesja", {
      html: `<h3 class="se-naglowek is-losowanie">${slowa.wybierz}</h3><div data-taca-miejsce></div><div data-wylosowany></div><div class="se-ruchy" data-ruchy></div>`,
    });
    const wybor = () =>
      losowania < PROB_LOSU
        ? []
        : [{ tekst: slowa.wybierzSam, akcja: "wybieram", klik: () => wybierzBohatera(bohater?.id) }];
    const ruchy = body.querySelector("[data-ruchy]");
    const wylosowany = body.querySelector("[data-wylosowany]");
    async function rzuc(impuls) {
      if (trwa) return;
      trwa = true;
      pokazRuchy(ruchy, []);
      kostki[0].wartosc = kostka(10, los) - 1;
      await taca.rzuc([0], kostki, impuls);
      taca.odswiez(kostki);
      // Kto wypadł przed chwilą, nie wypada drugi raz z rzędu.
      const inni = przygoda.bohaterowie.filter((entry) => entry !== bohater);
      bohater = inni[kostki[0].wartosc % inni.length];
      wylosowany.innerHTML = `<p class="se-podpowiedz-stolu" role="status">${slowa.wylosowano}</p><div class="se-bohater is-karta" data-karta="${bohater.id}">${kartaBohatera(bohater)}</div>`;
      sound("fiu");
      trwa = false;
      losowania += 1;
      pokazRuchy(ruchy, [
        { tekst: slowa.gram, glowny: true, akcja: "gram", klik: () => graj() },
        { tekst: slowa.losujJeszcze, akcja: "losuj", klik: () => rzuc(null) },
        ...wybor(),
      ]);
    }
    taca = createTaca(body.querySelector("[data-taca-miejsce]"), { sound, rzut: rzuc });
    taca.ustaw(kostki);
    pokazRuchy(ruchy, [{ tekst: slowa.losuj, glowny: true, akcja: "losuj", klik: () => rzuc(null) }, ...wybor()]);
    poWidoku(() => taca.destroy());
  }

  // ---------- Droga ----------

  // Co teraz: scena, przy której gracz jest, pierwsza, rozdroże, ostatnia albo zakończenie.
  function nastepna() {
    const ile = stan.sceny.length;
    if (stan.teraz) scena();
    else if (ile === 0) idzDo(przygoda.sceny[0].id);
    else if (ile <= ROZDROZA) rozdroze();
    else if (ile < SCEN_W_SESJI) idzDo(przygoda.sceny.at(-1).id);
    else zakonczenie();
  }

  function idzDo(id) {
    stan.teraz = id;
    stan.rozmowa = "";
    if (!poznane.includes(id)) poznane.push(id);
    nowaScena();
    zapisz();
    scena();
  }

  // Dwie karty dróg: obrazek, nazwa i zajawka; scena, której gracz jeszcze nie zna, ma znaczek „nowe”.
  function rozdroze() {
    const wybor = drogi(przygoda, stan.sceny, poznane, los);
    pokaz("sesja", {
      html: `${kwestia(slowa.mistrz, slowa.rozdroze[(stan.sceny.length - 1) % slowa.rozdroze.length], " is-scena")}
        <div class="se-drogi" role="group" aria-label="${slowa.ktoredy}">${wybor
          .map(
            ({ id, tytul, zajawka }) =>
              `<button type="button" class="se-droga" data-droga="${id}"><span class="se-droga-obraz">${grafiki.przygoda(id)}</span><strong>${tytul}${poznane.includes(id) ? "" : ` <em>${slowa.nowe}</em>`}</strong><small>${zajawka}</small></button>`,
          )
          .join("")}</div>`,
    });
    naKlik("[data-droga]", (button) => {
      sound("hu-hu");
      idzDo(button.dataset.droga);
    });
  }

  // ---------- Scena ----------

  const wartosc = (cecha) => Math.min(NAJWYZSZA, bohater.cechy[cecha] + Number(cecha === stan.rozmowa));
  const naglowek = ({ tytul }) => `${slowa.scena} ${stan.sceny.length + 1} z ${SCEN_W_SESJI}: ${tytul}`;
  // Przycisk pomysłu albo odpowiedzi: litera cechy, napis (własny bohatera ma podpis) i po prawej szansa: procent i słowo.
  const pomyslHtml = (atrybut, { cecha, tekst, wlasny }, podpis, { procent, slowo, stopien }) =>
    `<button type="button" class="se-pomysl${wlasny ? " is-wlasny" : ""}${cecha === stan.rozmowa ? " is-lepszy" : ""}" ${atrybut}><b aria-label="${NAZWY_CECH[cecha]}">${cecha.toUpperCase()}</b><span>${wlasny ? `<em>${podpis}</em> ` : ""}${tekst}</span><small class="se-szansa" data-stopien="${stopien}"><b>${procent}</b> ${slowo}</small></button>`;

  function scena() {
    const { id, tekst, rozmowa, tytul } = znajdzScene(stan.teraz);
    const pomysly = pomyslyBohatera(gra, znajdzScene(id), bohater.id);
    const zdanie = gra === "wypad" && akcje < 2 ? slowa.drugaProba : tekst;
    const { talent } = bohater;
    pokaz("sesja", {
      html: `${obraz(grafiki.przygoda(id, undefined, bohater.id))}
        ${
          reakcja
            ? `<p class="se-kwestia is-scena is-reakcja" role="status"><strong>${reakcja.kto}</strong><span>${reakcja.tekst}</span><small>${reakcja.dopisek}</small></p>`
            : kwestia(naglowek({ tytul }), zdanie, " is-scena")
        }
        <div class="se-pomysly" role="group" aria-label="${slowa.coRobisz}">${pomysly
          .map((pomysl, index) =>
            pomyslHtml(
              `data-pomysl="${index}"`,
              pomysl,
              slowa.twojPomysl,
              opisSzansy(ZASADY[gra].szansa(wartosc(pomysl.cecha))),
            ),
          )
          .join("")}</div>
        <div class="se-dodatki">${
          stan.rozmowa
            ? ""
            : `<button type="button" class="se-dodatkowy" data-event-akcja="zagadaj">${slowa.zagadaj}: ${rozmowa.kto}</button>`
        }${
          stan.talent
            ? ""
            : `<button type="button" class="se-dodatkowy is-talent" data-event-akcja="talent">${slowa.talent}: ${talent.nazwa}</button>`
        }</div>`,
    });
    naKlik("[data-pomysl]", (button) => {
      sound("klik");
      rzut(pomysly[Number(button.dataset.pomysl)]);
    });
    naKlik('[data-event-akcja="zagadaj"]', () => {
      sound("klik");
      zagadaj();
    });
    naKlik('[data-event-akcja="talent"]', () => {
      stan.talent = true;
      wynik({ udany: true, krytyk: false, tytul: talent.nazwa, tekst: talent.tekst });
    });
  }

  // Rozmowa w scenie: własna kwestia bohatera (zawsze się udaje) i trzy wspólne odpowiedzi (szansa zależy od cechy). Udana
  // podnosi swoją cechę o 1 do końca sceny, nieudana kończy rozmowę bez premii.
  function zagadaj() {
    const { id, rozmowa } = znajdzScene(stan.teraz);
    const odpowiedzi = odpowiedziBohatera(gra, znajdzScene(id), bohater.id);
    pokaz("sesja", {
      html: `${obraz(grafiki.przygoda(id, undefined, bohater.id))}${kwestia(rozmowa.kto, rozmowa.tekst, " is-scena")}
        <div class="se-pomysly is-rozmowa" role="group" aria-label="${slowa.odpowiedz}">${odpowiedzi
          .map((entry, index) =>
            pomyslHtml(`data-odpowiedz="${index}"`, entry, slowa.twojaKwestia, {
              ...opisSzansy(entry.wlasny ? 1 : szansaRozmowy(bohater.cechy[entry.cecha])),
              slowo: `${NAZWY_CECH[entry.cecha]} +1`,
            }),
          )
          .join("")}</div>`,
    });
    naKlik("[data-odpowiedz]", (button) => {
      const wybrana = odpowiedzi[Number(button.dataset.odpowiedz)];
      const udana = wybrana.wlasny || los() < szansaRozmowy(bohater.cechy[wybrana.cecha]);
      stan.rozmowa = udana ? wybrana.cecha : "-";
      reakcja = udana
        ? { kto: rozmowa.kto, tekst: wybrana.reakcja, dopisek: `${NAZWY_CECH[wybrana.cecha]} ${slowa.premia}` }
        : { kto: slowa.mistrz, tekst: KWESTIE[gra][id].gafa, dopisek: slowa.bezPremii };
      zapisz();
      sound(udana ? "gwiazdka" : "babelki");
      scena();
    });
  }

  // ---------- Rzut ----------

  // Rzut na pomysł: taca, stan rzutu jednym zdaniem i przyciski, które teraz mają sens.
  function rzut(pomysl) {
    const cecha = wartosc(pomysl.cecha);
    const zasada = createRzut({ gra, cecha, los, czerwone: bohater.czerwone });
    const { stan: rzutu } = zasada;
    // Ratunek z zasad trzech nowych gier (raz na rzut): czy jest dostępny i jak go użyć.
    const ratunek = {
      lochy: { jest: () => rzutu.warto, uzyj: () => zasada.bard() },
      kapciulhu: { jest: () => !rzutu.udany && rzutu.sila > 0, uzyj: () => zasada.naSile() },
      sowampir: { jest: () => rzutu.warto, uzyj: () => zasada.silaWoli() },
    }[gra];
    let trwa = false;
    let taca = null;
    reakcja = null;
    pokaz("sesja", {
      html: `<p class="se-kwestia is-pomysl"><strong>${NAZWY_CECH[pomysl.cecha]} ${cecha}: ${pomysl.tekst}</strong><span>${przygoda.zasada}</span></p>
        <div data-taca-miejsce></div><p class="se-stan-rzutu" data-stan role="status"></p><div class="se-ruchy" data-ruchy></div>`,
    });
    const ruchy = body.querySelector("[data-ruchy]");
    const zdanie = body.querySelector("[data-stan]");

    // Zdanie pod tacą: próg i co leży.
    const licznik = {
      neurosowa: (po) => [
        `${slowa.prog}: ${rzutu.prog}`,
        po && `${slowa.dobre}: ${rzutu.ile} z 2`,
        `${slowa.wprawa}: ${rzutu.wprawa}`,
      ],
      wypad: () => [`${slowa.szansa}: ${rzutu.prog}%`, `${slowa.akcje}: ${akcje}`],
      mlotek: (po) => [`${slowa.prog}: ${rzutu.prog}`, po && `${slowa.wypadlo}: ${rzutu.liczba}`],
      mlotek40: (po) => [`Rzut ${rzutu.etap} z 2`, po && `${slowa.dobre}: ${rzutu.ile}`],
      lochy: (po) => [
        `${slowa.premiaCechy}: +${rzutu.premia}`,
        po ? `${slowa.razem}: ${rzutu.suma} z ${rzutu.trudnosc}` : `${slowa.trudnosc}: ${rzutu.trudnosc}`,
      ],
      kapciulhu: (po) => [`${slowa.prog}: ${rzutu.prog}`, po && `${slowa.wypadlo}: ${rzutu.liczba}`],
      sowampir: () => [`${slowa.sukcesy}: ${rzutu.ile} z ${rzutu.prog}`],
    }[gra];
    function opis(dopisek = "") {
      const czesci = licznik(rzutu.faza === "po").filter(Boolean);
      zdanie.innerHTML = `<b>${czesci.join(" · ")}</b>${dopisek ? `<span>${dopisek}</span>` : ""}`;
    }
    const wynikRzutu = () =>
      wynik({ udany: rzutu.udany, krytyk: rzutu.krytyk, tekst: rzutu.udany ? pomysl.udany : pomysl.nieudany });

    // Co można zrobić po rzucie.
    function poRzucie(dopisek = "") {
      trwa = false;
      taca.odswiez(rzutu.kostki);
      if (zasada.maDrugiRzut()) {
        opis(dopisek);
        pokazRuchy(ruchy, [{ tekst: slowa.rzucZnowu, glowny: true, akcja: "rzuc", klik: () => drugiRzut() }]);
        return;
      }
      if (rzutu.udany) {
        sound("gwiazdka");
        opis(rzutu.krytyk ? przygoda.krytyk : slowa.udane);
        pokazRuchy(ruchy, [{ tekst: slowa.dalej, glowny: true, akcja: "wynik", klik: wynikRzutu }]);
        return;
      }
      const pudlo = gra === "wypad" ? przygoda.pudlo[Number(rzutu.prog >= 70)] : rzutu.glod ? slowa.glod : "";
      const rada = rzutu.starczy
        ? slowa.wprawaOpis
        : gra === "mlotek" && rzutu.warto
          ? slowa.wartoZamienic
          : stan.liz
            ? ""
            : slowa.suchy;
      opis([dopisek || pudlo || slowa.nieudane, rada].filter(Boolean).join(" "));
      const lista = [];
      const ratuje = Boolean(ratunek?.jest());
      if (gra === "mlotek" && rzutu.zamiana)
        lista.push({
          tekst: slowa.zamien,
          glowny: rzutu.warto,
          akcja: "zamien",
          klik() {
            zasada.zamien();
            sound("fiu");
            poRzucie();
          },
        });
      if (ratuje) lista.push({ tekst: slowa.ratunek[gra].tekst, glowny: true, akcja: "ratunek", klik: () => ratuj() });
      const cosLepszego = ratuje || rzutu.warto || rzutu.starczy;
      if (stan.liz)
        lista.push({
          tekst: `${slowa.poliz} (${stan.liz})`,
          glowny: !cosLepszego,
          akcja: "poliz",
          klik: () => lizniecie(),
        });
      lista.push(
        gra === "wypad" && akcje > 1
          ? {
              tekst: slowa.inaczej,
              glowny: !stan.liz,
              akcja: "druga",
              klik() {
                akcje -= 1;
                scena();
              },
            }
          : { tekst: slowa.trudno, glowny: !stan.liz && !cosLepszego, akcja: "trudno", klik: wynikRzutu },
      );
      pokazRuchy(ruchy, lista);
    }

    async function rzuc(impuls = null) {
      if (trwa || rzutu.faza !== "przed") return;
      trwa = true;
      pokazRuchy(ruchy, []);
      const ktore = zasada.rzuc();
      await taca.rzuc(ktore, rzutu.kostki, impuls);
      poRzucie();
    }
    // Młotek 40 000: odpadłe kostki znikają z tacy i od razu leci drugi rzut.
    function drugiRzut(impuls = null) {
      if (trwa || !zasada.dalej()) return;
      taca.odswiez(rzutu.kostki);
      opis();
      rzuc(impuls);
    }
    // Bard, powtórka na siłę albo siła woli: kostki z zasad turlają się jeszcze raz.
    async function ratuj() {
      if (trwa || !ratunek.jest()) return;
      trwa = true;
      pokazRuchy(ruchy, []);
      const { tekst, zdanie: slowo } = slowa.ratunek[gra];
      zdanie.innerHTML = `<b>${tekst}</b><span>${slowo}</span>`;
      sound("fiu");
      const ktore = ratunek.uzyj();
      taca.wyloz(rzutu.kostki);
      await taca.rzuc(ktore, rzutu.kostki, null);
      poRzucie(rzutu.udany ? "" : slowa.nieudane);
    }
    async function lizniecie() {
      if (trwa || !stan.liz || !zasada.moznaPolizac()) return;
      trwa = true;
      stan.liz -= 1;
      lizZdanie += 1;
      zapisz();
      pokazRuchy(ruchy, []);
      const ktore = zasada.poliz();
      const hurtem = gra === "mlotek40" || (gra === "sowampir" && ktore.length > 1);
      zdanie.innerHTML = `<b>${slowa.mistrz}</b><span>${gra === "wypad" ? slowa.lizEkran : hurtem ? slowa.lizWiadro : slowa.liz[lizZdanie % slowa.liz.length]}</span>`;
      await taca.poliz(ktore);
      await taca.rzuc(ktore, rzutu.kostki, null);
      poRzucie(rzutu.udany ? "" : slowa.nieudane);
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
    taca.ustaw(rzutu.kostki, rzutu.prog);
    opis(gra === "wypad" ? slowa.rzucEkran : slowa.rzucPalcem);
    pokazRuchy(ruchy, [{ tekst: slowa.rzuc, glowny: true, akcja: "rzuc", klik: () => rzuc() }]);
    poWidoku(() => taca.destroy());
  }

  // ---------- Wynik sceny i zakończenie ----------

  // Skutek pomysłu albo talentu (`tytul`), głos kogoś przy stole i przycisk do następnej sceny. Zapis jest od razu.
  function wynik({ udany, krytyk, tekst, tytul = "" }) {
    const { id, glos } = znajdzScene(stan.teraz);
    stan.sceny.push(id);
    stan.wyniki.push(Number(udany));
    if (krytyk) stan.krytyki += 1;
    stan.teraz = stan.rozmowa = "";
    zapisz();
    sound(udany ? "powerup-start" : "babelki");
    pokaz("sesja", {
      html: `${obraz(grafiki.przygoda(id, udany, bohater.id))}${kwestia(tytul || (udany ? slowa.udane : slowa.nieudane), tekst, udany ? " is-udany" : " is-nieudany")}
        <div class="se-glos"><span class="se-glos-obraz">${grafiki.przyStole(glos.kto)}</span><p><strong>${glos.kto}</strong><span>${glos.tekst}</span>${
          glos.dopisek ? `<small>${slowa.mistrz}: ${glos.dopisek}</small>` : ""
        }</p></div>`,
      przyciski: [{ tekst: slowa.dalej, glowny: true, akcja: "dalej", klik: nastepna }],
    });
  }

  function zakonczenie() {
    const udane = stan.wyniki.reduce((suma, jeden) => suma + jeden, 0);
    const ocena = gwiazdki(udane);
    koniec(ocena);
    sound(ocena > 1 ? "fanfara" : "nuta");
    pokaz("sesja", {
      html: `${obraz(grafiki.zakonczenie(gra, bohater.id))}${kwestia(slowa.mistrz, przygoda.konce[ocena])}
        <p class="se-karta-postaci" data-sesja-wynik="${ocena}">${grafiki.gwiazdki(ocena)}<span class="se-karta-opis"><strong>${bohater.imie}</strong><span>${slowa.udaneSceny}: ${udane} z ${SCEN_W_SESJI} · ${slowa.punkty}: ${punkty(udane, stan.krytyki)}</span><span>${slowa.poznane}: ${poznane.length} z ${przygoda.sceny.length}</span></span></p>`,
      przyciski: [
        { tekst: slowa.wroc, glowny: true, akcja: "wroc", klik: wroc },
        { tekst: slowa.jeszczeRaz, akcja: "jeszcze-raz", klik: wstep },
      ],
    });
  }

  poczatek();
}
