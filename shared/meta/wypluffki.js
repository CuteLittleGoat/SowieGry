// Wypluffki — udawane mikropłatności (parodia gier na telefon) w Sowim Butiku (Analiza 7b). Nikt nic nie płaci:
// saldo zmienia admin w panelu `Admin/` (hasło „KoziAdmin”), a „ceną” doładowania jest hu-hu na kozę. Za Wypluffki
// kupuje się tylko wygląd (rozdz. 9–10) i wyjątki z decyzji właściciela (rozdz. 10). Ten moduł to czyste dane
// i zasady (katalog, pakiety, VIP, oferta dnia, kod prośby, sowie jajko, zakupy wielokrotne); zapis w bazie robi
// SowieCloud (`cloud.bank` — shared/sowie-cloud.js).
//
// Zakupy wielokrotne (od 2026-12-01, Analiza 7b, rozdz. 12.5): rzecz z `powtarzalny: true` można kupować wiele razy.
// Nie trafia do dziennika `kupione` (rzeczy „na zawsze”), tylko dokłada `paczka` sztuk do zapasu w portfelu
// (`portfel.zapasy[zapas]`, klucz `zapas` — domyślnie id rzeczy). Gra bierze sztuki z zapasu (`useStock`) transakcją.
// Pierwsze takie rzeczy: ruchy do trybu bez końca w Sowich Trójkach (wspólny zapas „trojki:ruchy”); ten sam mechanizm
// jest dla nasion i narzędzi Sowiej Farmy (etap W8).
import { createRng } from "../engine/rng.js";
import {
  ALCHEMIK_PALETTE,
  CYBERPUNK_PALETTE,
  CZARODZIEJ_PALETTE,
  MISTRZ_PALETTE,
  NOIR_PALETTE,
  POSTAPO_PALETTE,
  DUSZKOLAP_PALETTE,
  SOWIEDZMIN_PALETTE,
  ZOMBIE_PALETTE,
} from "../world/species.js";

export const WYPLUFFKI_VERSION = 1;

// Rzadkość (kolor ramki kafelka w Butiku).
export const RARITY = Object.freeze({
  rzadki: { label: "Rzadki", color: "#4f8fe8" },
  epicki: { label: "Epicki", color: "#9b5de5" },
  legendarny: { label: "Legendarny", color: "#f4b400" },
  mityczny: { label: "Mityczny Puch", color: "rainbow" },
});

// Rodzaje rzeczy za Wypluffki. Wszystkie to wygląd; `polka` (miejsca 4 i 5 na półce Dziupli) to jedyny wyjątek
// od „jednej waluty” (decyzja właściciela do Analizy 7, pytanie 3 — za granie albo za Wypluffki, rozdz. 10).
export const KINDS = Object.freeze({
  skorka: { label: "Skórka", group: "sowka" },
  stroj: { label: "Kostium", group: "sowka" },
  slad: { label: "Ślad", group: "sowka" },
  glos: { label: "Głos", group: "sowka" },
  taniec: { label: "Taniec", group: "sowka" },
  dziupla: { label: "Ozdoba Dziupli", group: "dziupla" },
  trojki: { label: "Sowie Trójki", group: "gry" },
  farma: { label: "Sowia Farma", group: "gry" },
});

// Zamrożona pozycja katalogu; rodzaj (`kind`) to część identyfikatora przed dwukropkiem.
const item = (id, label, cena, rarity, text, extra = {}) =>
  Object.freeze({ id, kind: id.split(":")[0], label, cena, rarity, text, ...extra });

// Skórki: inne kolory tych samych części SVG Sówki (jak gatunki — shared/world/species.js) i wzór na wierzchu.
// Klucze palety jak OWL_PALETTE: dark (uszka, lotki), body, face, belly, beak.
const skin = (id, label, cena, rarity, text, colors, pattern = null) =>
  item(id, label, cena, rarity, text, { colors: Object.freeze(colors), pattern });

