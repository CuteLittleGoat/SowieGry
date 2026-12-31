// Testy jednostkowe rozbudowy eventu „Krytyczne Hu-hu”: 42 postacie z różnymi cechami, talentami, pomysłami i kwestiami,
// szansa zależna od cechy, rozdroża i gwiazdki, zapis w połowie przygody oraz dodatek, który nie rusza postępu gracza.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  KWESTIE,
  PRZYGODY,
  SCEN_W_SESJI,
  drogi,
  gwiazdki,
  odpowiedziBohatera,
  pomyslyBohatera,
  scenySprzedRozbudowy,
  wczytajGre,
} from "../../SowieEventy/mistrz/przygody.js";
import { LIZNIECIA, ZASADY, opisSzansy, szansaRozmowy } from "../../SowieEventy/mistrz/zasady.js";
import { eventById } from "../../SowieEventy/rejestr.js";
import { scenyEventu } from "../../SowieEventy/sceny.js";
import {
  brakujaceDodatku,
  czasNagrody,
  dopiszDodatku,
  dopiszWskazowke,
  postepEdycji,
  przyjmij,
  rozwiaz,
  stanSprawy,
  stolSesji,
  zapiszStol,
} from "../../SowieEventy/silnik/stan.js";
import { cushionSvg, isDrawn } from "../../shared/dziupla/art.js";
import { decorOptions } from "../../shared/dziupla/dekorator.js";
import { placeDecor, resolvePlaced, unlockContext } from "../../shared/dziupla/state.js";

const MISTRZ = eventById("mistrz");
const GRY = Object.keys(PRZYGODY);
const liczone = MISTRZ.wskazowki.filter((entry) => !entry.dodatek);
const zDodatku = MISTRZ.wskazowki.filter((entry) => entry.dodatek);
// Wszystkie pary: przygoda, scena, bohater.
const pary = GRY.flatMap((gra) =>
  PRZYGODY[gra].sceny.flatMap((scena) => PRZYGODY[gra].bohaterowie.map((bohater) => ({ gra, scena, bohater }))),
);

test("42 postacie: każda ma inne imię, opis i talent, a w jednej przygodzie nie ma dwóch z takimi samymi cechami", () => {
  const wszyscy = GRY.flatMap((gra) => PRZYGODY[gra].bohaterowie);
  assert.equal(wszyscy.length, 42);
  for (const pole of ["id", "imie", "opis"]) assert.equal(new Set(wszyscy.map((entry) => entry[pole])).size, 42, pole);
  assert.equal(new Set(wszyscy.map((entry) => entry.talent.nazwa)).size, 42);
  for (const { id, talent } of wszyscy) assert.ok(talent.nazwa.length <= 24 && talent.tekst.length > 15, id);
  for (const gra of GRY) {
    const cechy = PRZYGODY[gra].bohaterowie.map((entry) => Object.values(entry.cechy).join(""));
    assert.equal(new Set(cechy).size, 6, gra);
    for (const cecha of "sowa")
      assert.ok(
        PRZYGODY[gra].bohaterowie.some((entry) => entry.cechy[cecha] >= 4),
        `${gra}: ktoś jest mocny w „${cecha}”`,
      );
  }
  // Każdy ma mocną i słabą stronę, więc wybór postaci coś znaczy.
  for (const { id, cechy } of wszyscy)
    assert.ok(Math.max(...Object.values(cechy)) - Math.min(...Object.values(cechy)) >= 2, id);
});

