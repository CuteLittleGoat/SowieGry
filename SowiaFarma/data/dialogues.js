// Sowia Farma — dymki przyjaciół w rozmowie (etap 3, P2; Analiza 9, rozdz. 10.5). Dymek dnia losuje się z ziarnem
// dnia (sim/friends.js, `dialogueOf`): w urodziny — `birthday`, inaczej podpowiedź o ulubionych (data/friends.js,
// `hints`), dymek pory roku, dymek pogody (wspólne `WEATHER_LINES`) albo dymek zależny od przyjaźni (`levels`:
// 0 — 0–1 kwiatek, 1 — 2–4, 2 — 5–9, 3 — 10 kwiatków; po dwa na poziom). Krótkie zdania (1–2), bez emoji.
// NIESPODZIANKA (Kozi kalafior) — nigdy w dymkach.

export const FRIEND_LEVELS = Object.freeze([0, 2, 5, 10]);

// Pogoda, o której się rozmawia (zwykły słoneczny i pochmurny dzień — bez dymka pogody).
export const WEATHER_LINES = Object.freeze({
  deszcz: "Ale leje! Dobrze, że Twoje grządki się napiją.",
  burza: "Grzmi! Lepiej posiedzieć dziś pod daszkiem.",
  mgla: "Mgła jak mleko — ledwo widzę drugi koniec ulicy!",
  wiatr: "Wieje! Trzymaj mocno piórka, Sówko.",
  upal: "Upał! Pamiętaj, żeby podlać grządki.",
  tecza: "Widziałaś tęczę? Podobno w porcie dziś lepsze ceny!",
  snieg: "Śnieg! Cała ulica wygląda jak polukrowana.",
});

