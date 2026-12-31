// Atlas grafik — dział „Sowie Eventy — część druga” (SowieEventy/). Dział „Sowie Eventy” (eventy.js) ma prawie wszystkie numery
// zajęte, więc następne grafiki eventów dostają numery stąd. Na razie jest tu dodatek do „Krytycznego Hu-hu”: podręczniki
// i rzeczy, trzy stoły, kostki, trzydzieści postaci, trzydzieści scen po trzy wersje i zakończenia trzech nowych przygód.
// (Kapeć Kapciulhu w pokoju jest w dziale „Dziupla, menu i Butik”.) Następny event dostaje tu własne grupy.
import { MISTRZ } from "../../SowieEventy/mistrz/event.js";
import * as mistrz from "../../SowieEventy/mistrz/grafiki.js";
import { rysunekKostki } from "../../SowieEventy/mistrz/kostki.js";
import { PRZYGODY } from "../../SowieEventy/mistrz/przygody.js";
import { obrazekRzeczy } from "../../SowieEventy/mistrz/rzeczy.js";
import { item } from "../kit.js";
import {
  BOHATER_MISTRZA,
  SCENA_MISTRZA,
  STOLIK_MISTRZA,
  WERSJA_SCENY,
  calyBohater,
  plansza,
  rysunek,
} from "./eventy.js";

const DZIUPLA = ["Sowia Dziupla"];

