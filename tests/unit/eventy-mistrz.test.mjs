// Testy jednostkowe eventu „Krytyczne Hu-hu”: trzynaście zadań w pięciu częściach, zasady kostek czterech gier, teksty przygód,
// własne nazwy, najlepszy wynik sesji, Kalendarz oraz Złota k20 w Dziupli z rzutem dnia.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { ileTrzeba } from "../../SowieEventy/mistrz/final.js";
import { PRZYGODY, punkty } from "../../SowieEventy/mistrz/przygody.js";
import { obrazekRzeczy } from "../../SowieEventy/mistrz/rzeczy.js";
import { CECHY, ZASADY, createRzut, kostka, setka, szansaSlowem } from "../../SowieEventy/mistrz/zasady.js";
import { eventById } from "../../SowieEventy/rejestr.js";
import { scenyEventu } from "../../SowieEventy/sceny.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import { eventyHtml } from "../../SowieEventy/silnik/panel.js";
import {
  czasNagrody,
  czyPowtorka,
  dopiszWskazowke,
  dopiszWynik,
  postepEdycji,
  przyjmij,
  rozwiaz,
  stanSprawy,
} from "../../SowieEventy/silnik/stan.js";
import { solve } from "../../SowieFiolki/solver.js";
import { ZLECENIA } from "../../SowieFiolki/zlecenie.js";
import { toySvg } from "../../shared/dziupla/art.js";
import { decorOptions } from "../../shared/dziupla/dekorator.js";
import { WROZBY, piorkaZaRzut, rzucDzis, wynikDnia } from "../../shared/dziupla/rzut-dnia.js";
import { markSeen, placeDecor, resolvePlaced, unlockContext } from "../../shared/dziupla/state.js";
import { itemById } from "../../shared/meta/wypluffki.js";

const require = createRequire(import.meta.url);
const { MemoryBackend, createCloud, DEVICE_KEY, GAME_IDS } = require("../../shared/sowie-cloud.js");

const MISTRZ = eventById("mistrz");
const GRY = ["neurosowa", "wypad", "mlotek", "mlotek40"];
const RZECZY = MISTRZ.wskazowki.filter((entry) => entry.typ !== "sesja");
const SESJE = MISTRZ.wskazowki.filter((entry) => entry.typ === "sesja");

// Rzuty po kolei: liczby na kostkach o `scianki` ściankach zamienione na losy 0–1.
const rzuty = (scianki, ...liczby) => {
  const kolejka = liczby.map((liczba) => (liczba - 0.5) / scianki);
  return () => {
    assert.ok(kolejka.length, "za dużo rzutów");
    return kolejka.shift();
  };
};

// Powtarzalne „losowanie” 0–1.
function ziarno(start) {
  let stan = start;
  return () => {
    stan = (stan * 16807) % 2147483647;
    return (stan - 1) / 2147483646;
  };
}

// Gracz z przyjętym zaproszeniem i gra `gameId`.
async function gra(gameId) {
  const backend = new MemoryBackend();
  const telefon = async (admin) => {
    const items = new Map([[DEVICE_KEY, JSON.stringify({ unlocked: true, admin, deviceId: `d-${Math.random()}` })]]);
    const cloud = createCloud({
      platform: {
        GAME_REGISTRY: GAME_IDS.map((id) => ({ id })),
        COSMETICS: { none: {} },
        DEFAULT_SETTINGS: {},
        DEFAULT_MISSIONS: {},
        DEFAULT_STATS: {},
      },
      storage: {
        getItem: (key) => items.get(key) ?? null,
        setItem: (key, value) => items.set(key, value),
        removeItem: (key) => items.delete(key),
      },
      connect: async () => backend,
      logError: (...args) => {
        throw new Error(args.map(String).join(" "));
      },
    });
    await cloud.ready;
    return { ...cloud, mode: () => "memory" };
  };
  await (await telefon(true)).eventy.wlacz("mistrz");
  const cloud = await telefon(false);
  cloud.updateProfile((profil) => przyjmij(profil, "mistrz", 1, 5));
  const napisy = [];
  const tropy = createTropy({ gameId, cloud, toasts: { show: (tekst) => napisy.push(tekst) }, play: () => {} });
  return { cloud, napisy, tropy, sprawa: () => stanSprawy(MISTRZ, cloud.profile(), 1) };
}