// Katalog pierwszej wersji (Analiza 7b, Załącznik A). Identyfikatory tylko dopisujemy — nic nie ginie.
export const CATALOG = Object.freeze([
  // --- Sówka: skórki ---
  skin("skorka:cukrowa-wata", "Cukrowa Wata", 299, "rzadki", "Pastelowy róż i błękit — słodko, ale nie do jedzenia.", {
    dark: "#e58fb8",
    body: "#f6b3d1",
    face: "#c9e6ff",
    belly: "#fff1f8",
    beak: "#f59e3b",
  }),
  skin("skorka:czekoladowa", "Czekoladowa", 299, "rzadki", "Mleczna czekolada z orzechami. Nie jeść.", {
    dark: "#4a2a17",
    body: "#7b4a2a",
    face: "#c48a5a",
    belly: "#e9c9a3",
    beak: "#f2c14e",
  }),
  skin(
    "skorka:lodowa",
    "Lodowa",
    499,
    "epicki",
    "Błękitna, ze szronem na skrzydłach.",
    { dark: "#5f9fc7", body: "#a8d8f0", face: "#e8f7ff", belly: "#f4fbff", beak: "#7fb6d9" },
    "szron",
  ),
  skin(
    "skorka:neonowa",
    "Neonowa",
    499,
    "epicki",
    "Fiolet i zieleń, jakby świeciła w ciemności.",
    { dark: "#5b2b9e", body: "#8f4fe8", face: "#62f5a3", belly: "#d8ffe9", beak: "#f5f259" },
    "poswiata",
  ),
  skin(
    "skorka:galaktyczna",
    "Galaktyczna",
    799,
    "epicki",
    "Granatowa jak nocne niebo, w gwiazdki.",
    { dark: "#1b1f4d", body: "#2c3577", face: "#7f8ee8", belly: "#c9cff8", beak: "#f4c542" },
    "gwiazdki",
  ),
  skin(
    "skorka:duszek",
    "Duszek",
    799,
    "epicki",
    "Sówka w prześcieradle z dziurkami na oczy i skrzydła. Bu-hu!",
    { dark: "#c9cfdc", body: "#eef1f7", face: "#ffffff", belly: "#f7f9fc", beak: "#b9b4c8" },
    "duszek",
  ),
  // Nagroda za Sowi Event „Kto liże cukierki?” (Analiza 15) — nigdy nie jest w sprzedaży (cena 0). Własność jest
  // w profilu (`eventy.nagrody`), nie w portfelu: `ownedIds(wallet, profile)`.
  item(
    "skorka:noir",
    "Sowa Noir",
    0,
    "legendarny",
    "Kapelusz, prochowiec i cały świat w szarościach. Nagroda za śledztwo „Kto liże cukierki?”.",
    { colors: NOIR_PALETTE, pattern: "noir", event: "noir" },
  ),
  // Nagroda za Sowi Event „Eliksir Dobrego Hu-hu” (Analiza 16) — jak wyżej, nigdy nie jest w sprzedaży.
  item(
    "skorka:alchemik",
    "Sowa Alchemik",
    0,
    "legendarny",
    "Gogle, peleryna w gwiazdki i plamy, których nic nie dopiera. Nagroda za Eliksir Dobrego Hu-hu.",
    { colors: ALCHEMIK_PALETTE, pattern: "alchemik", event: "alchemik" },
  ),
  // Nagroda za Sowi Event „Listy z Wysokiej Dziupli” (Analiza 18) — jak wyżej, nigdy nie jest w sprzedaży.
  item(
    "skorka:czarodziej",
    "Sowa Czarodziej",
    0,
    "legendarny",
    "Szata, okrągłe okulary, szalik w paski i czapka, która czasem mruczy. Nagroda za Listy z Wysokiej Dziupli.",
    { colors: CZARODZIEJ_PALETTE, pattern: "czarodziej", event: "czarodziej" },
  ),
  // Nagroda za Sowi Event „Bunt Tostera 3000” (Analiza 19) — jak wyżej, nigdy nie jest w sprzedaży.
  item(
    "skorka:cyberpunk",
    "Sowa Cyberpunk",
    0,
    "legendarny",
    "Różowy irokez, świecąca opaska i kurtka, która sama się zapina. Prawie zawsze. Nagroda za Bunt Tostera 3000.",
    { colors: CYBERPUNK_PALETTE, pattern: "cyberpunk", event: "cyberpunk" },
  ),
  // Nagroda za Sowi Event „Ostatnia czysta skarpetka” (Analiza 20) — jak wyżej, nigdy nie jest w sprzedaży.
  item(
    "skorka:postapo",
    "Sowa Postapo",
    0,
    "legendarny",
    "Skórzana kurtka bez jednego rękawa, chusta i skarpetki na każdą okazję. Nagroda za Ostatnią czystą skarpetkę.",
    { colors: POSTAPO_PALETTE, pattern: "postapo", event: "postapo" },
  ),
  // Nagroda za Sowi Event „Sowiedźmin i Potwór z Grządek” (Analiza 21) — jak wyżej, nigdy nie jest w sprzedaży.
  item(
    "skorka:sowiedzmin",
    "Sowiedźmin",
    0,
    "legendarny",
    "Biała kitka, dwa miecze, amulet z głową sowy i plasterek. Hu. Nagroda za Sowiedźmina i Potwora z Grządek.",
    { colors: SOWIEDZMIN_PALETTE, pattern: "sowiedzmin", event: "sowiedzmin" },
  ),
  // Nagroda za Sowi Event „Pogotowie Duszkowe” — jak wyżej, nigdy nie jest w sprzedaży.
  item(
    "skorka:duszkolap",
    "Sowa Duszkołap",
    0,
    "legendarny",
    "Kombinezon, czołówka i odkurzacz babci w kwiatki. Babcia nic nie wie. Nagroda za Pogotowie Duszkowe.",
    { colors: DUSZKOLAP_PALETTE, pattern: "duszkolap", event: "duszki" },
  ),
  // Nagroda za Sowi Event „Noc Żywych Warzyw” — jak wyżej, nigdy nie jest w sprzedaży.
  item(
    "skorka:zombie",
    "Sowa Zombie",
    0,
    "legendarny",
    "Piżama w paski, opaska do spania i kiełek na głowie. Muuus! Nagroda za Noc Żywych Warzyw.",
    { colors: ZOMBIE_PALETTE, pattern: "zombie", event: "zombie" },
  ),
  // Nagroda za Sowi Event „Krytyczne Hu-hu” — jak wyżej, nigdy nie jest w sprzedaży.
  item(
    "skorka:mistrz",
    "Sowa Mistrz Gry",
    0,
    "legendarny",
    "Płaszcz z kapturem, zapinka z k20 i ołówek za uchem. Wie, co jest za drzwiami. Nagroda za Krytyczne Hu-hu.",
    { colors: MISTRZ_PALETTE, pattern: "mistrz", event: "mistrz" },
  ),
  skin(
    "skorka:teczowa",
    "Tęczowa",
    999,
    "legendarny",
    "Mieni się wszystkimi kolorami tęczy.",
    { dark: "#e8505b", body: "#f7a531", face: "#7ad3f0", belly: "#fff3a6", beak: "#9b5de5" },
    "tecza",
  ),
  skin(
    "skorka:zlota",
    "Złota",
    1499,
    "legendarny",
    "Błyszczy i sypie iskierkami. Najdroższa sowa w lesie.",
    { dark: "#b8860b", body: "#e0b33a", face: "#fbe7a1", belly: "#fff6d5", beak: "#f59e3b" },
    "iskierki",
  ),
  skin(
    "skorka:mityczny-puch",
    "Mityczny Puch",
    2499,
    "mityczny",
    "Codziennie inny kolor. Nikt nie wie, z czego jest.",
    { dark: "#8a5a3b", body: "#b07a52", face: "#e2b98f", belly: "#f3e3c8", beak: "#f59e3b" },
    "mityczny",
  ),
  // --- Sówka: kostiumy (dodatki jak stroje z Garderoby) ---
  item("stroj:pizama", "Piżama ze szlafmycą", 299, "rzadki", "Na dobranoc — z pomponem."),
  item("stroj:pirat", "Kapelusz Pirata", 399, "rzadki", "Z opaską na oko. Arrr-hu!"),
  item("stroj:koza", "Kostium Kozy", 499, "epicki", "Rogi i bródka. Mee-hu?"),
  item("stroj:rycerz", "Hełm Rycerza", 499, "epicki", "Lśniący, z piórkiem na czubku."),
  item("stroj:astronautka", "Hełm Astronautki", 599, "epicki", "Bańka na głowę — prosto na Księżyc."),
  item("stroj:czarodziejka", "Kapelusz Czarodziejki", 599, "epicki", "W gwiazdki, z różdżką."),
  item("stroj:humbak", "Kombinezon Humbaka", 799, "epicki", "Z płetwą na plecach. Plusk!"),
  item("stroj:disco", "Kula Disco", 999, "legendarny", "Na głowie. Błyszczy na cały las."),
  item("stroj:nowicjusz", "Czapeczka Nowicjusza", 0, "rzadki", "Tylko z Pakietu Startowego.", { pakiet: "startowy" }),
  // --- Sówka: ślady (gry zręcznościowe; w Sowich Trójkach iskierki przy combo) ---
  item("slad:brokat", "Ślad: Brokat", 299, "rzadki", "Za Sówką sypie się brokat."),
  item("slad:serduszka", "Ślad: Serduszka", 299, "rzadki", "Małe serduszka w powietrzu."),
  item("slad:nutki", "Ślad: Nutki", 399, "rzadki", "Sówka nuci w locie."),
  item("slad:konfetti", "Ślad: Konfetti", 499, "epicki", "Każdy skok to małe święto."),
  item("slad:zlote-piorka", "Ślad: Złote piórka", 599, "epicki", "Złote piórka spadają jak liście."),
  item("slad:tecza", "Ślad: Tęcza", 799, "legendarny", "Tęczowa smuga za Sówką."),
  // --- Sówka: głos („hu-hu”) ---
  item("glos:echo", "Hu-hu z echem", 149, "rzadki", "Hu-hu… hu-hu… hu-hu…"),
  item("glos:bas", "Hu-hu basem", 149, "rzadki", "Bardzo poważne hu-hu."),
  item("glos:opera", "Hu-hu operowe", 199, "rzadki", "Huuu-huuuuu! Brawo!"),
  item("glos:8bit", "Hu-hu 8-bit", 199, "rzadki", "Jak w starej grze."),
  item("glos:mee-hu", "„Mee-hu”", 249, "epicki", "Kozie hu-hu. Koza jest zachwycona."),
  // --- Sówka: tańce (stuknięcie Sówki w Dziupli) ---
  item("taniec:radosc", "Taniec radości", 199, "rzadki", "Podskoki i machanie skrzydłami."),
  item("taniec:salto", "Salto", 299, "epicki", "Hop — i obrót w powietrzu."),
  item("taniec:klebek", "Kłębek puchu", 299, "epicki", "Sówka turla się jak kulka."),
  item("taniec:moonwalk", "Moonwalk", 399, "epicki", "Sowi krok do tyłu."),
  // --- Sowia Dziupla: ozdoby premium (miejsca z Analizy 7, rozdz. 6.1) ---
  item("dziupla:wyglad-disco", "Dziupla Disco", 1499, "legendarny", "Kolorowe światła i kula.", { slot: "wyglad" }),
  item("dziupla:wyglad-kosmos", "Kosmiczna Dziupla", 1499, "legendarny", "Ściany jak niebo z planetami.", {
    slot: "wyglad",
  }),
  item("dziupla:wyglad-zlota", "Złota Dziupla", 1999, "legendarny", "Złote słoje i blask.", { slot: "wyglad" }),
  item("dziupla:okno-gory", "Wypluffkowe Góry", 499, "epicki", "Widok na puchate szczyty.", { slot: "okno" }),
  item("dziupla:okno-wodospad", "Tęczowy wodospad", 599, "epicki", "Woda w kolorach tęczy.", { slot: "okno" }),
  item("dziupla:sufit-neon", "Neon „HU-HU”", 599, "epicki", "Świecący napis pod sufitem.", { slot: "sufit" }),
  item("dziupla:sufit-disco", "Kula disco", 699, "epicki", "Kręci się i puszcza zajączki.", { slot: "sufit" }),
  item("dziupla:sufit-zyrandol", "Kryształowy żyrandol", 799, "legendarny", "Jak w sowim pałacu.", { slot: "sufit" }),
  item("dziupla:ramka-neon", "Ramka Neonowa", 299, "rzadki", "Do obrazka na ścianie.", { slot: "ramka" }),
  item("dziupla:ramka-barok", "Ramka Złota barokowa", 399, "epicki", "Bogato zdobiona.", { slot: "ramka" }),
  item("dziupla:polka-4", "4. miejsce na półce", 499, "rzadki", "Albo za granie: 5. poziom Sowiej Akademii.", {
    slot: "polka",
    wyjatek: "polka",
  }),
  item("dziupla:polka-5", "5. miejsce na półce", 799, "epicki", "Albo za granie: rozdział 14 Sowich Ogrodów.", {
    slot: "polka",
    wyjatek: "polka",
  }),
  item("dziupla:doniczki-zlote", "Złote doniczki", 499, "epicki", "Na wszystkie miejsca półki.", { slot: "doniczki" }),
  item("dziupla:pinezki-zlote", "Złote pinezki", 199, "rzadki", "Do tablicy z grami.", { slot: "pinezki" }),
  item("dziupla:tablica-neon", "Ramka tablicy Neonowa", 399, "epicki", "Tablica z grami w neonie.", {
    slot: "tablica",
  }),
  item("dziupla:szafa-sejf", "Szafa-sejf", 599, "epicki", "Na najcenniejsze stroje.", { slot: "szafa" }),
  item("dziupla:szafa-gwiazdy", "Szafa gwiazdy", 699, "epicki", "Z lustrem i żarówkami.", { slot: "szafa" }),
  item("dziupla:fotel-gamingowy", "Fotel gamingowy", 799, "epicki", "Dla sowy, która dużo gra.", { slot: "miejsce" }),
  item("dziupla:tron", "Złoty tron", 999, "legendarny", "Sówka siedzi jak królowa.", { slot: "miejsce" }),
  item("dziupla:dywan-wypluffki", "Dywan z Wypluffków", 399, "rzadki", "Miękki. Lepiej nie pytać.", {
    slot: "dywan",
  }),
  item("dziupla:dywan-vip", "Czerwony dywan VIP", 499, "epicki", "Dla gwiazd Sowiego Banku.", { slot: "dywan" }),
  item("dziupla:pluszowa-wypluffka", "Pluszowa Wypluffka", 199, "rzadki", "Puchata maskotka.", { slot: "zabawka" }),
  item("dziupla:zlota-koza", "Złota koza", 899, "legendarny", "Statuetka. Koza jest dumna.", { slot: "zabawka" }),
  item("dziupla:humbak-vip", "Pluszowy Humbak VIP", 0, "legendarny", "Tylko dla poziomu VIP „Humbak”.", {
    slot: "zabawka",
    vip: "humbak",
  }),
  // --- Sowie Trójki (kafelki bez zmian — każdy rodzaj ma swój kolor i kształt) ---
  item("trojki:hustawka", "Huśtawka", 399, "rzadki", "Sówka buja się obok planszy."),
  item("trojki:zlota-galaz", "Złota gałąź", 499, "epicki", "Gałąź Sówki w złocie."),
  item("trojki:ramka-disco", "Ramka planszy „Disco”", 599, "epicki", "Światełka dookoła planszy."),
  // Ruchy do trybu bez końca (decyzja właściciela z 2026-12-01: „do niego będziemy sprzedawać ruchy w sklepie za
  // mikropłatności”) — wyjątek „ruchy” (rozdz. 10, punkt 5): tylko tryb bez końca, bez gwiazdek; poziomy z gwiazdkami
  // przechodzi się bez dodatkowych ruchów. Zakup wielokrotny — obie paczki dokładają do jednego zapasu.
  item(
    "trojki:ruchy-5",
    "Garść ruchów",
    99,
    "rzadki",
    "+5 ruchów do trybu bez końca w Sowich Trójkach. Poziomy z gwiazdkami bez zmian.",
    { powtarzalny: true, zapas: "trojki:ruchy", paczka: 5, wyjatek: "ruchy" },
  ),
  item(
    "trojki:ruchy-15",
    "Worek ruchów",
    249,
    "epicki",
    "+15 ruchów do trybu bez końca w Sowich Trójkach. Taniej na ruch — prawie jak promocja!",
    { powtarzalny: true, zapas: "trojki:ruchy", paczka: 15, wyjatek: "ruchy" },
  ),
  // --- Sowia Farma — dopiero po wdrożeniu Farmy (decyzja właściciela; Analiza 7b, W8) ---
  // `requires: "farma"` — w sprzedaży dopiero, gdy Farma zapisuje swój stan w bazie (Dziupla podaje Butikowi listę gier
  // z zapisem — `cloud.savesGame`; Analiza 8, F9b): odebrane rzeczy muszą trafić do zapisanej farmy.
  // Narzędzia (konewki, motyka, sierp) — decyzja z 2026-11-29: mocniejsze, ale z ograniczoną liczbą użyć (działanie
  // i liczba użyć: SowiaFarma/data/items.js, PREMIUM_TOOLS). Od W8 kupowane wiele razy: paczka = 50 użyć do zapasu
  // (klucz = id rzeczy), Farma odbiera zapasy przy wejściu (SowiaFarma/data/items.js, PREMIUM_STOCKS). Reszta rzeczy
  // Farmy — tylko wygląd (jednorazowe, „Wkrótce” do czasu grafik).
  item(
    "farma:konewka-czajniczek",
    "Konewka-czajniczek",
    399,
    "rzadki",
    "Podlewa 3 × 3 grządki i nie trzeba jej napełniać. 50 użyć.",
    { requires: "farma", powtarzalny: true, paczka: 50 },
  ),
  item("farma:motyka-zlota", "Złota motyka-łopatka", 499, "epicki", "Kopie 5 × 3 grządki naraz. 50 użyć.", {
    requires: "farma",
    powtarzalny: true,
    paczka: 50,
  }),
  item("farma:sierp-ksiezyc", "Sierp-księżyc", 499, "epicki", "Zbiera 5 × 3 grządki naraz. 50 użyć.", {
    requires: "farma",
    powtarzalny: true,
    paczka: 50,
  }),
  item("farma:strach-pirat", "Strach-Sowa Pirat", 499, "epicki", "Straszy tak samo, ale z fasonem.", {
    requires: "farma",
  }),
  item("farma:strach-robot", "Strach-robot", 599, "epicki", "Bip-bup-hu.", { requires: "farma" }),
  item(
    "farma:konewka-humbak",
    "Konewka-humbak",
    699,
    "epicki",
    "Woda leci z fontanny na grzbiecie: 5 × 5 grządek, bez napełniania. 50 użyć.",
    { requires: "farma", powtarzalny: true, paczka: 50 },
  ),
  item(
    "farma:galaz-zlota",
    "Gałąź do spania ze złotymi liśćmi",
    699,
    "epicki",
    "Śpi się tak samo dobrze. Ustawisz ją w Przytulnym Gniazdku Farmy.",
    { requires: "farma" },
  ),
  item("farma:kozka-maskotka", "Kózka-maskotka", 799, "legendarny", "Spaceruje i meczy — nic nie zbiera.", {
    requires: "farma",
  }),
  item(
    "farma:dom-grzybek",
    "Dom z dachem-grzybkiem",
    999,
    "legendarny",
    "Tylko dach, za to jaki! Ustawisz go w Przytulnym Gniazdku Farmy.",
    { requires: "farma" },
  ),
  // Ozdoby Farmy (etap F13 — balans ozdób: część za Dziupaki w Gniazdku, część to nagrody z wypraw, część — tu). Tylko
  // wygląd, jednorazowe; Farma dopisuje je przy wejściu z dziennika `kupione` (SowiaFarma/data/items.js — DECOR, pole
  // `butik`), a ustawia się je w Przytulnym Gniazdku.
  item(
    "farma:fontanna-sowka",
    "Fontanna z sówką",
    599,
    "epicki",
    "Na placyku przed szklarnią — sówka na czubku pluska wodą. Ozdoba Farmy.",
    { requires: "farma" },
  ),
  item(
    "farma:skrzynka-sowka",
    "Skrzynka na listy — sówka",
    299,
    "rzadki",
    "Listy przylatują prosto do sówki, a ona mruga, gdy jest poczta. Ozdoba Farmy.",
    { requires: "farma" },
  ),
  item("farma:plot-teczowy", "Tęczowy płotek", 399, "rzadki", "Każda sztacheta w innym kolorze. Ozdoba Farmy.", {
    requires: "farma",
  }),
  item(
    "farma:girlanda-swiatla",
    "Girlanda świateł",
    299,
    "rzadki",
    "Kolorowe światełka na płocie farmy. Ozdoba Farmy.",
    { requires: "farma" },
  ),
  item(
    "farma:tapeta-galaktyka",
    "Tapeta-galaktyka",
    399,
    "rzadki",
    "Planety i gwiazdy na ścianach chatki. Ozdoba Farmy (tyle Przytulności, co tapeta w gwiazdki).",
    { requires: "farma" },
  ),
  item(
    "farma:dywan-teczowy",
    "Tęczowy dywan",
    299,
    "rzadki",
    "Okrągły, w paski tęczy. Ozdoba Farmy (tyle Przytulności, co zwykły dywan).",
    { requires: "farma" },
  ),
  // Drugi sznurek do Pralni pod Bąbelkiem (uwaga właściciela z 2026-12-15: „za Wypluffki drugi sznurek”): jednorazowy,
  // Farma odbiera go z dziennika `kupione` przy wejściu (SowiaFarma/sim/laundry.js — claimButikLine). Dłuższy sznurek
  // jest za Dziupaki w Stolarni; drugi ma tyle miejsc, co pierwszy.
  item(
    "farma:drugi-sznurek",
    "Drugi sznurek na pranie",
    599,
    "epicki",
    "Na podwórku Pralni pod Bąbelkiem Sowiej Farmy — schnie na nim drugie tyle prania.",
    { requires: "farma" },
  ),
  // Nasiona rośliny premium (prośby właściciela z 2026-11-30): Kalafior rośnie tylko z tych nasion, o każdej porze roku.
  // Opis celowo milczy o Kozim kalafiorze (20% siewów — niespodzianka; SowiaFarma/data/plants.js, SURPRISES). Zakup
  // można powtarzać — każdy daje 10 nasion (SowiaFarma/data/items.js, PREMIUM_SEEDS; powtórne zakupy — etap W8).
  item(
    "farma:nasiona-kalafior",
    "Nasiona Kalafiora",
    199,
    "rzadki",
    "10 nasion rośliny premium: Kalafior rośnie o każdej porze roku, w 6 dni, a w porcie płacą za niego 230 Dziupaków.",
    // Zakup wielokrotny (od 2026-12-01 mechanizm zapasów — rozdz. 12.5): 10 nasion na paczkę do zapasu
    // „farma:nasiona-kalafior”; Farma odbiera je z zapasu (etap W8 — Analiza 8, rozdz. 15.3).
    { requires: "farma", powtarzalny: true, paczka: 10 },
  ),
  // Wypluffkowy nawóz jakości (Analiza 7b, rozdz. 10 — wyjątek; W8): działa jak Złoty nawóz z Koziego Sklepiku (ta sama
  // szansa na lepszy plon — SowiaFarma/data/items.js, FERTILIZERS.wypluffkowy), nie przyspiesza wzrostu. 10 porcji.
  item(
    "farma:nawoz-wypluffkowy",
    "Wypluffkowy nawóz jakości",
    199,
    "rzadki",
    "10 porcji nawozu: plon częściej srebrny albo złoty — jak Złoty nawóz z Koziego Sklepiku.",
    { requires: "farma", powtarzalny: true, paczka: 10 },
  ),
  // --- Sowia Farma · Kopalnia (Analiza 9, rozdz. 6.5 i 7.3; etap K8 i klasy premium — 2026-12-03) ---
  // Wszystko wielokrotne (zapasy), osobna półka Butiku „Sowia Farma · Kopalnia” (`section`). Farma odbiera zapasy przy
  // wejściu (SowiaFarma/data/items.js, PREMIUM_STOCKS → Skrzynia górnicza). Moc jak rzeczy z Kuźni — ciekawiej, nie
  // dużo mocniej (rozdz. 10–11); nie sprzedajemy Iskierek, listków drzewka ani ochrony przed omdleniem.
  item(
    "farma:mikstura-serduszek",
    "Mikstura serduszek ×3",
    149,
    "rzadki",
    "3 mikstury do pasa w kopalni: każda leczy 2 serduszka.",
    {
      requires: "farma",
      powtarzalny: true,
      paczka: 3,
      section: "kopalnia",
    },
  ),
  item(
    "farma:mikstura-wielka",
    "Wielka mikstura ×3",
    299,
    "epicki",
    "3 wielkie mikstury do pasa: leczą wszystkie serduszka.",
    {
      requires: "farma",
      powtarzalny: true,
      paczka: 3,
      section: "kopalnia",
    },
  ),
  item(
    "farma:packa",
    "Packa na muchy",
    249,
    "epicki",
    "10 uderzeń: trzy razy mocniej niż najlepszy miecz albo bicz z Kuźni. Dla Wojowniczki i Poszukiwaczki.",
    { requires: "farma", powtarzalny: true, paczka: 10, section: "kopalnia" },
  ),
  // Kapeć (prośba właściciela z 2026-12-03 — obok Packi, do walki, zużywalny).
  item(
    "farma:kapec",
    "Kapeć",
    199,
    "rzadki",
    "10 rzutów na 3 kafelki: dwa i pół raza mocniej niż najlepsza broń z Kuźni. Dla każdej klasy.",
    { requires: "farma", powtarzalny: true, paczka: 10, section: "kopalnia" },
  ),
  item(
    "farma:miecz-swietlika",
    "Miecz Świetlika",
    399,
    "epicki",
    "5 wypraw: jak złoty miecz i świeci w ciemności. Dla Wojowniczki.",
    {
      requires: "farma",
      powtarzalny: true,
      paczka: 5,
      section: "kopalnia",
    },
  ),
  item(
    "farma:rozdzka-kometa",
    "Różdżka z kometą",
    399,
    "epicki",
    "5 wypraw: jak złota różdżka, a gwiazdka przelatuje przez dwie ćmy. Dla Czarodziejki.",
    { requires: "farma", powtarzalny: true, paczka: 5, section: "kopalnia" },
  ),
  item(
    "farma:bicz-kometa",
    "Bicz z kometą",
    399,
    "epicki",
    "5 wypraw: jak złoty bicz, a smagnięcie trafia dwie ćmy w linii. Dla Poszukiwaczki.",
    { requires: "farma", powtarzalny: true, paczka: 5, section: "kopalnia" },
  ),
  // Klasy premium (rozdz. 6.5 — prośba właściciela z 2026-12-03): jeden zakup = jedna wyprawa tą klasą (zejście
  // z poziomu 0 zużywa wyprawę; powrót z poziomu 0 — nie).
  item(
    "farma:klasa-astronautka",
    "Wyprawa: Sowa-Astronautka",
    149,
    "legendarny",
    "1 wyprawa klasą premium: hełm-bańka, pistolet na gwiezdny pył (4 kafelki) i Orbita, która odpycha ćmy.",
    { requires: "farma", powtarzalny: true, paczka: 1, section: "kopalnia" },
  ),
  item(
    "farma:klasa-piratka",
    "Wyprawa: Sowa-Piratka",
    149,
    "legendarny",
    "1 wyprawa klasą premium: kapelusz z piórem humbaka, armatka z konfetti (3 kafelki) i Abordaż — skrzynki poziomu same przylatują.",
    { requires: "farma", powtarzalny: true, paczka: 1, section: "kopalnia" },
  ),
  item(
    "farma:klasa-ogrodniczka",
    "Wyprawa: Sowa-Ogrodniczka-Ninja",
    149,
    "legendarny",
    "1 wyprawa klasą premium: opaska z liścia, konewka-wyrzutnia (3 kafelki) i Deszczyk, który usypia szkodniki.",
    { requires: "farma", powtarzalny: true, paczka: 1, section: "kopalnia" },
  ),
  // Wygląd w kopalni (etap K8, rozdz. 7.3 — „tylko wygląd”): jednorazowe; Farma dopisuje je przy wejściu z dziennika
  // `kupione` (SowiaFarma/data/mine.js — LOOKS, pole `butik`), a zakłada się je w Przedsionku kopalni.
  item(
    "farma:lampa-humbak",
    "Lampa-humbak",
    499,
    "epicki",
    "Latarka w kształcie humbaka — świeci przy Sówce na każdej wyprawie. Tylko wygląd, dla każdej klasy.",
    { requires: "farma", section: "kopalnia" },
  ),
  item(
    "farma:helm-czajniczek",
    "Hełm-czajniczek",
    299,
    "rzadki",
    "Porcelanowy czajniczek w niebieskie kwiatki zamiast hełmu-garnka. Tylko wygląd, dla Wojowniczki.",
    { requires: "farma", section: "kopalnia" },
  ),
  item(
    "farma:kapelusz-humbak",
    "Kapelusz poszukiwaczki z piórem humbaka",
    399,
    "rzadki",
    "Kapelusz poszukiwaczki z niebieskim piórem zakończonym ogonem humbaka. Tylko wygląd, dla Poszukiwaczki.",
    { requires: "farma", section: "kopalnia" },
  ),
  item(
    "farma:kapelusz-galaktyka",
    "Kapelusz-galaktyka",
    599,
    "epicki",
    "Czapka czarodziejki z całą galaktyką: gwiazdy, mgławica i planeta z pierścieniem. Tylko wygląd, dla Czarodziejki.",
    { requires: "farma", section: "kopalnia" },
  ),
  item(
    "farma:wagonik-rakieta",
    "Wagonik-rakieta",
    699,
    "legendarny",
    "Sówka zjeżdża na pierwszy poziom wyprawy w wagoniku z silnikami rakietowymi. Tylko wygląd.",
    { requires: "farma", section: "kopalnia" },
  ),
]);

