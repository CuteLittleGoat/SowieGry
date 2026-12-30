// SowieCloud — jedyny moduł SowieGry, który rozmawia z Firestore i używa pamięci przeglądarki (localStorage
// i sessionStorage). Klasyczny skrypt ładowany zaraz po shared/sowie-platform.js (rejestr gier, wartości domyślne
// profilu) i przed shared/password-gate.js (ekran hasła) — udostępnia `window.SowieCloud`, z którego korzystają menu,
// Sowia Dziupla, Akademia, Galeria, wszystkie gry i panel admina. Specyfikacja: dawna Analiza 1 (rozdz. 3–7 i 12;
// w historii repozytorium) i docs/Documentation.md („SowieCloud”).
// Dane: kolekcja "sowiegry" (dokumenty "meta" i "profil") oraz podkolekcje "sowiegry_gry" i "sowiegry_historia";
// portfel Wypluffków w "sowiegry_wypluffki/portfel". W Node.js (testy jednostkowe) eksportuje `internals`.
(() => {
  "use strict";

  const SDK_VERSION = "12.19.0";
  const SDK_URL = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`;
  const APP_NAME = "sowiegry";
  const HASLO_GRACZA = "huhu";
  const SCHEMA_VERSION = 1;
  const DEVICE_KEY = "sowiegry:urzadzenie";
  const MODE_KEY = "sowiegry:tryb-chmury";
  // Wersja demo (E10) — znacznik tej karty w sessionStorage (nigdy w localStorage).
  const DEMO_KEY = "sowiegry:demo";
  // Gry z zapisem w bazie = lista w regułach Firestore (`sowiegry_gry/{gra}`). Nową grę dopisujemy dopiero po publikacji
  // reguł przez właściciela (bramka zapisu): `trojki` — M5 (2026-11-23), `farma` — F9b (reguły opublikowane 2026-12-02).
  const GAME_IDS = Object.freeze(["runner", "jumper", "sowa3", "ogrody", "szklarnia", "trojki", "farma", "fiolki", "pupil"]);
  const EMULATOR = Object.freeze({ host: "127.0.0.1", port: 8080, projectId: "demo-sowiegry" });

  const PATHS = Object.freeze({
    meta: "sowiegry/meta",
    profile: "sowiegry/profil",
    game: (gameId) => `sowiegry/profil/sowiegry_gry/${gameId}`,
    history: (gameId) => `sowiegry/profil/sowiegry_gry/${gameId}/sowiegry_historia`,
    // Wypluffki (Analiza 7b, rozdz. 12): portfel gracza, prośby o doładowanie i wyciąg z konta.
    wallet: "sowiegry_wypluffki/portfel",
    walletRequests: "sowiegry_wypluffki/portfel/wypluffki_prosby",
    walletRequest: (kod) => `sowiegry_wypluffki/portfel/wypluffki_prosby/${kod}`,
    walletHistory: "sowiegry_wypluffki/portfel/wypluffki_historia",
  });

  // Sowi Bank (Analiza 7b): hasło panelu admina zaszyte w kodzie, jak hasło gracza (decyzja właściciela 2026-11-24 —
  // jeden gracz i jeden admin, bez zaawansowanych zabezpieczeń). Porównanie po trim i małych literach.
  const HASLO_ADMINA = "koziadmin";
  const WALLET_VERSION = 1;
  // maxZapas — najwięcej sztuk jednego zapasu (zakupy wielokrotne, np. ruchy w Sowich Trójkach — od 2026-12-01).
  const BANK_LIMITS = Object.freeze({
    maxSaldo: 10_000_000,
    maxKwota: 100_000,
    maxNotka: 120,
    maxPromo: 90,
    maxZapas: 100_000,
  });
  // Kod prośby o doładowanie: HU-XXXX-XX bez znaków łatwych do pomylenia (0/O, 1/I) — ten sam wzór co w regułach.
  const WALLET_CODE = /^HU-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{2}$/;
  // Identyfikator rzeczy w dzienniku zakupów: „rodzaj:nazwa” (np. „skorka:zlota”).
  const WALLET_ITEM = /^[a-z0-9]+:[a-z0-9-]+$/;

  // Opóźnienia zapisów (Analiza 1, rozdział 6).
  const DELAYS = Object.freeze({
    profile: 30_000,
    settings: 1_000,
    game: 1_000,
    idle: 30_000,
    idleImportant: 2_000,
  });

  // Kopia zapasowa (W10): format pliku (ten sam co w scripts/kopia-firestore.mjs), wielkość paczki zapisu przy
  // przywracaniu, pole znacznika przywrócenia w sowiegry/meta i czas czekania na meta z serwera przed pierwszym zapisem
  // strony (nowy znacznik — strona nic nie zapisuje i wczytuje dane od nowa).
  const BACKUP_FORMAT = "sowiegry-kopia-firestore";
  const BACKUP_VERSION = 1;
  const BACKUP_BATCH = 200;
  const RESTORE_FIELD = "przywrocenie";
  const RESTORE_WAIT_MS = 5000;
  // Znacznik „przywracanie trwa” starszy niż tyle uznajemy za porzucony (panel stracił sieć) — strony znów zapisują.
  const RESTORE_HOLD_MS = 10 * 60_000;

  // Poczekalnia zapisów (2026-12-29): zmiany, których strona nie zdążyła wysłać przed wyjściem, czekają w localStorage
  // telefonu i wysyła je następna strona. OUTBOX_WAIT_MS — najdłużej tyle czekamy na świeże dokumenty z serwera;
  // OUTBOX_FRESH_MS — starszych wpisów nie wysyłamy bez porównania z serwerem (mógł grać inny telefon).
  // WRITE_FIELD — pole profilu z numerem ostatniej paczki z każdego urządzenia: po nim widać, że paczka już doszła.
  const OUTBOX_KEY = "sowiegry:niewyslane";
  const OUTBOX_WAIT_MS = 8000;
  const OUTBOX_FRESH_MS = 10 * 60_000;
  // Najdłużej tyle start strony czeka na serwer, gdy poprzednia strona wyszła przed potwierdzeniem rozgrywki.
  const CONFIRM_WAIT_MS = 3000;
  // Serwer nie odpowiada na pytanie o niepotwierdzoną rozgrywkę — następna próba po tylu milisekundach.
  const CONFIRM_RETRY_MS = 5000;
  // Szkice (2026-12-30): niewysłane zmiany otwartej strony, zapisywane w localStorage od razu po zmianie, najwyżej raz
  // na DRAFT_GAP_MS (liczniki — w wolnej chwili). Przeglądarka może zamknąć kartę bez uprzedzenia — wtedy szkic
  // przejmuje następna strona.
  // PAGE_LOCK — początek nazwy blokady (Web Locks), którą strona trzyma, dopóki żyje; DRAFT_WAIT_MS — limit czekania
  // na odpowiedź przeglądarki o blokadach.
  const DRAFT_KEY = "sowiegry:szkice";
  const DRAFT_GAP_MS = 1000;
  const DRAFT_WAIT_MS = 1000;
  const PAGE_LOCK = "sowiegry:strona:";
  // Granie na zmianę na dwóch urządzeniach (2026-12-30): po starcie i po powrocie do karty strona sprawdza na serwerze
  // profil i dokumenty gier zręcznościowych (top 10). Jej zapisy czekają na odpowiedź najwyżej FRESH_WAIT_MS; ponowne
  // sprawdzenie nie wcześniej niż po FRESH_GAP_MS.
  const FRESH_WAIT_MS = 8000;
  const FRESH_GAP_MS = 10_000;
  const WRITE_FIELD = "zapisy";
  // Błędy, po których ten sam zapis nigdy nie przejdzie (np. reguły Firestore) — takiej paczki nie ponawiamy.
  const REFUSED = Object.freeze([
    "permission-denied",
    "invalid-argument",
    "not-found",
    "already-exists",
    "out-of-range",
  ]);

  const TOP_LIMIT = 10;
  const HISTORY_LIMIT = 50;
  const HISTORY_TRIM_AT = 60;
  const DAILY_DAYS = 30;
  const AWARD_DAYS = 30;

  // Liczniki profilu: zapisywane wyłącznie przez increment(), więc sumują się poprawnie z kilku urządzeń.
  const PROFILE_COUNTERS = Object.freeze([
    "stats.leaves",
    "stats.nearMisses",
    "stats.extraLives",
    "stats.finishes",
    ...GAME_IDS.map((gameId) => `records.${gameId}.runs`),
  ]);

  // Ścieżka w bazie należy do gry spoza GAME_IDS? (bramka zapisu — Analiza 5, rozdz. 13.1a)
  const GAME_PATH = /^sowiegry\/profil\/sowiegry_gry\/([^/]+)/;
  // true dla ścieżek spoza dokumentów gier i dla gier z listy GAME_IDS.
  function allowedGamePath(path) {
    const match = GAME_PATH.exec(String(path || ""));
    return !match || GAME_IDS.includes(match[1]);
  }
  const GAME_COUNTERS = Object.freeze(["historyCount"]);

  // Znaczniki operacji specjalnych; backend zamienia je na increment() / serverTimestamp() / deleteField().
  const OP = "__sowieOp";
  const increment = (n) => ({ [OP]: "increment", n: Number(n) || 0 });
  const serverTime = () => ({ [OP]: "serverTime" });
  const deleteValue = () => ({ [OP]: "delete" });
  const isOp = (value) => Boolean(value && typeof value === "object" && OP in value);

  // ---------------------------------------------------------------------------
  // Funkcje pomocnicze (czyste, testowane jednostkowo)
  // ---------------------------------------------------------------------------

  // Głęboka kopia przez JSON (stan zapisu to zwykły JSON); undefined zostaje undefined.
  function clone(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  }

  // Zwykły obiekt (nie tablica, nie null i nie znacznik operacji specjalnej).
  function isPlainObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value) && !isOp(value);
  }

  // Porównanie liści w diff(): liczby (także NaN), teksty, a tablice po treści.
  function sameValue(a, b) {
    if (a === b) return true;
    if (typeof a === "number" && typeof b === "number") return Number.isNaN(a) && Number.isNaN(b);
    if (Array.isArray(a) && Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b);
    return false;
  }

  // Hasła porównujemy bez spacji na brzegach i bez rozróżniania wielkości liter.
  function normalizePassword(value) {
    return String(value ?? "")
      .trim()
      .toLowerCase();
  }

  // Hasło gracza („huhu”) — bramka hasła na tym urządzeniu.
  function checkPassword(value) {
    return normalizePassword(value) === HASLO_GRACZA;
  }

  // Hasło panelu admina (Sowi Bank).
  function checkAdminPassword(value) {
    return normalizePassword(value) === HASLO_ADMINA;
  }

  // Klucz dnia RRRR-MM-DD w UTC (rekordy dnia, nagrody dzienne Akademii).
  function dayKey(ms = Date.now()) {
    return new Date(ms).toISOString().slice(0, 10);
  }

  // Odczyt wartości spod ścieżki (tablica kluczy); brak po drodze → undefined.
  function getPath(target, path) {
    let node = target;
    for (const key of path) {
      if (!node || typeof node !== "object") return undefined;
      node = node[key];
    }
    return node;
  }

  // Zapis wartości pod ścieżką; brakujące obiekty po drodze są tworzone.
  function setPath(target, path, value) {
    let node = target;
    path.slice(0, -1).forEach((key) => {
      if (!isPlainObject(node[key])) node[key] = {};
      node = node[key];
    });
    node[path[path.length - 1]] = value;
    return target;
  }

  // Różnica dwóch stanów jako zagnieżdżony obiekt do zapisu z { merge: true }.
  // Zmienione liście — nowa wartość, usunięte klucze — znacznik delete, tablice — w całości.
  // Ścieżki liczników są pomijane (zapisywane osobno przez increment()).
  function diff(before, after, isCounter = () => false, prefix = []) {
    const patch = {};
    let changed = false;
    const base = isPlainObject(before) ? before : {};
    const next = isPlainObject(after) ? after : {};
    for (const key of new Set([...Object.keys(base), ...Object.keys(next)])) {
      const path = [...prefix, key];
      if (isCounter(path.join("."))) continue;
      const hasNext = Object.prototype.hasOwnProperty.call(next, key) && next[key] !== undefined;
      const hasBase = Object.prototype.hasOwnProperty.call(base, key) && base[key] !== undefined;
      if (!hasNext) {
        if (hasBase) {
          patch[key] = deleteValue();
          changed = true;
        }
        continue;
      }
      const value = next[key];
      if (isPlainObject(value) && (!hasBase || isPlainObject(base[key]))) {
        const nested = diff(hasBase ? base[key] : {}, value, isCounter, path);
        if (nested) {
          patch[key] = nested;
          changed = true;
        }
        continue;
      }
      if (!hasBase || !sameValue(base[key], value)) {
        patch[key] = clone(value);
        changed = true;
      }
    }
    return changed ? patch : null;
  }

  // Zastosowanie zapisu { merge: true } ze znacznikami (MemoryBackend i testy).
  function applyPatch(target, patch, nowMs = Date.now()) {
    const result = isPlainObject(target) ? target : {};
    for (const [key, value] of Object.entries(patch || {})) {
      if (isOp(value)) {
        if (value[OP] === "delete") delete result[key];
        else if (value[OP] === "increment") result[key] = (Number(result[key]) || 0) + value.n;
        else if (value[OP] === "serverTime") result[key] = nowMs;
      } else if (isPlainObject(value)) {
        result[key] = applyPatch(isPlainObject(result[key]) ? result[key] : {}, value, nowMs);
      } else {
        result[key] = clone(value);
      }
    }
    return result;
  }

  // --- poczekalnia zapisów (czyste funkcje) ---------------------------------------
  // Pola stanu gry idle: idą razem albo wcale (jeden zapis gry, numer `rev`).
  const IDLE_FIELDS = Object.freeze(["state", "rev", "deviceId", "clientSavedAt", "saveVersion", "savedAt", "summary"]);

  // Dawne wartości liści, które zmienia `patch` (z `base` — stanu, od którego liczono różnicę). Po nich widać później,
  // czy ktoś inny zmienił to samo pole.
  function valuesBefore(base, patch) {
    const result = {};
    for (const [key, value] of Object.entries(patch)) {
      const old = isPlainObject(base) ? base[key] : undefined;
      if (old === undefined || (isOp(value) && value[OP] !== "delete")) continue;
      result[key] = isPlainObject(value) && isPlainObject(old) ? valuesBefore(old, value) : clone(old);
    }
    return result;
  }

  // Ta sama treść bez względu na kolejność pól (serwer oddaje pola obiektów we własnej kolejności).
  function sameContent(a, b) {
    return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  }

  // To samo pole zmienione w poczekalni (`was` → `value`) i w międzyczasie w bazie (`is`): piórka i doświadczenie
  // Akademii się dodają, z rekordów zostaje lepszy, listy top 10 i zdobytych rzeczy się łączą, a w reszcie wygrywa baza
  // (undefined).
  function mergeConflict(path, was, value, is) {
    const numbers = typeof value === "number" && typeof is === "number";
    if (numbers && /^academy\.(xp|feathers)$/.test(path)) return Math.max(0, is + value - (Number(was) || 0));
    if (numbers && /(^|\.)best[A-Z]\w*$|^dailyBest\./.test(path)) return Math.max(is, value);
    const lists = Array.isArray(value) && Array.isArray(is);
    if (lists && /\.(unlocked|owned|viewed)$/.test(path)) return [...new Set([...is, ...value])];
    if (lists && /^top10\./.test(path)) {
      const known = new Set(is.map((row) => `${row?.at}:${row?.score}`));
      return value
        .filter((row) => row && !known.has(`${row.at}:${row.score}`))
        .reduce((list, row) => insertTop(list, row).list, is);
    }
    return undefined;
  }

  // Zapis z poczekalni dopasowany do obecnego dokumentu: pola bez zmian od tamtej pory — jak w zapisie, zmienione
  // w międzyczasie — `mergeConflict`. Znaczniki operacji (increment, serverTime) zostają.
  function rebasePatch(patch, before, current, prefix = []) {
    const result = {};
    for (const [key, value] of Object.entries(patch)) {
      const path = [...prefix, key];
      const was = isPlainObject(before) ? before[key] : undefined;
      const is = isPlainObject(current) ? current[key] : undefined;
      if (isOp(value) && value[OP] !== "delete") {
        result[key] = value;
      } else if (isPlainObject(value) && (is === undefined || isPlainObject(is))) {
        const nested = rebasePatch(value, was, is, path);
        if (Object.keys(nested).length) result[key] = nested;
      } else if (sameContent(was, is)) {
        result[key] = value;
      } else {
        const merged = isOp(value) ? undefined : mergeConflict(path.join("."), was, value, is);
        if (merged !== undefined) result[key] = merged;
      }
    }
    return result;
  }

  // Dane operacji `set` z poczekalni dopasowane do dokumentu z bazy. Stan gry idle idzie w całości, gdy w bazie jest ten
  // sam numer zapisu, od którego strona zaczynała; inny numer = nowszy postęp z innego urządzenia, więc stan odpada.
  function rebaseWrite(op, before, current) {
    const rest = { ...op.data };
    const idle = {};
    if ("rev" in rest) {
      const same = (Number(before?.rev) || 0) === (Number(current?.rev) || 0);
      for (const key of IDLE_FIELDS) {
        if (same && key in rest) idle[key] = rest[key];
        delete rest[key];
      }
    }
    return { ...rebasePatch(rest, before, current), ...idle };
  }

  // Wpisy poczekalni, które jeszcze nie doszły do bazy. `marker` — numer ostatniej paczki tego urządzenia z profilu:
  // doszła ta paczka i wszystkie wcześniejsze wysłane z tej samej strony (`strona`; Firestore zapisuje po kolei).
  function undelivered(entries, marker) {
    const index = marker ? entries.findIndex((entry) => entry.id === marker) : -1;
    if (index === -1) return entries;
    const page = entries[index].strona;
    return entries.filter((entry, at) => at > index || (at < index && (!page || entry.strona !== page)));
  }

  // Wpis do localStorage. Bez zapisu profilu nie ma numeru paczki, więc zostają tylko zmiany, które można bez szkody
  // zapisać drugi raz (bez liczników, historii i jej przycinania). Nic nie zostało → null.
  function storableEntry(entry) {
    if (entry.ops.some((op) => op.path === PATHS.profile)) return entry;
    const ops = entry.ops
      .filter((op) => op.type === "set")
      .map((op) => ({
        ...op,
        data: Object.fromEntries(Object.entries(op.data).filter(([, value]) => value?.[OP] !== "increment")),
      }))
      .filter((op) => Object.values(op.data).some((value) => value?.[OP] !== "serverTime"));
    return ops.length ? { ...entry, ops } : null;
  }

  // Klucz rekordów i top 10 w `records.<gra>` i `top10`: sam poziom (np. „arcade”) albo — dla trybu gry z osobnymi
  // rekordami — „<tryb>-<poziom>” (np. „nieskonczony-arcade”). Tryb domyślny („kampania” albo brak) = sam poziom,
  // więc wcześniejsze rekordy zostają tam, gdzie były.
  function recordKey(difficulty = "arcade", mode = null) {
    const level = String(difficulty || "arcade");
    if (!mode || mode === "kampania") return level;
    return `${String(mode)}-${level}`;
  }

  // Wstawia wynik do listy top N (malejąco po score). Zwraca listę i miejsce (1..N) albo null.
  function insertTop(list, entry, limit = TOP_LIMIT) {
    const rows = Array.isArray(list) ? list.slice() : [];
    let index = rows.findIndex((row) => Number(entry.score) > Number(row.score));
    if (index === -1) index = rows.length;
    if (index >= limit) return { list: rows.slice(0, limit), place: null };
    rows.splice(index, 0, entry);
    return { list: rows.slice(0, limit), place: index + 1 };
  }

  // Najstarszy dzień (RRRR-MM-DD), który zostaje przy oknie `days` dni wstecz od `today`.
  function cutoffDay(today, days) {
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - (days - 1));
    return date.toISOString().slice(0, 10);
  }

  // Zostawia wpisy z ostatnich `days` dni (klucze RRRR-MM-DD).
  function trimDaily(map, today, days = DAILY_DAYS) {
    const cutoff = cutoffDay(today, days);
    const result = {};
    for (const [key, value] of Object.entries(map || {})) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(key) && key >= cutoff) result[key] = value;
    }
    return result;
  }

  // Usuwa nagrody dzienne (daily:*, feature:*) starsze niż `days` dni; nagrody trwałe zostają.
  function trimAwards(awards, today, days = AWARD_DAYS) {
    const cutoff = cutoffDay(today, days);
    const result = {};
    for (const [key, value] of Object.entries(awards || {})) {
      if (/^(daily|feature):/.test(key)) {
        const date = key.match(/\d{4}-\d{2}-\d{2}/)?.[0];
        if (date && date < cutoff) continue;
      }
      result[key] = value;
    }
    return result;
  }

  // Znaczniki czasu Firestore (Timestamp) → milisekundy, żeby profil w pamięci był zwykłym JSON-em.
  function normalizeValue(value) {
    if (value && typeof value === "object") {
      if (typeof value.toMillis === "function") return value.toMillis();
      if (Array.isArray(value)) return value.map(normalizeValue);
      const result = {};
      for (const [key, entry] of Object.entries(value)) result[key] = normalizeValue(entry);
      return result;
    }
    return value;
  }

  // Losowy identyfikator urządzenia (np. „d-k3x9qa”) — crypto, a bez niego Math.random.
  function randomId(prefix = "d-") {
    const alphabet = "0123456789abcdefghijklmnopqrstuvwxyz";
    const bytes = new Uint8Array(6);
    if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
    else for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
    return prefix + Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  }

  // Profil nowego gracza: ustawienia, misje i liczniki z SowiePlatform, Kokardka odblokowana, pierwsze zdjęcie Galerii.
  function defaultProfile(platform) {
    return {
      schemaVersion: SCHEMA_VERSION,
      name: "Sowa",
      settings: clone(platform.DEFAULT_SETTINGS),
      cosmetics: { unlocked: ["none", "bow"], selected: "none" },
      missions: clone(platform.DEFAULT_MISSIONS),
      stats: clone(platform.DEFAULT_STATS),
      academy: { xp: 0, feathers: 0, metrics: {}, daily: null, weekly: null, awards: {} },
      gallery: { unlocked: ["owl-01"], viewed: [], favorite: null },
      records: {},
    };
  }

  // Uzupełnia wczytany profil wartościami domyślnymi (profil powstał w starszej wersji albo jest niepełny).
  function normalizeProfile(raw, platform) {
    const base = defaultProfile(platform);
    const input = isPlainObject(raw) ? raw : {};
    const result = { ...base, ...input };
    // Znaczniki czasu serwera nie są częścią stanu w pamięci (zapisuje je tylko serwer).
    delete result.createdAt;
    delete result.updatedAt;
    delete result.lastSeenAt;
    result.schemaVersion = SCHEMA_VERSION;
    result.settings = { ...base.settings, ...(isPlainObject(input.settings) ? input.settings : {}) };
    result.stats = { ...base.stats, ...(isPlainObject(input.stats) ? input.stats : {}) };
    result.missions = {};
    for (const [key, defaults] of Object.entries(base.missions)) {
      result.missions[key] = { ...defaults, ...(isPlainObject(input.missions?.[key]) ? input.missions[key] : {}) };
    }
    const cosmetics = isPlainObject(input.cosmetics) ? input.cosmetics : {};
    const known = Object.keys(platform.COSMETICS || {});
    // Stroje kupione w Sowim Butiku są też w dzienniku zakupów (`shop.purchases`, klucze „outfit:<strój>”). Dziennik
    // zapisuje się po jednym kluczu, więc nie gubi wpisów, a tablica `cosmetics.unlocked` zapisuje się w całości —
    // zapis ze strony ze starszym profilem mógł z niej usunąć zakup (uwaga G3). Suma przywraca takie stroje.
    const purchases = isPlainObject(input.shop?.purchases) ? Object.keys(input.shop.purchases) : [];
    const bought = purchases.filter((key) => key.startsWith("outfit:")).map((key) => key.slice("outfit:".length));
    result.cosmetics = {
      unlocked: Array.from(new Set([...base.cosmetics.unlocked, ...(cosmetics.unlocked || []), ...bought])).filter(
        (key) => !known.length || known.includes(key),
      ),
      selected: "none",
    };
    if (result.cosmetics.unlocked.includes(cosmetics.selected)) result.cosmetics.selected = cosmetics.selected;
    result.academy = { ...base.academy, ...(isPlainObject(input.academy) ? input.academy : {}) };
    result.gallery = { ...base.gallery, ...(isPlainObject(input.gallery) ? input.gallery : {}) };
    result.records = isPlainObject(input.records) ? input.records : {};
    return result;
  }

  // Portfel Wypluffków z bazy → stan w pamięci (Analiza 7b, rozdz. 12.1). Liczby całkowite ≥ 0, dziennik zakupów
  // jako mapa „id → { at, cena }”; nieznane pola (np. z nowszej wersji) zostają — nic nie ginie.
  // `zapasy` (od 2026-12-01): zakupy wielokrotne — mapa „klucz zapasu → liczba sztuk” (np. „trojki:ruchy” → 15);
  // klucze jak identyfikatory rzeczy, liczby całkowite ≥ 0 (Analiza 7b, rozdz. 12.5).
  function normalizeWallet(raw) {
    const input = isPlainObject(raw) ? raw : {};
    // Liczba całkowita ≥ 0 (zła wartość → 0).
    const int = (value) => Math.max(0, Math.floor(Number(value) || 0));
    const kupione = {};
    for (const [id, entry] of Object.entries(isPlainObject(input.kupione) ? input.kupione : {})) {
      kupione[id] = { at: Number(entry?.at) || 0, cena: int(entry?.cena) };
    }
    const zapasy = {};
    for (const [key, value] of Object.entries(isPlainObject(input.zapasy) ? input.zapasy : {})) {
      if (WALLET_ITEM.test(key)) zapasy[key] = Math.min(BANK_LIMITS.maxZapas, int(value));
    }
    const last = isPlainObject(input.ostatnieDoladowanie) ? input.ostatnieDoladowanie : null;
    const promo = isPlainObject(input.promocja) ? input.promocja : null;
    return {
      ...input,
      schemaVersion: Number.isInteger(input.schemaVersion) ? input.schemaVersion : WALLET_VERSION,
      saldo: int(input.saldo),
      doladowano: int(input.doladowano),
      wydano: int(input.wydano),
      kupione,
      zapasy,
      ostatnieDoladowanie: last
        ? {
            kwota: int(last.kwota),
            notka: typeof last.notka === "string" ? last.notka : "",
            kod: typeof last.kod === "string" && last.kod ? last.kod : null,
            at: Number(last.at) || 0,
          }
        : null,
      ogloszenie: typeof input.ogloszenie === "string" ? input.ogloszenie : "",
      promocja:
        promo && int(promo.procent) > 0
          ? { procent: Math.min(BANK_LIMITS.maxPromo, int(promo.procent)), do: Number(promo.do) || 0 }
          : null,
      zmieniono: Number(input.zmieniono) || 0,
    };
  }

  // ---------------------------------------------------------------------------
  // Kopia zapasowa (etap W10, dawna Analiza 7b, rozdz. 8.3): format pliku i czyste funkcje
  // ---------------------------------------------------------------------------
  // Plik kopii ma ten sam format co skrypt `scripts/kopia-firestore.mjs` (kopie z panelu admina i ze skryptu są
  // wymienne): dokumenty w zapisie REST API Firestore (`fields` z typami — `integerValue`, `timestampValue`…), więc
  // wartości wracają 1:1, także znaczniki czasu i różnica liczb całkowitych i ułamkowych.

  // Ścieżki danych SowieGry dopuszczone przez reguły Firestore (inne dokumenty w kopii — plik odrzucony).
  const BACKUP_GAMES = GAME_IDS.join("|");
  const BACKUP_PATHS = Object.freeze([
    /^sowiegry\/(meta|profil)$/,
    new RegExp(`^sowiegry/profil/sowiegry_gry/(${BACKUP_GAMES})$`),
    new RegExp(`^sowiegry/profil/sowiegry_gry/(${BACKUP_GAMES})/sowiegry_historia/[^/]+$`),
    /^sowiegry_wypluffki\/portfel$/,
    /^sowiegry_wypluffki\/portfel\/(wypluffki_prosby|wypluffki_historia)\/[^/]+$/,
  ]);
  // Sterowanie Sowimi Eventami w sowiegry/meta (Analiza 15): `eventy: { aktywny, edycje: { <event>: numer }, od }`.
  const EVENT_ID = /^[a-z][a-z0-9-]{0,30}$/;

  // Pole `eventy` z meta → { aktywny (id albo null), edycje, od } — złe wartości są pomijane.
  function normalizeEvents(raw) {
    const input = isPlainObject(raw) ? raw : {};
    const edycje = {};
    const od = {};
    for (const [id, value] of Object.entries(isPlainObject(input.edycje) ? input.edycje : {})) {
      const edycja = Math.floor(Number(value) || 0);
      if (!EVENT_ID.test(id) || edycja < 1) continue;
      edycje[id] = edycja;
      od[id] = Number(input.od?.[id]) || 0;
    }
    return { aktywny: Object.hasOwn(edycje, input.aktywny) ? input.aktywny : null, edycje, od };
  }

  // Najwyższy numer edycji eventu zapisany w postępie gracza (`profil.eventy.postep.<event>.e<numer>`), 0 — brak.
  function lastEventEdition(profile, id) {
    const editions = profile?.eventy?.postep?.[id];
    const numbers = Object.keys(isPlainObject(editions) ? editions : {}).map((key) => /^e([1-9]\d*)$/.exec(key)?.[1]);
    return Math.max(0, ...numbers.map((value) => Number(value) || 0));
  }

  // Dokumenty, których reguły nie pozwalają kasować — przy przywracaniu zostają, gdy kopia ich nie ma.
  const BACKUP_KEEP = Object.freeze([PATHS.meta, PATHS.profile, PATHS.wallet]);

  // Czy ścieżka należy do danych SowieGry z reguł Firestore.
  function backupAllowedPath(path) {
    return BACKUP_PATHS.some((pattern) => pattern.test(path));
  }

  // Kolejność zapisu: meta, profil, dokumenty gier, historia, portfel i jego wpisy (rodzic przed dziećmi).
  function backupRank(path) {
    if (path === PATHS.meta) return 0;
    if (path === PATHS.profile) return 1;
    if (path.startsWith("sowiegry_wypluffki/")) return path === PATHS.wallet ? 4 : 5;
    return path.includes("historia") ? 3 : 2;
  }

  // Ścieżki w kolejności zapisu, w grupie alfabetycznie.
  function sortBackupPaths(paths) {
    return [...paths].sort((a, b) => backupRank(a) - backupRank(b) || a.localeCompare(b));
  }

  // Wartość z kluczami map w stałej kolejności (suma kontrolna i porównania niezależne od kolejności pól z serwera).
  function canonical(value) {
    if (Array.isArray(value)) return value.map(canonical);
    if (value && typeof value === "object") {
      return Object.fromEntries(
        Object.keys(value)
          .sort()
          .map((key) => [key, canonical(value[key])]),
      );
    }
    return value;
  }

  // Tekst do sumy kontrolnej: pola wszystkich dokumentów (`{ ścieżka: fields }`) w stałej kolejności kluczy.
  function backupDigestText(documents) {
    return JSON.stringify(
      canonical(Object.fromEntries(Object.entries(documents).map(([path, doc]) => [path, doc?.fields]))),
    );
  }

  // Suma SHA-256 (szesnastkowo) — ta sama co w skrypcie (node:crypto), tu przez Web Crypto przeglądarki i Node.js.
  async function backupChecksum(documents) {
    const bytes = new TextEncoder().encode(backupDigestText(documents));
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  // Wartość JS → wartość REST API Firestore (baza w pamięci; liczba całkowita → integerValue, inna → doubleValue).
  function toRestValue(value) {
    if (value === null || value === undefined) return { nullValue: null };
    if (typeof value === "boolean") return { booleanValue: value };
    if (typeof value === "number")
      return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
    if (typeof value === "string") return { stringValue: value };
    if (Array.isArray(value)) return { arrayValue: value.length ? { values: value.map(toRestValue) } : {} };
    return { mapValue: { fields: toRestFields(value) } };
  }

  // Obiekt JS → `fields` dokumentu w zapisie REST.
  function toRestFields(object) {
    const fields = {};
    for (const [key, entry] of Object.entries(object || {})) if (entry !== undefined) fields[key] = toRestValue(entry);
    return fields;
  }

  // Wartość REST → JS (znacznik czasu → milisekundy, jak `normalizeValue` dla SDK).
  function fromRestValue(value) {
    if (!value || typeof value !== "object") return null;
    if ("nullValue" in value) return null;
    if ("booleanValue" in value) return Boolean(value.booleanValue);
    if ("integerValue" in value) return Number(value.integerValue);
    if ("doubleValue" in value) return Number(value.doubleValue);
    if ("timestampValue" in value) return Date.parse(value.timestampValue);
    if ("stringValue" in value) return String(value.stringValue);
    if ("arrayValue" in value) return (value.arrayValue?.values || []).map(fromRestValue);
    if ("mapValue" in value) return fromRestFields(value.mapValue?.fields);
    if ("referenceValue" in value) return String(value.referenceValue);
    if ("geoPointValue" in value) return { ...value.geoPointValue };
    if ("bytesValue" in value) return String(value.bytesValue);
    return null;
  }

  // `fields` dokumentu REST → obiekt JS.
  function fromRestFields(fields) {
    const result = {};
    for (const [key, entry] of Object.entries(fields || {})) result[key] = fromRestValue(entry);
    return result;
  }

  // Liczby kopii (jak `summarize` w skrypcie): dokumenty, meta, profil, gry, historia gier, portfel i jego wpisy.
  function summarizeBackup(documents) {
    const paths = Object.keys(documents || {});
    const history = {};
    for (const path of paths) {
      const match = path.match(/sowiegry_gry\/([^/]+)\/sowiegry_historia\//);
      if (match) history[match[1]] = (history[match[1]] || 0) + 1;
    }
    return {
      dokumenty: paths.length,
      meta: paths.includes(PATHS.meta),
      profil: paths.includes(PATHS.profile),
      gry: paths
        .filter((path) => /^sowiegry\/profil\/sowiegry_gry\/[^/]+$/.test(path))
        .map((path) => path.split("/").pop())
        .sort(),
      historia: history,
      portfel: paths.includes(PATHS.wallet),
      wypluffki: {
        prosby: paths.filter((path) => path.includes("/wypluffki_prosby/")).length,
        historia: paths.filter((path) => path.includes("/wypluffki_historia/")).length,
      },
    };
  }

  // Krótki opis danych dla panelu admina: liczba dokumentów, gry, wpisy historii, saldo Wypluffków (null — bez
  // portfela) i XP Akademii z profilu (poziom liczy panel — shared/meta/academy.js).
  function describeBackup(documents) {
    const counts = summarizeBackup(documents);
    const profile = fromRestFields(documents?.[PATHS.profile]?.fields);
    const wallet = documents?.[PATHS.wallet] ? fromRestFields(documents[PATHS.wallet].fields) : null;
    return {
      dokumenty: counts.dokumenty,
      gry: counts.gry,
      historia: Object.values(counts.historia).reduce((sum, count) => sum + count, 0),
      saldo: wallet ? Math.max(0, Math.floor(Number(wallet.saldo) || 0)) : null,
      xp: Math.max(0, Math.floor(Number(profile.academy?.xp) || 0)),
    };
  }

  // Sprawdzenie pliku kopii przed przywróceniem → lista problemów po polsku (pusta — kopia dobra).
  async function validateBackup(backup) {
    if (!isPlainObject(backup) || backup.format !== BACKUP_FORMAT) return ["To nie jest kopia zapasowa SowieGry."];
    if (backup.wersja !== BACKUP_VERSION) return [`Nieznana wersja kopii: ${String(backup.wersja)}.`];
    const documents = backup.dokumenty;
    if (!isPlainObject(documents) || !Object.keys(documents).length) return ["Kopia nie ma żadnych dokumentów."];
    const problems = [];
    for (const [path, doc] of Object.entries(documents)) {
      if (!backupAllowedPath(path)) problems.push(`Dokument spoza danych SowieGry: ${path}.`);
      else if (!isPlainObject(doc) || !isPlainObject(doc.fields)) problems.push(`Uszkodzony dokument: ${path}.`);
    }
    if (!documents[PATHS.profile]) problems.push("Kopia nie ma profilu gracza (sowiegry/profil).");
    if (!problems.length && (await backupChecksum(documents)) !== backup.suma) {
      problems.push("Suma kontrolna się nie zgadza — plik był zmieniany albo jest uszkodzony.");
    }
    return problems;
  }

  // Pola dokumentu do porównań: bez znacznika przywrócenia w `sowiegry/meta` (dopisuje go każde przywrócenie).
  function comparableFields(path, fields) {
    if (path !== PATHS.meta || !fields) return fields;
    const rest = { ...fields };
    delete rest[RESTORE_FIELD];
    return rest;
  }

  // Te same pola 1:1 (kolejność kluczy bez znaczenia).
  function sameFields(path, a, b) {
    return (
      JSON.stringify(canonical(comparableFields(path, a?.fields || {}))) ===
      JSON.stringify(canonical(comparableFields(path, b?.fields || {})))
    );
  }

  /**
   * Plan przywrócenia: `write` — dokumenty z kopii do zapisania (nowe albo inne niż w bazie), `recreate` — wpisy historii
   * gier, które w bazie są inne (reguły nie pozwalają ich zmieniać — najpierw usunięcie, potem zapis), `same` — bez
   * zmian, `remove` — dokumenty z bazy spoza kopii (do usunięcia), `keep` — spoza kopii, ale reguły nie pozwalają ich
   * usunąć (meta, profil, portfel).
   */
  function planRestore(documents, current) {
    const plan = { write: [], recreate: [], same: [], remove: [], keep: [] };
    for (const path of sortBackupPaths(Object.keys(documents))) {
      if (!current[path]) plan.write.push(path);
      else if (sameFields(path, documents[path], current[path])) plan.same.push(path);
      else if (path.includes("/sowiegry_historia/")) plan.recreate.push(path);
      else plan.write.push(path);
    }
    for (const path of sortBackupPaths(Object.keys(current))) {
      if (documents[path]) continue;
      if (BACKUP_KEEP.includes(path)) plan.keep.push(path);
      else plan.remove.push(path);
    }
    return plan;
  }

  /** Porównanie kopii z bazą po przywróceniu: brakujące i różne dokumenty, dodatkowe w bazie (poza `keep`). */
  function compareBackup(documents, actual) {
    const missing = Object.keys(documents).filter((path) => !actual[path]);
    const different = Object.keys(documents).filter(
      (path) => actual[path] && !sameFields(path, documents[path], actual[path]),
    );
    const extra = Object.keys(actual).filter((path) => !documents[path] && !BACKUP_KEEP.includes(path));
    return { missing, different, extra, same: !missing.length && !different.length && !extra.length };
  }

  // Wszystkie dokumenty SowieGry z bazy (`raw` — dostęp do dokumentów w zapisie REST) → `{ ścieżka: { fields,
  // updateTime } }`. Tylko odczyt; brak dostępu do portfela (reguły sprzed etapu W2, 403) — kopia bez Wypluffków.
  async function readBackupDocuments(raw) {
    const documents = {};
    const add = (doc) => {
      if (doc) documents[doc.path] = { fields: doc.fields || {}, updateTime: doc.updateTime || null };
    };
    add(await raw.get(PATHS.meta));
    add(await raw.get(PATHS.profile));
    const games = await raw.list("sowiegry/profil/sowiegry_gry");
    games.forEach(add);
    // Historia także gier bez dokumentu (gdyby dokument gry zniknął, a wpisy zostały).
    const ids = new Set([...GAME_IDS, ...games.map((doc) => doc.path.split("/").pop())]);
    for (const id of ids) (await raw.list(PATHS.history(id))).forEach(add);
    try {
      add(await raw.get(PATHS.wallet));
      for (const collection of [PATHS.walletRequests, PATHS.walletHistory]) (await raw.list(collection)).forEach(add);
    } catch (error) {
      if (error?.status !== 403) throw error;
    }
    return documents;
  }

  // Kopia: format, wersja, czas, źródło, liczby, suma kontrolna i dokumenty w kolejności zapisu.
  async function buildBackup(documents, { project = "", nowMs = Date.now() } = {}) {
    const sorted = Object.fromEntries(sortBackupPaths(Object.keys(documents)).map((path) => [path, documents[path]]));
    return {
      format: BACKUP_FORMAT,
      wersja: BACKUP_VERSION,
      utworzono: new Date(nowMs).toISOString(),
      zrodlo: { projekt: project, narzedzie: "panel admina" },
      liczby: summarizeBackup(sorted),
      suma: await backupChecksum(sorted),
      dokumenty: sorted,
    };
  }

  // Klient REST API Firestore (kopia zapasowa — wartości 1:1, z pominięciem pamięci telefonu): odczyt dokumentu,
  // lista kolekcji (strony po 300) i zapis zbiorczy. Klucz aplikacji jak w grze — o dostępie decydują reguły bazy.
  function createRestRaw({ projectId, apiKey = "", emulator = null, fetchImpl = globalThis.fetch }) {
    const root = emulator ? `http://${emulator.host}:${emulator.port}` : "https://firestore.googleapis.com";
    const database = `projects/${projectId}/databases/(default)`;
    const base = `${root}/v1/${database}/documents`;
    const encode = (path) => path.split("/").map(encodeURIComponent).join("/");
    const withKey = (url) =>
      apiKey && !emulator ? `${url}${url.includes("?") ? "&" : "?"}key=${encodeURIComponent(apiKey)}` : url;
    const nameOf = (path) => `${database}/documents/${path}`;
    const pathOf = (name) => name.slice(name.indexOf("/documents/") + "/documents/".length);

    // Zapytanie REST: 404 → null, błąd → wyjątek z kodem odpowiedzi (`status`).
    async function call(url, init = {}) {
      const response = await fetchImpl(withKey(url), { ...init, headers: { "Content-Type": "application/json" } });
      if (response.status === 404) return null;
      const text = await response.text();
      if (!response.ok) {
        let detail = text;
        try {
          detail = JSON.parse(text).error?.message || text;
        } catch (_error) {
          // Zwykły tekst odpowiedzi.
        }
        const error = new Error(`Firestore ${response.status}: ${detail}`);
        error.status = response.status;
        throw error;
      }
      return text ? JSON.parse(text) : {};
    }

    // Dokument REST → `{ path, fields, updateTime }`.
    const toDoc = (doc) => ({ path: pathOf(doc.name), fields: doc.fields || {}, updateTime: doc.updateTime || null });

    return {
      projectId,
      async get(path) {
        const doc = await call(`${base}/${encode(path)}`);
        return doc ? toDoc(doc) : null;
      },
      async list(collection) {
        const documents = [];
        let token = "";
        for (let page = 0; page < 1000; page += 1) {
          const query = `pageSize=300${token ? `&pageToken=${encodeURIComponent(token)}` : ""}`;
          const result = await call(`${base}/${encode(collection)}?${query}`);
          documents.push(...(result?.documents || []).map(toDoc));
          token = result?.nextPageToken || "";
          if (!token) break;
        }
        return documents;
      },
      // Zapisy: `put` — cały dokument (bez maski — pola spoza kopii znikają), `merge` — tylko pola z `mask`, `delete`.
      commit(writes) {
        const body = writes.map((write) =>
          write.type === "delete"
            ? { delete: nameOf(write.path) }
            : {
                update: { name: nameOf(write.path), fields: write.fields },
                ...(write.type === "merge" ? { updateMask: { fieldPaths: write.mask } } : {}),
              },
        );
        return call(`${base}:commit`, { method: "POST", body: JSON.stringify({ writes: body }) });
      },
    };
  }

  // ---------------------------------------------------------------------------
  // MemoryBackend: testy (?cloud=memory), awaria CDN, tryb offline bez SDK
  // ---------------------------------------------------------------------------

  // Baza w pamięci strony z tym samym interfejsem co FirestoreBackend (getDoc, commit, query, subscribe, transact).
  class MemoryBackend {
    constructor({ now = () => Date.now() } = {}) {
      this.kind = "memory";
      this.docs = new Map();
      this.listeners = new Map();
      this.commits = [];
      this.sequence = 0;
      this.now = now;
      // Dokumenty w zapisie REST (kopia zapasowa — W10), ta sama umowa co `createRestRaw` dla Firestore.
      this.raw = memoryRaw(this);
    }

    // Odczyt dokumentu (kopia) albo null.
    async getDoc(path) {
      return this.docs.has(path) ? clone(this.docs.get(path)) : null;
    }

    // Zapis paczki operacji set / add / delete i powiadomienie nasłuchów zmienionych dokumentów.
    async commit(ops) {
      this.commits.push(clone(ops));
      const touched = new Set();
      for (const op of ops) {
        if (op.type === "set") {
          this.docs.set(op.path, applyPatch(this.docs.get(op.path) || {}, op.data, this.now()));
          touched.add(op.path);
        } else if (op.type === "add") {
          this.sequence += 1;
          const path = `${op.collection}/m-${String(this.sequence).padStart(6, "0")}`;
          this.docs.set(path, applyPatch({}, op.data, this.now()));
        } else if (op.type === "delete") {
          this.docs.delete(op.path);
          touched.add(op.path);
        }
      }
      for (const path of touched) {
        for (const listener of this.listeners.get(path) || []) {
          listener(clone(this.docs.get(path) ?? null), { fromCache: false, pendingWrites: false });
        }
      }
    }

    // Dokumenty bezpośrednio w kolekcji, posortowane po polu `orderBy`, najwyżej `limit`.
    async query(collection, { orderBy = "at", direction = "desc", limit = 10 } = {}) {
      const prefix = `${collection}/`;
      const rows = [...this.docs.entries()]
        .filter(([path]) => path.startsWith(prefix) && !path.slice(prefix.length).includes("/"))
        .map(([path, data]) => ({ id: path.slice(prefix.length), path, data: clone(data) }));
      rows.sort((a, b) => {
        const delta = (Number(a.data[orderBy]) || 0) - (Number(b.data[orderBy]) || 0) || a.id.localeCompare(b.id);
        return direction === "desc" ? -delta : delta;
      });
      return rows.slice(0, limit);
    }

    // Nasłuch zmian dokumentu; zwraca funkcję odłączenia.
    subscribe(path, listener) {
      if (!this.listeners.has(path)) this.listeners.set(path, new Set());
      this.listeners.get(path).add(listener);
      return () => this.listeners.get(path)?.delete(listener);
    }

    // Transakcja (Sowi Bank): odczyt dokumentów `paths`, `compute(dokumenty)` → { ops, result } i zapis ops.
    // Transakcje idą po kolei (łańcuch obietnic), więc dwie naraz nie przeczytają tego samego salda.
    transact(paths, compute) {
      const run = async () => {
        const docs = await Promise.all(paths.map((path) => this.getDoc(path)));
        const { ops = [], result } = compute(docs);
        if (ops.length) await this.commit(ops);
        return result;
      };
      const task = (this.txChain || Promise.resolve()).then(run, run);
      this.txChain = task.catch(() => {});
      return task;
    }

    // Liczba zapisów dokumentu (do testów limitów).
    writesTo(path) {
      return this.commits.filter((ops) => ops.some((op) => op.type === "set" && op.path === path)).length;
    }
  }

  // Dostęp REST do bazy w pamięci (kopia zapasowa): wartości JS ↔ `fields` z typami; zapis powiadamia nasłuchy.
  function memoryRaw(memory) {
    const toDoc = (path) => ({ path, fields: toRestFields(memory.docs.get(path)), updateTime: null });
    return {
      projectId: "pamiec",
      async get(path) {
        return memory.docs.has(path) ? toDoc(path) : null;
      },
      async list(collection) {
        const prefix = `${collection}/`;
        return [...memory.docs.keys()]
          .filter((path) => path.startsWith(prefix) && !path.slice(prefix.length).includes("/"))
          .sort()
          .map(toDoc);
      },
      async commit(writes) {
        const touched = new Set();
        for (const write of writes) {
          if (write.type === "delete") memory.docs.delete(write.path);
          else if (write.type === "put") memory.docs.set(write.path, fromRestFields(write.fields));
          else {
            const next = { ...(memory.docs.get(write.path) || {}) };
            for (const key of write.mask) {
              if (key in write.fields) next[key] = fromRestValue(write.fields[key]);
              else delete next[key];
            }
            memory.docs.set(write.path, next);
          }
          touched.add(write.path);
        }
        for (const path of touched) {
          for (const listener of memory.listeners.get(path) || []) {
            listener(clone(memory.docs.get(path) ?? null), { fromCache: false, pendingWrites: false });
          }
        }
        return {};
      },
    };
  }

  // ---------------------------------------------------------------------------
  // FirestoreBackend: Firebase JS SDK 12.19.0 (modularny) z CDN, cache w IndexedDB
  // ---------------------------------------------------------------------------

  // Wczytuje SDK Firebase z CDN i zwraca backend Firestore (nazwana aplikacja „sowiegry”, pamięć podręczna w IndexedDB
  // wspólna dla kart; emulator tylko w testach).
  async function createFirestoreBackend({ config, emulator = null, sdkUrl = SDK_URL }) {
    const [appSdk, fs] = await Promise.all([
      import(`${sdkUrl}/firebase-app.js`),
      import(`${sdkUrl}/firebase-firestore.js`),
    ]);
    // Nazwana aplikacja — nie koliduje z domyślną aplikacją innego projektu na tej samej domenie.
    const app = appSdk.getApps().find((entry) => entry.name === APP_NAME) || appSdk.initializeApp(config, APP_NAME);
    const db = fs.initializeFirestore(app, {
      localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }),
      ignoreUndefinedProperties: true,
    });
    if (emulator) fs.connectFirestoreEmulator(db, emulator.host, emulator.port);

    // Odwołanie do dokumentu i odczyt migawki jako zwykły JSON (znaczniki czasu serwera — szacunek do czasu
    // potwierdzenia).
    const ref = (path) => fs.doc(db, path);
    const read = (snapshot) => normalizeValue(snapshot.data({ serverTimestamps: "estimate" }));

    // Znaczniki operacji (increment / serverTime / delete) → obiekty SDK Firestore, rekurencyjnie.
    function toFirestore(value) {
      if (isOp(value)) {
        if (value[OP] === "increment") return fs.increment(value.n);
        if (value[OP] === "serverTime") return fs.serverTimestamp();
        return fs.deleteField();
      }
      if (Array.isArray(value)) return value.map(toFirestore);
      if (value && typeof value === "object") {
        const result = {};
        for (const [key, entry] of Object.entries(value)) result[key] = toFirestore(entry);
        return result;
      }
      return value;
    }

    return {
      kind: "firestore",
      // Nasłuch daje migawki z serwera (`fromCache: false`) — po nich strona sprawdza znacznik przywrócenia kopii (W10).
      serverSnapshots: true,
      // Kopia zapasowa (W10): dokumenty przez REST API — wartości 1:1, z pominięciem pamięci telefonu.
      raw: createRestRaw({ projectId: config.projectId, apiKey: config.apiKey, emulator }),
      // source: „cache” (pamięć telefonu), „server” albo domyślnie SDK wybiera samo.
      async getDoc(path, source = "default") {
        const target = ref(path);
        const snapshot =
          source === "cache"
            ? await fs.getDocFromCache(target)
            : source === "server"
              ? await fs.getDocFromServer(target)
              : await fs.getDoc(target);
        return snapshot.exists() ? read(snapshot) : null;
      },
      // Paczka operacji jako jeden zapis zbiorczy (writeBatch) — wszystko albo nic.
      commit(ops) {
        const batch = fs.writeBatch(db);
        for (const op of ops) {
          if (op.type === "set") batch.set(ref(op.path), toFirestore(op.data), { merge: true });
          else if (op.type === "add") batch.set(fs.doc(fs.collection(db, op.collection)), toFirestore(op.data));
          else if (op.type === "delete") batch.delete(ref(op.path));
        }
        return batch.commit();
      },
      // true, gdy wcześniejsze zapisy są już w pamięci telefonu (IndexedDB) — SDK wyśle je nawet po zamknięciu strony.
      // Kolejka SDK idzie po kolei, więc wystarczy udany odczyt z pamięci zlecony po zapisie (meta jest tam zawsze).
      saved: () =>
        fs.getDocFromCache(ref(PATHS.meta)).then(
          () => true,
          () => false,
        ),
      // Kończy się, gdy serwer rozliczył (przyjął albo odrzucił) wszystkie zapisy czekające w kolejce SDK.
      settled: () => fs.waitForPendingWrites(db),
      // Jak w MemoryBackend: sortowanie po polu i limit.
      async query(collection, { orderBy = "at", direction = "desc", limit = 10 } = {}) {
        const snapshot = await fs.getDocs(
          fs.query(fs.collection(db, collection), fs.orderBy(orderBy, direction), fs.limit(limit)),
        );
        return snapshot.docs.map((entry) => ({ id: entry.id, path: entry.ref.path, data: read(entry) }));
      },
      // Transakcja Firestore (Sowi Bank, tylko z siecią): odczyty, potem zapisy z `compute(dokumenty)`. Przy
      // konflikcie SDK powtarza całą funkcję, dlatego `compute` jest czysta (bez skutków ubocznych).
      transact(paths, compute) {
        return fs.runTransaction(db, async (transaction) => {
          const snapshots = await Promise.all(paths.map((path) => transaction.get(ref(path))));
          const { ops = [], result } = compute(snapshots.map((entry) => (entry.exists() ? read(entry) : null)));
          for (const op of ops) {
            if (op.type === "set") transaction.set(ref(op.path), toFirestore(op.data), { merge: true });
            else if (op.type === "add") transaction.set(fs.doc(fs.collection(db, op.collection)), toFirestore(op.data));
            else if (op.type === "delete") transaction.delete(ref(op.path));
          }
          return result;
        });
      },
      // onSnapshot z informacją, czy dane są z pamięci telefonu i czy czekają zapisy z tej strony.
      subscribe(path, listener) {
        return fs.onSnapshot(
          ref(path),
          (snapshot) =>
            listener(snapshot.exists() ? read(snapshot) : null, {
              fromCache: snapshot.metadata.fromCache,
              pendingWrites: snapshot.metadata.hasPendingWrites,
            }),
          (error) => console.warn("SowieCloud: nasłuch dokumentu przerwany", error),
        );
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Silnik SowieCloud: bramka hasła, magazyn w pamięci, kolejka zapisów
  // ---------------------------------------------------------------------------

  // Silnik SowieCloud niezależny od przeglądarki (testy jednostkowe podają własny backend, pamięć i zegar). Zwraca API
  // opisane w docs/Documentation.md („SowieCloud”).
  function createCloud(options) {
    const {
      platform,
      storage,
      connect,
      gameId: currentGameId = null,
      now = () => Date.now(),
      timers = { setTimeout: (fn, ms) => setTimeout(fn, ms), clearTimeout: (id) => clearTimeout(id) },
      onLock = () => {},
      reload = () => {},
      isOnline = () => true,
      logError = (...args) => console.error(...args),
      gameKinds = {},
      eventPreview = null,
      locks = null,
      whenIdle = (fn) => fn(),
    } = options;

    const statusListeners = new Set();
    const conflictListeners = new Set();
    // Gry, które same łączą swój stan z nowszym zapisem z innego urządzenia (Sowie Trójki — „nic się nie cofa”):
    // zamiast pytania „wczytać nowszy postęp?” dostają dokument z bazy (gameId → handler(dokument)).
    const mergeHandlers = new Map();
    const profileListeners = new Set();
    const gameListeners = new Set();
    const eventListeners = new Set();
    const readyQueue = [];
    const profileCounters = new Set(PROFILE_COUNTERS);
    const profileIncrements = new Map();
    const games = new Map();
    const gameBases = new Map();
    const gameIncrements = new Map();
    const unknownGames = new Set();
    const pendingOps = [];
    const pendingCommits = new Set();

    let status = "laczenie";
    let backend = null;
    let isReadyFlag = false;
    let profileKnown = false;
    let profile = defaultProfile(platform);
    let profileBase = clone(profile);
    // Zapisy profilu z tej strony: wysłane i zakończone (refreshProfileFromServer: odpowiedź starsza niż zapis).
    let profileWrites = 0;
    let profileSettled = 0;
    let fallbackReason = null;
    let timer = null;
    let dueAt = Infinity;
    let inFlight = 0;
    let unlockResolve = null;
    let readyResolve = null;
    // Kopia zapasowa (W10): brama pierwszych zapisów strony — czekają na meta z serwera (znacznik przywrócenia), najwyżej
    // RESTORE_WAIT_MS; `writesBlocked` — przywracanie trwa albo się skończyło: strona nic nie zapisuje (przeładowanie).
    let restoreGate = null;
    let openRestoreGate = () => {};
    let writesBlocked = false;
    let restoredHere = false;
    let metaSeen = false;
    // Sterowanie Sowimi Eventami z sowiegry/meta (`normalizeEvents`).
    let events = normalizeEvents(null);
    // Dokumenty pokazane w tej stronie z pamięci telefonu (po przywróceniu kopii mogą być stare → przeładowanie).
    const cacheReads = new Set();
    // Poczekalnia zapisów: `waiting` — paczki czekające na wysłanie (z poprzednich stron albo odłożone przy wyjściu),
    // `sending` — oddane bazie, ale jeszcze niepotwierdzone w pamięci telefonu, `finished` — załatwione na tej stronie,
    // `stored` — numery paczek, które są (albo były) w localStorage, `delivery` — trwające dosyłanie.
    const pageId = randomId("z-");
    let entryCount = 0;
    let waiting = [];
    const sending = [];
    const finished = new Set();
    const stored = new Set();
    let delivery = null;
    // Serwer nie odpowiedział w CONFIRM_WAIT_MS — ta strona już więcej nie czeka (readDoc).
    let serverSlow = false;
    // Dokumenty niepotwierdzonej rozgrywki pokazane z pamięci telefonu, bo serwer się spóźnia. Dopóki ich nie sprawdzi
    // (`confirmGate`), strona nie wysyła swoich zmian — inaczej nadpisałaby nowszą listę top 10 starszą.
    const guessed = new Set();
    let confirmGate = null;
    let openConfirmGate = () => {};
    // Świeże dane z serwera (refreshFromServer): `freshGate` — zapisy strony czekają na odpowiedź, `freshAt` — czas
    // ostatniego sprawdzenia strony, `freshGames` — dokumentu gry, `refreshing` — trwające odczyty dokumentów gier,
    // `commitCount` — ile paczek strona wysłała (odpowiedź pobrana w czasie zapisu może pokazywać stan sprzed niego).
    let freshGate = null;
    let openFreshGate = () => {};
    let freshAt = 0;
    let commitCount = 0;
    const freshGames = new Map();
    const refreshing = new Map();
    // Szkice: `pageLocked` — strona trzyma swoją blokadę (bez niej szkice nie działają), `drafted` — szkic tej strony
    // jest w localStorage, `draftTimer` — szkic zaplanowany na później, `draftSoon` — zaraz po bieżącym kodzie gry,
    // `draftAt` — czas ostatniego.
    let pageLocked = false;
    let drafted = false;
    let draftTimer = null;
    let draftSoon = false;
    let draftAt = 0;

    const unlocked = new Promise((resolve) => {
      unlockResolve = resolve;
    });
    const ready = new Promise((resolve) => {
      readyResolve = resolve;
    });

    // --- urządzenie -----------------------------------------------------------
    // Wpis urządzenia z localStorage (odblokowanie hasłem, identyfikator, ustawienia urządzenia).
    function readDevice() {
      try {
        const raw = JSON.parse(storage.getItem(DEVICE_KEY) || "null");
        if (raw && typeof raw === "object") return raw;
      } catch (_error) {
        // Uszkodzony wpis — tworzymy nowy.
      }
      return {};
    }

    // Uzupełnia wpis urządzenia — zapis tylko dopisuje pola, niczego nie kasuje.
    function writeDevice(patch) {
      device = { ...device, ...patch };
      try {
        storage.setItem(DEVICE_KEY, JSON.stringify(device));
      } catch (_error) {
        // Pamięć przeglądarki niedostępna (np. tryb prywatny) — odblokowanie działa do końca sesji.
      }
    }

    // SowieGry nie kasuje niczego z localStorage (domena jest wspólna z innymi stronami). Od zadania 9.5 (2026-11-02)
    // nie ma też jednorazowego sprzątania dawnych kluczy sprzed zapisu w chmurze; pole `cleaned` z tamtych czasów
    // zostaje we wpisie urządzenia bez znaczenia (wpis jest tylko uzupełniany).
    let device = readDevice();
    writeDevice({
      unlocked: Boolean(device.unlocked),
      deviceId: typeof device.deviceId === "string" && device.deviceId ? device.deviceId : randomId(),
    });

    // --- status -----------------------------------------------------------------
    // Zmiana statusu chmury (haslo / laczenie / zapisywanie / online / offline / blad) i powiadomienie odbiorców.
    function setStatus(next) {
      if (next === status) return;
      status = next;
      for (const listener of statusListeners) listener(status);
    }

    // Status wynikający z obecnego stanu (bez błędu).
    function settledStatus() {
      if (!isReadyFlag) return device.unlocked ? "laczenie" : "haslo";
      if (inFlight > 0 && isOnline()) return "zapisywanie";
      if (backend?.kind !== "firestore" || !profileKnown || !isOnline()) return "offline";
      return "online";
    }

    // Odświeża status; „blad” zostaje, dopóki trwa zapis.
    function refreshStatus() {
      if (status === "blad" && inFlight > 0) return;
      setStatus(settledStatus());
    }

    // --- bramka hasła -----------------------------------------------------------
    // Czy to urządzenie zna hasło gracza.
    function isUnlocked() {
      return Boolean(device.unlocked);
    }

    // Dobre hasło → urządzenie odblokowane na stałe i start połączenia z bazą.
    function unlock(password) {
      if (!checkPassword(password)) return false;
      writeDevice({ unlocked: true });
      unlockResolve();
      refreshStatus();
      return true;
    }

    // Wylogowanie: najpierw (najwyżej 1,5 s) wysyła kolejkę zapisów, potem blokuje urządzenie.
    async function lock() {
      try {
        await Promise.race([flush(), new Promise((resolve) => timers.setTimeout(resolve, 1500))]);
      } finally {
        writeDevice({ unlocked: false });
        onLock();
      }
    }

    // --- pomocnicze -------------------------------------------------------------
    // Wywołuje fn od razu po starcie, a wcześniej odkłada do kolejki readyQueue.
    function whenReady(fn) {
      if (isReadyFlag) return fn();
      readyQueue.push(fn);
      return undefined;
    }

    // Pola dokumentu gry zapisywane tylko przez increment() (pomijane w diff).
    function isGameCounter(path) {
      return GAME_COUNTERS.includes(path);
    }

    // Planuje zapis za delayMs; krótszy termin wygrywa z dłuższym (jeden zegar na całą kolejkę). `soon: false` — częsta
    // zmiana (licznik), której szkic poczeka na wolną chwilę.
    function schedule(delayMs, { soon = true } = {}) {
      noteChange(soon);
      const target = now() + Math.max(0, delayMs);
      if (target >= dueAt && timer !== null) return;
      if (timer !== null) timers.clearTimeout(timer);
      dueAt = target;
      timer = timers.setTimeout(
        () => {
          timer = null;
          dueAt = Infinity;
          flush();
        },
        Math.max(0, target - now()),
      );
    }

    // Dokument gry w pamięci (pusty, gdy jeszcze go nie ma).
    function ensureGameDoc(gameId) {
      if (!games.has(gameId)) {
        games.set(gameId, {});
        gameBases.set(gameId, {});
      }
      return games.get(gameId);
    }

    // Obietnica z limitem czasu (bez odpowiedzi — błąd).
    function withLimit(task, limitMs) {
      let timeout = null;
      const wait = new Promise((_resolve, reject) => {
        timeout = timers.setTimeout(() => reject(new Error("brak odpowiedzi serwera")), limitMs);
      });
      return Promise.race([task, wait]).finally(() => timers.clearTimeout(timeout));
    }

    // Niepotwierdzona rozgrywka (2026-12-29). Paczka z wpisem historii (`add`) ma w regułach tylko `create`: gdy doszła,
    // ale strona wyszła przed potwierdzeniem, SDK wysyła ją z następnej strony drugi raz i serwer odmawia. Nic nie
    // liczy się podwójnie, ale SDK cofa wtedy całą paczkę w pamięci telefonu — profil i dokument gry są tam starsze niż
    // w bazie (z takiego top 10 znikał wynik). Dlatego urządzenie pamięta ścieżki dokumentów z takiej paczki
    // (`bezPotwierdzenia`: ścieżka → numer paczki), dopóki serwer jej nie potwierdzi.
    function markUnconfirmed(entry) {
      if (!entry.ops.some((op) => op.type === "add")) return;
      const paths = entry.ops.filter((op) => op.type === "set").map((op) => [op.path, entry.id]);
      writeDevice({ bezPotwierdzenia: { ...device.bezPotwierdzenia, ...Object.fromEntries(paths) } });
    }

    // Skreśla potwierdzone dokumenty: paczki `id` albo ścieżki `path`.
    function clearUnconfirmed({ id = null, path = null }) {
      const list = Object.entries(device.bezPotwierdzenia || {});
      const left = list.filter(([key, value]) => key !== path && value !== id);
      if (left.length !== list.length) writeDevice({ bezPotwierdzenia: Object.fromEntries(left) });
    }

    // Odczyt dokumentu → { data, known, fromCache }; known=false, gdy nie wiadomo, czy dokument istnieje (brak sieci i
    // pamięci).
    async function readDoc(path) {
      // Po przywróceniu kopii (W10) dokument z listy `przywrocenieCzeka` urządzenia czytamy tylko z serwera — pamięć
      // telefonu może mieć stan sprzed przywrócenia; bez sieci dokument jest nieznany (nie zapisze się).
      if (Array.isArray(device.przywrocenieCzeka) && device.przywrocenieCzeka.includes(path)) {
        try {
          const data = await backend.getDoc(path, "server");
          writeDevice({ przywrocenieCzeka: device.przywrocenieCzeka.filter((entry) => entry !== path) });
          return { data, known: true, fromCache: false };
        } catch (_error) {
          return { data: null, known: false, fromCache: false };
        }
      }
      // Niepotwierdzona rozgrywka: czekamy, aż SDK rozliczy z serwerem swoją kolejkę, i czytamy dokument z serwera. Bez
      // sieci albo bez odpowiedzi — jak zwykle z pamięci (następna strona spróbuje jeszcze raz).
      if (device.bezPotwierdzenia?.[path] && outboxWorks() && isOnline() && !serverSlow) {
        try {
          const settled = backend.settled().then(() => backend.getDoc(path, "server"));
          const data = await withLimit(settled, CONFIRM_WAIT_MS);
          clearUnconfirmed({ path });
          if (data) return { data, known: true, fromCache: false };
        } catch (_error) {
          serverSlow = true;
        }
      }
      // Najpierw cache (natychmiastowy start na telefonie), potem serwer.
      let cached = null;
      try {
        cached = await backend.getDoc(path, "cache");
      } catch (_error) {
        cached = null;
      }
      if (cached) {
        if (backend.kind === "firestore") cacheReads.add(path);
        if (serverSlow && device.bezPotwierdzenia?.[path] && isOnline()) guessed.add(path);
        return { data: cached, known: true, fromCache: backend.kind === "firestore" };
      }
      try {
        return { data: await backend.getDoc(path, "server"), known: true, fromCache: false };
      } catch (_error) {
        return { data: null, known: false, fromCache: false };
      }
    }

    // --- start ------------------------------------------------------------------
    // Start: hasło → połączenie (albo pamięć przy awarii SDK) → meta, profil i dokument bieżącej gry → kolejka
    // readyQueue.
    async function start() {
      if (!device.unlocked) {
        setStatus("haslo");
        await unlocked;
      }
      setStatus("laczenie");
      try {
        backend = await connect();
      } catch (error) {
        console.warn("SowieCloud: brak połączenia z Firestore, tryb offline.", error);
        fallbackReason = "sdk";
        backend = new MemoryBackend({ now });
      }
      waiting = storedEntries();
      if (locks && outboxWorks()) await openDrafts();
      watchRestore();

      const ops = [];
      // sowiegry/meta — tworzone raz (Analiza 1, rozdział 2: „utworzenie kolekcji”).
      const meta = await readDoc(PATHS.meta);
      // Migawka z serwera (watchRestore) mogła przyjść wcześniej i jest nowsza niż pamięć telefonu.
      if (!metaSeen) setEvents(meta.data?.eventy);
      if (meta.known && !meta.data) {
        ops.push({
          type: "set",
          path: PATHS.meta,
          data: { schemaVersion: SCHEMA_VERSION, createdAt: serverTime(), games: [...GAME_IDS] },
        });
      }

      // sowiegry/profil — jedyny profil gracza.
      const loaded = await readDoc(PATHS.profile);
      profileKnown = loaded.known;
      dropDelivered(loaded.data);
      if (loaded.data) {
        const saved = withWaiting(PATHS.profile, loaded.data);
        profile = normalizeProfile(saved, platform);
        profileBase = clone(saved);
        delete profileBase.createdAt;
        delete profileBase.updatedAt;
        delete profileBase.lastSeenAt;
      } else {
        profile = defaultProfile(platform);
        profileBase = clone(profile);
        if (loaded.known) {
          ops.push({
            type: "set",
            path: PATHS.profile,
            data: { ...clone(profile), createdAt: serverTime(), updatedAt: serverTime(), lastSeenAt: serverTime() },
          });
          // Nowy gracz, który wyszedł, zanim profil trafił do bazy: jego zmiany czekają w poczekalni.
          profile = normalizeProfile(withWaiting(PATHS.profile, profile), platform);
          profileBase = clone(profile);
        }
      }
      if (!profileKnown && !fallbackReason) fallbackReason = "profil";

      // Dokument bieżącej gry.
      if (currentGameId) await loadGameDoc(currentGameId);

      if (ops.length) commitNow(ops);

      isReadyFlag = true;
      confirmRuns();
      // Zmiany z poprzedniej strony ruszają przed kolejką startową (zapisy tej strony poczekają na nie w flush).
      const delivered = startDelivery();
      refreshStatus();
      readyQueue.splice(0).forEach((fn) => {
        try {
          fn();
        } catch (error) {
          logError("SowieCloud: błąd zadania po starcie", error);
        }
      });
      readyResolve(api);

      // Dosyłane zmiany idą przed odświeżeniem — odświeżenie pokaże je już z serwera.
      if (loaded.fromCache || cacheReads.has(PATHS.game(currentGameId))) {
        refreshFromServer(delivery && delivered, { profileToo: loaded.fromCache });
      }
      if (currentGameId && gameKinds[currentGameId] === "idle") watchIdleGame(currentGameId);
    }

    // Dokumenty, które po przywróceniu kopii każde urządzenie czyta najpierw z serwera (profil, portfel, gry).
    function restorePaths() {
      return [PATHS.profile, PATHS.wallet, ...GAME_IDS.map((gameId) => PATHS.game(gameId))];
    }

    // Znacznik przywrócenia kopii w sowiegry/meta (W10): `{ id, stan: "trwa" | "gotowe" | "przerwane", at }`. Tylko
    // Firestore (migawki z serwera). Pierwsze zapisy strony czekają na meta z serwera — najwyżej RESTORE_WAIT_MS, potem
    // (np. bez sieci) idą jak dotąd. „Trwa” — strona wstrzymuje zapisy. Nowy, skończony znacznik — urządzenie zapamiętuje
    // go, dokumenty z `restorePaths` przy następnym odczycie przychodzą z serwera, a strona się przeładowuje, gdy mogła
    // pokazać stare dane (z pamięci telefonu albo wczytane przed przywróceniem); bez tego zapisuje dalej.
    function watchRestore() {
      if (!backend.serverSnapshots) {
        backend.subscribe(PATHS.meta, (data) => setEvents(data?.eventy));
        return;
      }
      restoreGate = new Promise((resolve) => {
        openRestoreGate = () => {
          restoreGate = null;
          resolve();
        };
      });
      const timeout = timers.setTimeout(() => openRestoreGate(), RESTORE_WAIT_MS);
      backend.subscribe(PATHS.meta, (data, info = {}) => {
        if (info.fromCache) return;
        const marker = isPlainObject(data?.[RESTORE_FIELD]) ? data[RESTORE_FIELD] : null;
        const id = typeof marker?.id === "string" ? marker.id : "";
        if (id && marker.stan === "trwa" && now() - (Number(marker.at) || 0) < RESTORE_HOLD_MS) {
          if (id !== device.przywrocenie) writesBlocked = true;
          return;
        }
        if (id && id !== device.przywrocenie) {
          writeDevice({ przywrocenie: id, przywrocenieCzeka: restorePaths() });
          if (metaSeen || writesBlocked || cacheReads.size || waiting.length) {
            writesBlocked = true;
            reload();
            return;
          }
        }
        metaSeen = true;
        setEvents(data?.eventy);
        writesBlocked = false;
        timers.clearTimeout(timeout);
        openRestoreGate();
        if (isReadyFlag) startDelivery();
      });
    }

    // --- Sowie Eventy (Analiza 15) ------------------------------------------------
    // Nowe sterowanie z meta; odbiorcy dostają znać tylko o prawdziwej zmianie.
    function setEvents(raw) {
      const next = normalizeEvents(raw);
      if (sameValue(next, events)) return;
      events = next;
      for (const listener of eventListeners) listener(eventsApi.aktywny());
    }

    // Zmiana sterowania przez admina: `edition(numer z meta, najwyższy numer z postępu gracza)` → numer edycji. Czyta oba
    // dokumenty w jednej transakcji, a zapisuje tylko pole `eventy` w meta — postępu i nagród gracza nie dotyka. Gdy trwa
    // inny event, niczego nie zmienia (`inny-event`): najpierw trzeba go wyłączyć (uwaga K23).
    function switchEvent(id, edition) {
      if (!EVENT_ID.test(String(id || ""))) return Promise.resolve({ ok: false, reason: "unknown" });
      return adminTransaction([PATHS.meta, PATHS.profile], ([meta, saved]) => {
        const now = normalizeEvents(meta?.eventy);
        if (now.aktywny && now.aktywny !== id) throw bankFail("inny-event");
        const edycja = edition(now.edycje[id] || 0, lastEventEdition(saved, id));
        const data = {
          schemaVersion: Number.isInteger(meta?.schemaVersion) ? meta.schemaVersion : SCHEMA_VERSION,
          eventy: { aktywny: id, edycje: { [id]: edycja }, od: { [id]: serverTime() } },
        };
        return { ops: [{ type: "set", path: PATHS.meta, data }], result: { id, edycja } };
      });
    }

    const eventsApi = Object.freeze({
      // Sterowanie: { aktywny, edycje, od } (kopia).
      stan: () => clone(events),
      // Włączony event: { id, edycja } albo null.
      aktywny: () => (events.aktywny ? { id: events.aktywny, edycja: events.edycje[events.aktywny] } : null),
      // Odbiorca zmian (włączenie, wyłączenie, nowa edycja); zwraca funkcję odłączenia.
      onZmiana(listener) {
        eventListeners.add(listener);
        return () => eventListeners.delete(listener);
      },
      // Podgląd bez bazy (`?cloud=memory&event=noir&wskazowki=3`): { id, wskazowki } albo null.
      podglad: () => (eventPreview ? { ...eventPreview } : null),
      // Panel admina. „Włącz” wraca do ostatniej edycji (pierwszy raz — edycja 1). Gdy trwa inny event — odmowa.
      wlacz: (id) => switchEvent(id, (current, played) => current || played || 1),
      // „Powtórz od nowa”: numer, którego jeszcze nie było (także po przywróceniu starszej kopii).
      powtorz: (id) => switchEvent(id, (current, played) => Math.max(current, played) + 1),
      // „Wyłącz”: numery edycji zostają, więc „Włącz” wraca do tego samego miejsca.
      wylacz: () =>
        adminTransaction([PATHS.meta], ([meta]) => {
          if (!meta) return { ops: [], result: {} };
          return { ops: [{ type: "set", path: PATHS.meta, data: { eventy: { aktywny: null } } }], result: {} };
        }),
    });

    // Wczytuje dokument gry; nieznany (bez sieci) nie będzie zapisywany, żeby nie nadpisać bazy pustym stanem.
    async function loadGameDoc(gameId) {
      const entries = waiting.slice();
      const result = await readDoc(PATHS.game(gameId));
      if (!result.known) unknownGames.add(gameId);
      else unknownGames.delete(gameId);
      const data = result.known ? withWaiting(PATHS.game(gameId), result.data, entries) : result.data;
      games.set(gameId, clone(data) || {});
      gameBases.set(gameId, clone(data) || {});
      if (guessed.size) confirmRuns();
      return games.get(gameId);
    }

    // Gry zręcznościowe wczytane na tej stronie: ich dokument (top 10) nie ma nasłuchu jak gry idle (watchIdleGame).
    function arcadeGames() {
      return [...games.keys()].filter(
        (id) => gameKinds[id] === "arcade" && GAME_IDS.includes(id) && !unknownGames.has(id),
      );
    }

    // Świeże dane z serwera: profil i dokumenty gier zręcznościowych — gracz mógł w międzyczasie grać na innym urządzeniu,
    // a zapis listy top 10, rekordu albo doświadczenia od starych danych skasowałby tamte. Dlatego zapisy strony czekają
    // na odpowiedź (`freshGate`), najwyżej FRESH_WAIT_MS; zmiany są wtedy w szkicu, więc bez szkiców (stara przeglądarka)
    // nie czekają. `after` — dosyłanie poczekalni, które musi skończyć się wcześniej.
    function refreshFromServer(after = null, { profileToo = true } = {}) {
      freshAt = now();
      const ask = () =>
        Promise.all([
          profileToo && refreshProfileFromServer(),
          ...arcadeGames().map((id) => refreshGameFromServer(id)),
        ]);
      const work = after ? after.then(ask) : ask();
      if (!pageLocked || !isOnline()) return;
      const gate = new Promise((resolve) => {
        openFreshGate = () => {
          freshGate = null;
          resolve();
        };
      });
      freshGate = gate;
      withLimit(work, FRESH_WAIT_MS)
        .catch(() => {})
        .then(() => {
          if (freshGate === gate) openFreshGate();
        });
    }

    // Pełna pamięć telefonu: zmiany nie mają gdzie czekać na serwer, więc idą od razu do kolejki SDK.
    function stopWaiting() {
      openConfirmGate();
      openFreshGate();
    }

    // Dokument gry zręcznościowej z serwera (jeden odczyt naraz). Odpowiedź pobrana, gdy strona zapisywała, się nie liczy
    // — po zakończeniu zapisu pytamy jeszcze raz (razem najwyżej 3 razy), jak przy profilu.
    function refreshGameFromServer(gameId) {
      if (!refreshing.has(gameId)) {
        refreshing.set(
          gameId,
          askGame(gameId).finally(() => refreshing.delete(gameId)),
        );
      }
      return refreshing.get(gameId);
    }

    async function askGame(gameId) {
      const path = PATHS.game(gameId);
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const commitsBefore = commitCount;
        const busy = pendingCommits.size > 0;
        let fresh = null;
        try {
          fresh = await backend.getDoc(path, "server");
        } catch (_error) {
          return;
        }
        if (writesBlocked || restoredHere) return;
        if (!busy && commitCount === commitsBefore) {
          freshGames.set(gameId, now());
          if (fresh) adoptGame(gameId, withWaiting(path, fresh));
          return;
        }
        await Promise.all([...pendingCommits]);
      }
    }

    // Profil z serwera po starcie z pamięci telefonu (zmiany z innego urządzenia). Odpowiedź przychodzi z opóźnieniem
    // (wolna sieć) i może pokazywać stan sprzed zapisu z tej strony — np. sprzed zakupu w Sowim Butiku, który już
    // poszedł do bazy. Taka odpowiedź nie może podmienić profilu (uwaga G3: zakup „cofał się” po chwili), więc
    // pomijamy ją, gdy w czasie zapytania strona zapisała profil albo zapis był jeszcze w drodze, i po zakończeniu
    // zapisów pytamy jeszcze raz (razem najwyżej 3 razy).
    async function refreshProfileFromServer() {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const writesBefore = profileWrites;
        const unsettledBefore = profileSettled < profileWrites;
        const entries = waiting.slice();
        let fresh = null;
        try {
          fresh = await backend.getDoc(PATHS.profile, "server");
        } catch (_error) {
          return;
        }
        if (!fresh) return;
        if (!unsettledBefore && profileWrites === writesBefore) {
          adoptProfile(withWaiting(PATHS.profile, fresh, entries));
          return;
        }
        await Promise.all([...pendingCommits]);
      }
    }

    // Przyjmuje świeży profil z bazy. Zmiany strony jeszcze niezapisane (np. odwiedziny gry, które Akademia dopisuje
    // zaraz po otwarciu) dokładamy do niego — do 2026-12-29 blokowały odświeżenie i strona zapisywała potem stary stan
    // na nowszym postępie z innego telefonu. Gdy w bazie nie ma nic nowego (zwykle: jeden telefon), nic się nie dzieje.
    function adoptProfile(fresh) {
      const nextBase = clone(fresh);
      delete nextBase.createdAt;
      delete nextBase.updatedAt;
      delete nextBase.lastSeenAt;
      // (Porównanie od strony bazy: pustych obiektów i zerowych liczników strona nie zapisuje, więc ich brak w bazie to
      // nie zmiana).
      const isCounter = (path) => profileCounters.has(path);
      const count = (source, path) => Number(getPath(source, path.split("."))) || 0;
      const same = [...profileCounters].every((path) => count(nextBase, path) === count(profileBase, path));
      const comparable = (source) => canonical({ ...source, [WRITE_FIELD]: null });
      if (same && !diff(comparable(nextBase), comparable(profileBase), isCounter)) return;
      const changes = diff(profileBase, profile, isCounter) || {};
      const next = applyPatch(
        clone(nextBase),
        rebasePatch(changes, valuesBefore(profileBase, changes), nextBase),
        now(),
      );
      for (const [path, amount] of profileIncrements) {
        setPath(next, path.split("."), count(next, path) + amount);
      }
      profile = normalizeProfile(next, platform);
      profileBase = nextBase;
      for (const listener of profileListeners) listener(profile);
    }

    // Przyjmuje świeży dokument gry; niezapisane zmiany strony zostają na nim dołożone (`rebaseWrite` — listy top 10 się
    // łączą). Obiekt dokumentu jest ten sam, bo gra może go trzymać. Bez zmian w bazie nic się nie dzieje.
    function adoptGame(gameId, fresh) {
      const doc = ensureGameDoc(gameId);
      const base = gameBases.get(gameId);
      const comparable = (source) => canonical({ ...source, createdAt: null, updatedAt: null });
      if (!diff(comparable(fresh), comparable(base)) && !diff(comparable(base), comparable(fresh))) return;
      const changes = diff(base, doc, isGameCounter) || {};
      const next = applyPatch(clone(fresh), rebaseWrite({ data: changes }, valuesBefore(base, changes), fresh), now());
      for (const [path, amount] of gameIncrements.get(gameId) || []) {
        const parts = path.split(".");
        setPath(next, parts, (Number(getPath(fresh, parts)) || 0) + amount);
      }
      Object.keys(doc).forEach((key) => delete doc[key]);
      Object.assign(doc, next);
      gameBases.set(gameId, clone(fresh));
      for (const listener of gameListeners) listener(gameId, doc);
    }

    // Niepotwierdzone rozgrywki: strona sprawdza w tle ich dokumenty na serwerze (najpierw SDK musi rozliczyć swoją
    // kolejkę), a odczyt poprawia też pamięć telefonu — gra otwarta potem zaczyna od dobrych danych. Gdy ta strona sama
    // pokazała już takie dokumenty z pamięci (`guessed` — serwer się spóźnia), jej zapisy czekają na odpowiedź
    // (`confirmGate`: flush, startDelivery). Zmiany są wtedy bezpieczne w szkicu, dlatego bez szkiców (stara
    // przeglądarka) strona nie sprawdza i nie czeka.
    function confirmRuns() {
      if (confirmGate || !pageLocked || !isReadyFlag) return;
      if (guessed.size) {
        confirmGate = new Promise((resolve) => {
          openConfirmGate = () => {
            confirmGate = null;
            resolve();
          };
        });
      }
      askServer(confirmGate);
    }

    // Pyta do skutku, gdy czekają na to zapisy strony (`gate`); inaczej raz — resztę sprawdzi następna strona.
    async function askServer(gate) {
      do {
        const asked = Object.entries(device.bezPotwierdzenia || {});
        if (!asked.length) break;
        try {
          await backend.settled();
          const docs = await Promise.all(asked.map(([path]) => backend.getDoc(path, "server")));
          if (writesBlocked || restoredHere || confirmGate !== gate) break;
          asked.forEach(([path, id], index) => {
            // Nowsza rozgrywka wysłana w czasie pytania czeka na własne potwierdzenie.
            if (device.bezPotwierdzenia?.[path] !== id) return;
            clearUnconfirmed({ path });
            if (guessed.delete(path) && docs[index]) adoptConfirmed(path, docs[index]);
          });
        } catch (_error) {
          if (gate) await new Promise((resolve) => timers.setTimeout(resolve, CONFIRM_RETRY_MS));
        }
      } while (gate && confirmGate === gate && guessed.size && !writesBlocked && !restoredHere);
      if (gate && confirmGate === gate) openConfirmGate();
    }

    // Dokument sprawdzony na serwerze: strona przyjmuje go razem ze swoimi niewysłanymi zmianami.
    function adoptConfirmed(path, fresh) {
      if (path === PATHS.profile) {
        dropDelivered(fresh);
        adoptProfile(withWaiting(path, fresh));
        return;
      }
      const gameId = GAME_PATH.exec(path)?.[1];
      if (gameId && games.has(gameId)) adoptGame(gameId, withWaiting(path, fresh));
    }

    // Dwa urządzenia naraz w grze idle: nowszy `rev` z innego urządzenia → pytanie o wczytanie.
    function watchIdleGame(gameId) {
      backend.subscribe(PATHS.game(gameId), (data, meta) => {
        if (!data || meta.fromCache || meta.pendingWrites) return;
        const local = games.get(gameId) || {};
        const remoteRev = Number(data.rev) || 0;
        // Od teraz numer zapisu z bazy (następny zapis tej strony go przewyższy) — także jako stan bazowy, żeby zapis
        // z poczekalni wiedział, od którego numeru strona zaczynała.
        const adopt = () => {
          local.rev = remoteRev;
          const base = gameBases.get(gameId);
          if (base) base.rev = remoteRev;
        };
        if (remoteRev > (Number(local.rev) || 0) && data.deviceId && data.deviceId !== device.deviceId) {
          const merge = mergeHandlers.get(gameId);
          if (merge) {
            // Gra łączy zapisy sama.
            adopt();
            try {
              merge(clone(data));
            } catch (error) {
              logError("SowieCloud: łączenie zapisu gry nie powiodło się", error);
            }
            return;
          }
          // Gracz wybiera: wczytać nowszy stan (przeładowanie) albo zostać przy swoim (od teraz ten numer zapisu).
          const decide = (load) => {
            if (load) reload();
            else adopt();
          };
          if (!conflictListeners.size) decide(false);
          for (const listener of conflictListeners) listener({ gameId, rev: remoteRev, decide });
        }
      });
    }

    // --- zapisy -----------------------------------------------------------------
    // Wysyła zapis zbiorczy. Zwrócona obietnica czeka także na zapisy wysłane wcześniej
    // (flush() = „wszystko, co zmieniono, dotarło do bazy”; offline — do czasu powrotu sieci). `entry` — paczka
    // z buildEntry: do chwili, gdy zapis jest bezpieczny w pamięci telefonu, pamięta ją `sending` (poczekalnia).
    function commitNow(ops, entry = null) {
      const tracked = ops.length && entry && outboxWorks() ? entry : null;
      if (tracked) {
        tracked.strona = pageId;
        sending.push(tracked);
        markUnconfirmed(tracked);
        ops = ops.map((op) =>
          op.path === PATHS.profile
            ? { ...op, data: { ...op.data, [WRITE_FIELD]: { [device.deviceId]: tracked.id } } }
            : op,
        );
      }
      if (ops.length) {
        inFlight += 1;
        commitCount += 1;
        refreshStatus();
        // Numer zapisu profilu w tej paczce (buildEntry) — po zakończeniu zapisu profil przestaje być „w drodze”.
        const profileSeq = ops.some((op) => op.path === PATHS.profile) ? profileWrites : 0;
        // Zapis profilu z tej paczki zakończony (udany albo nie).
        const settle = () => {
          if (profileSeq) profileSettled = Math.max(profileSettled, profileSeq);
        };
        const task = Promise.resolve()
          .then(() => {
            const done = backend.commit(ops);
            if (tracked) backend.saved().then((safe) => safe && sending.includes(tracked) && finishEntries([tracked]));
            return done;
          })
          .then(
            () => {
              inFlight -= 1;
              settle();
              if (tracked) {
                finishEntries([tracked]);
                clearUnconfirmed({ id: tracked.id });
              }
              refreshStatus();
            },
            (error) => {
              inFlight -= 1;
              settle();
              if (tracked) returnEntry(tracked, error);
              setStatus("blad");
              logError("SowieCloud: zapis w Firestore nie powiódł się", error);
            },
          );
        pendingCommits.add(task);
        task.then(() => pendingCommits.delete(task));
      }
      return Promise.all([...pendingCommits]).then(() => undefined);
    }

    // Buduje paczkę zapisu: różnica profilu z licznikami, różnice dokumentów gier, historia i jej przycinanie. Zwraca
    // wpis poczekalni: numer, czas, znacznik przywrócenia kopii i baza (paczka sprzed przywrócenia albo z innej bazy nie
    // może tam trafić), operacje i dawne wartości zmienianych pól (`przed`, ścieżka dokumentu → pola). `take: false` —
    // tylko podgląd do szkicu: zmiany dalej czekają, a numer jest ten sam, który dostanie prawdziwa paczka. `niepewna` —
    // strona nie sprawdziła jeszcze na serwerze danych, od których zaczęła (confirmRuns).
    function buildEntry({ take = true } = {}) {
      const ops = [];
      const przed = {};
      if (profileKnown) {
        const patch = diff(profileBase, profile, (path) => profileCounters.has(path));
        if (patch || profileIncrements.size) {
          const data = patch || {};
          przed[PATHS.profile] = valuesBefore(profileBase, data);
          for (const [path, amount] of profileIncrements) setPath(data, path.split("."), increment(amount));
          data.schemaVersion = SCHEMA_VERSION;
          data.updatedAt = serverTime();
          data.lastSeenAt = serverTime();
          ops.push({ type: "set", path: PATHS.profile, data });
          if (take) profileWrites += 1;
        }
      }
      if (take) {
        profileBase = clone(profile);
        profileIncrements.clear();
      }

      for (const [gameId, doc] of games) {
        if (unknownGames.has(gameId)) continue;
        const increments = gameIncrements.get(gameId);
        // Bramka zapisu (Analiza 5, rozdz. 13.1a): dokument gry spoza GAME_IDS (ta sama lista co w regułach
        // Firestore) zostaje w pamięci strony — baza odrzuciłaby całą paczkę, razem ze zmianami profilu.
        if (!GAME_IDS.includes(gameId)) {
          if (take) {
            gameBases.set(gameId, clone(doc));
            increments?.clear();
          }
          continue;
        }
        const patch = diff(gameBases.get(gameId), doc, isGameCounter);
        if (patch || increments?.size) {
          const data = patch || {};
          // Dawnego stanu gry idle nie kopiujemy (długi tekst) — wystarczy numer zapisu (`rev`).
          const { state: _state, ...before } = valuesBefore(gameBases.get(gameId), data);
          przed[PATHS.game(gameId)] = before;
          for (const [path, amount] of increments || []) setPath(data, path.split("."), increment(amount));
          if (patch && "state" in patch) data.savedAt = serverTime();
          data.updatedAt = serverTime();
          ops.push({ type: "set", path: PATHS.game(gameId), data });
        }
        if (take) {
          gameBases.set(gameId, clone(doc));
          increments?.clear();
        }
      }
      // Historia i jej przycinanie też tylko dla gier z GAME_IDS (bramka zapisu).
      const extra = take ? pendingOps.splice(0) : pendingOps;
      ops.push(...extra.filter((op) => allowedGamePath(op.path || op.collection)));
      const id = `${pageId}-${entryCount + 1}`;
      if (take) entryCount += 1;
      const doubt = confirmGate ? { niepewna: true } : {};
      return { id, at: now(), ...outboxOrigin(), ...doubt, ops, przed };
    }

    // Wysyła wszystko od razu (przed startem — po starcie); obietnica kończy się, gdy zapisy dotrą do bazy.
    function flush() {
      if (timer !== null) timers.clearTimeout(timer);
      timer = null;
      dueAt = Infinity;
      if (writesBlocked || restoredHere) return Promise.resolve();
      if (!isReadyFlag || !backend) return ready.then(() => flush());
      // Brama kopii, sprawdzanie niepotwierdzonej rozgrywki, zmiany z poprzedniej strony i świeże dane z serwera idą
      // przed zapisem tej strony — inaczej starsza zmiana nadpisałaby nowszą. Zmiany czekają wtedy w szkicu — od razu,
      // bez DRAFT_GAP_MS, bo „zapisz teraz” to np. skończona rozgrywka.
      const gate = restoreGate || confirmGate || delivery || freshGate;
      if (gate) {
        storeDraft();
        return gate.then(() => flush());
      }
      const entry = buildEntry();
      const done = commitNow(entry.ops, entry);
      // Do chwili, gdy paczka jest bezpieczna w pamięci SDK, cała czeka też w poczekalni; szkic już niepotrzebny.
      if (pageLocked && (!entry.ops.length || storeEntries())) clearDraft();
      return done;
    }

    // --- szkice niewysłanych zmian --------------------------------------------------
    // Zmiana czeka na zapis nawet 30 s, a przeglądarka może w tym czasie zamknąć kartę bez `pagehide` (zajęty telefon,
    // brak pamięci). Dlatego niewysłane zmiany są od razu w localStorage jako szkic: jeden na stronę, zawsze cały,
    // z numerem paczki, którą się stanie. Szkice mają własny klucz i nikt ich nie wysyła, dopóki strona żyje — poznajemy
    // to po blokadzie (Web Locks), którą przeglądarka zwalnia sama, gdy strona znika. Bez Web Locks szkiców nie ma.

    // Wpisy szkiców wszystkich stron (uszkodzone pomijamy).
    function readDrafts() {
      return readEntries(DRAFT_KEY);
    }

    // Własny szkic tej strony (`entry`) albo null — wtedy znika. → false, gdy pamięć telefonu jest niedostępna albo pełna.
    function writeDraft(entry) {
      if (!entry && !drafted) return true;
      const others = readDrafts().filter((draft) => !draft.id.startsWith(`${pageId}-`));
      try {
        storage.setItem(DRAFT_KEY, JSON.stringify(entry ? [...others, entry] : others));
      } catch (error) {
        console.warn("SowieCloud: nie udało się odłożyć szkicu zmian", error);
        return false;
      }
      drafted = Boolean(entry);
      return true;
    }

    // Nic już nie czeka: szkic znika, zaplanowany też.
    function clearDraft() {
      if (draftTimer !== null) timers.clearTimeout(draftTimer);
      draftTimer = null;
      writeDraft(null);
    }

    // Coś się zmieniło: szkic zaraz po bieżącym kodzie gry, ale nie wcześniej niż DRAFT_GAP_MS po poprzednim. Liczniki
    // (`soon: false`, np. liście w trakcie biegu) i odłożone szkice czekają jeszcze na wolną chwilę między klatkami.
    function noteChange(soon) {
      if (!pageLocked || draftSoon) return;
      const wait = Math.max(0, Math.min(DRAFT_GAP_MS, draftAt + DRAFT_GAP_MS - now()));
      if (soon && !wait) {
        draftSoon = true;
        Promise.resolve().then(storeDraft);
      } else if (draftTimer === null) {
        draftTimer = timers.setTimeout(() => whenIdle(() => draftTimer !== null && storeDraft()), wait);
      }
    }

    function storeDraft() {
      if (draftTimer !== null) timers.clearTimeout(draftTimer);
      draftTimer = null;
      draftSoon = false;
      if (!pageLocked || !isReadyFlag || writesBlocked || restoredHere) return;
      const entry = storableEntry(buildEntry({ take: false }));
      if (entry) draftAt = now();
      if (!writeDraft(entry)) stopWaiting();
    }

    // Start: blokada tej strony i szkice stron, których już nie ma — trafiają do poczekalni (przed usunięciem szkicu,
    // żeby w żadnej chwili nie zniknęły) i dalej idą jak każda czekająca paczka.
    async function openDrafts() {
      try {
        await withLimit(
          new Promise((resolve, reject) => {
            locks
              .request(`${PAGE_LOCK}${pageId}`, () => {
                pageLocked = true;
                resolve();
                return new Promise(() => {});
              })
              .catch(reject);
          }),
          DRAFT_WAIT_MS,
        );
        const { held } = await withLimit(locks.query(), DRAFT_WAIT_MS);
        const living = held
          .filter(({ name }) => name.startsWith(PAGE_LOCK))
          .map(({ name }) => name.slice(PAGE_LOCK.length));
        const { kopia, baza } = outboxOrigin();
        const left = readDrafts().filter(
          (draft) => draft.baza === baza && !living.some((page) => draft.id.startsWith(`${page}-`)),
        );
        if (!left.length) return;
        const before = waiting;
        const known = new Set(waiting.map((entry) => entry.id));
        waiting = [...waiting, ...left.filter((draft) => draft.kopia === kopia && !known.has(draft.id))];
        // Pełna pamięć: szkic zostaje na swoim miejscu dla następnej strony (nigdy w obu miejscach — doszedłby dwa razy).
        if (!storeEntries()) {
          waiting = before;
          return;
        }
        const taken = new Set(left.map((draft) => draft.id));
        storage.setItem(DRAFT_KEY, JSON.stringify(readDrafts().filter((draft) => !taken.has(draft.id))));
      } catch (error) {
        console.warn("SowieCloud: szkice zmian niedostępne", error);
      }
    }

    // --- poczekalnia zapisów ------------------------------------------------------
    // Strona, która się zamyka, nie zdąży nic zapisać w Firestore: zapis czeka na bramę (`restoreGate`, do 5 s) albo
    // przeglądarka kończy stronę, zanim SDK odłoży go w IndexedDB. localStorage zapisuje się od razu, więc niewysłane
    // zmiany zostają tam, a następna strona dokłada je do wczytanych danych i wysyła przed własnymi zapisami.

    // Poczekalnia działa tylko z Firestore (w pamięci strony — testy, demo, awaria SDK — nie ma czego dosyłać).
    function outboxWorks() {
      return backend?.kind === "firestore" && Boolean(backend.saved);
    }

    // Skąd jest paczka: ostatnie przywrócenie kopii znane urządzeniu i projekt bazy.
    function outboxOrigin() {
      return { kopia: device.przywrocenie || "", baza: backend.raw?.projectId || "" };
    }

    // Wpisy poczekalni z localStorage.
    function readOutbox() {
      return readEntries(OUTBOX_KEY);
    }

    // Lista paczek z localStorage (uszkodzone pomijamy).
    function readEntries(key) {
      try {
        const list = JSON.parse(storage.getItem(key) || "[]");
        return Array.isArray(list)
          ? list.filter((entry) => typeof entry?.id === "string" && Array.isArray(entry.ops))
          : [];
      } catch (_error) {
        return [];
      }
    }

    // Wpisy tej bazy zostawione przez poprzednie strony. Sprzed przywrócenia kopii — odpadają (nie mogą zmienić
    // przywróconych danych), innej bazy — zostają nietknięte.
    function storedEntries() {
      if (!outboxWorks()) return [];
      const { kopia, baza } = outboxOrigin();
      const mine = readOutbox().filter((entry) => entry.baza === baza);
      mine.forEach((entry) => stored.add(entry.id));
      finishEntries(mine.filter((entry) => entry.kopia !== kopia));
      return mine.filter((entry) => entry.kopia === kopia);
    }

    // Zapisuje poczekalnię: wpisy tej strony (najpierw wysłane, potem czekające) i nietknięte wpisy innych stron.
    // → false, gdy pamięć telefonu jest niedostępna albo pełna.
    function storeEntries() {
      const list = readOutbox();
      const mine = [...sending, ...waiting].map(storableEntry).filter(Boolean);
      if (!mine.length && !list.length) return true;
      const ids = new Set(mine.map((entry) => entry.id));
      const others = list.filter((entry) => !ids.has(entry.id) && !finished.has(entry.id));
      try {
        storage.setItem(OUTBOX_KEY, JSON.stringify([...others, ...mine]));
      } catch (error) {
        console.warn("SowieCloud: nie udało się odłożyć zmian w pamięci telefonu", error);
        return false;
      }
      ids.forEach((id) => stored.add(id));
      return true;
    }

    // Paczki załatwione (bezpieczne w bazie albo niepotrzebne): znikają z kolejek i z localStorage.
    function finishEntries(entries) {
      if (!entries.length) return;
      for (const entry of entries) {
        finished.add(entry.id);
        if (sending.includes(entry)) sending.splice(sending.indexOf(entry), 1);
      }
      waiting = waiting.filter((entry) => !finished.has(entry.id));
      if (entries.some((entry) => stored.has(entry.id))) storeEntries();
    }

    // Zapis się nie udał. Baza go odrzuciła — paczka odpada (następna próba skończyłaby się tak samo); inny powód (np.
    // przeglądarka zamyka stronę) — paczka wraca do poczekalni.
    function returnEntry(entry, error) {
      if (REFUSED.includes(error?.code)) {
        finishEntries([entry]);
      } else if (sending.includes(entry)) {
        sending.splice(sending.indexOf(entry), 1);
        waiting.push(entry);
        storeEntries();
      }
    }

    // Paczki, których numer widać w profilu, już doszły (strona zniknęła, zanim zdążyła je skreślić).
    function dropDelivered(savedProfile) {
      const left = undelivered(waiting, savedProfile?.[WRITE_FIELD]?.[device.deviceId]);
      finishEntries(waiting.filter((entry) => !left.includes(entry)));
    }

    // Dokument z bazy z dołożonymi zmianami, które jeszcze czekają na wysłanie (żeby strona pokazała je od razu).
    function withWaiting(path, data, entries = waiting) {
      let result = data;
      for (const entry of entries) {
        for (const op of entry.ops) {
          if (op.type !== "set" || op.path !== path) continue;
          result = applyPatch(clone(result) || {}, rebaseWrite(op, entry.przed?.[path], result), now());
        }
      }
      return result;
    }

    // Dokumenty do porównania przed dosłaniem: świeże z serwera, a bez sieci — z pamięci telefonu (`server: false`).
    // null — nie wolno dosyłać: przywracanie kopii w toku albo jeszcze nieznane tej stronie, albo brak dokumentu.
    async function currentDocs(paths) {
      const read = async (source, list) =>
        new Map(await Promise.all(list.map(async (path) => [path, await backend.getDoc(path, source)])));
      if (isOnline()) {
        try {
          const docs = await withLimit(read("server", [PATHS.meta, ...paths]), OUTBOX_WAIT_MS);
          const restore = docs.get(PATHS.meta)?.[RESTORE_FIELD]?.id || "";
          return restore && restore !== device.przywrocenie ? null : { docs, server: true };
        } catch (_error) {
          // Bez odpowiedzi serwera — niżej pamięć telefonu.
        }
      }
      try {
        const docs = await read("cache", paths);
        return [...docs.values()].every(Boolean) ? { docs, server: false } : null;
      } catch (_error) {
        return null;
      }
    }

    // Dosyła czekające paczki po kolei: skreśla te, które już doszły, resztę dopasowuje do obecnych dokumentów
    // (rebaseWrite) i wysyła. Bez serwera idą tylko świeże i pewne (jak zwykły zapis bez sieci), reszta czeka dalej.
    async function deliver() {
      for (;;) {
        if (writesBlocked || restoredHere) return;
        // Inna karta mogła w międzyczasie wysłać i skreślić te same paczki.
        const inStorage = new Set(readOutbox().map((entry) => entry.id));
        waiting = waiting.filter((entry) => !stored.has(entry.id) || inStorage.has(entry.id));
        finishEntries(waiting.filter((entry) => entry.kopia !== outboxOrigin().kopia));
        if (!waiting.length) return;
        const batch = waiting.slice();
        const paths = new Set(
          batch.flatMap((entry) => entry.ops.filter((op) => op.type === "set").map((op) => op.path)),
        );
        const current = await currentDocs([...new Set([PATHS.profile, ...paths])]);
        if (!current || writesBlocked || restoredHere) return;
        dropDelivered(current.docs.get(PATHS.profile));
        const ready = batch.filter(
          (entry) =>
            waiting.includes(entry) && (current.server || (!entry.niepewna && now() - entry.at <= OUTBOX_FRESH_MS)),
        );
        if (!ready.length) return;
        waiting = waiting.filter((entry) => !ready.includes(entry));
        for (const entry of ready) {
          const ops = entry.ops.map((op) => {
            if (op.type !== "set") return op;
            const doc = current.docs.get(op.path);
            const data = rebaseWrite(op, entry.przed?.[op.path], doc);
            current.docs.set(op.path, applyPatch(clone(doc) || {}, data, now()));
            return { ...op, data };
          });
          // Odświeżenie profilu, które właśnie trwa, nie zna jeszcze tej paczki (refreshProfileFromServer).
          if (ops.some((op) => op.path === PATHS.profile)) profileWrites += 1;
          commitNow(ops, entry);
        }
        storeEntries();
        // Strona zaczęła od pamięci telefonu — zanim zapisze coś swojego, przyjmuje profil porównany z serwerem.
        if (current.server && profileKnown) {
          adoptProfile(withWaiting(PATHS.profile, current.docs.get(PATHS.profile)));
        }
      }
    }

    // Dosyłanie w tle: po bramie przywracania kopii, jedno naraz; zapisy strony czekają na jego koniec (flush).
    function startDelivery() {
      if (!delivery && waiting.length && isReadyFlag) {
        delivery = Promise.resolve(restoreGate)
          .then(() => confirmGate)
          .then(deliver)
          .catch((error) => logError("SowieCloud: nie udało się dosłać zapisów", error))
          .then(() => {
            delivery = null;
          });
      }
      return Promise.resolve(delivery).then(() => Promise.all([...pendingCommits]));
    }

    // Strona schodzi z ekranu. Tło (`closing: false`) — zapis do bazy jak zwykle, a paczki jeszcze niepotwierdzone także
    // do poczekalni. Wyjście (`closing: true`) — baza nie zdąży, więc wszystko, co niewysłane, tylko do poczekalni.
    function suspend({ closing = false } = {}) {
      if (!isReadyFlag || !outboxWorks()) {
        flush();
        return;
      }
      if (writesBlocked || restoredHere) return;
      if (closing || restoreGate || confirmGate || delivery || freshGate) {
        const entry = buildEntry();
        if (entry.ops.length) waiting.push(entry);
      } else {
        flush();
      }
      const safe = storeEntries();
      if (safe) clearDraft();
      else stopWaiting();
      if (!safe || !closing) startDelivery();
    }

    // Strona wróciła na ekran albo wróciła sieć: dosyła to, co jeszcze czeka, i sprawdza, czy ktoś nie grał na innym
    // urządzeniu.
    function resume() {
      const delivered = startDelivery();
      if (!isReadyFlag || !outboxWorks() || !profileKnown || writesBlocked || restoredHere) return;
      if (freshGate || !isOnline() || now() - freshAt < FRESH_GAP_MS) return;
      refreshFromServer(delivered);
    }

    // --- profil -----------------------------------------------------------------
    // Profil w pamięci (ten sam obiekt — zmiany tylko przez updateProfile / increment).
    function getProfile() {
      return profile;
    }

    // Zmiana profilu funkcją mutator i zapis za delayMs (domyślnie 30 s; przed startem — po starcie).
    function updateProfile(mutator, { delayMs = DELAYS.profile } = {}) {
      if (!isReadyFlag) {
        whenReady(() => updateProfile(mutator, { delayMs }));
        return profile;
      }
      mutator(profile);
      schedule(delayMs);
      return profile;
    }

    // Licznik profilu (np. stats.leaves) — w bazie increment(), więc sumy z kilku urządzeń się nie gubią.
    function incrementProfile(path, amount = 1, { delayMs = DELAYS.profile } = {}) {
      const value = Number(amount) || 0;
      if (!value) return;
      if (!isReadyFlag) {
        whenReady(() => incrementProfile(path, value, { delayMs }));
        return;
      }
      profileCounters.add(path);
      const parts = path.split(".");
      setPath(profile, parts, (Number(getPath(profile, parts)) || 0) + value);
      profileIncrements.set(path, (profileIncrements.get(path) || 0) + value);
      schedule(delayMs, { soon: false });
    }

    // Odbiorca podmiany profilu nowszym z serwera; zwraca funkcję odłączenia.
    function onProfileReload(listener) {
      profileListeners.add(listener);
      return () => profileListeners.delete(listener);
    }

    // Odbiorca podmiany dokumentu gry zręcznościowej nowszym z serwera (id gry, dokument); zwraca funkcję odłączenia.
    function onGameReload(listener) {
      gameListeners.add(listener);
      return () => gameListeners.delete(listener);
    }

    // --- gry ----------------------------------------------------------------------
    // Dokument gry w pamięci (pusty obiekt, gdy brak).
    function game(gameId) {
      return games.get(gameId) || {};
    }

    // Dokument gry — z pamięci albo wczytany z bazy.
    async function loadGame(gameId) {
      await ready;
      if (games.has(gameId)) return games.get(gameId);
      return loadGameDoc(gameId);
    }

    // Zmiana dokumentu gry (funkcja albo obiekt do scalenia) i zapis za delayMs.
    function updateGame(gameId, mutator, { delayMs = DELAYS.game } = {}) {
      if (!isReadyFlag) {
        whenReady(() => updateGame(gameId, mutator, { delayMs }));
        return;
      }
      const doc = ensureGameDoc(gameId);
      if (typeof mutator === "function") mutator(doc);
      else Object.assign(doc, mutator);
      schedule(delayMs);
    }

    // Licznik dokumentu gry (historyCount) zapisywany przez increment().
    function incrementGame(gameId, path, amount) {
      const doc = ensureGameDoc(gameId);
      const parts = path.split(".");
      setPath(doc, parts, (Number(getPath(doc, parts)) || 0) + amount);
      if (!gameIncrements.has(gameId)) gameIncrements.set(gameId, new Map());
      const map = gameIncrements.get(gameId);
      map.set(path, (map.get(path) || 0) + amount);
    }

    // `mode` — tryb gry z osobnymi rekordami (np. Sowie Tory: „nieskonczony”); bez trybu — rekordy poziomu jak dotąd.
    function records(gameId, difficulty, mode) {
      const entry = profile.records?.[gameId] || {};
      if (!difficulty) return entry;
      return entry[recordKey(difficulty, mode)] || {};
    }

    // Top 10 poziomu (i trybu) z dokumentu gry. `fresh` — najpierw sprawdza dokument na serwerze (wyniki z innego
    // urządzenia; najwyżej CONFIRM_WAIT_MS, nie częściej niż co FRESH_GAP_MS); bez odpowiedzi — to, co jest w telefonie.
    async function topRuns(gameId, difficulty = "arcade", mode, { fresh = false } = {}) {
      await loadGame(gameId);
      const known = now() - (freshGames.get(gameId) ?? -Infinity) < FRESH_GAP_MS;
      if (fresh && !known && outboxWorks() && isOnline() && !unknownGames.has(gameId)) {
        await withLimit(refreshGameFromServer(gameId), CONFIRM_WAIT_MS).catch(() => {});
      }
      return clone(game(gameId).top10?.[recordKey(difficulty, mode)] || []);
    }

    // Ostatnie rozgrywki z historii gry (najnowsze najpierw).
    async function history(gameId, limit = 10) {
      await ready;
      const rows = await backend.query(PATHS.history(gameId), { orderBy: "at", direction: "desc", limit });
      return rows.map((row) => row.data);
    }

    // Koniec rozgrywki: rekordy, top 10, statystyki, historia, rekord dnia (1 zapis zbiorczy).
    function submitRun(gameId, result = {}) {
      if (!isReadyFlag) {
        whenReady(() => submitRun(gameId, result));
        return null;
      }
      const difficulty = String(result.difficulty || "arcade");
      const key = recordKey(difficulty, result.mode);
      const entry = { score: Math.floor(Number(result.score) || 0), difficulty, at: now() };
      if (key !== difficulty) entry.mode = String(result.mode);
      for (const key of ["distance", "height", "leaves", "durationMs"]) {
        if (Number.isFinite(Number(result[key])) && result[key] !== null && result[key] !== undefined) {
          entry[key] = Math.floor(Number(result[key]));
        }
      }
      entry.daily = Boolean(result.daily);
      entry.seed = result.seed ?? null;

      profile.records ||= {};
      const record = (profile.records[gameId] ||= {});
      const best = (record[key] ||= {});
      // Rekord (max) zapisujemy tylko przy poprawie — Firestore nie ma operacji „max”.
      const newRecord = entry.score > (Number(best.bestScore) || 0);
      for (const [key, field] of [
        ["score", "bestScore"],
        ["distance", "bestDistance"],
        ["height", "bestHeight"],
      ]) {
        if (key in entry && entry[key] > (Number(best[field]) || 0)) best[field] = entry[key];
      }
      record.lastPlayedAt = entry.at;
      incrementProfile(`records.${gameId}.runs`, 1, { delayMs: 0 });

      const doc = ensureGameDoc(gameId);
      doc.top10 ||= {};
      const top = insertTop(doc.top10[key], entry, TOP_LIMIT);
      doc.top10[key] = top.list;

      if (entry.daily) {
        const metric = platform.GAME_REGISTRY?.find((item) => item.id === gameId)?.dailyMetric || "score";
        const today = dayKey(entry.at);
        const value = Number(entry[metric] ?? entry.score) || 0;
        doc.dailyBest = trimDaily(
          { ...(doc.dailyBest || {}), [today]: Math.max(Number(doc.dailyBest?.[today]) || 0, value) },
          today,
        );
      }

      pendingOps.push({ type: "add", collection: PATHS.history(gameId), data: { ...entry, at: serverTime() } });
      incrementGame(gameId, "historyCount", 1);
      flush();
      if ((Number(doc.historyCount) || 0) > HISTORY_TRIM_AT) trimHistory(gameId);
      return { newRecord, place: top.place, best: clone(best) };
    }

    // Przycina historię do 50 najnowszych wpisów (bez polityki TTL — Analiza 1, rozdział 4.3).
    async function trimHistory(gameId) {
      const doc = ensureGameDoc(gameId);
      const excess = (Number(doc.historyCount) || 0) - HISTORY_LIMIT;
      if (excess <= 0) return 0;
      let rows = [];
      try {
        rows = await backend.query(PATHS.history(gameId), { orderBy: "at", direction: "asc", limit: excess });
      } catch (error) {
        console.warn("SowieCloud: nie udało się przyciąć historii", error);
        return 0;
      }
      if (!rows.length) return 0;
      rows.forEach((row) => pendingOps.push({ type: "delete", path: row.path }));
      incrementGame(gameId, "historyCount", -rows.length);
      await flush();
      return rows.length;
    }

    // --- gry idle -----------------------------------------------------------------
    // Stan gry idle (pole `state` — JSON w tekście) albo null.
    async function loadGameState(gameId) {
      const doc = await loadGame(gameId);
      if (typeof doc.state !== "string") return null;
      try {
        return JSON.parse(doc.state);
      } catch (_error) {
        return null;
      }
    }

    // Zapis stanu gry idle: nowy numer zapisu (`rev`) i urządzenie tylko przy zmianie stanu; `summary` trafia też do
    // profilu (Rekordy, Akademia); immediate — zapis za 2 s zamiast 30 s.
    function saveGameState(gameId, state, { immediate = false, summary = null, saveVersion = null } = {}) {
      if (!isReadyFlag) {
        whenReady(() => saveGameState(gameId, state, { immediate, summary, saveVersion }));
        return;
      }
      const doc = ensureGameDoc(gameId);
      const serialized = JSON.stringify(state);
      doc.saveVersion = Number(saveVersion ?? state?.version ?? 1) || 1;
      if (doc.state !== serialized) {
        doc.state = serialized;
        doc.clientSavedAt = now();
        doc.deviceId = device.deviceId;
        doc.rev = (Number(doc.rev) || 0) + 1;
      }
      if (summary && typeof summary === "object") {
        doc.summary = clone(summary);
        profile.records ||= {};
        profile.records[gameId] = { ...(profile.records[gameId] || {}), ...clone(summary) };
      }
      schedule(immediate ? DELAYS.idleImportant : DELAYS.idle);
    }

    // --- Sowi Bank: portfel Wypluffków (Analiza 7b, rozdz. 8 i 12) ---------------------------
    // Wypluffki są na niby: saldo zmienia admin w panelu `Admin/`, gra tylko wydaje. Zakupy i operacje panelu idą
    // transakcjami (tylko z siecią), prośby o doładowanie zwykłym zapisem (bez sieci czekają w kolejce SDK).
    let wallet = null;
    let walletKnown = false;
    let walletWatch = null;
    let walletLoading = null;
    const walletListeners = new Set();

    // Nowy stan portfela w pamięci i powiadomienie odbiorców (kopie).
    function setWallet(raw) {
      wallet = raw ? normalizeWallet(raw) : null;
      walletKnown = true;
      for (const listener of walletListeners) {
        try {
          listener(clone(wallet));
        } catch (error) {
          logError("SowieCloud: błąd odbiorcy portfela", error);
        }
      }
    }

    // Jednorazowy odczyt (pamięć telefonu, potem serwer). Nieznany portfel (np. brak reguł) zostaje „nieznany”.
    // `fresh` (od 2026-12-01): najpierw serwer — strona bez nasłuchu portfela (np. gra po transakcji zapasu) nie
    // dostaje z pamięci telefonu stanu sprzed transakcji; bez sieci — jak zwykły odczyt.
    async function loadWallet({ fresh = false } = {}) {
      await ready;
      if (fresh && backend) {
        try {
          setWallet(await backend.getDoc(PATHS.wallet, "server"));
          return clone(wallet);
        } catch (_error) {
          // bez sieci — odczyt z pamięci telefonu niżej
        }
      }
      walletLoading ||= readDoc(PATHS.wallet).then((result) => {
        walletLoading = null;
        if (result.known) setWallet(result.data);
        return clone(wallet);
      });
      return walletLoading;
    }

    // Nasłuch portfela (doładowanie od admina widać od razu). Startuje przy pierwszym odbiorcy.
    function onWallet(listener) {
      walletListeners.add(listener);
      if (walletKnown) listener(clone(wallet));
      ready.then(() => {
        if (!walletWatch && backend) {
          walletWatch = backend.subscribe(PATHS.wallet, (data, meta = {}) => {
            if (data || !meta.fromCache) setWallet(data);
          });
          if (!walletKnown) loadWallet();
        }
      });
      return () => walletListeners.delete(listener);
    }

    // Bank działa z siecią i z prawdziwą bazą (albo z pamięcią w testach — ?cloud=memory). Bez SDK — „offline”.
    function bankAvailable() {
      if (!isReadyFlag) return "laczenie";
      if (!isOnline() || fallbackReason === "sdk" || !backend?.transact) return "offline";
      return "online";
    }

    // Błąd transakcji banku z powodem (`bankReason`) — przerywa transakcję bez zapisu.
    function bankFail(reason) {
      const error = new Error(`Sowi Bank: ${reason}`);
      error.bankReason = reason;
      return error;
    }

    // Transakcja banku → { ok: true, …wynik } albo { ok: false, reason } (offline, powód z bankFail, blad).
    async function bankTransaction(paths, compute) {
      await ready;
      if (bankAvailable() !== "online") return { ok: false, reason: "offline" };
      try {
        const result = await backend.transact(paths, compute);
        return { ok: true, ...(result || {}) };
      } catch (error) {
        if (error?.bankReason) return { ok: false, reason: error.bankReason };
        logError("SowieCloud: operacja Sowiego Banku nie powiodła się", error);
        return { ok: false, reason: "blad" };
      }
    }

    // Pomocnicze banku: liczba całkowita, poprawna kwota, notatka przycięta do limitu, wpis wyciągu i zapis portfela ze
    // znacznikiem zmiany.
    const toInt = (value) => Math.floor(Number(value));
    const validAmount = (value) => Number.isInteger(value) && value > 0 && value <= BANK_LIMITS.maxKwota;
    const note = (value) =>
      String(value ?? "")
        .trim()
        .slice(0, BANK_LIMITS.maxNotka);
    const historyOp = (entry) => ({
      type: "add",
      collection: PATHS.walletHistory,
      data: { ...entry, at: serverTime() },
    });
    const walletOp = (data) => ({ type: "set", path: PATHS.wallet, data: { ...data, zmieniono: serverTime() } });

    // Gracz: zakup rzeczy za Wypluffki (cenę liczy wywołujący z katalogu — shared/meta/wypluffki.js).
    function buyPremium({ id, price } = {}) {
      const cena = toInt(price);
      if (!WALLET_ITEM.test(String(id || "")) || !validAmount(cena))
        return Promise.resolve({ ok: false, reason: "unknown" });
      return bankTransaction([PATHS.wallet], ([raw]) => {
        if (!raw) throw bankFail("brak-portfela");
        const current = normalizeWallet(raw);
        if (current.kupione[id]) throw bankFail("owned");
        if (current.saldo < cena) throw bankFail("saldo");
        const saldo = current.saldo - cena;
        return {
          ops: [
            walletOp({ saldo, wydano: current.wydano + cena, kupione: { [id]: { at: serverTime(), cena } } }),
            historyOp({ zmiana: -cena, saldoPo: saldo, rodzaj: "zakup", kod: id }),
          ],
          result: { saldo, id, cena },
        };
      });
    }

    // Gracz: zakup wielokrotny (Analiza 7b, rozdz. 12.5 — od 2026-12-01). Rzecz z `powtarzalny: true` nie trafia do
    // dziennika `kupione` (tam są rzeczy „na zawsze”, kupowane raz) — Wypluffki idą za paczkę, a `amount` sztuk do
    // zapasu `zapasy[key]`. `use` sztuk od razu zużytych w tej samej transakcji („Kup 5 ruchów i graj dalej”).
    // Wpis w wyciągu: „zakup” z kodem rzeczy i liczbą sztuk (`ilosc`).
    function buyStock({ id, price, key, amount, use = 0 } = {}) {
      const cena = toInt(price);
      const count = toInt(amount);
      const used = toInt(use) || 0;
      const valid =
        WALLET_ITEM.test(String(id || "")) &&
        WALLET_ITEM.test(String(key || "")) &&
        validAmount(cena) &&
        Number.isInteger(count) &&
        count > 0 &&
        count <= BANK_LIMITS.maxZapas &&
        Number.isInteger(used) &&
        used >= 0 &&
        used <= count;
      if (!valid) return Promise.resolve({ ok: false, reason: "unknown" });
      return bankTransaction([PATHS.wallet], ([raw]) => {
        if (!raw) throw bankFail("brak-portfela");
        const current = normalizeWallet(raw);
        if (current.saldo < cena) throw bankFail("saldo");
        const saldo = current.saldo - cena;
        const zapas = Math.min(BANK_LIMITS.maxZapas, (current.zapasy[key] || 0) + count - used);
        return {
          ops: [
            walletOp({ saldo, wydano: current.wydano + cena, zapasy: { [key]: zapas } }),
            historyOp({ zmiana: -cena, saldoPo: saldo, rodzaj: "zakup", kod: id, ilosc: count }),
          ],
          result: { saldo, id, cena, key, zapas, uzyto: used },
        };
      });
    }

    // Gra: zużycie sztuk z zapasu (np. 5 ruchów w trybie bez końca Sowich Trójek) — transakcją, więc dwa telefony nie
    // zużyją tej samej sztuki. Saldo się nie zmienia, wpisu w wyciągu nie ma. Za mało sztuk — „zapas”.
    function useStock({ key, amount } = {}) {
      const count = toInt(amount);
      if (!WALLET_ITEM.test(String(key || "")) || !Number.isInteger(count) || count <= 0) {
        return Promise.resolve({ ok: false, reason: "unknown" });
      }
      return bankTransaction([PATHS.wallet], ([raw]) => {
        if (!raw) throw bankFail("brak-portfela");
        const current = normalizeWallet(raw);
        const have = current.zapasy[key] || 0;
        if (have < count) throw bankFail("zapas");
        const zapas = have - count;
        return { ops: [walletOp({ zapasy: { [key]: zapas } })], result: { key, zapas, uzyto: count } };
      });
    }

    // Gracz: prośba o doładowanie („Hu-hu w kolejce”). Zwykły zapis — bez sieci czeka w kolejce SDK.
    async function requestTopUp({ kod, pakiet, kwota } = {}) {
      const amount = toInt(kwota);
      if (!WALLET_CODE.test(String(kod || "")) || typeof pakiet !== "string" || !pakiet || !validAmount(amount)) {
        return { ok: false, reason: "unknown" };
      }
      await ready;
      const data = { kod, pakiet: pakiet.slice(0, 40), kwota: amount, status: "czeka", at: serverTime() };
      commitNow([{ type: "set", path: PATHS.walletRequest(kod), data }]);
      return { ok: true, kod, pakiet: data.pakiet, kwota: amount, at: now() };
    }

    // Lista próśb albo wpisów wyciągu (najnowsze najpierw); błąd → pusta lista.
    async function listRows(collection, limit) {
      await ready;
      try {
        const rows = await backend.query(collection, { orderBy: "at", direction: "desc", limit });
        return rows.map((row) => ({ ...row.data, id: row.id }));
      } catch (error) {
        console.warn("SowieCloud: nie udało się wczytać listy Sowiego Banku", error);
        return [];
      }
    }

    // --- Sowi Bank: panel admina (hasło „KoziAdmin”) ---------------------------------------------
    // Czy to urządzenie jest zalogowane do panelu admina.
    function isAdmin() {
      return Boolean(device.admin);
    }

    // Hasło admina odblokowuje też połączenie z bazą na tym urządzeniu (panel nie pyta o hasło gracza).
    function unlockAdmin(password) {
      if (!checkAdminPassword(password)) return false;
      writeDevice({ admin: true, unlocked: true });
      unlockResolve();
      refreshStatus();
      return true;
    }

    // Wylogowanie z panelu admina (odblokowanie gracza zostaje).
    function lockAdmin() {
      writeDevice({ admin: false });
    }

    // Transakcja tylko dla zalogowanego admina.
    function adminTransaction(paths, compute) {
      if (!isAdmin()) return Promise.resolve({ ok: false, reason: "admin" });
      return bankTransaction(paths, compute);
    }

    // Założenie portfela (pierwsze wejście do panelu), opcjonalnie z prezentem powitalnym.
    function createWallet({ prezent = 0, notka = "" } = {}) {
      const amount = toInt(prezent) || 0;
      if (amount && !validAmount(amount)) return Promise.resolve({ ok: false, reason: "kwota" });
      return adminTransaction([PATHS.wallet], ([raw]) => {
        if (raw) throw bankFail("istnieje");
        const text = note(notka);
        const ops = [
          walletOp({
            schemaVersion: WALLET_VERSION,
            saldo: amount,
            doladowano: amount,
            wydano: 0,
            kupione: {},
            ogloszenie: "",
            promocja: null,
            ostatnieDoladowanie: amount ? { kwota: amount, notka: text, kod: null, at: serverTime() } : null,
            utworzono: serverTime(),
          }),
        ];
        if (amount)
          ops.push(historyOp({ zmiana: amount, saldoPo: amount, rodzaj: "doladowanie", kod: null, notka: text }));
        return { ops, result: { saldo: amount } };
      });
    }

    // Doładowanie: ręczne albo z prośby (`kod`) — prośbę da się zatwierdzić tylko raz. `bonus` — rzeczy z pakietu.
    function topUp({ kwota, notka = "", kod = null, bonus = [] } = {}) {
      const amount = toInt(kwota);
      if (!validAmount(amount)) return Promise.resolve({ ok: false, reason: "kwota" });
      if (kod && !WALLET_CODE.test(String(kod))) return Promise.resolve({ ok: false, reason: "kod" });
      const paths = kod ? [PATHS.wallet, PATHS.walletRequest(kod)] : [PATHS.wallet];
      return adminTransaction(paths, ([raw, request]) => {
        if (!raw) throw bankFail("brak-portfela");
        if (kod && !request) throw bankFail("brak-prosby");
        if (kod && request.status !== "czeka") throw bankFail("zalatwione");
        const current = normalizeWallet(raw);
        const saldo = current.saldo + amount;
        if (saldo > BANK_LIMITS.maxSaldo) throw bankFail("kwota");
        const text = note(notka);
        const data = {
          saldo,
          doladowano: current.doladowano + amount,
          ostatnieDoladowanie: { kwota: amount, notka: text, kod: kod || null, at: serverTime() },
        };
        const gifts = (Array.isArray(bonus) ? bonus : []).filter((id) => WALLET_ITEM.test(id) && !current.kupione[id]);
        if (gifts.length) data.kupione = Object.fromEntries(gifts.map((id) => [id, { at: serverTime(), cena: 0 }]));
        const ops = [
          walletOp(data),
          historyOp({ zmiana: amount, saldoPo: saldo, rodzaj: "doladowanie", kod: kod || null, notka: text }),
        ];
        if (kod) {
          ops.push({
            type: "set",
            path: PATHS.walletRequest(kod),
            data: { status: "zatwierdzone", kwotaPrzyznana: amount, notka: text, zalatwiono: serverTime() },
          });
        }
        return { ops, result: { saldo } };
      });
    }

    // Odrzucenie prośby o doładowanie (tylko czekającej).
    function rejectRequest({ kod, notka = "" } = {}) {
      if (!WALLET_CODE.test(String(kod || ""))) return Promise.resolve({ ok: false, reason: "kod" });
      return adminTransaction([PATHS.walletRequest(kod)], ([request]) => {
        if (!request) throw bankFail("brak-prosby");
        if (request.status !== "czeka") throw bankFail("zalatwione");
        return {
          ops: [
            {
              type: "set",
              path: PATHS.walletRequest(kod),
              data: { status: "odrzucone", kwotaPrzyznana: 0, notka: note(notka), zalatwiono: serverTime() },
            },
          ],
          result: {},
        };
      });
    }

    // Korekta: odjęcie Wypluffków (np. pomyłka) — saldo nie spada poniżej zera.
    function correct({ kwota, notka = "" } = {}) {
      const amount = toInt(kwota);
      if (!validAmount(amount)) return Promise.resolve({ ok: false, reason: "kwota" });
      return adminTransaction([PATHS.wallet], ([raw]) => {
        if (!raw) throw bankFail("brak-portfela");
        const current = normalizeWallet(raw);
        if (current.saldo < amount) throw bankFail("saldo");
        const saldo = current.saldo - amount;
        return {
          ops: [
            walletOp({ saldo, doladowano: Math.max(0, current.doladowano - amount) }),
            historyOp({ zmiana: -amount, saldoPo: saldo, rodzaj: "korekta", kod: null, notka: note(notka) }),
          ],
          result: { saldo },
        };
      });
    }

    // Zwrot zakupu: rzecz znika z dziennika, Wypluffki wracają.
    function refund({ id, notka = "" } = {}) {
      if (!WALLET_ITEM.test(String(id || ""))) return Promise.resolve({ ok: false, reason: "unknown" });
      return adminTransaction([PATHS.wallet], ([raw]) => {
        if (!raw) throw bankFail("brak-portfela");
        const current = normalizeWallet(raw);
        const item = current.kupione[id];
        if (!item) throw bankFail("brak");
        const saldo = current.saldo + item.cena;
        return {
          ops: [
            walletOp({ saldo, wydano: Math.max(0, current.wydano - item.cena), kupione: { [id]: deleteValue() } }),
            historyOp({ zmiana: item.cena, saldoPo: saldo, rodzaj: "zwrot", kod: id, notka: note(notka) }),
          ],
          result: { saldo, cena: item.cena },
        };
      });
    }

    // Ogłoszenie na górze Butiku i promocja procentowa na rzeczy za Wypluffki (do wybranego dnia).
    function announce({ ogloszenie = "", promocja = null } = {}) {
      const procent = toInt(promocja?.procent);
      const until = Number(promocja?.do) || 0;
      const promo =
        promocja && procent > 0 && procent <= BANK_LIMITS.maxPromo && until > 0 ? { procent, do: until } : null;
      if (promocja && !promo) return Promise.resolve({ ok: false, reason: "promocja" });
      return adminTransaction([PATHS.wallet], ([raw]) => {
        if (!raw) throw bankFail("brak-portfela");
        return { ops: [walletOp({ ogloszenie: note(ogloszenie), promocja: promo })], result: {} };
      });
    }

    // --- kopia zapasowa (W10, tylko panel admina) ---------------------------------------------------
    // Kopia czyta i zapisuje dokumenty przez `backend.raw` (REST API Firestore albo baza w pamięci) — z pominięciem
    // kolejki zapisów strony i pamięci telefonu. Wynik jak w Sowim Banku: `{ ok: true, … }` albo `{ ok: false, reason }`.

    // Dostęp do dokumentów po starcie połączenia.
    async function backupRaw() {
      await ready;
      if (!backend?.raw) throw Object.assign(new Error("Brak dostępu do bazy"), { reason: "offline" });
      return backend.raw;
    }

    // Powód porażki z błędu (kod odpowiedzi REST: brak sieci, odmowa reguł).
    function backupReason(error) {
      if (error?.reason) return error.reason;
      if (error?.status === 403) return "reguly";
      return isOnline() ? "blad" : "offline";
    }

    // Liczby planu przywrócenia dla podglądu i wyniku: `zapis` — z wpisami historii odtwarzanymi przez usunięcie
    // i zapis, `usuniecie` — tylko dokumenty, których po przywróceniu nie będzie.
    function planCounts(plan) {
      return {
        zapis: plan.write.length + plan.recreate.length,
        usuniecie: plan.remove.length,
        bezZmian: plan.same.length,
        zostaja: [...plan.keep],
      };
    }

    // „Pobierz kopię zapasową”: wszystkie dane SowieGry → `{ ok, backup, opis }` (plik zapisuje panel).
    async function backupDownload() {
      if (!isAdmin()) return { ok: false, reason: "admin" };
      try {
        const raw = await backupRaw();
        const backup = await buildBackup(await readBackupDocuments(raw), { project: raw.projectId, nowMs: now() });
        return { ok: true, backup, opis: describeBackup(backup.dokumenty) };
      } catch (error) {
        return { ok: false, reason: backupReason(error) };
      }
    }

    // Podgląd przywrócenia: sprawdzenie pliku (`problems`), opis kopii i obecnych danych, liczby planu.
    async function backupPreview(backup) {
      if (!isAdmin()) return { ok: false, reason: "admin" };
      const problems = await validateBackup(backup);
      if (problems.length) return { ok: false, reason: "kopia", problems };
      try {
        const current = await readBackupDocuments(await backupRaw());
        return {
          ok: true,
          utworzono: String(backup.utworzono || ""),
          kopia: describeBackup(backup.dokumenty),
          teraz: describeBackup(current),
          plan: planCounts(planRestore(backup.dokumenty, current)),
        };
      } catch (error) {
        return { ok: false, reason: backupReason(error) };
      }
    }

    // Znacznik przywrócenia w sowiegry/meta (zapis tylko tego pola; `withSchema` — bazy bez meta: dopisany też numer
    // schematu, bez którego reguły nie pozwolą utworzyć dokumentu).
    function restoreMarker(id, stan, withSchema) {
      const fields = {
        [RESTORE_FIELD]: {
          mapValue: {
            fields: {
              id: { stringValue: id },
              stan: { stringValue: stan },
              at: { timestampValue: new Date(now()).toISOString() },
            },
          },
        },
      };
      const mask = [RESTORE_FIELD];
      if (withSchema) {
        fields.schemaVersion = { integerValue: String(SCHEMA_VERSION) };
        mask.push("schemaVersion");
      }
      return { type: "merge", path: PATHS.meta, fields, mask };
    }

    /**
     * „Przywróć z pliku”: sprawdzenie kopii, kopia obecnego stanu (`przed(kopia)` — panel pobiera plik; błąd przerywa,
     * zanim cokolwiek się zmieni), znacznik „trwa” (otwarte gry wstrzymują zapisy), usunięcia, zapisy paczkami po
     * BACKUP_BATCH, znacznik „gotowe” (gry wczytują dane od nowa) i porównanie bazy z kopią 1:1. Ta strona po
     * przywróceniu niczego już nie zapisuje.
     */
    async function backupRestore(backup, { przed = null } = {}) {
      if (!isAdmin()) return { ok: false, reason: "admin" };
      const problems = await validateBackup(backup);
      if (problems.length) return { ok: false, reason: "kopia", problems };
      let raw = null;
      let current = null;
      try {
        raw = await backupRaw();
        current = await readBackupDocuments(raw);
      } catch (error) {
        return { ok: false, reason: backupReason(error) };
      }
      const before = await buildBackup(current, { project: raw.projectId, nowMs: now() });
      try {
        if (przed) await przed(before);
      } catch (_error) {
        return { ok: false, reason: "kopia-przed" };
      }
      const plan = planRestore(backup.dokumenty, current);
      const id = randomId("p-");
      restoredHere = true;
      writeDevice({ przywrocenie: id, przywrocenieCzeka: restorePaths() });
      const holding = restoreMarker(id, "trwa", !current[PATHS.meta]);
      const deletes = sortBackupPaths([...plan.remove, ...plan.recreate])
        .reverse()
        .map((path) => ({ type: "delete", path }));
      // Meta z kopii zapisuje się razem ze znacznikiem „trwa” — inaczej otwarte gry wróciłyby do zapisów w połowie.
      const puts = sortBackupPaths([...plan.write, ...plan.recreate]).map((path) => ({
        type: "put",
        path,
        fields:
          path === PATHS.meta
            ? { ...backup.dokumenty[path].fields, [RESTORE_FIELD]: holding.fields[RESTORE_FIELD] }
            : backup.dokumenty[path].fields,
      }));
      let done = 0;
      let check = null;
      try {
        await raw.commit([holding]);
        // Usunięcia osobno, przed zapisami (wpis historii gry jest wtedy tworzony od nowa — reguły nie pozwalają go
        // zmieniać).
        for (const group of [deletes, puts]) {
          for (let start = 0; start < group.length; start += BACKUP_BATCH) {
            const chunk = group.slice(start, start + BACKUP_BATCH);
            await raw.commit(chunk);
            done += chunk.length;
          }
        }
        // Sprawdzenie 1:1 jeszcze pod znacznikiem „trwa” — otwarte gry nie zapisują, a po „gotowe” przeładowują się
        // i mogą od razu zapisać coś swojego.
        try {
          check = compareBackup(backup.dokumenty, await readBackupDocuments(raw));
        } catch (_error) {
          check = null;
        }
        await raw.commit([restoreMarker(id, "gotowe", false)]);
      } catch (_error) {
        try {
          await raw.commit([restoreMarker(id, "przerwane", false)]);
        } catch (_secondError) {
          // Bez sieci — znacznik „trwa” sam wygaśnie po RESTORE_HOLD_MS.
        }
        return { ok: false, reason: "przerwane", zrobione: done, wszystkie: deletes.length + puts.length };
      }
      return {
        ok: true,
        ...planCounts(plan),
        zgodne: Boolean(check?.same),
        roznice: check ? [...check.missing, ...check.different, ...check.extra] : null,
      };
    }

    const backupApi = Object.freeze({ download: backupDownload, preview: backupPreview, restore: backupRestore });

    const bank = Object.freeze({
      wallet: () => clone(wallet),
      known: () => walletKnown,
      load: loadWallet,
      onWallet,
      available: bankAvailable,
      buy: buyPremium,
      // Zakupy wielokrotne (zapasy): kup paczkę, zużyj sztuki, ile jest w zapasie (z ostatnio znanego portfela).
      buyStock,
      useStock,
      stock: (key) => wallet?.zapasy?.[key] || 0,
      requestTopUp,
      requests: (limit = 20) => listRows(PATHS.walletRequests, limit),
      history: (limit = 30) => listRows(PATHS.walletHistory, limit),
      isAdmin,
      unlockAdmin,
      lockAdmin,
      create: createWallet,
      topUp,
      reject: rejectRequest,
      correct,
      refund,
      announce,
    });

    // --- API ------------------------------------------------------------------------
    const api = Object.freeze({
      ready,
      isReady: () => isReadyFlag,
      status: () => status,
      // Odbiorca statusu chmury (od razu dostaje obecny); zwraca funkcję odłączenia.
      onStatus(listener) {
        statusListeners.add(listener);
        listener(status);
        return () => statusListeners.delete(listener);
      },
      // Odbiorca konfliktu zapisów gry idle (nowszy zapis z innego urządzenia) — dostaje decide(load).
      onConflict(listener) {
        conflictListeners.add(listener);
        return () => conflictListeners.delete(listener);
      },
      // Czy stan tej gry trafia do bazy (gra jest w GAME_IDS — tej samej liście co w regułach Firestore). Gra spoza
      // listy (nowa gra przed publikacją reguł przez właściciela) zapisuje podsumowanie w profilu, a stan zostaje
      // w pamięci strony.
      savesGame: (gameId) => GAME_IDS.includes(gameId),
      // Łączenie stanu gry idle z nowszym zapisem z innego urządzenia (zamiast pytania); null — wyłącza.
      setMergeHandler(gameId, handler) {
        if (typeof handler === "function") mergeHandlers.set(gameId, handler);
        else mergeHandlers.delete(gameId);
      },
      onProfileReload,
      onGameReload,
      offlineReason: () => fallbackReason,
      backendKind: () => backend?.kind || null,
      deviceId: () => device.deviceId,
      // Ustawienia tylko tego urządzenia (np. „Płynność” — Analiza 6, W1): we wpisie urządzenia obok odblokowania
      // hasłem, nigdy w bazie (profil jest wspólny dla wszystkich urządzeń, a każde ma inną moc).
      devicePrefs: () => clone(isPlainObject(device.prefs) ? device.prefs : {}),
      // Dopisuje ustawienia urządzenia (scalanie z dotychczasowymi).
      setDevicePrefs(patch = {}) {
        if (!isPlainObject(patch)) return;
        writeDevice({ prefs: { ...(isPlainObject(device.prefs) ? device.prefs : {}), ...clone(patch) } });
      },
      isUnlocked,
      unlock,
      lock,
      profile: getProfile,
      updateProfile,
      increment: incrementProfile,
      records,
      submitRun,
      topRuns,
      history,
      game,
      loadGame,
      updateGame,
      loadGameState,
      saveGameState,
      flush,
      suspend,
      resume,
      bank,
      backup: backupApi,
      eventy: eventsApi,
    });

    start().catch((error) => {
      setStatus("blad");
      logError("SowieCloud: start nie powiódł się", error);
    });

    return api;
  }

  const internals = {
    SDK_VERSION,
    SDK_URL,
    HASLO_GRACZA,
    HASLO_ADMINA,
    WALLET_VERSION,
    BANK_LIMITS,
    WALLET_CODE,
    WALLET_ITEM,
    SCHEMA_VERSION,
    DEVICE_KEY,
    GAME_IDS,
    PATHS,
    DELAYS,
    PROFILE_COUNTERS,
    EMULATOR,
    MemoryBackend,
    createCloud,
    createFirestoreBackend,
    checkPassword,
    checkAdminPassword,
    normalizePassword,
    normalizeWallet,
    diff,
    applyPatch,
    insertTop,
    recordKey,
    trimDaily,
    trimAwards,
    normalizeProfile,
    normalizeEvents,
    lastEventEdition,
    defaultProfile,
    normalizeValue,
    dayKey,
    // Kopia zapasowa (W10) — także dla scripts/kopia-firestore.mjs (jeden format pliku).
    BACKUP_FORMAT,
    BACKUP_VERSION,
    BACKUP_BATCH,
    RESTORE_FIELD,
    RESTORE_WAIT_MS,
    RESTORE_HOLD_MS,
    // Poczekalnia zapisów (2026-12-29).
    OUTBOX_KEY,
    OUTBOX_WAIT_MS,
    OUTBOX_FRESH_MS,
    CONFIRM_WAIT_MS,
    CONFIRM_RETRY_MS,
    DRAFT_KEY,
    DRAFT_GAP_MS,
    PAGE_LOCK,
    FRESH_WAIT_MS,
    FRESH_GAP_MS,
    WRITE_FIELD,
    valuesBefore,
    rebaseWrite,
    undelivered,
    storableEntry,
    backupAllowedPath,
    sortBackupPaths,
    canonical,
    backupDigestText,
    backupChecksum,
    toRestValue,
    toRestFields,
    fromRestValue,
    fromRestFields,
    summarizeBackup,
    describeBackup,
    validateBackup,
    planRestore,
    compareBackup,
    readBackupDocuments,
    buildBackup,
    createRestRaw,
  };

  if (typeof module === "object" && module.exports) module.exports = internals;

  // ---------------------------------------------------------------------------
  // Start w przeglądarce
  // ---------------------------------------------------------------------------

  if (typeof window === "undefined" || typeof document === "undefined") return;

  const platform = window.SowiePlatform;
  if (!platform) {
    console.error("Brak SowiePlatform. Załaduj shared/sowie-platform.js przed sowie-cloud.js.");
    return;
  }

  // Wersja demo (E10, uwaga właściciela G2): strona demo.html (`<html data-sowie-demo>`) albo `?demo=1` włącza ją
  // w tej karcie, `?demo=0` wyłącza. W demo postęp jest tylko w pamięci strony (MemoryBackend, bez hasła, bez
  // Firestore i bez localStorage), nie ma Akademii, Butiku ani Galerii, a wejście do menu głównego (np. „Menu”
  // w grze) prowadzi do demo.html.
  function resolveDemo() {
    const page = document.documentElement.hasAttribute("data-sowie-demo");
    const value = new URLSearchParams(location.search).get("demo");
    try {
      if (page || value === "1") sessionStorage.setItem(DEMO_KEY, "1");
      else if (value === "0") sessionStorage.removeItem(DEMO_KEY);
      return page || sessionStorage.getItem(DEMO_KEY) === "1";
    } catch (_error) {
      return page || value === "1";
    }
  }

  const demo = resolveDemo();
  // Katalog strony (folder z index.html) z adresu tego skryptu: shared/sowie-cloud.js → katalog nadrzędny.
  const siteRoot = new URL("../", document.currentScript?.src || location.href);
  if (demo) {
    document.documentElement.classList.add("sowie-demo");
    const page = new URL(location.pathname, location.origin).href;
    // Ekran startowy (Sowia Dziupla — index.html) i dawne menu (menu.html) w demo → menu demo: Dziupli w demo nie ma.
    const home = ["index.html", "menu.html"].map((file) => new URL(file, siteRoot).href);
    if (page === siteRoot.href || home.includes(page)) {
      location.replace(new URL("demo.html", siteRoot).href);
    }
  }

  // Pamięć „urządzenia” w demo: odblokowane, nic nie trafia do localStorage.
  function demoStorage() {
    const items = new Map([[DEVICE_KEY, JSON.stringify({ unlocked: true, deviceId: "demo" })]]);
    return {
      get length() {
        return items.size;
      },
      key: (index) => [...items.keys()][index] ?? null,
      getItem: (key) => (items.has(key) ? items.get(key) : null),
      setItem: (key, value) => items.set(key, String(value)),
      removeItem: (key) => items.delete(key),
    };
  }

  // Tryb: ?cloud=memory | emulator | firestore (zapamiętany w tej karcie); w demo zawsze pamięć.
  // Na localhost domyślnie pamięć — lokalne uruchomienie nigdy nie zapisuje do produkcyjnej bazy.
  function resolveMode() {
    if (demo) return { mode: "memory", project: EMULATOR.projectId };
    const params = new URLSearchParams(location.search);
    let choice = null;
    const fromUrl = params.get("cloud");
    if (fromUrl) {
      choice = {
        mode: fromUrl,
        project: params.get("projekt"),
        event: params.get("event"),
        wskazowki: params.get("wskazowki"),
      };
      try {
        sessionStorage.setItem(MODE_KEY, JSON.stringify(choice));
      } catch (_error) {
        // Brak sessionStorage — tryb obowiązuje tylko na tej stronie.
      }
    } else {
      try {
        choice = JSON.parse(sessionStorage.getItem(MODE_KEY) || "null");
      } catch (_error) {
        choice = null;
      }
    }
    const allowed = ["memory", "emulator", "firestore"];
    if (!choice || !allowed.includes(choice.mode)) {
      const local = ["localhost", "127.0.0.1", "[::1]", "::1"].includes(location.hostname);
      choice = { mode: local ? "memory" : "firestore", project: null };
    }
    const project =
      typeof choice.project === "string" && /^demo-[a-z0-9-]{1,50}$/.test(choice.project)
        ? choice.project
        : EMULATOR.projectId;
    // Podgląd Sowiego Eventu działa tylko w pamięci strony — nigdy na bazie (Analiza 15, rozdz. 12).
    const preview =
      choice.mode === "memory" && EVENT_ID.test(String(choice.event || ""))
        ? { id: choice.event, wskazowki: /^\d{1,2}$/.test(choice.wskazowki || "") ? Number(choice.wskazowki) : null }
        : null;
    return { mode: choice.mode, project, preview };
  }

  const { mode, project, preview = null } = resolveMode();
  // Bieżąca gra po folderze strony — także wersja podglądowa (preview.path) z tym samym identyfikatorem.
  const currentGame =
    platform.GAME_REGISTRY.find((entry) =>
      [entry.path, entry.preview?.path].some((path) => path && location.pathname.includes(`/${path}`)),
    ) || null;
  const gameKinds = Object.fromEntries(platform.GAME_REGISTRY.map((entry) => [entry.id, entry.kind]));

  // Import SDK startuje od razu, równolegle z ekranem gry (także gdy czeka ekran hasła).
  const backendPromise =
    mode === "memory"
      ? null
      : mode === "emulator"
        ? createFirestoreBackend({
            config: { apiKey: "demo-api-key", projectId: project, appId: "demo-sowiegry" },
            emulator: { host: EMULATOR.host, port: EMULATOR.port },
          })
        : window.firebaseConfig
          ? createFirestoreBackend({ config: window.firebaseConfig })
          : Promise.reject(new Error("Brak config/firebase-config.js"));
  backendPromise?.catch(() => {});

  // Baza w pamięci strony; z podglądem eventu — od razu z włączonym eventem.
  function memoryBackend() {
    const memory = new MemoryBackend();
    if (preview) {
      const eventy = { aktywny: preview.id, edycje: { [preview.id]: 1 }, od: { [preview.id]: Date.now() } };
      memory.docs.set(PATHS.meta, { schemaVersion: SCHEMA_VERSION, games: [...GAME_IDS], eventy });
    }
    return memory;
  }

  const cloud = createCloud({
    platform,
    storage: demo ? demoStorage() : window.localStorage,
    connect: () => (backendPromise ? backendPromise : Promise.resolve(memoryBackend())),
    gameId: currentGame?.id || null,
    gameKinds,
    onLock: () => location.reload(),
    reload: () => location.reload(),
    isOnline: () => navigator.onLine !== false,
    eventPreview: preview,
    locks: navigator.locks || null,
    whenIdle: window.requestIdleCallback
      ? (fn) => window.requestIdleCallback(fn, { timeout: DRAFT_GAP_MS })
      : undefined,
  });

  // Wyzwanie dnia (?daily=1) i ziarno (?seed=) trafiają do historii i rekordów dnia bez zmian w grach.
  const urlParams = new URLSearchParams(location.search);
  window.SowieCloud = Object.freeze({
    ...cloud,
    submitRun: (gameId, result = {}) =>
      cloud.submitRun(gameId, { daily: urlParams.get("daily") === "1", seed: urlParams.get("seed"), ...result }),
    mode: () => mode,
    demo,
    gameId: () => currentGame?.id || null,
    helpers: Object.freeze({ trimAwards, trimDaily, dayKey, recordKey }),
  });

  // Telefon: przejście do innej aplikacji / blokada ekranu — wysyłamy kolejkę od razu. Wyjście ze strony — niewysłane
  // zmiany do poczekalni (dośle je następna strona).
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") cloud.suspend();
    else cloud.resume();
  });
  window.addEventListener("pagehide", () => cloud.suspend({ closing: true }));
  // Strona przywrócona przyciskiem „wstecz” prosto z pamięci przeglądarki: Firestore zamknął przy wyjściu swoją bazę
  // i nic by już nie zapisał, a dane mogą być stare — strona wczytuje się od nowa.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });
  window.addEventListener("online", () => {
    cloud.resume();
    cloud.flush();
  });
})();