test("dziewięć rzeczy z dziewięciu gier i cztery sesje: każda czeka na swój podręcznik i kostki, a Złota k20 na wszystkie", () => {
  assert.equal(MISTRZ.wskazowki.length, 13);
  assert.deepEqual(RZECZY.map((entry) => entry.gra).sort(), [...GAME_IDS].sort());
  assert.deepEqual(
    SESJE.map((entry) => entry.przygoda),
    GRY,
  );
  const nazwy = new Map(MISTRZ.wskazowki.map((entry) => [entry.id, entry]));
  for (const { po, tytul, tresc, podpowiedz, przygoda } of SESJE) {
    assert.equal(po.length, 2, przygoda);
    assert.ok(po.every((id) => nazwy.has(id)) && tytul && tresc && podpowiedz && PRZYGODY[przygoda]);
  }
  for (const entry of RZECZY) {
    assert.ok(entry.podpowiedz.length > 10 && entry.tresc.length > 10, entry.id);
    assert.equal(Boolean(entry.przypomnienie), entry.typ === "bieg", `${entry.id}: linijka na starcie`);
    if (entry.typ === "bieg") assert.ok(entry.ulga.min < entry.od && entry.ulga.odWyniku < entry.ulga.min, entry.id);
  }
  assert.deepEqual(
    [...nazwy.get("zlota-k20").po],
    SESJE.map((entry) => entry.id),
  );
  assert.deepEqual([...nazwy.get("cola").po], ["ksiega-wypad"]);
  assert.deepEqual(MISTRZ.nagrody, ["skorka:mistrz", "ozdoba:zabawka:zlota-k20"]);
  assert.equal(itemById("skorka:mistrz").event, "mistrz");
});

test("cola w Sowich Fiolkach da się ułożyć i jest łagodna: pięć kolorów i dwie puste fiolki", () => {
  const { start, options } = ZLECENIA.cola;
  assert.deepEqual([options.kolory, options.puste, new Set(start.join("")).size], [5, 2, 5]);
  const { solved, path } = solve(start, options.pojemnosc);
  assert.ok(solved);
  assert.ok(path.length >= 10 && path.length <= 24, `ruchów: ${path.length}`);
});

test("event ma własny świat: żadnych nazw z cudzych gier, żadnych kopytek, a Niekciej mówi tylko jedno zdanie", () => {
  const cudze =
    /neuroshim|fallout|warhammer|moloch|pip-?boy|nuka|vault|skaven|space marine|adeptus|waaagh|middenheim|deathclaw|brahmin|sigmar|games workshop|bethesda|portal games|dungeons/i;
  for (const file of fs.readdirSync("SowieEventy/mistrz")) {
    const tekst = fs.readFileSync(`SowieEventy/mistrz/${file}`, "utf8");
    assert.doesNotMatch(tekst, cudze, file);
    assert.doesNotMatch(tekst, /kopyt|trup|śmier|\bkrew\b|zabij/i, file);
  }
  const { fabula } = scenyEventu("mistrz");
  const glosy = GRY.flatMap((id) => PRZYGODY[id].sceny.map((scena) => scena.glos));
  const niekciej = glosy.filter((glos) => glos.kto === "Niekciej");
  assert.equal(niekciej.length, 4, "raz w każdej przygodzie");
  for (const glos of niekciej) assert.ok(glos.tekst === "Nie kce mi się." && glos.dopisek.startsWith("Zapisuję: "));
  const osoba = fabula.kalendarz.druzyna.find((entry) => entry.id === "niekciej");
  assert.deepEqual(
    new Set([osoba.wymowka, osoba.nie, ...osoba.argumenty.map((entry) => entry.tak)]),
    new Set(["Nie kce mi się."]),
  );
});