const BY_ID = new Map(CATALOG.map((entry) => [entry.id, entry]));

/** Rzecz z katalogu po identyfikatorze („skorka:zlota”) albo null. */
export const itemById = (id) => BY_ID.get(id) || null;

// Rzeczy, których wygląd już działa (etap W4, 2026-11-29): skórki (kolory Sówki we wszystkich grach — wzory na wierzchu
// dojdą w W5), 4. i 5. miejsce na półce i złote doniczki. Pozostałe są w Butiku z naklejką „Wkrótce” i nie da się ich
// kupić, dopóki nie powstanie ich grafika (D5, W5–W7) — żeby nikt nie kupił rzeczy, której nie widać. Lista tylko rośnie.
export const READY_KINDS = Object.freeze(["skorka"]);
// Od 2026-12-01 także ruchy do trybu bez końca Sowich Trójek (zapas działa w grze od razu), a od W8 rzeczy Farmy, które
// działają w grze (narzędzia, nasiona Kalafiora, nawóz) — w sprzedaży i tak dopiero z zapisem Farmy (`requires`).
export const READY_IDS = Object.freeze([
  "dziupla:polka-4",
  "dziupla:polka-5",
  "dziupla:doniczki-zlote",
  "trojki:ruchy-5",
  "trojki:ruchy-15",
  "farma:konewka-czajniczek",
  "farma:konewka-humbak",
  "farma:motyka-zlota",
  "farma:sierp-ksiezyc",
  "farma:nasiona-kalafior",
  "farma:nawoz-wypluffkowy",
  // F13 — ozdoby Farmy (rysunki w grze gotowe; SowiaFarma/data/items.js — DECOR z `butik`).
  "farma:galaz-zlota",
  "farma:dom-grzybek",
  "farma:fontanna-sowka",
  "farma:skrzynka-sowka",
  "farma:plot-teczowy",
  "farma:girlanda-swiatla",
  "farma:tapeta-galaktyka",
  "farma:dywan-teczowy",
  // Drugi sznurek do pralni (2026-12-15) — rysunek w grze gotowy (sznurki pralni).
  "farma:drugi-sznurek",
  // Kopalnia (K8 i klasy premium, 2026-12-03) — działają w kopalni od razu po odbiorze zapasu.
  "farma:mikstura-serduszek",
  "farma:mikstura-wielka",
  "farma:packa",
  "farma:kapec",
  "farma:miecz-swietlika",
  "farma:rozdzka-kometa",
  "farma:bicz-kometa",
  "farma:klasa-astronautka",
  "farma:klasa-piratka",
  "farma:klasa-ogrodniczka",
  // Wygląd w kopalni (K8, 2026-12-06) — rysunki w grze gotowe (SowiaFarma/data/mine.js — LOOKS z `butik`).
  "farma:lampa-humbak",
  "farma:helm-czajniczek",
  "farma:kapelusz-humbak",
  "farma:kapelusz-galaktyka",
  "farma:wagonik-rakieta",
]);

