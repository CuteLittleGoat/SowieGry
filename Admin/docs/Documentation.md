# Sowi Bank — panel admina (dokumentacja kodu)

Panel admina udawanej waluty premium **Wypluffki** (Analiza 7b, rozdz. 8 — etap W2). Osobna strona `Admin/`
(adres `https://cutelittlegoat.github.io/SowieGry/Admin/`), niepodlinkowana z gier. Dane wyłącznie przez
`SowieCloud.bank` i (od W10) `SowieCloud.backup` (`shared/sowie-cloud.js`), katalog i pakiety z `shared/meta/wypluffki.js`. Opis portfela, operacji
i reguł Firestore: `docs/Documentation.md`, rozdziały „Sowi Bank — `SowieCloud.bank`” i „`wypluffki.js`”.

## Pliki

| Plik                   | Zawartość                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| `Admin/index.html`     | strona: ekran hasła admina i panel (sekcje z atrybutami `data-admin-*`), skrypty, `noindex` |
| `Admin/admin.js`       | moduł ES — logika panelu (niżej)                                                            |
| `Admin/admin.css`      | wygląd (telefon w pionie najpierw)                                                          |
| `Admin/package.json`   | `{ "type": "module" }` — `node --check` traktuje `admin.js` jako moduł                      |
| `Admin/docs/README.md` | instrukcja dla admina po polsku                                                             |

## `index.html`

- `<html lang="pl">`, `viewport` z `viewport-fit=cover`, `<meta name="robots" content="noindex, nofollow">`,
  `theme-color` `#3b2f4a`, ikona `../assets/icons/icon.svg`, tytuł „Sowi Bank” (z liczbą czekających próśb: „(2) Sowi
  Bank”).
- Style: `../shared/world/tokens.css` (tokeny kolorów i czcionka Fredoka 500/700) i `admin.css`.
- Skrypty (w tej kolejności): `../config/firebase-config.js`, `../shared/sowie-platform.js`, `../shared/sowie-cloud.js`
  (zwykłe skrypty), `admin.js` (moduł). **Bez** `password-gate.js` — panel nie pyta o hasło gracza.
- `section.admin-gate[data-admin-gate]` (na start ukryta): pusty `div.admin-gate-hero[data-admin-hero]`
  (`aria-hidden`; od 6.12 I5 rysunki wstawia `admin.js`, do I5 emoji sowy, worka pieniędzy i kozy), nagłówek „Sowi
  Bank”, formularz `[data-admin-login]` z polem `#adminPassword` („Hasło admina”, `type=password`, bez autouzupełniania
  i poprawiania), pustym przyciskiem „oka” `[data-admin-eye]` (`aria-label` „Pokaż hasło”, `aria-pressed`; rysunek
  z `admin.js`), komunikatem błędu `[data-admin-login-error]` („To nie to hasło” i pusty `span[data-admin-goat]`
  z `aria-hidden` na kózkę, `role=alert`) i „Wejdź”.