test("przygody: trzy sceny po trzy pomysły na trzy różne cechy, trzech bohaterów i cztery zakończenia", () => {
  const { grafiki } = scenyEventu("mistrz");
  const rysunki = [];
  for (const id of GRY) {
    const { bohaterowie, sceny, konce, zasada, wstep, powitanie, krytyk } = PRZYGODY[id];
    assert.ok(zasada && wstep && powitanie.kto && powitanie.tekst && krytyk, id);
    assert.deepEqual([bohaterowie.length, sceny.length, konce.length, new Set(konce).size], [3, 3, 4, 4], id);
    for (const { id: kto, cechy } of bohaterowie) {
      assert.ok(Object.values(cechy).every((ile) => ile >= 1 && ile <= 5));
      rysunki.push(grafiki.postac(kto), grafiki.zakonczenie(id, kto));
    }
    for (const scena of sceny) {
      assert.equal(new Set(scena.pomysly.map((entry) => entry.cecha)).size, 3, scena.id);
      for (const { cecha, tekst, udany, nieudany } of scena.pomysly)
        assert.ok(CECHY.some((entry) => entry.id === cecha) && tekst && udany && nieudany && udany !== nieudany);
      for (const udany of [undefined, true, false]) rysunki.push(grafiki.przygoda(scena.id, udany, bohaterowie[0].id));
    }
    rysunki.push(grafiki.stolik(id));
  }
  for (const svg of [...rysunki, ...RZECZY.map((entry) => obrazekRzeczy(entry.id))])
    assert.doesNotMatch(svg, /undefined|NaN/);
  assert.equal(new Set(rysunki).size, rysunki.length, "każdy rysunek jest inny");
  assert.equal(punkty(3, 1), 450);
});

test("Neurosowa: dwie z trzech k20 pod próg, punkty wprawy obniżają kostkę, a liźnięcie rzuca najgorszą", () => {
  const rzut = createRzut({ gra: "neurosowa", cecha: 2, los: rzuty(20, 4, 12, 19, 13, 1) });
  const { stan } = rzut;
  assert.deepEqual([stan.prog, stan.wprawa, rzut.obniz(1)], [10, 2, false], "przed rzutem nic się nie obniża");
  assert.deepEqual(rzut.rzuc(), [0, 1, 2]);
  assert.deepEqual([stan.ile, stan.udany, stan.starczy], [1, false, true]);
  assert.equal(rzut.obniz(0), false, "dobrej kostki nie trzeba");
  assert.ok(rzut.obniz(2));
  assert.equal(stan.starczy, false, "został jeden punkt, a brakuje dwóch");
  assert.deepEqual(rzut.poliz(), [2]);
  assert.deepEqual([stan.kostki[2].wartosc, stan.kostki[2].polizana, stan.udany], [13, true, false]);
  assert.deepEqual(rzut.poliz(), [2]);
  assert.deepEqual([stan.udany, stan.krytyk], [true, true], "jedynka to najlepszy rzut");
  assert.deepEqual(rzut.poliz(), [], "udanego się nie liże");
});

test("Wypad 2½: procent na ekranie zgadza się z rzutem, a do 5 jest trafienie krytyczne", () => {
  const rzut = createRzut({ gra: "wypad", cecha: 5, los: rzuty(100, 89, 88) });
  assert.equal(szansaSlowem("wypad", 5), "88%");
  rzut.rzuc();
  assert.equal(rzut.stan.udany, false);
  assert.deepEqual(rzut.poliz(), [0]);
  assert.deepEqual([rzut.stan.udany, rzut.stan.krytyk], [true, false]);
  const krytyk = createRzut({ gra: "wypad", cecha: 1, los: rzuty(100, 5) });
  krytyk.rzuc();
  assert.ok(krytyk.stan.krytyk);
});