/** Czy wygląd rzeczy jest już gotowy (da się ją kupić i zobaczyć). */
export const isReady = (entry) => Boolean(entry) && (READY_KINDS.includes(entry.kind) || READY_IDS.includes(entry.id));

// Rodzaje wybierane w profilu (`profil.shop.wyglad.<rodzaj>` — Analiza 7b, rozdz. 12.3). Kostium premium to zwykły
// `cosmetics.selected` (od W5), ozdoby Dziupli — `profil.dziupla.placed`.
export const LOOK_KINDS = Object.freeze(["skorka", "slad", "glos", "taniec"]);

// Mityczny Puch: codziennie inna paleta (kolejne dni nigdy nie mają tej samej — dzień od 1970 r. modulo liczba palet).
export const MYTHIC_PALETTES = Object.freeze([
  Object.freeze({ dark: "#c2577f", body: "#f08cb4", face: "#ffd6e6", belly: "#fff2f7", beak: "#f5a623" }),
  Object.freeze({ dark: "#2f8f7a", body: "#5fd0b5", face: "#c8f5ea", belly: "#effdf9", beak: "#f2c14e" }),
  Object.freeze({ dark: "#6a4fb3", body: "#a58ef0", face: "#e4dcff", belly: "#f6f2ff", beak: "#f59e3b" }),
  Object.freeze({ dark: "#c96a2b", body: "#f5a66a", face: "#ffe0c4", belly: "#fff4ea", beak: "#7d5a3c" }),
  Object.freeze({ dark: "#2f6fb3", body: "#68aef0", face: "#d2e9ff", belly: "#f1f8ff", beak: "#f4c542" }),
  Object.freeze({ dark: "#a39a1f", body: "#e8dc4f", face: "#fff8c2", belly: "#fffde9", beak: "#e8465a" }),
  Object.freeze({ dark: "#b8413a", body: "#f2766d", face: "#ffd0cc", belly: "#fff0ee", beak: "#3fae6a" }),
]);

