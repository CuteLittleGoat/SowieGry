// Sowia Farma — Przychodnia „Anty-Bul” (prośba właściciela z 2026-12-23): katalog lekarzy, zabiegów dnia i spraw
// pacjentów. Nazwa przychodni i specjalności lekarzy („Anty-Bul”, Bulolog, Dzupolog, Szponobul, Niekciej, Oczolog) mają
// CELOWE błędy — to wspólny żart właściciela i gracza, nie poprawiać. Same dane, bez logiki (sim/clinic.js,
// sim/cures.js) i bez rysunków (render/art/clinic.js).
//
// - Lekarze (`DOCTORS`) nie są przyjaciółmi z data/friends.js (nie mają kwiatków ani urodzin) — stoją w środku
//   przychodni (data/scenes.js, `clinicScene`). `lines` — dymki dnia, `cure` — zabieg dnia (null — Niekciej).
// - Zabieg dnia (`CURES`): jeden na dzień gry, za Dziupaki albo za pieczątkę z Karty Pacjenta; działa do końca dnia.
// - Sprawa pacjenta (`CASES`): mieszkaniec Sowiogrodu ma „bul” → lekarz `doctor` potrzebuje składników `needs` → (gdy
//   `opinion`) druga opinia u Niekcieja → lekarstwo → Sówka oddaje je pacjentowi. Bez terminu i bez kar.
// Identyfikatory lekarzy, zabiegów i spraw są w zapisie (`state.przychodnia`) — nie zmieniamy ich.

// Kiedy Wujek Roman pisze o otwarciu przychodni: Ranga Miasteczka i dzień gry (list w data/letters.js, `clinic: true`).
export const CLINIC_LETTER = Object.freeze({ id: "list-przychodnia", rank: 1, day: 10 });

// Zabieg dnia kosztuje tyle Dziupaków albo jedną pieczątkę.
export const CURE_PRICE = 150;
// Zapłata za wyleczonego pacjenta: Dziupaki (`pay` sprawy), płatki przyjaźni i pieczątka w Karcie Pacjenta.
export const CASE_PETALS = 5;
// Następna sprawa: tyle dni po wyleczeniu (losowo z ziarnem dnia — od, do).
export const CASE_PAUSE = Object.freeze([1, 3]);
// Po tylu wyleczonych pacjentach — dyplom na ścianie przychodni i nagroda.
export const DIPLOMA = Object.freeze({ cured: 6, money: 500 });

/**
 * Zabiegi dnia. `effect` — co robi (czyta sim/cures.js): `hp` — połówki serduszka na wyprawie, `sell` — ułamek do cen
 * na targu i w Kwiaciarni, `fly` — szybszy lot po farmie i miasteczku, `speed` — na wyprawie, `damage` — siła,
 * `ore` — szansa na +1 rudy, `light` — kafelki światła, `silver` — większa szansa na ★★ przy zbiorze. `mine` — opis
 * działania na wyprawie (Przedsionek kopalni; bez niego zabieg nic tam nie daje).
 */
export const CURES = Object.freeze({
  oklad: Object.freeze({
    name: "Okład z ciepłego koca",
    text: "+1 serduszko na wyprawie",
    note: "Sówka owinięta kocem jak naleśnik — nic jej dziś nie zaboli.",
    mine: "+1 serduszko",
    effect: Object.freeze({ hp: 2 }),
  }),
  polerka: Object.freeze({
    name: "Polerowanie dzioba",
    text: "+5% Dziupaków za plony na targu i w Kwiaciarni",
    note: "Dziób błyszczy tak, że nikt się dziś nie targuje.",
    effect: Object.freeze({ sell: 0.05 }),
  }),
  puszenie: Object.freeze({
    name: "Puszenie piórek",
    text: "Sówka lata o 25% szybciej (na wyprawie o 10%)",
    note: "Każde piórko leży, gdzie trzeba. Fruuu!",
    mine: "+10% szybkości",
    effect: Object.freeze({ fly: 0.25, speed: 0.1 }),
  }),
  pilowanie: Object.freeze({
    name: "Piłowanie pazurków",
    text: "+10% siły i szansa na dodatkową rudę na wyprawie",
    note: "Pazurki ostre jak ołówki pierwszego dnia szkoły.",
    mine: "+10% siły i szansa na dodatkową rudę",
    effect: Object.freeze({ damage: 0.1, ore: 0.25 }),
  }),
  kropelki: Object.freeze({
    name: "Kropelki z porannej rosy",
    text: "Większa szansa na plony ★★ i +2 pola światła na wyprawie",
    note: "Sówka widzi teraz nawet to, czego nie ma.",
    mine: "+2 pola światła",
    effect: Object.freeze({ silver: 0.1, light: 2 }),
  }),
});
export const CURE_IDS = Object.freeze(Object.keys(CURES));