test("Młotek Fantasy: 00 to sto, kostki można zamienić raz, a dublet to Furia tylko przy udanym rzucie", () => {
  assert.deepEqual([setka(0, 0), setka(0, 7), setka(8, 2)], [100, 7, 82]);
  const rzut = createRzut({ gra: "mlotek", cecha: 2, los: rzuty(10, 9, 3) });
  rzut.rzuc();
  assert.deepEqual([rzut.stan.liczba, rzut.stan.udany, rzut.stan.warto], [82, false, true]);
  assert.ok(rzut.zamien());
  assert.deepEqual([rzut.stan.liczba, rzut.stan.udany, rzut.zamien()], [28, true, false]);
  for (const [cyfra, furia] of [
    [3, true],
    [9, false],
  ]) {
    const dublet = createRzut({ gra: "mlotek", cecha: 2, los: rzuty(10, cyfra + 1, cyfra + 1) });
    dublet.rzuc();
    assert.equal(dublet.stan.krytyk, furia, `${cyfra}${cyfra}`);
  }
});

test("Młotek 40 000: odpadłe kostki nie lecą drugi raz, czerwone zostają od trójki, a liźnięcie jest hurtowe", () => {
  const rzut = createRzut({ gra: "mlotek40", cecha: 1, los: rzuty(6, 4, 5, 3, 1, 2, 2, 1, 2, 6, 6) });
  const { stan } = rzut;
  assert.equal(rzut.rzuc().length, 6);
  assert.deepEqual([stan.ile, rzut.maDrugiRzut()], [2, true]);
  assert.ok(rzut.dalej());
  assert.deepEqual(rzut.rzuc(), [0, 1]);
  assert.deepEqual([stan.etap, stan.ile, stan.udany], [2, 0, false]);
  assert.deepEqual(rzut.poliz(), [0, 1], "wszystkie złe naraz, bez odłożonych");
  assert.ok(stan.udany && !rzut.maDrugiRzut());
  const czerwone = createRzut({ gra: "mlotek40", cecha: 1, czerwone: true, los: rzuty(6, 3, 3, 2, 2, 2, 2) });
  czerwone.rzuc();
  assert.equal(czerwone.stan.ile, 2);
});

test("napis „pewniak” nie kłamie: rozegrane tysiące razy rzuty zgadzają się z obiecaną szansą", () => {
  const los = ziarno(20);
  const najlepiej = (rzut) => {
    rzut.rzuc();
    if (rzut.maDrugiRzut()) {
      rzut.dalej();
      rzut.rzuc();
    }
    if (rzut.stan.gra === "mlotek" && rzut.stan.warto) rzut.zamien();
    while (!rzut.stan.udany && rzut.stan.starczy)
      rzut.obniz(
        rzut.stan.kostki
          .map((entry, index) => ({ ...entry, index }))
          .filter((entry) => !entry.dobra)
          .sort((a, b) => a.wartosc - b.wartosc)[0].index,
      );
    return rzut.stan.udany;
  };
  for (const id of GRY)
    for (let cecha = 1; cecha <= 5; cecha += 1) {
      let dobre = 0;
      for (let raz = 0; raz < 4000; raz += 1) dobre += Number(najlepiej(createRzut({ gra: id, cecha, los })));
      const obiecane = ZASADY[id].szansa(cecha);
      assert.ok(Math.abs(dobre / 4000 - obiecane) < 0.03, `${id} ${cecha}: ${dobre / 4000} zamiast ${obiecane}`);
    }
  assert.deepEqual([kostka(20, () => 0), kostka(20, () => 0.9999)], [1, 20]);
});

test("najlepszy wynik sesji zostaje, a gorsza powtórka go nie zabiera", () => {
  const profil = {};
  przyjmij(profil, "mistrz", 1, 5);
  for (const wynik of [1, 3, 0]) dopiszWynik(profil, "mistrz", 1, "sesja-wypad", wynik);
  assert.deepEqual(postepEdycji(profil, "mistrz", 1).wyniki, { "sesja-wypad": 3 });
});