- `div.admin-panel[data-admin-panel]` (na start ukryty):
  - nagłówek „Sowi Bank _panel admina_”, stan połączenia `[data-admin-status]` (`role=status`), „Wyloguj”
    (`data-action="logout"`);
  - komunikat `[data-admin-message]` (`data-kind="ok" | "error"`), okno potwierdzenia `[data-admin-confirm]`;
  - `[data-admin-unknown]` — „Wczytuję portfel…” (tekst `[data-admin-unknown-text]`);
  - `[data-admin-create]` — „Portfel gracza jeszcze nie istnieje”: `[data-create-gift]` (domyślnie 500),
    `[data-create-note]` („Witamy w Sowim Banku!”), „Załóż portfel gracza” (`data-action="create"`);
  - `[data-admin-wallet]` — karty: saldo (`[data-admin-saldo]`, `[data-admin-stats]` — doładowano, wydano, VIP, a od 2026-12-01 niepuste zapasy zakupów wielokrotnych: „· Zapasy — Ruchy w trybie bez końca (Sowie Trójki): 15” — `stockLabel` z `shared/meta/wypluffki.js`),
    „Hu-hu w kolejce” (`[data-admin-pending]`, „Odśwież”, lista `[data-admin-queue]`, notka „Pokazuję prośby z ostatnich
    30 dni.” `.admin-hint`, rozwijane „Załatwione (ostatnie 30 dni)” `[data-admin-done]` z licznikiem
    `[data-admin-done-count]`), „Doładuj ręcznie” (przyciski `[data-amount]` +50 / +100 / +500 / +1000, `[data-manual-amount]`,
    `[data-manual-note]`, „Doładuj” `topup`, „Odejmij (korekta)” `correct`), „Ostatnie zakupy gracza”
    — od 2026-11-30 zwijana karta (`<details class="admin-details is-card" data-admin-bought-box>`, domyślnie zwinięta,
    nagłówek `summary#adminBoughtTitle` „Ostatnie zakupy gracza (30 dni)” z licznikiem `[data-admin-bought-count]`, lista
    `[data-admin-bought]`), „Ogłoszenie i promocja” (`[data-announce-text]`, `[data-announce-percent]`,
    `[data-announce-until]` typu `date`, „Zapisz ogłoszenie i promocję” `announce` i obok „Reset” `announce-reset`),
    „Historia (ostatnie 30 dni)” (`[data-admin-history]`);
  - od W10 (2026-12-20) — poza `[data-admin-wallet]`, więc widoczna także bez portfela — karta „Kopia zapasowa”
    `section[data-admin-backup]` (`aria-labelledby="adminBackupTitle"`): opis „Wszystkie dane SowieGry w jednym pliku:
    profil, gry z historią i portfel Wypluffków.”, przyciski „Pobierz kopię zapasową” (`data-action="backup"`)
    i „Przywróć z pliku” (`restore-pick`, `.is-secondary`), ukryte pole pliku `input[type=file][data-backup-file]`
    (`accept=".json,application/json"`, `aria-label` „Plik kopii zapasowej SowieGry”), okienko
    `div.admin-backup[data-backup-info]` (`role=status`, `aria-live=polite`, na start ukryte) i notka `.admin-hint`
    „Przywracanie najlepiej robić, gdy gra na telefonie gracza jest zamknięta.”;
  - stopka „Wypluffki nie są prawdziwe. Koza nie ucierpiała.”

## `admin.js`

- Importuje `PACKAGES`, `itemById`, `packageById`, `stockLabel`, `vipLevel` z `../shared/meta/wypluffki.js`, (od W10) `levelInfo`
  z `../shared/meta/academy.js` (poziom Akademii w opisie kopii) i (od 6.12 I5) `WYPLUFFKA_SVG`
  z `../shared/dziupla/art.js` (puchata Wypluffka) oraz `worldIcon` z `../shared/ui/world-icons.js`; korzysta
  z `window.SowieCloud` i `SowieCloud.bank`. Bez SowieCloud — napis „Brak SowieCloud — panel nie może działać.”
- Stałe: `UNKNOWN_HINT_MS = 8000` (po tylu ms bez odczytu portfela — podpowiedź o publikacji reguł z pliku
  `firestore.rules` i o internecie), `REFRESH_MS = 30 000` (odświeżanie kolejki i historii, gdy karta jest widoczna);
  od 2026-11-30 (uwagi właściciela): `RECENT_DAYS = 30`, `RECENT_MS`, `FETCH_LIMIT = 200` (tyle najnowszych próśb
  i wpisów historii czyta panel) i `isRecent(at, now)` (eksport) — wpis z ostatnich 30 dni albo bez czasu (świeży
  zapis, czas serwera jeszcze nie wrócił).