// Rzecz: co przedstawia, kiedy ją widać i w jakiej grze.
const RZECZ = {
  "ksiega-lochy": [
    "Zielona książka z różowym grzbietem i smokiem ze smoczkiem w pyszczku.",
    "Na Sowich Torach, od półtora kilometra, gdy szuka się podręcznika z dodatku.",
    "Sowie Tory",
  ],
  "kostki-smoczki": [
    "Dwa smoczki, różowy i żółty, z kostkami dwudziestościennymi zamiast tarczek. Na każdej jest 20.",
    "W Dziupli, na liście zadań i na tacy, gdy Sowi Pupil odda kostki.",
    "",
  ],
  "ksiega-kapciulhu": [
    "Morska książka z fioletowym kapciem, który ma macki, i napisem „psst”.",
    "W Sowiej Ucieczce za Miastem, gdy szuka się podręcznika z dodatku.",
    "Sowia Ucieczka",
  ],
  kapec: [
    "Ogromny fioletowy kapeć z pomponem i oczami. W środku siedzi zdziwiona rybka.",
    "Na ulicy w Sowiogrodzie, dwie noce po przyjęciu zadania.",
    "Sowia Farma",
  ],
  "ksiega-sowampir": [
    "Ciemnozielona książka z uśmiechniętym burakiem, który ma kły.",
    "W Sowie w Chmurach, ponad 300 metrów nad ziemią, gdy szuka się podręcznika z dodatku.",
    "Sowa w Chmurach",
  ],
  barszcz: [
    "Okrągła butelka barszczu z pływającym uszkiem. Zamiast korka ma nietoperza.",
    "Na karcie „Przepis z podręcznika” w Sowich Fiolkach.",
    "Sowie Fiolki",
  ],
};
const SESJA = {
  "sesja-lochy": "Barbarzyńcą w Szlafroku",
  "sesja-kapciulhu": "Detektywem z Lupą",
  "sesja-sowampir": "Hrabiną Falbaną",
};
const STOLIK = {
  lochy: [
    "Lochy i Smoczki",
    "Sowa Alchemik",
    "Na stole mały smok na monetach, zielony podręcznik i dwie k20. Lampa świeci na żółto.",
  ],
  kapciulhu: [
    "Zew Kapciulhu",
    "Babcia Uszatka",
    "Na stole fioletowy kapeć, morski podręcznik i dwie k10. Lampa świeci na zielonkawo.",
  ],
  sowampir: [
    "Sowampir: Przebieranki",
    "dr Pawcio, Piórkolog,",
    "Na stole filiżanka barszczu, podręcznik z burakiem i trzy k10. Lampa świeci na różowo.",
  ],
};
const nazwaGry = (gra) => (STOLIK[gra] || STOLIK_MISTRZA[gra])[0];
const KOSTKA = [
  ["k20-blekit", "Niebieska k20", "k20", "blekit", 17, "Lochy i Smoczki"],
  ["k6-zloto", "Złota k6 barda", "k6", "zloto", 4, "Lochy i Smoczki", "gdy bard pomaga"],
  ["k10-glebina", "Morska k10 (dziesiątki)", "k10", "glebina", 2, "Zew Kapciulhu"],
  ["k10-mul", "Oliwkowa k10 (dziesiątki)", "k10", "mul", 6, "Zew Kapciulhu"],
  ["k10-noc", "Fioletowa k10", "k10", "noc", 8, "Sowampir: Przebieranki"],
];
const BOHATER = {
  neurosowa: {
    lowczyni: "Sowa w goglach, z pasem na skrzydle i magnesem, do którego lecą śrubki.",
    kucharz: "Sowa w białej, poplamionej czapce kucharskiej, z parującym garnkiem.",
    wrozbita: "Fioletowa sowa w turbanie z małą parasolką. W szklanej kuli pada deszcz.",
  },
  wypad: {
    grajek: "Sowa w szerokim kapeluszu i chuście, z dwiema grzechotkami.",
    blaszek: "Metalowa sowa z antenką i trzema światełkami na brzuchu, z bukiecikiem i ściereczką.",
    pilotka: "Sowa w skórzanej pilotce i białym szaliku. Nad nią unosi się balon.",
  },
  mlotek: {
    bosy: "Sowa z burzą loków i gołymi łapkami, z parującą patelnią.",
    uczennica: "Sowa z płonącą fryzurą, w bordowej szacie, z książką i płomykiem na skrzydle.",
    rycerz: "Sowa w hełmie z czerwonym piórem, z tarczą i kopią, na drewnianym koziołku.",
  },
  mlotek40: {
    komisarz: "Sowa w ogromnej czapce ze złotym orzełkiem, w mundurze i z laską.",
    kucharka: "Sowa w zielonej chustce i fartuchu, z chochlą i garnkiem grochówki.",
    nawigatorka: "Granatowa sowa z trzecim okiem na czapce i małym globusem gwiazd.",
  },
  lochy: {
    barbarzynca: "Sowa w hełmie z rogami i różowym szlafroku, z drapaczką do pleców.",
    druidka: "Sowa w wianku z kwiatkiem, z obrażoną paprotką w doniczce.",
    lotrzyk: "Sowa w zielonym kapturze i różowych kapciach z pyszczkami, z wielkim spinaczem.",
    paladynka: "Sowa z garnkiem na głowie, z tarczą i chochlą zamiast miecza.",
    czarodziej: "Sowa w niebieskim, spiczastym kapeluszu, z siwą brodą i świecącą laską.",
    krasnolud: "Sowa w hełmie z rogami i z kilofem. W rudej brodzie ma kanapkę.",
  },
  kapciulhu: {
    detektyw: "Sowa w kapeluszu i płaszczu, z dużą lupą.",
    bibliotekarz: "Sowa w okrągłych okularach i muszce, z książką i latarenką.",
    reporterka: "Sowa w kaszkiecie z karteczką, z aparatem i błyskającą lampą.",
    marynarz: "Sowa w marynarskiej czapce i bluzie w paski, z kołem ratunkowym.",
    profesor: "Sowa z rozwianą siwą fryzurą, w okularach i muszce, ze zwojem pełnym zawijasów.",
    medium: "Sowa w turbanie z piórem i w kolczykach, z dzwoniącym telefonem.",
  },
  sowampir: {
    hrabina: "Sowa w koronie i pelerynie z falbanami, z różowym wachlarzem. Ma małe kły.",
    poeta: "Sowa w berecie i bordowym szaliku, z piórem i kartką. Ma łezkę w oku.",
    motocyklistka: "Sowa w czerwonym kasku z uszami i w skórzanej kurtce.",
    opiekun: "Sowa z trzema małymi nietoperzami i miseczką smakołyków.",
    bankier: "Sowa w cylindrze i z monoklem, z krawatem i zegarkiem na łańcuszku.",
    kaptur: "Sowa w dużym, szarozielonym kapturze, z ciasteczkiem.",
  },
};
// Scena: nazwa, wspólny opis i to, co się zmienia przed rzutem, po udanym i po nieudanym.
const SCENA = {
  zlomowisko: [
    "Złomowisko",
    "Rdzawe pustkowie z górą złomu i tablicą „ZŁOM”.",
    "Mały żółty buldożerek z oczami pilnuje koła: „Brum?”.",
    "Buldożerek się uśmiecha i popycha koło w stronę postaci gracza.",
    "Zdziwiony buldożerek ma koło na dachu i trąbi: „Tit-tit!”.",
  ],
  tunel: [
    "Tunel Numer Zero",
    "Ciemny tunel z matą do jogi. Z sufitu zwisają kolorowe mutanty w skarpetkach.",
    "Mutanty ćwiczą i proszą o ciszę: „Ciii…”.",
    "Mutanty robią „ommm”, a na końcu tunelu jest jasno.",
    "Jeden mutant ląduje na macie: „Wdech…”.",
  ],
  radio: [
    "Radio Rdza",
    "Dach wieżowca z masztem i pulpitem, a za nim sowa DJ w słuchawkach.",
    "Nad pulpitem świeci napis „NA ŻYWO”.",
    "DJ się śmieje, lecą nutki i serduszko.",
    "Napis zmienia się na „TRZASK”, a DJ się dziwi.",
  ],
  supersam: [
    "Supersam",
    "Pusty sklep z półkami i kasą. W kolejce stoją trzy zielonkawe sowy z koszykami.",
    "Kolejka pilnuje miejsca: „Tu się stoi!”.",
    "Kolejka się śmieje, a przy kasie widać mapę.",
    "Kolejka jest oburzona: „No wiecie co?!”.",
  ],
  kino: [
    "Kino Pod Gwiazdami",
    "Nocne kino pod gołym niebem. Na fotelach siedzą trzy wielkie, świecące muchy, obok stoi popcorn.",
    "Na ekranie jest romans, a muchy płaczą.",
    "Serce na ekranie jest większe, a muchy się uśmiechają.",
    "Na ekranie napis „KONIEC?”, a muchy się dziwią.",
  ],
  stacja: [
    "Stacja Bąbel",
    "Stara stacja benzynowa na pustyni i piesek w goglach.",
    "Idzie zielona burza, a piesek nie ufa: „Wrrr…?”.",
    "Niebo się przejaśniło, piesek macha ogonem, a drzwi są otwarte.",
    "Burza trwa, a piesek szczeka: „Hau!”.",
  ],
  most: [
    "Most z Trollem",
    "Kamienny most nad rzeką i ogromny zielony troll. Na niebie wisi zielony księżyc.",
    "Troll zapomniał zagadki: „Małe, czerwone…”.",
    "Troll się śmieje: „Barszcz!”.",
    "Troll myśli: „Hmmm”.",
  ],
  targ: [
    "Proces Kury",
    "Targ w miasteczku i stół z napisem „SĄD”. Za nim sędzia w peruce, a na stołku biała kura.",
    "Kura się dziwi: „Ko-ko?”.",
    "Sędzia i kura się śmieją: „Niewinna!”.",
    "Kura się dziwi, a sędzia wali młotkiem.",
  ],
  mlyn: [
    "Młyn Chochlików",
    "Wiatrak i dwa niebieskie chochliki w czapkach. Zamiast śniegu sypie się mąka.",
    "Chochliki pytają: „Gdzie czapka?”.",
    "Chochliki ulepiły bałwana, a wiatrak się kręci.",
    "Z zaspy wystają oczy, a chochliki chichoczą.",
  ],
  okienko: [
    "Okienko Numer 7",
    "Fioletowa katedra z okienkiem numer 7 i automatem na numerki.",
    "Okienko jest zasłonięte kartką „PRZERWA”.",
    "Urzędniczka się uśmiecha, a na ladzie leży formularz „K-40”.",
    "Urzędniczka się dziwi, a z automatu wychodzi bardzo długi numerek.",
  ],
  rakieta: [
    "Rakieta Bandy ŁAAAP!",
    "Czerwona rakieta z napisem „ŁAAAP!” i dwie zielone sowy w hełmach z rogami.",
    "Zieloni się kłócą: „JA!”, „NIE, JA!”.",
    "Zieloni krzyczą razem, a rakieta startuje.",
    "Rakieta się przechyla, a zieloni nie są pewni: „CHYBA JA?”.",
  ],
  roj: [
    "Rój Łasuchów",
    "Ładownia z nadgryzionymi skrzyniami i kolorowymi, zębatymi robaczkami.",
    "Łasuchy pytają: „Chrup?”.",
    "Łasuchy ustawiły się w rządku: „Proszę!”.",
    "Łasuchy jedzą złote guziki: „Chrup-chrup!”.",
  ],
  kolatka: [
    "Obrażona Kołatka",
    "Korytarz lochu z pochodniami i drzwi ze złotą kołatką, która ma buzię.",
    "Kołatka jest obrażona: „Hmpf.”.",
    "Kołatka się uśmiecha, a drzwi są otwarte.",
    "Kołatka kicha: „Apsik!”, a drzwi są zamknięte.",
  ],
  sowomis: [
    "Sowomiś",
    "Loch, a w przejściu wielki brązowy stwór, pół sowa, pół miś.",
    "Sowomiś wyciąga łapy i pyta: „Hu-grrr?”.",
    "Sowomiś się uśmiecha, dookoła lecą serduszka.",
    "Sowomiś posmutniał: „Huuu…”.",
  ],
  mimik: [
    "Skrzynia z Zębami",
    "Loch i skrzynia z oczami, zębami i różowym językiem. Na kartce napis „Zwykła skrzynia”.",
    "Skrzynia udaje, że jej nie ma: „Skrzyp?”.",
    "Skrzynia śmieje się szeroko, obok leżą monety.",
    "Kartka odpadła, a skrzynia mówi: „Mlask”.",
  ],
  wielkooki: [
    "Pan Wielkooki",
    "Loch ze schodami, a nad nimi unosi się fioletowy, puchaty pompon z jednym dużym okiem i dziesięcioma małymi.",
    "Pan Wielkooki jest groźny: „Kto tu?!”.",
    "Pan Wielkooki dostał okular: „Ooo, widzę!”.",
    "Pan Wielkooki się pomylił: „To ściana?”.",
  ],
  galareta: [
    "Galaretowy Sześcian",
    "Loch i wielka różowa kostka galaretki. W środku widać miecz, czapkę i łyżkę.",
    "Sześcian mówi: „Bul. Bul-bul?”.",
    "Sześcian się uśmiecha, a podłoga lśni.",
    "Sześcian się dziwi, na podłodze jest różowa plama.",
  ],
  smoczek: [
    "Smok bez Smoczka",
    "Jaskinia z górą monet, na której siedzi mały zielony smok.",
    "Smok płacze: „BUUUU!”, a smoczek leży w monetach.",
    "Smok śpi ze smoczkiem w pyszczku.",
    "Smok ma czkawkę i zionie małym ogniem: „Hik!”.",
  ],
  ksiega: [
    "Księga, Która Mlaska",
    "Ciemna biblioteka ze świecami i fioletowa księga z buzią i zakładką w kształcie macki.",
    "Księga patrzy podejrzliwie: „Mlask?”.",
    "Księga się uśmiecha, a przed nią leży mapa.",
    "Księga coś zjadła: „Mniam!”, zostały okruszki.",
  ],
  latarnia: [
    "Latarnia na Opak",
    "Zamglone morze, latarnia w czerwone pasy i latarnik w żółtym kapeluszu.",
    "Latarnia świeci ciemnością: „Ciemno?”.",
    "Latarnia świeci normalnie, a latarnik się śmieje.",
    "Latarnia dalej robi ciemność, a w oknie coś mruga.",
  ],
  orkiestra: [
    "Kapela Rybie Oko",
    "Scena w tawernie. Dwie ryby we frakach i różowa ośmiornica z bębnem.",
    "Kapela jest smutna.",
    "Kapela się śmieje, lecą nutki i serduszko.",
    "Ryby dalej się smucą, a ośmiornica się dziwi.",
  ],
  kolko: [
    "Kółko w Kapturach",
    "Piwnica ze świecami i dywanikiem. Trzy postacie w kapturach robią na drutach.",
    "Widać tylko świecące oczy: „Oczko prawe…”.",
    "Bez kapturów to trzy uśmiechnięte babcie.",
    "Jednej babci spadł kaptur: „Ups.”, a kłębek ucieka.",
  ],
  spizarnia: [
    "Spiżarnia bez Kątów",
    "Krzywy pokój z półkami w bok i słoikami na suficie. Pilnuje go sowa w chustce w kropki.",
    "Gospodyni prosi: „Nogi wytrzeć!”. Słoik z mapą stoi za nią.",
    "Gospodyni się uśmiecha, a słoik z mapą stoi obok postaci gracza.",
    "Słoik się przewraca, a ze ściany patrzy mały stworek.",
  ],
  przedwieczny: [
    "Kapciulhu",
    "Nocne jezioro, a w nim ogromny zielony stwór z mackami, w czerwonej szlafmycy. Jedna stopa jest w kapciu.",
    "Stwór śpi, a drugi kapeć pływa w wodzie.",
    "Stwór śpi w obu kapciach, leci serduszko.",
    "Stwór otworzył oczy: „Hę?”, a kapeć wisi na macce.",
  ],
  bramka: [
    "Klub Pod Czosnkiem",
    "Nocne miasto, różowy neon „POD CZOSNKIEM” i ochroniarz przy sznurze.",
    "Ochroniarz w ciemnych okularach pyta: „Sowampir?”.",
    "Ochroniarz się uśmiecha, a z otwartych drzwi leci muzyka.",
    "Ochroniarz mruczy: „Hmmm”, ale drzwi są otwarte.",
  ],
  lustra: [
    "Sala Luster",
    "Bordowa garderoba pełna luster. Sowampir w cylindrze ma na dziobie sałatkę, a w lustrze widać tylko cylinder i sałatkę.",
    "Sowampir pyta: „I jak?”.",
    "Sowampir się uśmiecha, dziób jest czysty.",
    "Sowampir się dziwi: „Gdzie?”.",
  ],
  lowca: [
    "Łowca Sowampirów",
    "Zaułek z latarnią i łowca w kapeluszu, z naszyjnikiem z czosnku i wielkim ołówkiem.",
    "Łowca woła: „Aha!”.",
    "Łowca się śmieje: „Miłej nocy!”.",
    "Łowca pisze: „Notuję…”, obok leży kartka.",
  ],
  dentysta: [
    "Nocny Dentysta",
    "Gabinet nocą z fotelem i obrazkiem zęba. Dentysta ma lusterko na czole.",
    "Dentysta w maseczce prosi: „Aaa… proszę”.",
    "Dentysta zdjął maseczkę i pokazuje kły, obok uśmiechnięta naklejka.",
    "Wiertełko robi „Bzzz”, a w fotelu jest piana.",
  ],
  barszczbank: [
    "Bank Barszczu",
    "Bank z sejfem, słoikami i napisem „BANK BARSZCZU”. Za kasą sowa z bordowym kokiem i w złotych okularach.",
    "Kasjerka pyta: „Słucham?”.",
    "Kasjerka się uśmiecha, a na ladzie leży maska.",
    "Na ladzie jest stempel „ODRZUCONY”.",
  ],
  ksiaze: [
    "Bal u Księcia",
    "Bordowa sala z żyrandolem i Książę Miasta, który jest kogutem.",
    "Książę chowa się za zasłoną: „Ko… khm”.",
    "Książę w masce tańczy, a za oknem wstaje słońce.",
    "Zasłona nie zakrywa grzebienia: „Kukuryk?”.",
  ],
};
const KONIEC = {
  lochy: ["druidka", "Postać cieszy się obok smoka, który śpi na monetach ze smoczkiem."],
  kapciulhu: ["reporterka", "Postać cieszy się obok ogromnego kapcia, z którego wystaje macka. Ktoś chrapie."],
  sowampir: ["poeta", "Postać cieszy się obok Księcia w masce. Grają nutki."],
};
// To, czego nie ma w dziale „Sowie Eventy”. Rysunek bez opisu zatrzymuje Atlas, więc żaden nie zginie.
const nowiBohaterowie = Object.entries(PRZYGODY).flatMap(([gra, { bohaterowie }]) =>
  bohaterowie.filter(({ id }) => !BOHATER_MISTRZA[gra]?.[id]).map((bohater) => ({ gra, ...bohater })),
);
const noweSceny = Object.entries(PRZYGODY).flatMap(([gra, { sceny }]) =>
  sceny.filter(({ id }) => !SCENA_MISTRZA[id]).map(({ id }) => ({ gra, id, kto: PRZYGODY[gra].bohaterowie[0].id })),
);

