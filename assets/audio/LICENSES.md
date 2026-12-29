# Dźwięki SowieGry — pochodzenie i licencje

Wszystkie pliki w `assets/audio/sfx/` i `assets/audio/music/` zostały **wygenerowane kodem** skryptu
`scripts/make-audio.mjs` (syntezator zapisany w tym repozytorium, stałe ziarno losowania — wynik jest powtarzalny).
Nie zawierają cudzych nagrań, próbek ani fragmentów utworów. Wszystkie 18 melodii z `music/` (tabela niżej)
to własne kompozycje zapisane w tym samym skrypcie.

- Licencja plików dźwiękowych: **CC0 1.0** (domena publiczna) — jak paczki CC0 wymienione w Analizie 2 (rozdz. 2.4);
  właściciel projektu może ją zmienić.
- Narzędzie do kodowania MP3: `@breezystack/lamejs` 1.2.7 (LGPL-3.0) — używane wyłącznie przy budowie plików
  (zależność deweloperska), nie jest dołączane do strony; licencja narzędzia nie obejmuje wygenerowanych plików.

## Pliki

| Plik | Opis |
|---|---|
| `sfx/*.mp3` | 74 efekty (mono, 64 kb/s, 44,1 kHz): skok, podwójny skok, szybowanie (pętla), ślizg, lądowanie, liść, złoty liść, tęczowy liść, start Gorączki Monster, trafienie przez Pracu („pracu!”), trafienie przez Amic (bonk), kózka („meee”), start i koniec power-upu, plusk humbaka, zawołanie humbaka, start bonusu, dodatkowe życie, nowy rekord, kliknięcie, zakup, połączenie (merge), odliczanie, odliczanie — start, koniec gry (smutne „hu-hu”), sowa „hu-hu!”, dzwonek (zapowiedź Pracu), a dla Sowiej Farmy: gruchanie gołębia, chrumkanie warchlaków, deszcz (pętla), ziewnięcie Sówki, przekop (motyka), siew (szelest nasion), zbiór („pop”), kołysanka nocy (pozytywka), pogłaskanie roślinki w Zagrodzie (dzwoneczek z mruczeniem), głosy roślinek-zwierzątek (krówka „muu” z dzwoneczkiem, kurka „ko-ko”, owieczka „bee”, Kaczeńczyk „kwa”), odgłosy Pralni pod Bąbelkiem (bąbelki prania, szum bębna suszarki, „psss” żelazka parowego, tykanie sowy-robota, „fiu” wiatru, który porywa skarpetkę), a dla kopalni Sowiej Farmy: kilof w kamień, rozbity kamień, kryształ („dzyń!”), kilof w drewno („tok”), machnięcie skrzydłem, gwiazdka („pyk”), trafienie szkodnika („puf”), szelest skrzydełek, tupot pajączków, „ojej” (Sówka oberwała), łyk mikstury („glug”), ostrzeżenie (gwizdek), boss zmienia fazę („buuu”), umiejętność klasy, drabina w dół, skrzynka otwarta, fanfara wygranej z bossem, omdlenie, powrót na powierzchnię, a dla Sowich Fiolek: przelanie płynu i korek z dzwoneczkiem, a dla Sowiego Pupila: nutka kalimby, chrupanie, siorbanie, szczotka po futerku, pianka z bąbelkami, kichnięcie, czkawka i mała fanfara |
| `music/menu.mp3` | motyw menu — 112 BPM, C-dur, 8 taktów, pętla bez szwu (stereo, 96 kb/s) |
| `music/humbak.mp3` | pieśń humbaka (bonus) — 72 BPM, D-dur, 8 taktów, pady, pieśń wieloryba, krople, szum fal (stereo, 64 kb/s) |
| `music/ucieczka.mp3` | motyw Sowiej Ucieczki (bieg) — 125 BPM, G-dur (G–e–C–D), 8 taktów, bas ósemkami, marimba, melodia, perkusja (stereo, 80 kb/s) |
| `music/tory-biedronka.mp3` | Sowie Tory, plansza 1 (sklep Biedronka) — 118 BPM, F-dur (F–d–B–C), 8 taktów, sklepowy dżingiel: melodia trójkątną falą, bas ósemkami, marimba, perkusja (stereo, 48 kb/s) |
| `music/tory-festiwal.mp3` | Sowie Tory, plansza 2 (festiwal roślin) — 104 BPM, A-dur (A–fis–D–E), 8 taktów, flet (sinus z vibrato), bas półnutami, lekka perkusja (stereo, 48 kb/s) |
| `music/tory-prl.mp3` | Sowie Tory, plansza 3 (blokowisko PRL, pościg dzików) — 132 BPM, a-moll (a–F–G–E), 8 taktów, kwadratowy syntezator, gęsta perkusja (stereo, 48 kb/s) |
| `music/tory-amic.mp3` | Sowie Tory, plansza 4 (stacja Amic) — 126 BPM, D-dur (D–h–G–A), 8 taktów, piłokształtny syntezator z filtrem, bas ósemkami (stereo, 48 kb/s) |
| `music/chmury.mp3` | Sowa w Chmurach (lot) — 100 BPM, G-dur (G–e–C–D), 8 taktów, flet (sinus z vibrato) wznoszący się po akordach, bas półnutami, delikatna perkusja (stereo, 48 kb/s) |
| `music/ogrod.mp3` | Sowie Ogrody (ogród) — 84 BPM, F-dur (F–d–B–C), 8 taktów, miękki trójkąt z filtrem, bas półnutami, cicha perkusja (stereo, 48 kb/s) |
| `music/szklarnia.mp3` | Łącz i Hoduj (szklarnia) — 76 BPM, G-dur (G–e–C–D), 8 taktów, łagodna sinusoida z filtrem, bas półnutami, ledwie słyszalna perkusja (stereo, 48 kb/s) |
| `music/farma.mp3` | Sowia Farma (dzień na farmie) — 92 BPM, C-dur (C–a–F–G), 8 taktów, flet (sinus z vibrato), bas półnutami, cicha perkusja (stereo, 48 kb/s) |
| `music/farma-dom.mp3` | Sowia Farma (dom i szklarnia) — 70 BPM, F-dur (F–d–B–C), 8 taktów, miękki trójkąt z filtrem, bas półnutami, bez perkusji (stereo, 48 kb/s) |
| `music/farma-miasteczko.mp3` | Sowia Farma (ulica Sowiogrodu) — 112 BPM, G-dur (G–e–C–D), 8 taktów, kwadratowy syntezator z filtrem, bas ósemkami, perkusja (stereo, 48 kb/s) |
| `music/farma-pralnia.mp3` | Sowia Farma (Pralnia pod Bąbelkiem) — 104 BPM, C-dur (C–a–F–G), 8 taktów, szarpany trójkąt (pizzicato), bas ósemkami, lekka perkusja, „bąbelki” — krótkie sinusy z podjazdem w górę (stereo, 48 kb/s) |
| `music/farma-przedsionek.mp3` | Sowia Farma (Przedsionek kopalni, poziom 0) — 76 BPM, F-dur (F–a–B–C, F–d–g–C), 8 taktów, miękki trójkąt z filtrem, bas półnutami, ledwie słyszalny bęben, trzaskanie ogniska (stereo, 48 kb/s) |
| `music/farma-kopalnia.mp3` | Sowia Farma (kopalnia — zwiedzanie) — 80 BPM, a-moll (a–F–G–e, a–F–d–E), 8 taktów, dzwoneczki z echem, ksylofon, ciche tło akordu, krople wody, bas półnutami (stereo, 48 kb/s) |
| `music/farma-walka.mp3` | Sowia Farma (kopalnia — walka) — 132 BPM, a-moll (a–F–G–E, a–F–d–E), 8 taktów, pizzicato (krótka piła z filtrem), bas ósemkami, bębenki (stereo, 48 kb/s) |
| `music/farma-boss.mp3` | Sowia Farma (kopalnia — boss) — 120 BPM, d-moll (d–B–C–A, d–B–g–A), 8 taktów, organy-zabawki, bas ósemkami, marszowy bęben, chór „hu-hu” (stereo, 48 kb/s) |
| `music/pupil.mp3` | Sowi Pupil (pokoik) — 76 BPM, G-dur (G–e–C–D), 8 taktów, pozytywka: miękki trójkąt z filtrem, bas półnutami, bez perkusji (stereo, 40 kb/s) |
| `audio.json` | manifest: plik, rozmiar, długość, liczba próbek, początek dźwięku, podpis, głośność, pętla, limit głosów, odstęp, odcisk początku pętli |

## Nagrania właściciela (opcjonalne)

Własne nagrania „Hu-hu!” i „Pracu pracu!” (np. dyktafonem w telefonie) można podmienić bez programowania:

1. Zapisz nagranie jako WAV PCM 16 bit (np. w Audacity: „Eksportuj → WAV (16-bit PCM)”).
2. Umieść plik jako `assets/audio/glosy/hu-hu.wav` (sowa), `assets/audio/glosy/koniec-gry.wav` (smutne „hu-hu” po przegranej)
   albo `assets/audio/glosy/trafienie-pracu.wav` („pracu pracu!”). Nazwa pliku = nazwa efektu z `audio.json`.
3. Uruchom `node scripts/make-audio.mjs` — nagranie zastąpi syntezowany efekt (w manifeście pojawi się `"recorded": true`).
4. Podnieś `VERSION` w `sw.js`, żeby zainstalowana aplikacja pobrała nowe pliki.

Nagrania właściciela należą do właściciela projektu.
