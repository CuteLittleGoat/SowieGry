# Stan prac — event „Krytyczne Hu-hu” (gry fabularne, K40)

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Jest tu też krótki plan, więc event nie ma osobnego pliku z analizą. Poprzednie zadanie,
„Pogotowie Duszkowe” i „Noc Żywych Warzyw”, jest skończone i opublikowane (`git show 8f343f8:Analizy/STAN_PRAC.md`).

- Prośba właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersz K40.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

## Gdzie jesteśmy

| Etap | Co                                                                                   | Stan |
| ---- | ------------------------------------------------------------------------------------ | ---- |
| 1    | Dane eventu i silnik: szukanie w dziewięciu grach, zadanie `sesja` robione w Dziupli | ✅   |
| 2    | Zasady czterech gier (kostki), teksty przygód, stół z rzucaniem kostek               | ✅   |
| 3    | Rysunki, strój, złota k20 do Dziupli z „rzutem dnia”; podgląd dla właściciela        | ✅   |
| 4    | Finał z Kalendarzem                                                                  | ✅   |
| 5    | Testy, dokumentacja, instrukcje, `gotowy: true`, publikacja                          | ✅   |
| 6    | Atlas grafik w osobnym commicie                                                      | ✅   |

**Zadanie skończone i opublikowane 2026-12-31** (`sowiegry-v35`). Event jest wyłączony, dopóki właściciel nie włączy go w
panelu admina.

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Zapis gracza jest najważniejszy: zdobyte nagrody i postęp wcześniejszych eventów muszą zostać.
2. Event trafił na `main` z `gotowy: true` po zielonych pełnych testach. Rules bez zmian.
3. Eventy włącza tylko właściciel w panelu admina, naraz trwa jeden (K23).
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Plan: „Krytyczne Hu-hu” (event `mistrz`)

- **Pomysł:** Mistrzem Gry jest Koza Kamerdyner (uwaga właściciela). Zna wszystkie zasady, a potwory zapowiada jak gości na
  balu. Przed sesją przewietrzyła pokój i przeciąg porwał kostki i podręczniki do gier. Sowiedźmin i Niekciej już siedzą przy
  stole. Trzeba znaleźć rzeczy i naprawdę zagrać. Koza Kamerdyner zostaje jedyną czarno-białą postacią (K32).
- **Styl:** nawiązania do znanych gier fabularnych są czytelne dla kogoś, kto w nie grał, ale nazwy, teksty i rysunki są
  własne, bo strona jest publiczna. Pilnuje tego test.
- **Cztery przygody, każda z własnymi zasadami kostek i gościem przy stole.** Kolejność wybiera gracz:

| Przygoda              | Świat                       | Rzeczy do znalezienia (gra)                  | Zasada                                             | Gość            |
| --------------------- | --------------------------- | -------------------------------------------- | -------------------------------------------------- | --------------- |
| Neurosowa, edycja 1,5 | pustkowia i bunt maszyn     | podręcznik (Ucieczka), trzy k20 (Tory)       | 3k20, potrzebne dwa sukcesy, punkty wprawy         | Sowa Cyberpunk  |
| Wypad 2½              | schron i dawna przyszłość   | podręcznik (Farma), Hu-hu Cola (Fiolki)      | szansa w procentach, C.E.L.U.J., punkty akcji      | Sowa Postapo    |
| Młotek Fantasy        | mroczne średniowiecze       | podręcznik (Ogrody), dwie k10 (Łącz i Hoduj) | k100, cyfry można odwrócić; bohatera losuje tabela | Sowa Czarodziej |
| Młotek 40 000         | jeszcze mroczniejszy kosmos | podręcznik (Chmury), wiadro k6 (Trójki)      | garść k6: trafienie, zranienie, ochrona            | Sowa Duszkołap  |

- **Przygoda:** wybór bohatera (cechy S.O.W.A.: Siła, Odwaga, Wdzięk, Apetyt), trzy sceny, w każdej trzy pomysły do wyboru
  i rzut kostkami palcem. Nieudany rzut też prowadzi dalej, tylko śmieszniej. Dwa „piórka fuksa” pozwalają rzucić jeszcze raz.
  Skończoną przygodę można zagrać ponownie.
- **Złota k20:** po czterech przygodach okazuje się, że wysiaduje ją Sowi Pupil, bo myśli, że to jajko.
- **Finał:** największy potwór gier fabularnych, czyli Kalendarz. Trzeba przekonać całą drużynę do wspólnego terminu.
- **Nagrody na zawsze:** strój „Sowa Mistrz Gry” i „Złota k20” do Dziupli; stuknięta raz dziennie losuje wróżbę („rzut dnia”).

## Znane luki w zapisie

Znane, **nienaprawiane bez zgody właściciela** (wszystkie były wcześniej):

1. **Liczniki (np. zebrane liście) policzone dwa razy.** Gdy strona zniknie między zapisem w bazie a potwierdzeniem, SDK
   Firestore wysyła zapis drugi raz. Rozgrywki są chronione wpisem historii, a sam licznik nie. Nic nie ginie.
2. **Rozgrywka bez sieci na jednym urządzeniu po grze na drugim.** Strona nie ma jak sprawdzić bazy, więc po powrocie sieci
   lista top 10 (i rekord, jeśli tamten był wyższy) może się cofnąć. Historia rozgrywek zostaje.
3. **Dłuższa gra bez sieci.** Zmiany czekające ponad 10 minut mogą doliczyć doświadczenie i piórka dwa razy, na korzyść
   gracza.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa od 40 minut do godziny — przed każdym wypchnięciem kodu na `main`.