export const DIALOGUES = Object.freeze({
  klementyna: Object.freeze({
    birthday: "Dziś moje urodziny! Cały sklepik pachnie ciastem z marchewki.",
    levels: Object.freeze([
      Object.freeze(["Dzień dobry, Sówko! Nowe nasiona już czekają.", "Wujek Roman dużo o Tobie opowiadał!"]),
      Object.freeze([
        "O, moja ulubiona klientka! Jak tam grządki?",
        "Twoje rzodkiewki są najładniejsze w Sowiogrodzie.",
      ]),
      Object.freeze([
        "Odłożyłam dla Ciebie najlepsze nasiona — tylko nikomu nie mów!",
        "Lubię, kiedy wpadasz. Robi się weselej.",
      ]),
      Object.freeze([
        "Jesteś moją najlepszą przyjaciółką, Sówko. Mee!",
        "Cały Sowiogród wie, że farma Sówki to najpiękniejsza farma.",
      ]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosna! Wszystkie nasiona chcą do ziemi naraz.",
      lato: "Latem kozy najchętniej drzemią w cieniu.",
      jesien: "Jesień to czas dyń. I kozich kocyków!",
      zima: "Zimą sprzedaję jarmuż i czosnek — reszta śpi.",
    }),
  }),
  henio: Object.freeze({
    birthday: "Plusk! Dziś moje urodziny! Mewy upiekły mi tort z wodorostów.",
    levels: Object.freeze([
      Object.freeze(["Plusk! Witaj w porcie, Sówko!", "Mam dziś dobre ceny — mewy nie kłamią."]),
      Object.freeze(["O, Sówka! Fontanna sama mi podskoczyła z radości.", "Twoje plony pachną świeżością aż tutaj."]),
      Object.freeze([
        "Opowiem Ci kiedyś o rejsie dookoła Wysepki Humbaków.",
        "Mewy pytały, kim jest ta miła sówka z farmy.",
      ]),
      Object.freeze([
        "Z takim przyjacielem morze wydaje się mniejsze. Plusk!",
        "Gdy pływam nocą, śpiewam piosenki o Tobie.",
      ]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną do portu wracają statki z ciepłych krajów.",
      lato: "Latem woda jest cieplutka — idealna na kąpiel!",
      jesien: "Jesienią mewy kłócą się o żurawiny.",
      zima: "Zimą przy brzegu robi się lód. Brr, na szczęście mam tłuszczyk!",
    }),
  }),
  pola: Object.freeze({
    birthday: "Dziś moje urodziny! Zrobiłam sobie tort ze śrubek… ale z kremem!",
    levels: Object.freeze([
      Object.freeze(["Stuk-puk! Coś naprawiamy?", "Mam nowe pomysły na zraszacze!"]),
      Object.freeze(["Twoja konewka jeszcze się trzyma? To moja robota!", "Lubię klientów, którzy dbają o narzędzia."]),
      Object.freeze([
        "Pokażę Ci kiedyś mój tajny projekt. Ma śmigło!",
        "Z Tobą nawet zardzewiała śruba wygląda ładnie.",
      ]),
      Object.freeze([
        "Przyjaciółka od śrubek i od serca — to Ty!",
        "Gdyby nie Ty, mój warsztat byłby dużo smutniejszy.",
      ]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną wszyscy przynoszą mi konewki do naprawy.",
      lato: "Latem w warsztacie gorąco jak w piecyku!",
      jesien: "Jesienią smaruję zawiasy — skrzypią od wilgoci.",
      zima: "Zimą robię sanki. Chcesz przetestować?",
    }),
  }),
  bartek: Object.freeze({
    birthday: "Hu-hu! Dziś moje urodziny! Wystrugałem sobie nowe krzesło.",
    levels: Object.freeze([
      Object.freeze(["Hu! Trzeba coś dobudować?", "Dobre deski to podstawa każdej farmy."]),
      Object.freeze([
        "Twoja szklarnia stoi prosto jak struna. Moja szkoła!",
        "Pachnie tu trocinami, prawda? Uwielbiam to.",
      ]),
      Object.freeze([
        "Wystrugałem małą sówkę. Wygląda trochę jak Ty!",
        "Kiedy przychodzisz, nawet heblowanie idzie szybciej.",
      ]),
      Object.freeze([
        "Dla takiej przyjaciółki zbudowałbym nawet zamek.",
        "Hu-hu! Jesteś najlepszą sąsiadką na świecie.",
      ]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną wszyscy chcą większe pola. Ręce mam pełne roboty!",
      lato: "Latem drewno schnie najszybciej.",
      jesien: "Jesienią zbieram szyszki i żołędzie na ozdoby.",
      zima: "Zimą gotuję zupę na Zimowy Jarmark. Wpadniesz?",
    }),
  }),
  flora: Object.freeze({
    birthday: "Dziś moje urodziny! Ułożyłam sobie bukiet ze wszystkich kolorów.",
    levels: Object.freeze([
      Object.freeze([
        "Witaj w kwiaciarni! Pachnie tu jak w lesie po deszczu.",
        "Każda roślina potrzebuje odrobiny czułości.",
      ]),
      Object.freeze(["Twoje kwiaty mają piękne kolory!", "Monstera Wujka Romana dobrze się u Ciebie czuje?"]),
      Object.freeze(["Nauczę Cię kiedyś układać bukiety.", "Przy Tobie kwiaty rosną szybciej — naprawdę!"]),
      Object.freeze(["Jesteś jak najrzadszy kwiat — jedyna taka.", "Mam dla Ciebie zawsze najpiękniejszy płatek."]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną kwiaciarnia pęka w szwach od tulipanów!",
      lato: "Latem lawenda pachnie aż na drugim końcu ulicy.",
      jesien: "Jesienią wrzosy i dalie robią się najpiękniejsze.",
      zima: "Zimą kwitnie tylko ciemiernik. Dzielny kwiatek!",
    }),
  }),
  ola: Object.freeze({
    birthday: "Kuzynko! Dziś moje urodziny! Upiekłam ciasto z kakao.",
    levels: Object.freeze([
      Object.freeze(["Witaj, kuzynko! Mam coś miękkiego.", "Przytulność to najważniejsza rzecz w domu."]),
      Object.freeze(["Jak się śpi na nowej gałęzi?", "Twoja chatka robi się coraz przytulniejsza!"]),
      Object.freeze([
        "Robię dla Ciebie kocyk w kratkę. Niespodzianka!",
        "Z Tobą nawet zwykła herbatka smakuje lepiej.",
      ]),
      Object.freeze([
        "Kuzynko, jesteś moją ulubioną sową na świecie!",
        "Gdy jesteś obok, każde miejsce jest przytulne.",
      ]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną wietrzę wszystkie poduszki!",
      lato: "Latem najlepiej śpi się w hamaku.",
      jesien: "Jesień to pora koców, kakao i świeczek.",
      zima: "Zimą robię na drutach szaliki dla całego miasteczka.",
    }),
  }),
  bogna: Object.freeze({
    birthday: "Brzdęk! Dziś moje urodziny! Wykułam sobie podkówkę na szczęście.",
    levels: Object.freeze([
      Object.freeze(["Brzdęk! Przyniosłaś rudę?", "Ogień w palenisku gorący — co dziś kujemy?"]),
      Object.freeze(["Twój kilof jeszcze lśni? Dbaj o niego!", "W kopalni uważaj na ćmy. Zawsze lecą do światła."]),
      Object.freeze(["Wykuję Ci kiedyś coś wyjątkowego. Obiecuję!", "Lubię słuchać o Twoich wyprawach."]),
      Object.freeze(["Jesteś najdzielniejszą sową, jaką znam!", "Dla przyjaciółki ogień w kuźni zawsze się pali."]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną kuję motyki dla całej okolicy.",
      lato: "Latem przy palenisku można się roztopić!",
      jesien: "Jesienią ruda w kopalni świeci najpiękniej. Tak mówią.",
      zima: "Zimą moja kuźnia to najcieplejsze miejsce w Sowiogrodzie.",
    }),
  }),
  sprezynka: Object.freeze({
    birthday: "Hop-hop! Dziś moje urodziny! Skaczę od samego rana!",
    levels: Object.freeze([
      Object.freeze(["Hop! Cześć, Sówko!", "Umiesz skakać tak wysoko jak ja?"]),
      Object.freeze(["Przeskoczyłam dziś trzy płotki naraz!", "Twoja farma ma świetne miejsca do skakania."]),
      Object.freeze(["Hop-hop! Z Tobą skacze się najlepiej!", "Nauczę Cię skoku przez kałużę."]),
      Object.freeze([
        "Najlepsza przyjaciółka — aż mi sprężynki dzwonią!",
        "Hop! Skoczyłabym dla Ciebie aż na księżyc!",
      ]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną trawa jest taka sprężysta!",
      lato: "Latem skaczę przez zraszacze. Plusk!",
      jesien: "Jesienią skaczę w kupki liści.",
      zima: "Zimą skaczę w zaspy. Puf!",
    }),
  }),
  tarcza: Object.freeze({
    birthday: "Hurra! Dziś moje urodziny! Dostałam nową naklejkę na tarczę!",
    levels: Object.freeze([
      Object.freeze(["Cześć! Ja pilnuję ulicy!", "Z tarczą nic mi niestraszne."]),
      Object.freeze(["Widziałam, jak przeganiasz gołębie. Brawo!", "Obronię Cię przed każdym pająkiem!"]),
      Object.freeze(["Z Tobą czuję się jeszcze odważniejsza!", "Ty i ja — drużyna nie do pokonania."]),
      Object.freeze(["Moja tarcza i moje serce — dla Ciebie!", "Najdzielniejsza drużyna w Sowiogrodzie: Ty i ja!"]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną chronię młode listki przed gołębiami.",
      lato: "Latem tarcza robi mi cień. Sprytne, co?",
      jesien: "Jesienią tarcza łapie spadające żołędzie. Bęc!",
      zima: "Zimą jeżdżę na tarczy z górki jak na sankach!",
    }),
  }),
  magnes: Object.freeze({
    birthday: "Dziś moje urodziny! Przyciągnęłam same dobre życzenia!",
    levels: Object.freeze([
      Object.freeze([
        "Cześć! Przyciągam wszystko, co czerwone!",
        "Uwaga, nie trzymaj przy mnie łyżek — przylepią się.",
      ]),
      Object.freeze(["Przyciągnęłam dziś trzy spinacze i jedną pszczołę!", "Ty też jakoś mnie przyciągasz, Sówko."]),
      Object.freeze(["Z Tobą jest jak z magnesem — nie da się odejść!", "Lubię nasze pogaduszki."]),
      Object.freeze(["Jesteśmy jak dwa magnesy — razem na zawsze!", "Najlepsza przyjaciółka przyciąga najlepsze dni."]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną przyciągam pierwsze truskawki.",
      lato: "Latem przyciągam same słoneczne dni!",
      jesien: "Jesienią wszystko jest czerwone — mam pełne ręce roboty!",
      zima: "Zimą przyciągam płatki śniegu. A może to one mnie?",
    }),
  }),
  turbo: Object.freeze({
    birthday: "Dziś moje urodziny! Przebiegłam dookoła miasteczka dziesięć razy!",
    levels: Object.freeze([
      Object.freeze(["Szybko, szybko! Cześć, Sówko!", "Ścigamy się do portu?"]),
      Object.freeze(["Pobiłam dziś swój rekord biegu!", "Latasz prawie tak szybko, jak ja biegam!"]),
      Object.freeze(["Z Tobą nawet stanie w miejscu jest fajne.", "Zwolnię dla Ciebie. Odrobinkę!"]),
      Object.freeze(["Najszybsza przyjaźń na świecie!", "Turbo-przyjaciółki na zawsze!"]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną biega się najlżej!",
      lato: "Latem biegam rano, zanim zrobi się gorąco.",
      jesien: "Jesienią szuram w liściach jak rakieta.",
      zima: "Zimą ślizgam się po kałużach. Ziuuu!",
    }),
  }),
  podwajaczka: Object.freeze({
    birthday: "Dziś moje urodziny! I mojej siostry też — podwójne święto!",
    levels: Object.freeze([
      Object.freeze(["Cześć! Cześć! (Mówię dwa razy — tak już mam.)", "Moja siostra też Cię pozdrawia!"]),
      Object.freeze(["Dwa razy dziękuję za zamówienia!", "Twoje plony smakują podwójnie dobrze."]),
      Object.freeze(["Z Tobą nawet radość jest podwójna!", "Siostra mówi, że jesteś super. Ja też!"]),
      Object.freeze(["Podwójna przyjaźń — od mnie i od siostry!", "Jesteś dla mnie jak druga siostra."]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną wszystkiego jest dwa razy więcej!",
      lato: "Latem dwa razy dziennie chodzimy nad morze.",
      jesien: "Jesienią zbieramy z siostrą podwójne kosze jabłek.",
      zima: "Zimą lepimy dwa bałwany — jeden dla siostry.",
    }),
  }),
  // Wędrowni goście (etap P5a, Analiza 9 rozdz. 10.7) — bez urodzin (nie obchodzą ich w Sowiogrodzie).
  wieslaw: Object.freeze({
    levels: Object.freeze([
      Object.freeze([
        "Dzień dobry! Kret Wiesław, wędrowny kupiec. Znamy się z kopalni?",
        "Ach, słońce! Muszę przetrzeć okularki.",
      ]),
      Object.freeze(["Miło znów Cię widzieć, Sówko!", "Mój wózek zjeździł wszystkie korytarze pod Sowiogrodem."]),
      Object.freeze([
        "Dla Ciebie zawsze znajdę coś błyszczącego na wózku.",
        "Opowiem Ci o skarbach, o których nikt nie wie… ciii!",
      ]),
      Object.freeze([
        "Moja najlepsza przyjaciółka spod ziemi i nad ziemią!",
        "Gdy przyjeżdżam do Sowiogrodu, najpierw szukam Ciebie.",
      ]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną ziemia jest miękka — kopie się jak w maśle!",
      lato: "Latem na powierzchni za jasno. Dobrze, że mam okularki.",
      jesien: "Jesienią w lesie pełno grzybów. Kret zawsze wie, gdzie szukać!",
      zima: "Zimą pod ziemią jest cieplej niż na ulicy. Brr!",
    }),
  }),
  bazyli: Object.freeze({
    levels: Object.freeze([
      Object.freeze([
        "Dzień dobry! Borsuk Bazyli, pszczelarz. Nie bój się — pszczoły w kapeluszu są grzeczne.",
        "Bzzz… to nie ja, to pszczoły!",
      ]),
      Object.freeze([
        "O, Sówka! Pszczoły Cię poznają — zobacz, jak brzęczą.",
        "W kwiatach z Twojej farmy pszczoły aż tańczą.",
      ]),
      Object.freeze([
        "Moje pszczoły zrobiłyby dla Ciebie najsłodszy miód na świecie.",
        "Lubię nasze rozmowy — są słodkie jak plaster miodu.",
      ]),
      Object.freeze(["Moja najsłodsza przyjaciółka! Bzzz!", "Gdyby przyjaźń była miodem, mielibyśmy go całą beczkę."]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosna! Pszczoły budzą się i lecą do pierwszych kwiatów.",
      lato: "Latem pszczoły pracują od świtu. Ja wolę drzemkę w cieniu.",
      jesien: "Jesienią zbieram ostatni miód — z wrzosu, najciemniejszy.",
      zima: "Zimą pszczoły śpią w ulu, przytulone w kulkę. Ja też bym chciał!",
    }),
  }),
  aurora: Object.freeze({
    levels: Object.freeze([
      Object.freeze([
        "Dzień dobry! Aurora, sowa-podróżniczka. Przyleciałam zza siedmiu mórz!",
        "Jaki uroczy port! Dodam go do mojej mapy.",
      ]),
      Object.freeze([
        "Sówka! Opowiedzieć Ci o lodowych górach na północy?",
        "Na moim plecaku jest już naklejka z Sowiogrodu.",
      ]),
      Object.freeze([
        "Z żadnego portu nie wyjeżdżam tak niechętnie jak stąd.",
        "Gdy lecę nad chmurami, myślę o Twojej farmie.",
      ]),
      Object.freeze(["Najlepsza przyjaciółka z całej mojej podróży!", "Kiedyś polecimy razem dookoła świata, Sówko."]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną wracają ptaki z ciepłych krajów — mijałam je po drodze!",
      lato: "Latem jest mi gorąco w moich śnieżnych piórkach. Uff!",
      jesien: "Jesienią lecę za żurawiami na południe.",
      zima: "Zima! Śnieg przypomina mi dom na dalekiej północy.",
    }),
  }),
  fryderyk: Object.freeze({
    levels: Object.freeze([
      Object.freeze(["Cyk-cyk! Świerszcz Fryderyk, grajek. Zagrać coś?", "Dzień dobry! Stroję właśnie skrzypki."]),
      Object.freeze([
        "Sówka! Ułożyłem o Tobie piosenkę — na razie jedną zwrotkę.",
        "Twoja farma ma swój rytm: stuk motyki, plusk konewki…",
      ]),
      Object.freeze([
        "Zagram Ci dziś najpiękniejszą melodię z mojego futerału.",
        "Z Tobą każda piosenka brzmi weselej.",
      ]),
      Object.freeze([
        "Moja najlepsza słuchaczka i przyjaciółka! Cyk-cyk!",
        "Piosenka o Sówce ma już dziesięć zwrotek!",
      ]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną gram cicho, żeby nie obudzić pąków.",
      lato: "Lato to pora świerszczy! Gram co wieczór do późna.",
      jesien: "Jesienią liście szeleszczą do taktu moich skrzypek.",
      zima: "Zimą gram w ciepłych kuchniach — za kubek herbaty.",
    }),
  }),
  gabrysia: Object.freeze({
    levels: Object.freeze([
      Object.freeze([
        "Dzień dobry! Sroka Gabrysia — ozdoby, błyskotki, cudeńka!",
        "Ojej, ale błyszczy Ci się dziobek w słońcu!",
      ]),
      Object.freeze([
        "Sówka! Mam dla Ciebie nowinki z całej okolicy.",
        "Błyskotki z mojego kramu pasują do Twojego domku.",
      ]),
      Object.freeze([
        "Najładniejsze cudeńka zawsze odkładam z myślą o Tobie.",
        "Ty błyszczysz bardziej niż wszystkie moje kryształy!",
      ]),
      Object.freeze([
        "Moja najcenniejsza przyjaciółka — cenniejsza niż złoto!",
        "Cała moja kolekcja nie jest warta tyle, co nasza przyjaźń.",
      ]),
    ]),
    seasons: Object.freeze({
      wiosna: "Wiosną krople rosy błyszczą jak brylanciki!",
      lato: "Latem słońce odbija się w morzu — tyle blasku naraz!",
      jesien: "Jesienią kasztany błyszczą jak polerowane guziki.",
      zima: "Zimą sople lodu wiszą jak kryształowe kolczyki.",
    }),
  }),
});

// Listy od przyjaciół z nagrodami za kwiatki (etap P4a; Analiza 9, rozdz. 10.4): przychodzą rano (karta „Poranek”)
// po progu 2 / 4 / 6 kwiatków. `text` — treść listu (bez liczby rzeczy — „W kopercie: …” pisze karta), `gain` — co od
// dziś działa (zniżka, lepsza cena, prośby). Podpis — krótkie imię osoby. Bez emoji, bez niespodzianek.
const REQUESTS_GAIN = "Od dziś: prośby przyjaciół na tablicy ogłoszeń w Sowiogrodzie (najwyżej jedna na tydzień).";
// Trzy listy osoby za 2, 4 i 6 kwiatków (za 4 — czasem z „Od dziś: …”, za 6 — prośby na tablicy).
const letters = (two, four, six, fourGain = null) =>
  Object.freeze({
    2: Object.freeze({ text: two }),
    4: Object.freeze(fourGain ? { text: four, gain: fourGain } : { text: four }),
    6: Object.freeze({ text: six, gain: REQUESTS_GAIN }),
  });
const BASE_LETTERS = Object.freeze({
  klementyna: letters(
    "Droga Sówko! Dziękuję za wszystkie rozmowy i prezenty. W kopercie trochę nawozu — niech Twoje grządki rosną dorodne. Mee!",
    "Sówko, jesteś moją ulubioną klientką! Od dziś nasiona i nawozy masz u mnie taniej. Tylko nie mów reszcie kóz!",
    "Sówko, czasem czegoś mi brakuje w sklepiku… Raz na jakiś czas przypnę karteczkę na tablicy ogłoszeń. Zajrzysz?",
    "Zniżka 10% w Kozim Sklepiku — nasiona i nawozy.",
  ),
  henio: letters(
    "Ahoj, Sówko! Mewy mówią, że jesteś najmilszą farmerką na wybrzeżu. Przesyłam coś prosto z mojej ładowni!",
    "Ahoj! Dla przyjaciół zawsze lepsza cena — od dziś za plony płacę Ci w porcie więcej. Plusk!",
    "Ahoj! Czasem czegoś mi brakuje na wodzie… Zostawię prośbę na tablicy ogłoszeń — mewa ją przypnie.",
    "Henio płaci Ci w porcie 5% więcej za plony.",
  ),
  pola: letters(
    "Cześć, Sówko! Dziękuję, że zaglądasz do warsztatu. Zrobiłam coś dla Ciebie — sam podlewa grządki dookoła. Stuk-puk!",
    "Stuk-puk! Przyjaciółka to przyjaciółka — od dziś wszystko w Warsztacie masz taniej.",
    "Stuk-puk! Czasem zabraknie mi czegoś do majsterkowania. Zostawię prośbę na tablicy ogłoszeń.",
    "Zniżka 10% w Warsztacie Poli — narzędzia, zraszacze, strachy i urządzenia.",
  ),
  bartek: letters(
    "Hu-hu, Sówko! Dziękuję za dobre słowo. Przesyłam ziemię, która trzyma wodę — grządki dłużej będą wilgotne.",
    "Hu-hu! Od dziś rozbudowy w Stolarni robię Ci taniej. Plony dalej potrzebne — drewno samo nie urośnie!",
    "Hu-hu! Czasem poproszę Cię o coś do jedzenia. Szukaj mojej karteczki na tablicy ogłoszeń.",
    "Zniżka 10% w Stolarni — Dziupaki za rozbudowy (plony bez zmian).",
  ),
  flora: letters(
    "Kochana Sówko! Dziękuję za kwiaty i rozmowy. Przesyłam sadzonkę — postaw ją w domu, ładnie się rozrasta.",
    "Sówko! Od dziś sadzonki w Kwiaciarni masz taniej. Niech w Twoim domu kwitnie jak w ogrodzie!",
    "Sówko, czasem brakuje mi czegoś do bukietów… Zostawię prośbę na tablicy ogłoszeń.",
    "Zniżka 10% w Kwiaciarni — sadzonki do domu.",
  ),
  ola: letters(
    "Kuzynko! Dziękuję za odwiedziny w Gniazdku. W kopercie coś kolorowego na grządki!",
    "Kuzynko! Od dziś w Przytulnym Gniazdku masz taniej — ozdoby i meble. Urządzaj się przytulnie!",
    "Kuzynko, czasem przyda mi się coś do sklepu… Zostawię prośbę na tablicy ogłoszeń.",
    "Zniżka 10% w Przytulnym Gniazdku — ozdoby i meble.",
  ),
  bogna: letters(
    "Sówko! Dziękuję, że zaglądasz do kuźni. Zostawiłam Ci herbatki na trudne wyprawy.",
    "BRZDĘK! Od dziś w Kuźni płacisz mniej Dziupaków. Ruda bez zmian — sama jej nie wykopię!",
    "Sówko! Czasem zabraknie mi rudy albo kryształu. Zostawię prośbę na tablicy ogłoszeń.",
    "Zniżka 10% w Kuźni — Dziupaki za kucie, kilof i herbatkę (ruda bez zmian).",
  ),
  sprezynka: letters(
    "Hop-hop, Sówko! Dziękuję za smakołyki! Niech Twoje grządki rosną wysoko — jak ja skaczę!",
    "Hop! Znowu ja! Tym razem coś na najpiękniejszą grządkę.",
    "Hop-hop! Czasem o coś poproszę — szukaj mojej karteczki na tablicy ogłoszeń!",
  ),
  tarcza: letters(
    "Sówko, dziękuję! Nie mogę osłonić Twoich grządek tarczą, więc przesyłam nawóz.",
    "Sówko! Jeszcze raz dziękuję — tym razem coś kolorowego.",
    "Sówko, czasem o coś poproszę. Moja karteczka będzie na tablicy ogłoszeń!",
  ),
  magnes: letters(
    "Sówko! Twoje prezenty przyciągają mnie jak magnes! W kopercie nawóz dla Ciebie.",
    "Znowu ja! Przyciągnęłam dla Ciebie coś kolorowego.",
    "Sówko, czasem o coś poproszę — moja karteczka przyczepi się do tablicy ogłoszeń!",
  ),
  turbo: letters(
    "Sówko! Piszę w biegu: dziękuję za wszystko! Nawóz w kopercie!",
    "Turbo-szybko: jeszcze jeden prezent dla Ciebie!",
    "Sówko, czasem o coś poproszę — w biegu przypnę karteczkę na tablicy ogłoszeń!",
  ),
  podwajaczka: letters(
    "Sówko! Dziękujemy podwójnie — ode mnie i od siostry! W kopercie nawóz.",
    "Podwójne dzięki — i podwójnie kolorowy prezent!",
    "Sówko, czasem poprosimy z siostrą o coś pysznego — szukaj karteczki na tablicy ogłoszeń!",
  ),
});

// Listy za 8 kwiatków (etap P4b): odwiedziny na farmie raz w tygodniu — co gość robi (`gain` — „Od dziś: …”).
const visitGain = (name, what) => `Od dziś: ${name} co tydzień odwiedza Twoją farmę i ${what}.`;
// List kózki za 8 kwiatków: co tydzień wyskubuje trawę (4 nowe grządki).
const GOAT_VISIT = (text, name) =>
  Object.freeze({ text, gain: visitGain(name, "wyskubuje trawę na polu — 4 nowe grządki") });
const EIGHT_LETTERS = Object.freeze({
  klementyna: Object.freeze({
    text: "Sówko! Raz w tygodniu wpadnę na Twoją farmę z garścią nasion — kozy też lubią spacery. Mee!",
    gain: visitGain("Klementyna", "przynosi 5 nasion na tę porę roku"),
  }),
  henio: Object.freeze({
    text: "Ahoj! Ja z wody nie wyjdę, ale raz w tygodniu przyślę Ci mewę — tego dnia płacę w porcie więcej. Plusk!",
    gain: "Od dziś: raz w tygodniu mewa od Henia — tego dnia płaci Ci w porcie 10% więcej za plony.",
  }),
  pola: Object.freeze({
    text: "Stuk-puk! Co tydzień zajrzę na Twoją farmę i pogonię gołębie z pola. Niech wiedzą, kto tu pilnuje!",
    gain: visitGain("Pola", "przegania gołębie z pola"),
  }),
  bartek: Object.freeze({
    text: "Hu-hu! Raz w tygodniu przyjdę obejrzeć Twój płot — dziki nie będą miały łatwo.",
    gain: visitGain("Bartek", "naprawia płot (dziki odchodzą albo przyjdą później)"),
  }),
  flora: Object.freeze({
    text: "Kochana Sówko! Co tydzień przyjdę podlać Twój ogród kwiatowy — kwiaty lubią, jak ktoś do nich mówi.",
    gain: visitGain("Flora", "podlewa ogród kwiatowy"),
  }),
  ola: Object.freeze({
    text: "Kuzynko! Raz w tygodniu wpadnę do Ciebie i podleję doniczki w domu. A potem herbatka?",
    gain: visitGain("Ola", "podlewa doniczki w domu"),
  }),
  bogna: Object.freeze({
    text: "Sówko! Co tydzień przyniosę Ci herbatki na wyprawy. BRZDĘK — to znaczy: do zobaczenia!",
    gain: visitGain("Bogna", "przynosi 2 herbatki z rumianku (do Skrzyni górniczej)"),
  }),
  sprezynka: GOAT_VISIT("Hop-hop! Raz w tygodniu wskoczę na Twoją farmę i wyskubię trawę na polu!", "Sprężynka"),
  tarcza: GOAT_VISIT("Sówko! Co tydzień przyjdę popilnować Twojego pola — i trochę je wyskubię.", "Tarcza"),
  magnes: GOAT_VISIT("Sówko! Twoja trawa przyciąga mnie jak magnes. Wpadnę co tydzień!", "Magnes"),
  turbo: GOAT_VISIT("Turbo-szybko: co tydzień wbiegnę na farmę i wyskubię trawę, zanim się obejrzysz!", "Turbo"),
  podwajaczka: GOAT_VISIT("Sówko! Co tydzień przyjdziemy z siostrą — we dwie skubie się szybciej!", "Podwajaczka"),
});
// Dzwoneczek kózki za 10 kwiatków (P4b-2b): wisi w girlandzie pod okapem domu (kolory — GOAT_BELLS w data/friends.js).
const GOAT_BELL = (text, genitive, color) =>
  Object.freeze({
    text,
    gain: `Dzwoneczek ${genitive} (${color}) wisi w girlandzie pod okapem Twojego domu na farmie.`,
  });
// Listy za 10 kwiatków (etap P4b-2): wyjątkowe nagrody już dopisane do gry (`UNIQUE_READY` w data/friends.js); pozostałe
// osoby dostaną swoje listy razem z nagrodą.
const TEN_LETTERS = Object.freeze({
  klementyna: Object.freeze({
    text: "Sówko! Przysyłam Ci kózkę-pomocnicę. Zamieszka przy skrzynce sprzedaży i co rano pozbiera dojrzałe plony z pola. Sprzedawać nie będzie — to Ty decydujesz. Mee!",
    gain: "Od dziś: kózka-pomocnica co rano zbiera dojrzałe plony z najwyżej 6 grządek pola i odkłada je do skrzyni w domu.",
  }),
  bartek: Object.freeze({
    text: "Hu-hu, Sówko! Zbudowałem Ci wózek — z sową wyrzeźbioną z przodu. Stoi przy skrzynce sprzedaży. Zamówienia z tablicy oddasz prosto z farmy, a ja je rozwiozę!",
    gain: "Od dziś: Wózek dostawczy Bartka przy skrzynce sprzedaży — zamówienia i prośby z tablicy ogłoszeń oddajesz prosto z farmy.",
  }),
  bogna: Object.freeze({
    text: "Sówko! Wykułam Ci amulet — małe kowadełko na szczęście. Z nim każde uderzenie jest mocniejsze. BRZDĘK!",
    gain: "Amulet „Kowadełko”: +1 do obrażeń na wyprawach, dla każdej klasy — załóż go w Skrzyni górniczej.",
  }),
  // P4b-2c — rośliny (list Henia to pocztówka z rejsu: `postcard`, własny tytuł):
  henio: Object.freeze({
    postcard: true,
    title: "Pocztówka od Henia — Wysepka Humbaków",
    text: "Ahoj, Sówko! Pozdrowienia z rejsu po zatoce — opłynąłem całą Wysepkę Humbaków! Na plaży rosną tam Kokosowe palemki. Przywiozłem Ci 3 nasiona — posadź je w palmiarni. Plusk!",
    gain: "Od dziś: Kokosowa palemka — rośnie w palmiarni (rozbudowa szklarni w Stolarni) i co 6 dni daje 3 kokosy.",
  }),
  flora: Object.freeze({
    text: "Kochana Sówko! Wyhodowałam dla Ciebie coś wyjątkowego — Kryształowy kwiat. Jego przezroczyste płatki mienią się wszystkimi kolorami tęczy. Posadź go w doniczce w domu!",
    gain: "Od dziś: Kryształowy kwiat — w doniczce w domu co 6 dni daje kwiat (najdroższy z kwiatów domowych), a czasem przy zbiorze także Różowy kryształ.",
  }),
  // P4b-2b — ozdoby:
  pola: Object.freeze({
    text: "Stuk-puk, Sówko! Wypolerowałam dla Ciebie złotą konewkę i posadziłam w niej kwiatek. Postawiłam ją przy studni — niech wszyscy widzą, czyja to farma!",
    gain: "Złota konewka z kwiatkiem stoi przy studni na farmie (ozdobę zmienisz w Przytulnym Gniazdku).",
  }),
  ola: Object.freeze({
    text: "Kuzynko! Uplotłam Ci hamak z puszystej chmurki — śpi się w nim jak w niebie. Zawiesiłam go w Twojej chatce!",
    gain: "Hamak-chmurka w chatce — wybierz go przy łóżku jako miejsce do spania (+5 Przytulności).",
  }),
  sprezynka: GOAT_BELL(
    "Hop-hop! Mam dla Ciebie mój żółty dzwoneczek — dzyń przy każdym podskoku!",
    "Sprężynki",
    "żółty",
  ),
  tarcza: GOAT_BELL("Sówko! Oto mój niebieski dzwoneczek. Będzie pilnował Twojego domu jak ja!", "Tarczy", "niebieski"),
  magnes: GOAT_BELL("Sówko! Mój fioletowy dzwoneczek sam do Ciebie przyciągnął. Powieś go!", "Magnes", "fioletowy"),
  turbo: GOAT_BELL("Turbo-prezent: pomarańczowy dzwoneczek! Dzwoni szybciej niż inne!", "Turbo", "pomarańczowy"),
  podwajaczka: GOAT_BELL(
    "Sówko! Zielony dzwoneczek — jeden od nas obu, bo we dwie dzwoni się głośniej!",
    "Podwajaczki",
    "zielony",
  ),
});
// Listy od wędrownych gości (etap P5a): za 2 kwiatki — list z prezentem; od P5c-1 za 4 (zniżka na kramie, `gain`),
// 6 (odłożona ozdoba z kramu — co i gdzie stoi, dopisuje karta listu) i 8 kwiatków (wizyty „na dodatek”); od P5c-2
// za 10 kwiatków — wyjątkowa ozdoba (`UNIQUE_DECOR` w data/friends.js).
const kramGain = (genitive, what) => `Od dziś: 10% taniej na kramie ${genitive} (${what}).`;
// „Od dziś” w liście gościa za 8 kwiatków: dodatkowe dni na Placu wędrowców.
const oftenGain = (name) =>
  `Od dziś: ${name} czasem wpada na Plac wędrowców na dodatkowy dzień — wypatruj w Poranku i w kalendarzu.`;
const VISITOR_LETTERS = Object.freeze({
  wieslaw: Object.freeze({
    2: Object.freeze({
      text: "Kochana Sówko! Piszę spod ziemi, przy świetle latarki. W kopercie trochę miedzianej rudy z mojego wózka — przyda się w Kuźni. Do zobaczenia na Placu wędrowców!",
    }),
    4: Object.freeze({
      text: "Sówko! Dla przyjaciół mam specjalne ceny — od dziś na moim wózku wszystko taniej. Tylko nie mów nikomu w kopalni!",
      gain: kramGain("Kreta Wiesława", "ruda, kryształy i ozdoby"),
    }),
    6: Object.freeze({
      text: "Kochana Sówko! Odłożyłem dla Ciebie coś z mojego wózka — nikomu innemu tego nie sprzedam. Przyjaciołom się nie odmawia!",
    }),
    8: Object.freeze({
      text: "Sówko! Będę zaglądał do Sowiogrodu częściej — czasem tylko na jeden dzień, żeby się z Tobą zobaczyć. Wypatruj wózka!",
      gain: oftenGain("Kret Wiesław"),
    }),
    10: Object.freeze({
      text: "Sówko! Mój stary wózek z kryształami zostawiam u Ciebie na farmie — niech świeci, kiedy jestem pod ziemią. Najlepszej przyjaciółce oddaje się to, co najcenniejsze!",
      gain: "Wózek Kreta z kryształami stoi na dole farmy, między drzewami (ozdobę zmienisz w Przytulnym Gniazdku).",
    }),
  }),
  bazyli: Object.freeze({
    2: Object.freeze({
      text: "Droga Sówko! Pszczoły przesyłają Ci brzęczące pozdrowienia. W kopercie nasiona lawendy — posiej je latem, a moje pszczoły na pewno przylecą w odwiedziny. Bzzz!",
    }),
    4: Object.freeze({
      text: "Droga Sówko! Pszczoły zdecydowały: dla Ciebie miód i nasiona taniej. Z pszczołami się nie dyskutuje! Bzzz!",
      gain: kramGain("Borsuka Bazylego", "miód, nasiona i ozdoby"),
    }),
    6: Object.freeze({
      text: "Sówko! Odłożyłem dla Ciebie coś wyjątkowego z mojego kramu. Pszczoły pilnowały, żeby nikt tego nie kupił. Bzzz!",
    }),
    8: Object.freeze({
      text: "Droga Sówko! Pszczoły tak tęsknią za Twoimi kwiatami, że będę przyjeżdżał częściej — czasem choć na jeden dzień. Bzzz!",
      gain: oftenGain("Borsuk Bazyli"),
    }),
    10: Object.freeze({
      text: "Droga Sówko! Pszczoły same wybrały dla Ciebie złoty ul-domek. Postawiłem go przy płocie — będą zapylać Twoje kwiaty i brzęczeć Ci dzień dobry. Bzzz!",
      gain: "Złoty ul-domek z pszczołami stoi przy płocie na farmie (ozdobę zmienisz w Przytulnym Gniazdku).",
    }),
  }),
  aurora: Object.freeze({
    2: Object.freeze({
      text: "Sówko! Pozdrowienia z dalekiej podróży! W kopercie nasiona pitai — smoczego owocu z gorących krajów. Rośnie w szklarni. Ściskam skrzydłem!",
    }),
    4: Object.freeze({
      text: "Sówko! W każdym porcie opowiadam o mojej przyjaciółce z Sowiogrodu. A dla przyjaciół — nasiona i ozdoby taniej!",
      gain: kramGain("Sowy-podróżniczki Aurory", "nasiona i ozdoby"),
    }),
    6: Object.freeze({
      text: "Sówko! Z ostatniej podróży przywiozłam coś specjalnie dla Ciebie — nikomu innemu tego nie sprzedam. Ściskam skrzydłem!",
    }),
    8: Object.freeze({
      text: "Sówko! Zmieniłam trasę podróży — teraz częściej przelatuję nad Sowiogrodem i czasem wpadnę choć na jeden dzień!",
      gain: oftenGain("Sowa-podróżniczka Aurora"),
    }),
    10: Object.freeze({
      text: "Sówko! Mój stary balon podróżny zakotwiczyłam nad Twoją farmą. Kiedy na niego spojrzysz — pomyśl o dalekich krajach i o mnie. Ściskam skrzydłem!",
      gain: "Balon podróżniczki nad farmą — unosi się nad lasem za płotem (ozdobę zmienisz w Przytulnym Gniazdku).",
    }),
  }),
  fryderyk: Object.freeze({
    2: Object.freeze({
      text: "Droga Sówko! Ułożyłem o Tobie piosenkę i gram ją w każdym miasteczku. W kopercie złoty nawóz — niech Twoje grządki rosną do taktu! Cyk-cyk!",
    }),
    4: Object.freeze({
      text: "Droga Sówko! Dla Ciebie zagram taniej — od przyjaciół nie bierze się pełnej stawki za koncert. Cyk-cyk!",
      gain: kramGain("Świerszcza Fryderyka", "koncert na polu i ozdoby"),
    }),
    6: Object.freeze({
      text: "Sówko! Odłożyłem dla Ciebie coś z mojego kramu — niech gra Ci w duszy, kiedy mnie nie ma. Cyk-cyk!",
    }),
    8: Object.freeze({
      text: "Droga Sówko! Twoje rośliny tak pięknie słuchają, że będę grał w Sowiogrodzie częściej — czasem choć jeden dzień!",
      gain: oftenGain("Świerszcz Fryderyk"),
    }),
    10: Object.freeze({
      text: "Najdroższa Sówko! Zbudowałem dla Ciebie pozytywkę — kiedy gra, mała sówka tańczy na wieczku. Melodia jest o Tobie. Cyk-cyk!",
      gain: "Pozytywka z tańczącą sówką stoi na parapecie w chatce (+3 Przytulności; zmienisz ją w Przytulnym Gniazdku).",
    }),
  }),
  gabrysia: Object.freeze({
    2: Object.freeze({
      text: "Sówko! Znalazłam dwa różowe kryształy — błyszczą jak Twój uśmiech, więc są dla Ciebie. Tylko nie oddawaj ich nikomu innemu!",
    }),
    4: Object.freeze({
      text: "Sówko! Dla przyjaciółki płacę więcej za błyskotki, a moje ozdoby sprzedaję taniej. Tylko nikomu nie mów!",
      gain: "Od dziś u Sroki Gabrysi: kryształy i zamkowe skarby skupuje o 10% drożej, a ozdoby sprzedaje 10% taniej.",
    }),
    6: Object.freeze({
      text: "Sówko! Schowałam dla Ciebie coś błyszczącego z mojego kramu. Nikt inny tego nie dostanie!",
    }),
    8: Object.freeze({
      text: "Sówko! Będę wpadać częściej — czasem choć na jeden dzień. Muszę sprawdzać, co nowego błyszczy w Sowiogrodzie!",
      gain: oftenGain("Sroka Gabrysia"),
    }),
    10: Object.freeze({
      text: "Sówko! Uwiłam dla Ciebie gniazdo z najbardziej błyszczących skarbów, jakie znalazłam. Wisi na drzewie przy szklarni — takie gniazdo dostają tylko przyjaciele!",
      gain: "Błyszczące gniazdo sroki wisi na drzewie przy szklarni (ozdobę zmienisz w Przytulnym Gniazdku).",
    }),
  }),
});
// Rodzinne przepisy kózek (etap 4, Z3; Analiza 11, rozdz. 6): list za 4 kwiatki, gdy na farmie stoi Zagroda
// (sim/kitchen.js, `familyRecipes`). Treść listu; przepis i dopisek o ulubionym daniu — ui/texts.js.
export const FAMILY_LETTERS = Object.freeze({
  sprezynka:
    "Hop-hop, Sówko! Skoro masz już Zagrodę, zdradzę Ci przepis mojej babci na Skoczne placuszki. Po nich skacze się najwyżej!",
  tarcza:
    "Sówko! Mama piekła mi Tarczową tartę przed każdą wyprawą — chroni lepiej niż tarcza. Teraz upieczesz ją z jajek i serka z Twojej Zagrody.",
  magnes:
    "Sówko! Te muffinki przyciągają wszystkich do stołu jak magnes. To nasz rodzinny przepis — tylko dla przyjaciół!",
  turbo: "Sówko! Piszę w biegu: rodzinny Turbo-koktajl! Mleko od Twojej krówki, truskawki, miód — i zmykam!",
  podwajaczka:
    "Sówko! Podwójne pozdrowienia ode mnie i od siostry — i nasz rodzinny Podwójny omlet. My zawsze robimy dwa!",
});

export const FRIEND_LETTERS = Object.freeze({
  ...Object.fromEntries(
    Object.entries(BASE_LETTERS).map(([id, base]) => [
      id,
      Object.freeze({ ...base, 8: EIGHT_LETTERS[id], ...(TEN_LETTERS[id] ? { 10: TEN_LETTERS[id] } : {}) }),
    ]),
  ),
  ...VISITOR_LETTERS,
});