// Lekarz przychodni: specjalność (tytuł na tabliczce), imię, za co odpowiada, zabieg dnia i dymki.
const doctor = (id, title, name, about, cure, lines) =>
  Object.freeze({ id, title, name, about, cure, lines: Object.freeze(lines) });

export const NIEKCIEJ_LINE = "Nie kce mi się";

export const DOCTORS = Object.freeze({
  bulolog: doctor(
    "bulolog",
    "Bulolog ogólny",
    "dr Bulisław",
    "Leczy każdy bul: mały, duży i ten po obiedzie.",
    "oklad",
    [
      "Dzień dobry! Gdzie buli? Tu? A tu? A jak nie dotykam?",
      "Proszę powiedzieć „huuu”. Dłużej. Pięknie, ale to nic nie znaczy.",
      "Na każdy bul jest koc. Na duży bul są dwa koce.",
      "Stetoskop mówi, że w środku bije serduszko. Bardzo ładnie bije!",
      "Zalecam: ciepłą zupę, klepa z masłem i drzemkę. Powtarzać do skutku.",
    ],
  ),
  dzupolog: doctor("dzupolog", "Dzupolog", "dr Stukpuk", "Lekarz od dziobów. Sam ma największy.", "polerka", [
    "Stuk-puk! Proszę otworzyć dziób. Szerzej. O, wczorajszy pierożek!",
    "Dziób myjemy dwa razy dziennie, a po konfiturze — trzy.",
    "Kiedyś leczyłem pelikana. Zmieściłem się cały.",
    "Nie stukać w drzwi. Od stukania jestem tu ja.",
    "Dziób zdrowy, tylko zagadany. To się leczy ciszą, ale szkoda.",
  ]),
  piorkolog: doctor(
    "piorkolog",
    "Piórkolog",
    "dr Pawcio",
    "Lekarz od piór. Zagląda w lusterko częściej niż do karty.",
    "puszenie",
    [
      "Cudowne upierzenie! Nie, nie Twoje — moje. Ale Twoje też ujdzie.",
      "Jedno piórko krzywo i cały dzień krzywy. Już poprawiam.",
      "Piórka lubią rosę, wiatr i komplementy.",
      "Mam sto oczek na ogonie i żadnym nie widzę tu łupieżu. Brawo!",
      "Kto dziś spał na lewym boku? Piórka wszystko mi powiedziały.",
    ],
  ),
  szponobul: doctor(
    "szponobul",
    "Szponobul",
    "dr Klekot",
    "Lekarz od nóg, pazurów i raciczek. Wie, co to długie nogi.",
    "pilowanie",
    [
      "Kle-kle! Proszę stanąć na jednej nodze. Na drugiej. A teraz na żadnej.",
      "Pazurki obcinamy w linii prostej, a raciczki — w linii me.",
      "Bul w nodze? U mnie bul w nodze ma półtora metra.",
      "Kto dużo lata, temu nogi odpoczywają. Zazdroszczę im.",
      "Skarpetki są zdrowe. Dwie skarpetki są jeszcze zdrowsze.",
    ],
  ),
  oczolog: doctor(
    "oczolog",
    "Oczolog",
    "dr Gałka",
    "Lekarka od oczu. Okulary ma po babci, a babcia po lunecie.",
    "kropelki",
    [
      "Proszę przeczytać najmniejszą literkę. To nie literka, to mrówka? Doskonale!",
      "Sowa śpi w dzień, więc w dzień widzi głównie sny. To norma.",
      "Marchewka jest dobra na oczy. Widział ktoś królika w okularach?",
      "Lepiej z okularem czy bez? A z moimi? A z dwoma naraz?",
      "Widzę, że Pani dobrze widzi. Widzimy się więc nawzajem.",
    ],
  ),
  // Zaczepiony odpowiada zawsze tylko tyle (prośba właściciela). Pod dymkiem — co wtedy robi (`MOODS`).
  niekciej: doctor(
    "niekciej",
    "Niekciej",
    "Nikt nie wie",
    "Nikt nie wie, od czego jest ten lekarz. On też nie.",
    null,
    [NIEKCIEJ_LINE],
  ),
});
export const DOCTOR_IDS = Object.freeze(Object.keys(DOCTORS));
// Odmiana do zdań: „zajrzyj do Szponobula”, „zanieś lekarstwo Klementynie”.
export const DOCTOR_GENITIVE = Object.freeze({
  bulolog: "Bulologa ogólnego",
  dzupolog: "Dzupologa",
  piorkolog: "Piórkologa",
  szponobul: "Szponobula",
  oczolog: "Oczologa",
  niekciej: "Niekcieja",
});
export const PATIENT_DATIVE = Object.freeze({
  klementyna: "Klementynie",
  pola: "Poli",
  bartek: "Bartkowi",
  flora: "Florze",
  ola: "Oli",
  bogna: "Bognie",
  henio: "Heniowi",
});