test("każda postać ma w każdej scenie własny pomysł i własną kwestię, zgodne z tym, w czym jest dobra", () => {
  const teksty = [];
  for (const { gra, scena, bohater } of pary) {
    const gdzie = `${gra}/${scena.id}/${bohater.id}`;
    const pomysly = pomyslyBohatera(gra, scena, bohater.id);
    const wlasny = pomysly.filter((entry) => entry.wlasny);
    assert.deepEqual([pomysly.length, wlasny.length], [4, 1], gdzie);
    assert.equal(pomysly.map((entry) => entry.cecha).join(""), "sowa", gdzie);
    assert.ok(bohater.cechy[wlasny[0].cecha] >= 3, `${gdzie}: własny pomysł na mocną cechę`);
    const [kwestia, ...wspolne] = odpowiedziBohatera(gra, scena, bohater.id);
    assert.ok(kwestia.wlasny && wspolne.length === 3 && wspolne.every((entry) => !entry.wlasny), gdzie);
    teksty.push(wlasny[0].tekst, wlasny[0].udany, wlasny[0].nieudany, kwestia.tekst, kwestia.reakcja);
  }
  assert.equal(pary.length, 252);
  assert.equal(new Set(teksty).size, 252 * 5, "żaden tekst się nie powtarza");
  for (const gra of GRY)
    for (const { id, pomysly } of PRZYGODY[gra].sceny) {
      assert.ok(KWESTIE[gra][id].gafa, id);
      // Każdy wspólny pomysł zobaczy choć jedna postać.
      for (const { cecha } of pomysly)
        assert.ok(
          PRZYGODY[gra].bohaterowie.some((entry) => KWESTIE[gra][id][entry.id].pomysl.cecha !== cecha),
          `${id}: ${cecha}`,
        );
    }
});

test("szansa zależy od cechy: silna postać ma siłą dużo łatwiej, a wdziękiem dużo trudniej", () => {
  for (const gra of GRY) {
    const szanse = [1, 2, 3, 4, 5, 6].map((cecha) => ZASADY[gra].szansa(cecha));
    for (let index = 1; index < 6; index += 1) assert.ok(szanse[index] > szanse[index - 1], `${gra} ${index + 1}`);
    assert.ok(szanse[0] < 0.35 && szanse[2] > 0.55 && szanse[2] < 0.8 && szanse[4] > 0.85, `${gra}: ${szanse}`);
  }
  const { bohaterowie } = PRZYGODY.mlotek;
  const pogromca = bohaterowie.find((entry) => entry.id === "pogromca");
  const szansa = (cecha) => ZASADY.mlotek.szansa(pogromca.cechy[cecha]);
  assert.ok(szansa("s") - szansa("w") >= 0.4, "Pogromca Trolli: siłą tak, prośbą nie");
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(szansaRozmowy), [0.3, 0.45, 0.6, 0.75, 0.9, 0.95]);
  assert.deepEqual(
    [0.3, 0.5, 0.7, 0.9].map((wartosc) => opisSzansy(wartosc)),
    [
      { procent: "30%", slowo: "szaleństwo", stopien: 0 },
      { procent: "50%", slowo: "pół na pół", stopien: 1 },
      { procent: "70%", slowo: "duża szansa", stopien: 2 },
      { procent: "90%", slowo: "pewniak", stopien: 3 },
    ],
  );
});

test("rozdroże: dwie różne sceny środkowe, najpierw te, których gracz nie zna; komplet gwiazdek za cztery sceny", () => {
  const przygoda = PRZYGODY.sowampir;
  const znane = przygoda.sceny.map((entry) => entry.id);
  for (const los of [() => 0, () => 0.5, () => 0.999]) {
    const nowe = drogi(przygoda, [znane[0]], [znane[0], znane[1], znane[2]], los).map((entry) => entry.id);
    assert.deepEqual([...nowe].sort(), [znane[3], znane[4]].sort());
    const drugie = drogi(przygoda, [znane[0], znane[3]], znane, los).map((entry) => entry.id);
    assert.equal(new Set(drugie).size, 2);
    assert.ok(drugie.every((id) => znane.slice(1, 5).includes(id) && id !== znane[3]));
  }
  assert.deepEqual([0, 1, 2, 3, 4].map(gwiazdki), [0, 1, 2, 2, 3]);
  // Przygoda rozegrana przed rozbudową: znane są trzy sceny, które wtedy były.
  assert.deepEqual(
    ["neurosowa", "wypad", "mlotek", "mlotek40"].map((gra) => scenySprzedRozbudowy(PRZYGODY[gra]).join(" ")),
    ["opony robot molokawa", "nadzorca megatonka pazur", "karczma kanaly prorok", "duch inkwizytor fotel"],
  );
});