- Formatowanie: `Intl.NumberFormat("pl-PL")` (liczby całkowite ≥ 0), `signed` (`+500`, `−50` ze znakiem minus U+2212),
  `formatTime` (`toLocaleString("pl-PL", dzień, miesiąc, godzina, minuta)`, brak czasu — „—”), `escapeHtml`.
- `REASONS` (eksport) — komunikaty powodów z `SowieCloud.bank`: `offline`, `laczenie`, `admin`, `brak-portfela`,
  `istnieje`, `zalatwione` („Ta prośba jest już załatwiona — to może stary zrzut ekranu?”), `brak-prosby`, `saldo`,
  `kwota`, `kod`, `brak`, `promocja`, `unknown`, `blad`; od W10 także `kopia` („Plik kopii odrzucony:” — dalej lista
  problemów pliku), `kopia-przed` („Nie udało się zapisać kopii obecnego stanu — niczego nie zmieniłem.”), `reguly`
  („Baza odmówiła dostępu — sprawdź reguły Firestore.”) i `przerwane` („Przywracanie przerwane (brak sieci?) — część
  danych już zmieniona. Spróbuj jeszcze raz.” — dalej „Zapisano N z M zmian.”). `reasonText(result)` składa komunikat
  z powodu, listy `problems` i postępu przerwanego przywracania. Etykiety rodzajów historii (`KINDS_LABEL`), stanów próśb
  (`STATUS_LABEL`: „czeka”, „zatwierdzone”, „odrzucone” — od 6.12 I5 same słowa, wcześniej z emoji klepsydry, ptaszka
  i krzyżyka) i połączenia (`STATUS_TEXT`). `statusBadge(status)` →
  `<span class="admin-status" data-status="…">słowo</span>` (nieznany stan — sam identyfikator); lista „Załatwione”:
  „kod · pakiet · plakietka stanu” i przy zatwierdzonej „+kwota przyznana”, dalej notka w „…”.
- **Start:** `bank.isAdmin()` i `cloud.isUnlocked()` → panel (telefon wylogowany w menu gry — znowu ekran hasła admina,
  bo połączenie czekałoby na odblokowanie), inaczej ekran hasła (`showGate`): wstawia rysunki — w `[data-admin-hero]`
  `worldIcon("sowka")`, `WYPLUFFKA_SVG` i `worldIcon("kozka")`, w `[data-admin-goat]`
  `worldIcon("kozka", { inline: true })`, w „oko” `worldIcon("oko")`; „oko” przełącza typ pola, `aria-pressed`, nazwę
  („Pokaż hasło” / „Ukryj hasło”) i rysunek (hasło widoczne — `oko-zamkniete`, ukryte — `oko`; jak na ekranie „Hasło
  sowy”); „Wejdź” → `bank.unlockAdmin(haslo)` — `true` → panel, `false` → błąd i zaznaczenie pola.
- **`showPanel()`** (raz): delegacja kliknięć na `document` (`[data-amount]` wpisuje kwotę do pola ręcznego,
  `[data-action]` → funkcja z `actions`), `cloud.onStatus(renderStatus)`, po `cloud.ready` — `bank.onWallet(…)` (stan,
  `renderWallet`, `refreshLists`), podpowiedź po `UNKNOWN_HINT_MS`, odświeżanie co `REFRESH_MS` i po powrocie karty
  (`visibilitychange`).
- `renderWallet()` — widoczność sekcji (nieznany / brak portfela / portfel), saldo, statystyki z poziomem VIP (od 2026-11-29 sam tekst, np. „VIP: Śledź” — poziomy nie mają już emoji, rysunki są w grze: `shared/dziupla/art.js`)
  (`vipLevel(wydano)`), zakupy z ostatnich 30 dni od najnowszych (`itemById(id).label`, cena, czas, „Zwrot”; licznik w nagłówku; pusto —
  „W ostatnich 30 dniach gracz nic nie kupił.”), pola ogłoszenia i promocji
  wypełniane raz (data końca promocji − 1 ms jako `RRRR-MM-DD`).