/** Paleta skórki na dany dzień (`dayKey` RRRR-MM-DD): zwykła skórka — jej kolory, Mityczny Puch — paleta dnia. */
export function skinColors(entry, dayKey = "") {
  if (!entry || entry.kind !== "skorka") return null;
  if (entry.pattern !== "mityczny") return entry.colors;
  const day = Math.floor((Date.parse(`${dayKey || "1970-01-01"}T00:00:00Z`) || 0) / 86_400_000);
  return MYTHIC_PALETTES[((day % MYTHIC_PALETTES.length) + MYTHIC_PALETTES.length) % MYTHIC_PALETTES.length];
}

// Pakiety „Doładuj Wypluffki” (rozdz. 7.2). Kwota to prośba — ostatnie słowo ma admin. `scena` — wariant obrazka
// „Sówka robi hu-hu na kozę” (rozdz. 7.5).
export const PACKAGES = Object.freeze([
  Object.freeze({
    id: "startowy",
    label: "Pakiet Startowy",
    kwota: 300,
    cena: "1 × Hu-hu (nieśmiałe)",
    przedtem: "3 × Hu-hu",
    naklejka: "TYLKO RAZ!",
    raz: true,
    bonus: Object.freeze(["stroj:nowicjusz"]),
    opis: "300 Wypluffków + Czapeczka Nowicjusza",
  }),
  Object.freeze({ id: "garstka", label: "Garstka Wypluffków", kwota: 100, cena: "1 × Hu-hu", bonus: [] }),
  Object.freeze({
    id: "kieszen",
    label: "Kieszeń Wypluffków",
    kwota: 550,
    gratis: "+50 gratis",
    cena: "1 × Hu-hu (głośne)",
    naklejka: "NAJPOPULARNIEJSZE",
    bonus: [],
  }),
  Object.freeze({
    id: "worek",
    label: "Worek Wypluffków",
    kwota: 1200,
    gratis: "+20% gratis",
    cena: "2 × Hu-hu",
    bonus: [],
  }),
  Object.freeze({
    id: "skrzynia",
    label: "Skrzynia Wypluffków",
    kwota: 2600,
    gratis: "+30% gratis",
    cena: "3 × Hu-hu i groźne spojrzenie",
    naklejka: "NAJLEPSZA OFERTA",
    bonus: [],
  }),
  Object.freeze({
    id: "humbak",
    label: "Humbaczy Ładunek",
    kwota: 6500,
    cena: "Hu-hu w duecie z humbakiem",
    naklejka: "DLA WIELORYBÓW",
    // Rysowany humbak przy naklejce (shared/dziupla/butik-icons.js — od 2026-12-06 zamiast emoji 🐋).
    naklejkaIkona: "wieloryb",
    bonus: [],
  }),
]);