test("przerwana przygoda wraca z zapisu, a popsuty zapis to po prostu pusty stół", () => {
  const przygoda = PRZYGODY.lochy;
  const [pierwsza, druga, trzecia, , , ostatnia] = przygoda.sceny.map((entry) => entry.id);
  const gra = {
    bohater: "druidka",
    sceny: [pierwsza, druga],
    wyniki: [1, 0],
    krytyki: 1,
    liz: 2,
    talent: true,
    teraz: trzecia,
    rozmowa: "w",
  };
  const profil = {};
  przyjmij(profil, "mistrz", 1, 5);
  zapiszStol(profil, "mistrz", 1, "sesja-lochy", { gra, poznane: [pierwsza, druga, trzecia] }, 9);
  const stol = stolSesji(postepEdycji(profil, "mistrz", 1), "sesja-lochy");
  assert.deepEqual([...stol.poznane].sort(), [pierwsza, druga, trzecia].sort());
  assert.deepEqual(wczytajGre(przygoda, stol.gra), gra);
  // Poznane sceny zostają, gdy przygoda się skończy.
  zapiszStol(profil, "mistrz", 1, "sesja-lochy", { poznane: [ostatnia] }, 12);
  const potem = stolSesji(postepEdycji(profil, "mistrz", 1), "sesja-lochy");
  assert.deepEqual([potem.gra, potem.poznane.length], [null, 4]);
  // Nieudana rozmowa też jest w zapisie: wstanie od stołu nie daje drugiej próby.
  assert.equal(wczytajGre(przygoda, { ...gra, rozmowa: "-" }).rozmowa, "-");
  assert.equal(wczytajGre(przygoda, { ...gra, teraz: "" }).rozmowa, "");
  assert.equal(wczytajGre(przygoda, { ...gra, liz: 99 }).liz, LIZNIECIA);
  for (const zly of [
    null,
    "x",
    {},
    { ...gra, bohater: "kurierka" },
    { ...gra, sceny: [druga, pierwsza] },
    { ...gra, sceny: [pierwsza, pierwsza] },
    { ...gra, wyniki: [1] },
    { ...gra, teraz: druga },
    { ...gra, teraz: ostatnia },
    { ...gra, sceny: [pierwsza, druga, trzecia, ostatnia, "x"], wyniki: [1, 1, 1, 1, 1], teraz: "" },
  ])
    assert.equal(wczytajGre(przygoda, zly), null);
  assert.equal(SCEN_W_SESJI, 4);
  profil.eventy.postep.mistrz.e1.stoly["sesja-lochy"].gra = "{popsute";
  assert.equal(stolSesji(postepEdycji(profil, "mistrz", 1), "sesja-lochy").gra, null);
});