- `refreshLists()` — `bank.requests(FETCH_LIMIT)` i `bank.history(FETCH_LIMIT)`; `renderRequests()` (tylko prośby
  z ostatnich 30 dni: czekające z przyciskami „Zatwierdź <kwota>”, „Inna kwota”, „Odrzuć”, liczba w znaczku i tytule
  karty; załatwione z kwotą przyznaną i notką, ich liczba w `[data-admin-done-count]`), `renderHistory()` (wpisy
  z ostatnich 30 dni: czas, zmiana, rodzaj, kod albo nazwa rzeczy przy zakupie i zwrocie, notka, saldo po; pusto —
  „W ostatnich 30 dniach nic się nie działo.”).
- **Potwierdzenie** `askConfirm({ text, confirmLabel, amount, note, danger, run })` — okno z opcjonalnymi polami kwoty
  (`[data-confirm-amount]`) i notki (`[data-confirm-note]`); „Tak…” (`confirm-yes`) → `runConfirm()`: przyciski
  wyłączone, `run({ amount, note })` → `{ result, success }`, komunikat sukcesu albo powodu, odświeżenie list;
  „Anuluj” zamyka.
- **Akcje** (`actions`): `logout` (`bank.lockAdmin()`, przeładowanie), `refresh`, `create` (`bank.create({ prezent,
notka })`), `topup` i `correct` (potwierdzenie z kwotą z pola ręcznego i notką → `bank.topUp` / `bank.correct`),
  `approve` (prośba z listy: `bank.topUp({ kwota: prośba.kwota, notka, kod, bonus: pakiet.bonus })` — np. Czapeczka
  Nowicjusza z Pakietu Startowego), `approve-other` (to samo z własną kwotą), `reject` (`bank.reject` z notką „Koza się
  nie przestraszyła.”), `refund` (`bank.refund({ id, notka })`), `announce` (`bank.announce` — promocja do końca
  wybranego dnia w czasie telefonu admina: północ następnego dnia), `announce-reset` (od 2026-11-30: potwierdzenie
  „Usunąć ogłoszenie i promocję z Sowiego Butiku?” → `bank.announce({ ogloszenie: "", promocja: null })`, pola
  wyczyszczone, „Usunięto ogłoszenie i promocję.”).