// Co robi Niekciej po swojej odpowiedzi (dopisek pod dymkiem, zmienia się co dzień).
export const NIEKCIEJ_MOODS = Object.freeze([
  "Niekciej naciąga koc na czubek głowy.",
  "Niekciej przewraca się na drugi bok. Powoli.",
  "Niekciej ziewa tak długo, że zapomina, po co zaczął.",
  "Niekciej patrzy na zegar. Zegar też stoi.",
  "Niekciej zamyka jedno oko. Drugie miało już wolne.",
]);

/**
 * Składniki spraw: „wybieracz” jak w przepisach (data/recipes.js) — `kategoria:warzywo` i `kategoria:kwiat` to dowolne
 * plony tej kategorii, `runo` — dowolna rzecz z Lasu za farmą (data/forest.js, FORAGE_KINDS).
 */
export const NEED_NAMES = Object.freeze({
  "kategoria:warzywo": Object.freeze(["dowolne warzywo", "dowolne warzywa", "dowolnych warzyw"]),
  "kategoria:kwiat": Object.freeze(["dowolny kwiat", "dowolne kwiaty", "dowolnych kwiatów"]),
  runo: Object.freeze(["rzecz z Lasu (runo)", "rzeczy z Lasu (runo)", "rzeczy z Lasu (runo)"]),
});

// Sprawa pacjenta: kto, u kogo się leczy, na co się skarży, diagnoza, składniki, lekarstwo, podziękowanie, zapłata.
const illness = (id, who, doctorId, texts, needs, pay, { opinion = false } = {}) =>
  Object.freeze({ id, who, doctor: doctorId, ...texts, needs: Object.freeze(needs), pay, opinion });
const warzywo = (count) => ({ "kategoria:warzywo": count });
const kwiat = (count) => ({ "kategoria:kwiat": count });
const runo = (count) => ({ runo: count });