// Pakiet doładowania po identyfikatorze (null, gdy nie ma).
export const packageById = (id) => PACKAGES.find((entry) => entry.id === id) || null;

// Warianty obrazka „Sówka robi hu-hu na kozę” (dowód wpłaty — Analiza 7b, rozdz. 7.5) według kwoty, o którą prosi
// gracz (decyzja właściciela 2026-11-29: progi do ustalenia przez nas). `od` — najmniejsza kwota wariantu.
export const TOPUP_SCENES = Object.freeze([
  Object.freeze({ id: "cichy", od: 1, sowka: "Hu Hu", koza: "Mee?", skrzydla: "w-dol", tlo: "laka" }),
  Object.freeze({ id: "glosny", od: 500, sowka: "HU HU!", koza: "MEEE?!", skrzydla: "poziomo", tlo: "laka" }),
  Object.freeze({ id: "humbak", od: 5000, sowka: "HU HU HU!", koza: "MEEE!?", skrzydla: "poziomo", tlo: "zatoka" }),
]);

/** Wariant obrazka dla kwoty prośby (Garstka i Pakiet Startowy — cichy, Kieszeń–Skrzynia — głośny, Humbak). */
export function sceneFor(kwota) {
  const amount = Math.max(0, Math.floor(Number(kwota) || 0));
  return [...TOPUP_SCENES].reverse().find((scene) => amount >= scene.od) || TOPUP_SCENES[0];
}