- **Kopia zapasowa (W10, 2026-12-20)** — wszystko przez `cloud.backup` (`docs/Documentation.md`, rozdział „Kopia
  zapasowa i przywracanie — `SowieCloud.backup`”); stan `state.backup` (pobrana kopia czekająca na „Zapisz plik”)
  i `state.restore` (`{ backup, utworzono }` — sprawdzony plik czekający na przywrócenie). Pomocniki: `plural(n, one,
few, many)` (1 dokument, 2–4 dokumenty, 5 dokumentów, 12–14 dokumentów), `documentsText(n)`, `backupDate(iso)`
  (`toLocaleString("pl-PL")`: dzień, miesiąc, rok, godzina, minuta; zły czas — „nieznanej daty”),
  `backupFileName(prefix, ms)` → `prefix-RRRR-MM-DD-GG-MM.json` (czas telefonu admina), `saveFile(backup, name)`
  (`Blob` z `JSON.stringify(backup, null, 2)` i znakiem nowej linii, `a[download]` kliknięty i usunięty, adres
  zwalniany po 30 s), `gameNames(ids)` (nazwy z `SowiePlatform.GAME_REGISTRY`, nieznane — identyfikator),
  `describe(opis)` → „8 dokumentów — gry: Sowia Ucieczka, 2 w historii gier; saldo 750 Wypluffków; Akademia: poziom
  7” (bez gier — bez części „gry”, bez historii — bez części o historii, bez portfela — „bez portfela Wypluffków”),
  `backupBox(html)` (treść okienka `[data-backup-info]`; pusty tekst — ukrycie; przewinięcie do okienka).
  - `backup` — „Czytam wszystkie dane SowieGry…”, `cloud.backup.download()`; błąd → komunikat powodu; inaczej okienko
    „Kopia z <data>”, `[data-backup-summary]` z `describe(opis)` i przyciski „Zapisz plik” (`backup-save`)
    i „Anuluj” (`backup-cancel`).
  - `backup-save` — plik `sowiegry-kopia-<czas kopii>.json`, okienko znika, komunikat „Pobrano kopię zapasową:
    <nazwa> (N dokumentów).”; `backup-cancel` — czyści oba stany i okienko; `restore-pick` — klika ukryte pole pliku.
  - Wybrany plik (`change` na `[data-backup-file]`; pole od razu czyszczone, więc ten sam plik można wybrać drugi raz)
    → `readBackupFile(file)`: `JSON.parse` — błąd → „To nie jest plik kopii SowieGry — nie da się go odczytać.”;
    „Sprawdzam plik kopii…”, `cloud.backup.preview(backup)` — zły plik → „Plik kopii odrzucony: <problemy>”; dobry →
    okienko „Plik: kopia z <data>” z listą: `[data-backup-copy]` „W kopii: …”, `[data-backup-now]` „Teraz w bazie: …”,
    `[data-backup-plan]` „Po przywróceniu: N dokumentów do zapisania, X do usunięcia, Y bez zmian” i (gdy są) „Zostają
    bez zmian (kopia ich nie ma, a nie można ich usunąć): …”, przyciski „Przywróć tę kopię” (`restore-run`,
    `.is-danger`) i „Anuluj”.
  - `restore-run` — `askConfirm` z tekstem „Przywrócić? Obecne dane zostaną zastąpione. Najpierw pobiorę plik
    z kopią obecnego stanu.”, przycisk „Tak, przywróć” (`danger`); `run` → `cloud.backup.restore(backup, { przed })`,
    gdzie `przed(kopia)` zapisuje plik `sowiegry-kopia-przed-przywroceniem-<teraz>.json` (zanim cokolwiek się
    zmieni); po sukcesie albo przerwaniu okienko znika; komunikat sukcesu: „Przywrócono kopię z <data>: N
    zapisanych, X usuniętych, Y bez zmian. Baza jest zgodna z kopią 1:1. Kopia sprzed przywrócenia: <nazwa>.”
    (gdy sprawdzenie nie wyszło — „Uwaga: baza nie zgadza się z kopią — spróbuj jeszcze raz.”).
- **Sowie Eventy (2026-12-28, Analiza 15)** — karta `[data-admin-events]` przed kopią zapasową, widoczna także bez portfela.
  Od 2026-12-29 zwijana: `<details class="admin-details is-card" data-events-box>`, domyślnie zwinięta, nagłówek
  `summary#adminEventsTitle` „Sowie Eventy” z zieloną plakietką `[data-events-on]` „włączony” (ukryta, gdy żaden event nie
  trwa), a w środku lista i notka „Naraz trwa jeden event — przed włączeniem drugiego wyłącz pierwszy. Postęp gracza jest z chwili otwarcia panelu.”. Odświeżenie
  listy nie zmienia tego, czy karta jest rozwinięta. `renderEvents()` ustawia plakietkę i wpisuje do `[data-events-list]` wynik `eventyHtml(cloud)` po `cloud.ready` i po każdej zmianie
  (`cloud.eventy.onZmiana`). Akcje `event-wlacz`, `event-wylacz`, `event-powtorz` pochodzą z `akcjeEventow({ cloud,
askConfirm })` i są dołączone do `actions`. Oba eksporty: `SowieEventy/silnik/panel.js` (opis w
  `SowieEventy/docs/Documentation.md`). Plakietka `.admin-status[data-status="wlaczony"]` jest zielona. `.admin-status[hidden]` ma `display: none`, bo plakietka ma własne `display`.
  Od uwagi K23 (2026-12-29) dopóki trwa jeden event, przyciski „Włącz” i „Powtórz od nowa” drugiego są zablokowane
  (`disabled`), a nad nimi jest „Najpierw wyłącz „…”.” (`[data-event-blokada]`). Gdy mimo to zapis zostanie odrzucony (np. drugi
  otwarty panel), komunikat to `REASONS["inny-event"]`: „Naraz może trwać tylko jeden event — najpierw wyłącz ten, który
  trwa.”. Wiersz `[data-event-wiersz]` ma jedną kolumnę (nazwa ze stanem, opis, blokada, przyciski), a jego `.admin-hint` —
  margines 0 i pełne krycie.