test("kolejność przygód wybiera gracz: sesja otwiera się po swoim podręczniku i kostkach", () => {
  const profil = {};
  przyjmij(profil, "mistrz", 1, 5);
  const dostepne = () => stanSprawy(MISTRZ, profil, 1).dostepne.map((entry) => entry.id);
  assert.ok(!dostepne().some((id) => id.startsWith("sesja-") || id === "cola" || id === "zlota-k20"));
  for (const id of ["ksiega-40", "wiadro-k6"]) dopiszWskazowke(profil, "mistrz", 1, id, 9);
  assert.deepEqual(
    dostepne().filter((id) => id.startsWith("sesja-")),
    ["sesja-mlotek40"],
  );
  dopiszWskazowke(profil, "mistrz", 1, "ksiega-wypad", 9);
  assert.ok(dostepne().includes("cola"));
  for (const { id } of SESJE) dopiszWskazowke(profil, "mistrz", 1, id, 9);
  assert.ok(dostepne().includes("zlota-k20"));
});

test("w grach: podręcznik w biegu, właz na ulicy Sowiogrodu, a komplet woła do stołu", async () => {
  const runner = await gra("runner");
  assert.equal(runner.tropy.rysunek(), obrazekRzeczy("ksiega-neurosowa"));
  assert.deepEqual(runner.tropy.nowyBieg(), { od: 1200, co: 300 });
  runner.tropy.zlapana();
  assert.match(runner.tropy.koniecBiegu(1300), /^Krytyczny sukces! Podręcznik „Neurosowa”\. Okładka z rdzy/);
  const farma = await gra("farma");
  farma.tropy.licznik({ noce: 3 });
  farma.tropy.licznik({ noce: 5 });
  assert.deepEqual(farma.tropy.napisy(), { nazwa: "Właz do schronu", opis: "Coś się tu turla!" });
  assert.match(farma.tropy.podnies().tekst, /Leżał pod włazem\./);
  const chmury = await gra("jumper");
  chmury.cloud.updateProfile((profil) => dopiszWskazowke(profil, "mistrz", 1, "wiadro-k6", 6));
  chmury.tropy.nowyBieg();
  chmury.tropy.zlapana();
  assert.match(chmury.tropy.koniecBiegu(320), /Komplet! Siadamy do stołu w Dziupli\.$/);
});

test("Kalendarz: każdy nieudany rzut pomaga następnemu, więc nikt nie utknie", () => {
  assert.deepEqual([ileTrzeba(9, 0), ileTrzeba(9, 1), ileTrzeba(9, 2), ileTrzeba(2, 5)], [9, 4, 2, 2]);
  const { fabula, grafiki } = scenyEventu("mistrz");
  const { druzyna, zdania } = fabula.kalendarz;
  assert.equal(zdania.length, druzyna.length + 1);
  for (const { argumenty, nie, wymowka } of druzyna) {
    assert.ok(nie && wymowka);
    assert.ok(
      argumenty.length === 3 && argumenty.every(({ prog, tekst, tak }) => prog >= 2 && prog <= 10 && tekst && tak),
    );
  }
  const kroki = [0, 1, 2, 3].map((ile) =>
    grafiki.walka(
      ile,
      druzyna.slice(0, ile).map((osoba) => osoba.id),
      druzyna[ile].id,
    ),
  );
  assert.equal(new Set(kroki).size, 4);
});