// W widoku gracza admin to zawsze „Kozi Admin” (decyzja właściciela 2026-11-29).
export const KOZI_ADMIN = Object.freeze({ kto: "Kozi Admin", kogo: "Koziego Admina", komu: "Koziemu Adminowi" });

// Najwyżej tyle próśb może czekać naraz („Koza musi odpocząć”).
export const MAX_PENDING = 3;

// Program VIP „Sowi Klub” — poziom z łącznie wydanych Wypluffków (parodia „wielorybów”); nagrody to tylko wygląd.
// Rysunki poziomów: `VIP_ICONS` w shared/dziupla/art.js (od 2026-11-29 zamiast emoji — „🐠” wyglądał jak ryba
// tropikalna, a nie śledź).
export const VIP_LEVELS = Object.freeze([
  Object.freeze({ id: "plotka", label: "Płotka", min: 0, rewards: [] }),
  Object.freeze({ id: "sledz", label: "Śledź", min: 1000, rewards: [] }),
  Object.freeze({ id: "delfin", label: "Delfin", min: 5000, rewards: [] }),
  Object.freeze({ id: "humbak", label: "Humbak", min: 15000, rewards: ["dziupla:humbak-vip"] }),
]);

/** Poziom VIP: { ...poziom, next (następny poziom albo null), brakuje (do następnego) }. */
export function vipLevel(wydano = 0) {
  const spent = Math.max(0, Math.floor(Number(wydano) || 0));
  let index = 0;
  VIP_LEVELS.forEach((level, at) => {
    if (spent >= level.min) index = at;
  });
  const next = VIP_LEVELS[index + 1] || null;
  return { ...VIP_LEVELS[index], index, next, brakuje: next ? next.min - spent : 0 };
}

// Oferta dnia: jedna rzecz, której gracz jeszcze nie ma, tańsza o 20% (ta sama na dwóch telefonach — z daty).
export const DAILY_DISCOUNT = 20;

// Sowie jajko-niespodzianka (parodia „skrzynek z łupem”): losowa rzecz z Sówki, której gracz jeszcze nie ma —
// bez powtórek, szanse wypisane na jajku.
export const EGG = Object.freeze({
  id: "jajko",
  label: "Sowie jajko-niespodzianka",
  cena: 399,
  kinds: Object.freeze(["skorka", "stroj", "slad", "glos", "taniec"]),
  szanse: Object.freeze({ rzadki: 0.6, epicki: 0.35, legendarny: 0.05 }),
});

/** Rzeczy zdobyte w Sowich Eventach (`profil.eventy.nagrody`: id → czas) — na zawsze, niezależnie od portfela. */
export function eventRewards(profile) {
  const rewards = profile?.eventy?.nagrody;
  if (!rewards || typeof rewards !== "object") return [];
  return Object.keys(rewards).filter((id) => Number(rewards[id]) > 0 && itemById(id)?.event);
}

/**
 * Zestaw identyfikatorów, które gracz ma: dziennik zakupów portfela, nagrody VIP i — gdy podany jest profil — nagrody
 * z Sowich Eventów. Kto pyta o wygląd Sówki albo o Szafę, podaje profil; inaczej nagroda wyglądałaby na zwróconą.
 */
export function ownedIds(wallet, profile = null) {
  const owned = new Set([...Object.keys(wallet?.kupione || {}), ...eventRewards(profile)]);
  const spent = Number(wallet?.wydano) || 0;
  for (const level of VIP_LEVELS) if (spent >= level.min) level.rewards.forEach((id) => owned.add(id));
  return owned;
}

/** Czy rzecz jest w sprzedaży: ma cenę, nie jest tylko z pakietu albo VIP, a jej gra już jest (`games` — id gier). */
export function isForSale(entry, games = []) {
  if (!entry || !(entry.cena > 0) || entry.pakiet || entry.vip) return false;
  return !entry.requires || games.includes(entry.requires);
}

/** Rzeczy w sprzedaży dla listy gier (Sowia Farma dopiero po wdrożeniu — `requires: "farma"`). */
export const forSale = (games = []) => CATALOG.filter((entry) => isForSale(entry, games));

/** Czy rzecz można teraz kupić: jest w sprzedaży i ma gotowy wygląd (`isReady`). */
export const canBuy = (entry, games = []) => isForSale(entry, games) && isReady(entry);

// --- Zakupy wielokrotne (zapasy) ---

/** Czy rzecz kupuje się wiele razy (zapas w portfelu zamiast dziennika `kupione`). */
export const isRepeatable = (entry) => Boolean(entry?.powtarzalny);

/** Klucz zapasu rzeczy wielokrotnej (`zapas`, domyślnie id rzeczy) — kilka paczek może mieć wspólny zapas. */
export const stockKey = (entry) => (entry ? entry.zapas || entry.id : null);

/** Ile sztuk daje jeden zakup rzeczy wielokrotnej (`paczka`, najmniej 1). */
export const packSize = (entry) => Math.max(1, Math.floor(Number(entry?.paczka) || 1));

/** Liczba sztuk w zapasie `key` w portfelu (0, gdy brak portfela albo zapasu). */
export function stockOf(wallet, key) {
  return Math.max(0, Math.floor(Number(wallet?.zapasy?.[key]) || 0));
}

/** Rzeczy (paczki) dokładające do zapasu `key`, od najmniejszej paczki. */
export const stockItems = (key) =>
  CATALOG.filter((entry) => isRepeatable(entry) && stockKey(entry) === key).sort((a, b) => packSize(a) - packSize(b));

// Nazwy zapasów (wyciąg z konta, panel admina) — klucz bez wpisu ma nazwę pierwszej paczki.
export const STOCK_LABELS = Object.freeze({
  "trojki:ruchy": "Ruchy w trybie bez końca (Sowie Trójki)",
});
// Nazwa zapasu: z STOCK_LABELS, z pierwszej paczki, z rzeczy albo sam klucz.
export const stockLabel = (key) => STOCK_LABELS[key] || stockItems(key)[0]?.label || itemById(key)?.label || key;

/**
 * Zużycie sztuk z zapasu: useStock(key, ile, { cloud }) → wynik `cloud.bank.useStock` (`{ ok, key, zapas, uzyto }`)
 * albo { ok: false, reason: "offline" | "unknown" | "brak-portfela" | "zapas" }.
 */
export async function useStock(key, amount, { cloud } = {}) {
  if (!cloud?.bank?.useStock) return failure("offline");
  return cloud.bank.useStock({ key, amount });
}