- Hak `window.SowiBankPanel` (`state()`, `packages`) — podgląd stanu w testach i diagnostyce.

## `admin.css`

- Zmienne `--admin-tlo` `#fff6e3`, `--admin-karta` `#fff`, `--admin-cien`, `--admin-promien` 18 px; tło strony
  gradient `--niebo-gora` → `--admin-tlo` (260 px), kolor tekstu `--kontur`, czcionka Fredoka 500 16 px / 1,45.
- Kolumna do 640 px z marginesami bezpiecznych obszarów (`env(safe-area-inset-*)`, co najmniej 16 px).
- Karty `.admin-card` (białe, zaokrąglone, cień), saldo 44 px pogrubione w kolorze `--sowa-ciemna`.
- Pola i przyciski co najmniej 48 px (małe przyciski 44 px), obramowanie 2 px `--kontur`, zaokrąglenie 14–16 px;
  przyciski: złote (`--zloto`), drugorzędne (`.is-secondary`, kremowe), niebezpieczne (`.is-danger`, różowe);
  szybkie kwoty `.admin-chip` (miętowe, `--monstera-jasna`); fokus — obwódka 3 px `--niebieski`.
- Zwijane listy `.admin-details` (nagłówek `summary` ≥ 44 px, pogrubiony); `.admin-details.is-card` — cała karta
  zwijana, nagłówek 20 px; `.admin-badge.is-quiet` — licznik w kolorze tła; `.admin-hint` — szara notka 14 px.
- Okienko kopii zapasowej `.admin-backup` (W10): margines 12 px u góry, odstęp 12 × 14 px, przerywana ramka 2 px
  `--kontur`, zaokrąglenie 14 px, tło `--admin-tlo`; akapity z odstępem 8 px pod spodem, lista z wcięciem 20 px.
- Okno potwierdzenia `.admin-confirm` przyklejone u góry (`position: sticky`), obramowanie 3 px.
- Rysowane ikonki (6.12 I5; panel nie wczytuje `shared/ui/ui.css`, więc reguły są kopią): `.sowie-world-icon` —
  `inline-block`, 1,25 em, `flex: none`, `vertical-align: -0.28em`; `.is-inline` — 1,1 em, `-0.2em`.
  `.admin-gate-hero` — rząd `flex` wyśrodkowany, odstęp 8 px, rysunki 52 × 52 px, Wypluffka (`.dz-wypluffka`)
  44 × 44 px. „Oko” `.admin-eye` (48 × 48 px, tło `--admin-tlo`) — rysunek 28 × 28 px (`display: block`, wyśrodkowany),
  wciśnięte (`aria-pressed="true"`) — tło `--zloto`.
- Plakietka stanu prośby `.admin-status` (6.12 I5): `inline-block`, odstęp 0 × 8 px, ramka 1,5 px `--kontur`,
  zaokrąglenie 999 px, pogrubiona; tło: „zatwierdzone” `--monstera-jasna`, „odrzucone” `#ffc2d1`, „czeka” `--zloto`,
  inne — `--admin-tlo`.
- Komunikat `.admin-message` zielony, z `data-kind="error"` — różowy. Stan połączenia z kropką (zielona przy
  „połączono”, czerwona bez internetu i przy błędzie).

## PWA i testy