export const CASES = Object.freeze([
  illness(
    "klementyna-cyka",
    "klementyna",
    "szponobul",
    {
      bul: "Raciczka mi cyka",
      complaint: "Me-e… Idę i cykam. Stoję i cykam! Klienci myślą, że w sklepie jest zegar.",
      diagnosis: "Raciczka chodzi jak zegarek, a powinna jak raciczka. Zrobię smar.",
      medicine: "Smar do raciczek",
      thanks: "Cisza! Słyszę własne myśli. Jedna jest o sałacie. Dziękuję, Sówko!",
    },
    { ...warzywo(2), ...runo(2) },
    240,
  ),
  illness(
    "klementyna-be",
    "klementyna",
    "dzupolog",
    {
      bul: "Mówię „be” zamiast „me”",
      complaint: "Beee… Słyszysz? Od rana! Wczoraj sprzedałam owcy nasiona i chyba się zaraziłam.",
      diagnosis: "Pyszczek to też dziób, tylko miękki. Potrzebny syrop na literkę M.",
      medicine: "Syrop Emka",
      thanks: "Me! Me-e-e! Znowu jestem kozą. Kłaniam się rogami, Sówko!",
    },
    kwiat(3),
    220,
    { opinion: true },
  ),
  illness(
    "pola-srubki",
    "pola",
    "oczolog",
    {
      bul: "Śrubki mi się dwoją",
      complaint: "Kładę jedną śrubkę, a widzę dwie. Zbudowałam taczkę z ośmioma kołami. Jedzie bokiem.",
      diagnosis: "To nie oczy się dwoją, tylko praca. Ale kropelki nie zaszkodzą.",
      medicine: "Kropelki Raz-a-nie-dwa",
      thanks: "Jedna śrubka to jedna śrubka! Taczkę zostawię, dzieciom się podoba. Dzięki, Sówko!",
    },
    warzywo(4),
    220,
  ),
  illness(
    "pola-wkretarka",
    "pola",
    "bulolog",
    {
      bul: "Skręca mnie w brzuszku",
      complaint: "Skręca w prawo, o tak: wrrr. Gdyby w lewo, to bym się odkręciła i po sprawie.",
      diagnosis: "Klasyczny bul wkrętkowy. Zupka rozkręcająca i będzie po bulu.",
      medicine: "Zupka rozkręcająca",
      thanks: "Odkręciło! Czuję się jak nowa część. Z gwarancją. Dziękuję!",
    },
    { ...warzywo(3), ...runo(1) },
    240,
    { opinion: true },
  ),
  illness(
    "bartek-drzazga",
    "bartek",
    "szponobul",
    {
      bul: "Drzazga w pazurze",
      complaint: "Huhu, ała. Wbiła się dębowa. Szlachetna! Szkoda ją wyrzucić, ale kłuje.",
      diagnosis: "Drzazga pierwsza klasa. Wyjmiemy maścią, a drzazgę oddamy — może się przyda.",
      medicine: "Maść Drzazga-pa",
      thanks: "Huhu! Drzazgę oprawię w ramkę. Dębową, oczywiście. Dziękuję, Sówko.",
    },
    { ...kwiat(2), ...runo(2) },
    240,
  ),
  illness(
    "bartek-trociny",
    "bartek",
    "piorkolog",
    {
      bul: "Trociny w piórach",
      complaint: "Otrzepuję się i pada ze mnie śnieg. Latem! Dzieci lepią z niego bałwanki.",
      diagnosis: "Sosna, dąb i odrobina szafy. Szampon wypłucze, ale zapach lasu zostawię.",
      medicine: "Szampon Antytrocin",
      thanks: "Huhu, jaki jestem lekki! Zapomniałem, że miałem pod spodem kolor. Dziękuję!",
    },
    kwiat(3),
    220,
  ),
  illness(
    "flora-wiedna",
    "flora",
    "piorkolog",
    {
      bul: "Pióra mi więdną",
      complaint: "Podlewam je co rano, a one dalej klapnięte. Może trzeba je przesadzić?",
      diagnosis: "Proszę przestać się podlewać. Zrobię odżywkę — na sucho.",
      medicine: "Odżywka do piór",
      thanks: "Rozkwitłam! Chyba wypuszczam pączek. Dziękuję, Sówko, pachniesz dziś pięknie.",
    },
    { ...kwiat(2), ...warzywo(2) },
    220,
  ),
  illness(
    "flora-apsik",
    "flora",
    "bulolog",
    {
      bul: "Kicham na różowo",
      complaint: "A-psik! Widzisz? Płatek. To już trzeci bukiet od rana. Klienci pytają o cenę.",
      diagnosis: "Katar kwiatowy. Niegroźny, a nawet ładny. Herbatka i przejdzie.",
      medicine: "Herbatka Apsikowa",
      thanks: "Nic nie kręci mnie w dziobku! Ostatni wykichany bukiet jest dla Ciebie w sercu.",
    },
    { ...runo(2), ...warzywo(2) },
    240,
  ),
  illness(
    "ola-ziewa",
    "ola",
    "bulolog",
    {
      bul: "Ziewam i nie mogę przestać",
      complaint: "Ziewnęłam przy poduszkach we wtorek i tak już zostało. Aaa… przepraszam. Aaa…",
      diagnosis: "Ziewanie jest zaraźliwe. Zanim dam syrop, sprawdźmy u specjalisty od niechcenia.",
      medicine: "Syrop Pobudkowy",
      thanks: "Nie ziewam! Za to teraz ziewa cała ulica. Ups. Dziękuję, Sówko!",
    },
    { ...warzywo(2), ...kwiat(2) },
    240,
    { opinion: true },
  ),
  illness(
    "ola-poduszki",
    "ola",
    "oczolog",
    {
      bul: "Wszędzie widzę poduszki",
      complaint: "Ta chmura? Poduszka. Bartek? Duża poduszka. Chciałam go rano poukładać na półce.",
      diagnosis: "Zapatrzenie poduszkowe. Trzy krople i chmura znów będzie chmurą.",
      medicine: "Kropelki Niepoduszki",
      thanks: "Widzę normalnie! Bartek prosił, żeby przekazać, że też dziękuje.",
    },
    { ...kwiat(1), ...runo(3) },
    240,
  ),
  illness(
    // Id zostaje po dawnym tekście („kopyto”): jest w zapisie farmy gracza.
    "bogna-kopyto",
    "bogna",
    "szponobul",
    {
      bul: "Raciczka łupie od młota",
      complaint: "Trafiłam w kowadło. Kowadło całe. Ja nie narzekam, ale raciczka narzeka za mnie.",
      diagnosis: "Raciczka wygrała z młotem, tylko się zmęczyła. Okład i trzy dni bez kopania w drzwi.",
      medicine: "Okład Łup-stop",
      thanks: "Trzyma jak nit! Jak coś trzeba przykuć — wołaj, Sówko.",
    },
    { ...warzywo(3), ...runo(2) },
    260,
  ),
  illness(
    "bogna-iskierka",
    "bogna",
    "oczolog",
    {
      bul: "Iskierka wpadła mi do oka",
      complaint: "Teraz wszystko się świeci. Ładnie, ale nie wiem, które żelazo jest gorące. Sprawdzam nosem.",
      diagnosis: "Iskierka jest cała i zdrowa. Oko też będzie. Kropelki ją wyproszą.",
      medicine: "Kropelki Gaśniczki",
      thanks: "Widzę zimne żelazo! I gorące! Nos też dziękuje.",
    },
    { ...kwiat(3), ...runo(1) },
    240,
  ),
  illness(
    "henio-czkawka",
    "henio",
    "bulolog",
    {
      bul: "Morska czkawka",
      complaint: "Hep! Plusk! Hep! Plusk! Od wczoraj w porcie są fale. Rybacy już się nie śmieją.",
      diagnosis: "Humbacza czkawka! Trzeba go przestraszyć albo nakarmić. Straszyć nie radzę.",
      medicine: "Beczułka Hep-stop",
      thanks: "Hhh… cisza na morzu! Fale możesz odwołać, Sówko. Ściskam płetwą!",
    },
    { ...warzywo(4), ...kwiat(1) },
    260,
  ),
  illness(
    "henio-bulgot",
    "henio",
    "dzupolog",
    {
      bul: "Fontanna mi bulgocze",
      complaint: "Zamiast „psss” robi „blub”. Mewy się obrażają, bo myślą, że to do nich.",
      diagnosis: "Dziura na głowie to prawie dziób, więc trafił dobrze. Ale zapytajmy jeszcze kolegę.",
      medicine: "Pianka Psss",
      thanks: "Psss! Słyszysz? Czyste „psss”! Mewy przyjęły przeprosiny.",
    },
    { ...kwiat(2), ...runo(2) },
    260,
    { opinion: true },
  ),
]);
const CASE_BY_ID = new Map(CASES.map((entry) => [entry.id, entry]));

/** Sprawa po identyfikatorze (nieznana — null). */
export const caseById = (id) => CASE_BY_ID.get(id) || null;