/**
 * Identyfikator oferty dnia (`dayKey` — RRRR-MM-DD; tylko rzeczy „na zawsze”, które da się kupić — bez rzeczy
 * wielokrotnych) albo null, gdy nic nie zostało.
 */
export function dailyOfferId(dayKey, owned = new Set(), games = []) {
  const candidates = forSale(games)
    .filter((entry) => isReady(entry) && !isRepeatable(entry) && !owned.has(entry.id))
    .map((entry) => entry.id)
    .sort();
  if (!candidates.length) return null;
  return createRng(`oferta:${dayKey}`).pick(candidates);
}

/** Aktywna promocja admina z portfela (procent do dnia `do`) albo null. */
export function activePromo(wallet, nowMs = Date.now()) {
  const promo = wallet?.promocja;
  return promo && promo.procent > 0 && Number(promo.do) > nowMs ? promo : null;
}

/**
 * Cena rzeczy dla gracza: { cena, bazowa, rabat } — rabat to lepszy z oferty dnia (−20%) i promocji admina
 * (`{ procent, zrodlo: "oferta" | "promocja" }`), nigdy oba naraz. Cena zawsze ≥ 1.
 */
export function priceFor(entry, { wallet = null, dayKey = "", nowMs = Date.now(), games = [] } = {}) {
  const bazowa = Math.max(0, Math.floor(Number(entry?.cena) || 0));
  const offers = [];
  if (dayKey && entry && dailyOfferId(dayKey, ownedIds(wallet), games) === entry.id) {
    offers.push({ procent: DAILY_DISCOUNT, zrodlo: "oferta" });
  }
  const promo = activePromo(wallet, nowMs);
  if (promo) offers.push({ procent: promo.procent, zrodlo: "promocja" });
  const rabat = offers.sort((a, b) => b.procent - a.procent)[0] || null;
  const cena = rabat ? Math.max(1, Math.floor((bazowa * (100 - rabat.procent)) / 100)) : bazowa;
  return { cena, bazowa, rabat };
}

// Kod prośby o doładowanie (na obrazku „dowodu wpłaty” i w panelu admina): HU-XXXX-XX bez 0/O i 1/I.
export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const CODE_PATTERN = /^HU-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{2}$/;

// Losowy kod prośby HU-XXXX-XX (6 znaków z CODE_ALPHABET).
export function generateCode(random = Math.random) {
  const chars = Array.from({ length: 6 }, () => CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)]);
  return `HU-${chars.slice(0, 4).join("")}-${chars.slice(4).join("")}`;
}

/** Pula jajka-niespodzianki: rzeczy Sówki do kupienia (`canBuy`), których gracz nie ma, bez Mitycznego Puchu. */
export const eggPool = (owned = new Set()) =>
  CATALOG.filter(
    (entry) => EGG.kinds.includes(entry.kind) && canBuy(entry) && !owned.has(entry.id) && entry.rarity in EGG.szanse,
  );

/**
 * Losowanie z jajka: rzadkość według szans (gdy w danej rzadkości nic nie zostało — losowanie wśród pozostałych),
 * potem rzecz. → rzecz z katalogu albo null (pusta pula — „Sowa nie ma już jajek. Wszystko masz!”).
 */
export function drawEgg(owned = new Set(), random = Math.random) {
  const pool = eggPool(owned);
  if (!pool.length) return null;
  const rarities = Object.entries(EGG.szanse).filter(([rarity]) => pool.some((entry) => entry.rarity === rarity));
  const total = rarities.reduce((sum, [, chance]) => sum + chance, 0);
  let roll = random() * total;
  let chosen = rarities[rarities.length - 1][0];
  for (const [rarity, chance] of rarities) {
    if (roll < chance) {
      chosen = rarity;
      break;
    }
    roll -= chance;
  }
  const options = pool.filter((entry) => entry.rarity === chosen);
  return options[Math.min(options.length - 1, Math.floor(random() * options.length))];
}

// Wynik nieudanej operacji z powodem.
function failure(reason) {
  return { ok: false, reason };
}

/**
 * Zakup za Wypluffki: buyItem(id, { cloud, dayKey, nowMs, games, use }) → wynik `cloud.bank.buy` albo — dla rzeczy
 * wielokrotnej — `cloud.bank.buyStock` (`{ ok, saldo, id, cena, key, zapas, uzyto }`; `use` — sztuki zużyte od razu,
 * np. „Kup 5 ruchów i graj dalej”), albo { ok: false, reason: "unknown" | "niedostepne" | "wkrotce" (wygląd jeszcze
 * niegotowy) | "owned" | "offline" | "brak-portfela" | "saldo" }. Cena z `priceFor` (oferta dnia, promocja admina).
 */
export async function buyItem(id, { cloud, dayKey = "", nowMs = Date.now(), games = [], use = 0 } = {}) {
  const entry = itemById(id);
  if (!entry) return failure("unknown");
  if (!isForSale(entry, games)) return failure("niedostepne");
  if (!isReady(entry)) return failure("wkrotce");
  const wallet = cloud?.bank?.wallet?.();
  if (!isRepeatable(entry) && ownedIds(wallet).has(id)) return failure("owned");
  if (!cloud?.bank) return failure("offline");
  const { cena } = priceFor(entry, { wallet, dayKey, nowMs, games });
  if (isRepeatable(entry)) {
    // Starsza strona z SowieCloud bez zapasów (pamięć PWA) — jak bez sieci.
    if (!cloud.bank.buyStock) return failure("offline");
    return cloud.bank.buyStock({ id, price: cena, key: stockKey(entry), amount: packSize(entry), use });
  }
  return cloud.bank.buy({ id, price: cena });
}

/** Jajko-niespodzianka: losuje rzecz i kupuje ją za cenę jajka. → { ok, item } albo { ok: false, reason }. */
export async function buyEgg({ cloud, random = Math.random } = {}) {
  if (!cloud?.bank) return failure("offline");
  const prize = drawEgg(ownedIds(cloud.bank.wallet()), random);
  if (!prize) return failure("pusto");
  const result = await cloud.bank.buy({ id: prize.id, price: EGG.cena });
  return result.ok ? { ...result, item: prize } : result;
}

/**
 * Prośba o doładowanie: requestTopUp(packageId, { cloud, random }) → { ok, kod, pakiet, kwota, at } albo { ok: false,
 * reason: "unknown" | "kolejka" (już 3 czekają) | "raz" (Pakiet Startowy wzięty) | "offline" }.
 */
export async function requestTopUp(packageId, { cloud, random = Math.random } = {}) {
  const pack = packageById(packageId);
  if (!pack) return failure("unknown");
  if (!cloud?.bank) return failure("offline");
  const requests = await cloud.bank.requests(20);
  if (requests.filter((request) => request.status === "czeka").length >= MAX_PENDING) return failure("kolejka");
  if (pack.raz) {
    const taken = requests.some((request) => request.pakiet === pack.id && request.status !== "odrzucone");
    const owned = ownedIds(cloud.bank.wallet());
    if (taken || pack.bonus.some((id) => owned.has(id))) return failure("raz");
  }
  return cloud.bank.requestTopUp({ kod: generateCode(random), pakiet: pack.id, kwota: pack.kwota });
}