- `sw.js` (od `sowiegry-v16`) pomija adresy z `/Admin/` — panel zawsze z sieci, nigdy z pamięci aplikacji.
- `package.json`: `Admin` w formatowaniu Prettier, `Admin/index.html` w `html-validate`; `eslint.config.js`:
  `Admin/**/*.js` jako moduły ES.
- `tests/e2e/telefon/admin.spec.js` (emulator, profile telefonów, urządzenie bez hasła gracza): od 6.12 I5 trzy rysunki
  nad tytułem, „oko” zmienia rysunek, `aria-pressed` i nazwę („Ukryj hasło”) i wraca; złe hasło „huhu” → „To nie to
  hasło” z jedną ikonką `svg.sowie-world-icon`, „KoziAdmin” → „Portfel gracza jeszcze nie istnieje” → założenie z
  prezentem 500 → prośba z drugiego urządzenia (`bank.requestTopUp`, „Kieszeń Wypluffków”, `HU-7F3K-2Q`) → „Odśwież” →
  znaczek „1” i tytuł „(1) Sowi Bank” → „Zatwierdź 550” → saldo 1050, w „Załatwione” „zatwierdzone +550” (plakietka
  `.admin-status[data-status="zatwierdzone"]`), gracz czyta saldo i notkę „Za piękne hu-hu!” → doładowanie +100 i
  korekta −50 → saldo 1100, 4 wpisy historii, dokumenty w bazie; drugi test: karta zakupów zwinięta (licznik 1 — zakup
  sprzed 31 dni niewidoczny), rozwinięcie, zwrot Złotej skórki (saldo 501 → 1000, „W ostatnich 30 dniach gracz nic nie
  kupił.”), ogłoszenie i promocja 30% (w bazie), „Reset” (ogłoszenie i promocja usunięte w bazie, pola puste), „Wyloguj”
  → ekran hasła; w pierwszym teście także licznik „Załatwione” = 1. Oba bez błędów strony.
- `tests/e2e/telefon/admin-kopia.spec.js` (W10, emulator, profile telefonów): dane gracza wpisane z typami REST
  (meta, profil z XP 1234 — poziom 7, ułamkiem 1200,5 i znacznikami czasu z milisekundami, Sowia Ucieczka z dwoma
  wpisami historii, portfel 750 z wpisem wyciągu i prośbą). Pierwszy test: „Pobierz kopię zapasową” → podsumowanie
  „8 dokumentów — gry: Sowia Ucieczka, 2 w historii gier; saldo 750 Wypluffków; Akademia: poziom 7” → „Zapisz plik”
  (nazwa `sowiegry-kopia-RRRR-MM-DD-GG-MM.json`, format i suma kontrolna, pola każdego dokumentu 1:1 z bazą) →
  gracz gra dalej (XP 3000, zmieniony wpis historii, usunięty i nowy wpis, Sowie Tory, saldo 450, nowa prośba) →
  podgląd „4 dokumenty do zapisania, 3 do usunięcia, 4 bez zmian” → „Tak, przywróć” → plik
  `sowiegry-kopia-przed-przywroceniem-…` ze stanem sprzed przywrócenia (10 dokumentów) → „Baza jest zgodna z kopią
  1:1.” → wszystkie dokumenty w bazie 1:1 jak w pliku (meta bez znacznika), dokumentów spoza kopii nie ma, znacznik
  `przywrocenie.stan = "gotowe"`. Drugi test: plik nie-JSON, obcy JSON, kopia z ręcznie zmienionym saldem (suma
  kontrolna) i kopia z dokumentem spoza SowieGry bez profilu — odrzucone, bez przycisku „Przywróć tę kopię”, baza bez
  zmian; potem gracz z otwartą stroną (XP 3000 w pamięci i w bazie) → przywrócenie → strona gracza sama się
  przeładowuje, czyta XP 1234 z serwera, a jej kolejny zapis nie nadpisuje przywróconych danych. Oba bez błędów
  strony.