export const SECTION = {
  id: "eventy-dalej",
  title: "Sowie Eventy — część druga",
  range: [20000, 20999],
  groups: [
    {
      title: "Krytyczne Hu-hu, dodatek — w grach i na liście zadań",
      items: [
        ...MISTRZ.wskazowki
          .filter(({ dodatek, typ }) => dodatek && typ !== "sesja")
          .map(({ id, tytul }) => {
            const [co, kiedy, gra] = RZECZ[id];
            return item(
              `event:mistrz:rzecz:${id}`,
              tytul,
              co,
              gra ? `${kiedy} Po znalezieniu także na liście zadań i na tacy w Dziupli.` : kiedy,
              gra ? [gra, "Sowia Dziupla"] : DZIUPLA,
              rysunek(obrazekRzeczy(id), "#fff6e3", 18),
              { size: [150, 150] },
            );
          }),
        ...MISTRZ.wskazowki
          .filter(({ dodatek, typ }) => dodatek && typ === "sesja")
          .map(({ id, przygoda: gra }) =>
            item(
              `event:mistrz:zadanie:${id}`,
              `Przygoda „${nazwaGry(gra)}”`,
              `Karta postaci z ${SESJA[id]} i mała kostka.`,
              `Na liście zadań w Dziupli, gdy obie rzeczy do gry „${nazwaGry(gra)}” leżą na stole.`,
              DZIUPLA,
              rysunek(mistrz.DOWODY[id], "#fff3c4", 18),
              { size: [150, 150] },
            ),
          ),
        item(
          "event:mistrz:nagroda-dodatku",
          "Kapeć Kapciulhu — nagroda",
          "Fioletowy kapeć z pomponem i oczami stoi na podwyższeniu, w białych promieniach.",
          "Nad listą zadań w Dziupli, gdy gracz skończył trzy przygody z dodatku.",
          DZIUPLA,
          rysunek(() => mistrz.nagrodaDodatku(), "#fff6e3", 14),
        ),
      ],
    },
    {
      title: "Krytyczne Hu-hu, dodatek — stoły i kostki",
      items: [
        ...Object.entries(STOLIK).map(([gra, [nazwa, gosc, co]]) =>
          item(
            `event:mistrz:stolik:${gra}`,
            `Stół do gry „${nazwa}”`,
            `Koza Kamerdyner za ekranem, ${gosc} i Niekciej pod kocem. ${co}`,
            `Na początku przygody „${nazwa}”.`,
            DZIUPLA,
            rysunek(() => mistrz.stolik(gra), "#8d4a58", 8),
            { size: [336, 184] },
          ),
        ),
        ...KOSTKA.map(([id, nazwa, rodzaj, kolor, liczba, gra, kiedy]) =>
          item(
            `event:mistrz:kostka:${id}`,
            nazwa,
            `Kostka z wynikiem ${["glebina", "mul"].includes(kolor) ? `${liczba}0` : liczba}. W trakcie rzutu liczba się zmienia.`,
            `Na tacy, w przygodzie „${gra}”${kiedy ? `, ${kiedy}` : ""}.`,
            DZIUPLA,
            rysunek(plansza(rysunekKostki({ rodzaj, kolor }, liczba), 64, 64), "#dcdbe2", 18),
            { size: [120, 120] },
          ),
        ),
      ],
    },
    {
      title: "Krytyczne Hu-hu, dodatek — postacie",
      items: nowiBohaterowie.map(({ gra, id, imie }) =>
        item(
          `event:mistrz:bohater:${id}`,
          imie,
          BOHATER[gra][id],
          `Postać do wyboru w przygodzie „${nazwaGry(gra)}”. Potem widać ją w każdej scenie.`,
          DZIUPLA,
          rysunek(() => calyBohater(mistrz.postac(id), 30), "#cfe4ff", 8),
        ),
      ),
    },
    {
      title: "Krytyczne Hu-hu, dodatek — sceny przygód",
      note: "Po lewej stoi postać wybrana przez gracza. Tu jest pierwsza z sześciu.",
      items: noweSceny.flatMap(({ gra, id, kto }) => {
        const [nazwa, tlo, ...zmiany] = SCENA[id];
        return WERSJA_SCENY.map(([wersja, udany, podpis, kiedy], index) =>
          item(
            `event:mistrz:przygoda:${id}:${wersja}`,
            `${nazwa} — ${podpis}`,
            `${tlo} ${zmiany[index]}`,
            `W przygodzie „${nazwaGry(gra)}”, ${kiedy}.`,
            DZIUPLA,
            rysunek(() => mistrz.przygoda(id, udany, kto), "#8d4a58", 8),
            { size: [336, 184] },
          ),
        );
      }),
    },
    {
      title: "Krytyczne Hu-hu, dodatek — zakończenia",
      items: Object.entries(KONIEC).map(([gra, [kto, co]]) =>
        item(
          `event:mistrz:koniec:${gra}`,
          `Koniec przygody „${nazwaGry(gra)}”`,
          co,
          `Po ostatniej scenie przygody „${nazwaGry(gra)}”.`,
          DZIUPLA,
          rysunek(() => mistrz.zakonczenie(gra, kto), "#8d4a58", 8),
          { size: [336, 184] },
        ),
      ),
    },
  ],
};