test("dodatek nie rusza kampanii: liczy się 13 zadań, zakończenie nie czeka, a nic zdobytego nie znika", () => {
  assert.deepEqual([liczone.length, zDodatku.length], [13, 9]);
  const profil = {};
  przyjmij(profil, "mistrz", 1, 5);
  for (const { id } of liczone) dopiszWskazowke(profil, "mistrz", 1, id, 9);
  let sprawa = stanSprawy(MISTRZ, profil, 1);
  assert.deepEqual([sprawa.ile, sprawa.wszystkie, sprawa.komplet], [13, 13, true]);
  assert.deepEqual(sprawa.dodatek, { ile: 0, wszystkie: 9, komplet: false });
  // Po zakończeniu dodatek nadal czeka, a jego nagroda jest osobna.
  rozwiaz(profil, MISTRZ, 1, 20);
  assert.deepEqual(brakujaceDodatku(profil, MISTRZ), ["ozdoba:miejsce:kapec"]);
  assert.equal(czasNagrody(profil, "ozdoba:miejsce:kapec"), 0);
  for (const { id } of zDodatku) dopiszWskazowke(profil, "mistrz", 1, id, 30);
  sprawa = stanSprawy(MISTRZ, profil, 1);
  assert.deepEqual([sprawa.ile, sprawa.final, sprawa.dodatek.komplet], [13, 20, true]);
  dopiszDodatku(profil, MISTRZ, 40);
  dopiszDodatku(profil, MISTRZ, 50);
  assert.deepEqual([czasNagrody(profil, "ozdoba:miejsce:kapec"), brakujaceDodatku(profil, MISTRZ).length], [40, 0]);
  // Event bez dodatku (Noir) działa jak dawniej.
  assert.deepEqual(stanSprawy(eventById("noir"), {}, 1).dodatek, { ile: 0, wszystkie: 0, komplet: false });
  assert.deepEqual(brakujaceDodatku({}, eventById("noir")), []);
});

test("lista zadań: rozdziały mają wszystkie zadania po razie, taca i gwiazdki rysują się dla każdego stanu", () => {
  const { fabula, grafiki } = scenyEventu("mistrz");
  const wRozdzialach = fabula.rozdzialy.flatMap((entry) => entry.zadania);
  assert.deepEqual([...wRozdzialach].sort(), MISTRZ.wskazowki.map((entry) => entry.id).sort());
  for (const { zadania, opis } of fabula.rozdzialy)
    assert.equal(Boolean(opis), zDodatku.map((entry) => entry.id).includes(zadania[0]), zadania[0]);
  const pusta = grafiki.nadLista({ sprawa: { znalezione: [] } });
  const pelna = grafiki.nadLista({ sprawa: { znalezione: MISTRZ.wskazowki } });
  assert.equal(pusta.split("stroke-dasharray").length - 1, 15);
  assert.equal(pelna.split("stroke-dasharray").length - 1, 0);
  for (const wskazowka of MISTRZ.wskazowki.filter((entry) => entry.typ === "sesja")) {
    assert.match(grafiki.wynikSesji(2, { wskazowka, poznane: [] }), /Gwiazdki: 2 z 3.*Miejsca: 3 z 6/s);
    assert.match(grafiki.wynikSesji(3, { wskazowka, poznane: ["a", "b", "c", "d", "e"] }), /Miejsca: 5 z 6/);
    const { powitanie, sceny } = PRZYGODY[wskazowka.przygoda];
    for (const kto of [powitanie.kto, ...sceny.map((entry) => entry.glos.kto)])
      assert.doesNotMatch(grafiki.przyStole(kto), /undefined|NaN/);
  }
});

test("Kapeć Kapciulhu: miejsce Sówki tylko z nagrody, z własnym rysunkiem w pokoju", () => {
  const profil = {};
  const kontekst = () => unlockContext({ profile: profil });
  const lista = () => decorOptions("miejsce", kontekst(), resolvePlaced(profil.dziupla, kontekst()));
  assert.ok(!lista().some((option) => option.id === "miejsce:kapec"), "przed dodatkiem to niespodzianka");
  przyjmij(profil, "mistrz", 1, 5);
  dopiszDodatku(profil, MISTRZ, 20);
  placeDecor(profil, "miejsce", "miejsce:kapec");
  assert.equal(resolvePlaced(profil.dziupla, kontekst()).miejsce, "miejsce:kapec");
  assert.equal(lista().find((option) => option.id === "miejsce:kapec").state, "wybrane");
  assert.ok(isDrawn("miejsce:kapec"));
  assert.notEqual(cushionSvg("miejsce:kapec"), cushionSvg());
  assert.equal(cushionSvg("miejsce:poduszka"), cushionSvg());
});