test("strój i Złota k20 zostają po powtórce, a panel admina mówi o kampanii", () => {
  const profil = {};
  const chmura = {
    mode: () => "emulator",
    profile: () => profil,
    eventy: { stan: () => ({ aktywny: "mistrz", edycje: { mistrz: 1 }, od: {} }) },
  };
  const wiersz = () =>
    eventyHtml(chmura)
      .split("<li ")
      .find((part) => part.includes('data-event-wiersz="mistrz"'));
  assert.match(wiersz(), /Gracz jeszcze nie rzucił na inicjatywę\./);
  przyjmij(profil, "mistrz", 1, 5);
  assert.match(wiersz(), /Gracz ma 0 z 13 punktów kampanii\./);
  rozwiaz(profil, MISTRZ, 1, 20);
  assert.equal(czyPowtorka(profil, MISTRZ, 20), false);
  przyjmij(profil, "mistrz", 2, 30);
  assert.equal(stanSprawy(MISTRZ, profil, 2).ile, 0);
  assert.equal(czyPowtorka(profil, MISTRZ, 40), true);
  for (const nagroda of MISTRZ.nagrody) assert.equal(czasNagrody(profil, nagroda), 20);
});

test("Złota k20: w Dekoratorze dopiero po evencie, a rysunek pokazuje dzisiejszy wynik", () => {
  const profil = {};
  const kontekst = () => unlockContext({ profile: profil });
  const lista = () => decorOptions("zabawka", kontekst(), resolvePlaced(profil.dziupla, kontekst()));
  assert.ok(!lista().some((option) => option.id === "zabawka:zlota-k20"), "przed eventem to niespodzianka");
  przyjmij(profil, "mistrz", 1, 5);
  rozwiaz(profil, MISTRZ, 1, 20);
  placeDecor(profil, "zabawka", "zabawka:zlota-k20");
  assert.equal(resolvePlaced(profil.dziupla, kontekst()).zabawka, "zabawka:zlota-k20");
  assert.equal(lista().find((option) => option.id === "zabawka:zlota-k20").state, "wybrane");
  assert.match(toySvg("zabawka:zlota-k20", 17), />17</);
  assert.match(toySvg("zabawka:zlota-k20"), />\?</);
  assert.equal(toySvg("zabawka:kozka"), "");
});

test("rzut dnia: raz dziennie, nowy dzień to nowa wróżba, a piórka są tylko za 20 i za 1", () => {
  assert.equal(new Set(WROZBY).size, 20);
  const profil = {};
  const cloud = { profile: () => profil, updateProfile: (zmiana) => zmiana(profil) };
  const nagrody = [];
  const academy = { award: (...dane) => nagrody.push(dane) };
  const rzuc = (dzien, los) => rzucDzis({ cloud, academy, dzien, los: () => los });
  assert.deepEqual(rzuc("2027-01-02", 0.999), { wynik: 20, nowy: true, tekst: WROZBY[19] });
  assert.deepEqual(nagrody, [["feature:rzut:2027-01-02", 0, 5, "Złota k20", "Wypadło 20"]]);
  assert.deepEqual(rzuc("2027-01-02", 0), { wynik: 20, nowy: false, tekst: `Dziś było: ${WROZBY[19]}` });
  assert.equal(wynikDnia(profil, "2027-01-03"), 0);
  assert.equal(rzuc("2027-01-03", 0.5).wynik, 11);
  assert.equal(nagrody.length, 1, "za zwykły wynik nie ma piórek");
  assert.equal(rzuc("2027-01-04", 0).wynik, 1);
  assert.deepEqual([nagrody.length, piorkaZaRzut(1), piorkaZaRzut(20), piorkaZaRzut(10)], [2, 1, 5, 0]);
  // Zmiana wystroju i „Nowe!” nie gubią dzisiejszego rzutu, a popsuty zapis to brak rzutu.
  placeDecor(profil, "zabawka", "zabawka:zlota-k20");
  markSeen(profil, ["zabawka:zlota-k20"], 9);
  assert.equal(wynikDnia(profil, "2027-01-04"), 1);
  for (const wynik of [0, 21, -3, "x", null])
    assert.equal(wynikDnia({ dziupla: { rzut: { dzien: "d", wynik } } }, "d"), 0);
});
