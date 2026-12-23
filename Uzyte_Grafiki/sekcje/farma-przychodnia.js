// Atlas grafik — dział 22: Sowia Farma — Przychodnia „Anty-Bul” (prośba właściciela z 2026-12-23; błędy w nazwach są
// celowe). Budynek na ulicy Sowiogrodu i wnętrze — prawdziwy renderer świata (render/world.js, render/interior.js →
// drawClinicRoom), lekarze, znaczki i wyposażenie — render/art/clinic.js, ikonki SVG — ui/svg-icons.js: te same obrazki
// co w grze. Fasady zabitej deskami z kartką „Wkrótce otwarcie” nie ma w atlasie (grafika tymczasowa, jak przy Pralni).
import { DOCTORS, DOCTOR_IDS } from "../../SowiaFarma/data/clinic.js";
import { CLINIC_W, HOUSE_H, sceneFor } from "../../SowiaFarma/data/scenes.js";
import { TOWN, clinicBuilding } from "../../SowiaFarma/data/town.js";
import {
  drawClinicSign,
  drawDiploma,
  drawDoctor,
  drawDoctorCall,
  drawPlaster,
  drawReception,
  drawSnooze,
  drawStation,
  drawWaitingBench,
  plasterMark,
} from "../../SowiaFarma/render/art/clinic.js";
import { STILL } from "../../SowiaFarma/render/art/pose.js";
import { clinicOf, openClinic } from "../../SowiaFarma/sim/clinic.js";
import { clinicIcon, medicineIcon, stampIcon } from "../../SowiaFarma/ui/svg-icons.js";
import { drawSvg, fill, item } from "../kit.js";
import { DAY, FARMA, farmState, farmaScene, inTiles } from "./farma-kit.js";

const SQUARE = [130, 130];
const WALL = "#eaf6ff";
const FLOOR = "#eefaf5";
const PLACE = "W środku Przychodni „Anty-Bul” w Sowiogrodzie";

/** Stan farmy z otwartą przychodnią; `change(clinic, state)` — pacjent, pieczątki, dyplom. */
const clinicFarm = (change = null) =>
  farmState({}, (state) => {
    openClinic(state);
    change?.(clinicOf(state), state);
  });

const cardOf = (size, scale) => [Math.round(size[0] * scale), Math.round(size[1] * scale)];
const FRONT = [6, 5.6];
const front =
  (day = DAY.lato) =>
  (context, w, h) => {
    const building = clinicBuilding();
    return farmaScene(context, w, h, {
      scene: TOWN,
      state: clinicFarm((clinic, state) => (state.day = day)),
      look: { x: building.x + building.w / 2, y: 2.7 },
      minWorld: { width: FRONT[0], height: FRONT[1] },
    });
  };

/** Wycinek przychodni: `look` — środek kadru (null — całość z Sówką przy drzwiach), `size` — ile kafelków widać. */
const inside =
  (change = null, look = null, size = [CLINIC_W, HOUSE_H]) =>
  (context, w, h) => {
    const state = clinicFarm(change);
    return farmaScene(context, w, h, {
      scene: sceneFor("przychodnia", state),
      state,
      look,
      at: look ? null : { x: 2, y: HOUSE_H - 2 },
      minWorld: { width: size[0], height: size[1] },
    });
  };

const LOOKS = {
  bulolog: "Brązowy puchacz z uszkami, siwymi brwiami i żółtymi oczami, w białym fartuchu, ze stetoskopem na szyi.",
  dzupolog:
    "Czarno-biały dzięcioł z czerwonym czubkiem i bardzo długim żółtym dziobem, z okrągłym lusterkiem na czole, w białym fartuchu.",
  piorkolog:
    "Niebieski paw z rozłożonym zielonym ogonem w złote oczka i małą koroną na głowie, w białym fartuchu, z różowym lusterkiem.",
  szponobul:
    "Biały bocian na długich czerwonych nogach (na jednej plaster), z długim czerwonym dziobem, w miętowej kamizelce i czepku z serduszkiem.",
  oczolog:
    "Mała jasnobrązowa sówka w ogromnych okrągłych okularach, z koczkiem i różową wstążką, w białym fartuchu; oczy za szkłami są dwa razy większe.",
  niekciej:
    "Nikt nie wie, co to jest: fioletowa puchata kulka z półprzymkniętymi oczami, w niebieskiej szlafmycy w gwiazdki, zawinięta w różowy koc w kratę, na fioletowej pufie.",
};
const JOBS = {
  bulolog: "lekarz od każdego bulu",
  dzupolog: "lekarz od dziobów",
  piorkolog: "lekarz od piór",
  szponobul: "lekarz od nóg i pazurów",
  oczolog: "lekarka od oczu",
  niekciej: "nikt nie wie, od czego; zawsze odpowiada „Nie kce mi się”",
};
const POSTERS = {
  bulolog: "Plakat z sówką w plastrach i napisem „gdzie buli?”.",
  dzupolog: "Zielony plakat z trzema dziobami różnej długości i napisem „myj dziób!”.",
  piorkolog: "Owalne lustro w złotej ramie z różowym serduszkiem.",
  szponobul: "Plakat z trzema czerwonymi śladami stóp i napisem „raz, dwa, bul”.",
  oczolog: "Tablica do badania wzroku: HU, HUH, uhuhu i napis „to jest mrówka” z prawdziwą mrówką.",
  niekciej: "Fioletowa kartka ze znakiem zapytania, wisi krzywo na jednej pinezce.",
};

/** Rysunek w kafelkach: `size` — szerokość i wysokość w kafelkach, `at` — przesunięcie, `back` — tło. */
const inBox =
  (size, at, draw, back = FLOOR) =>
  (context, w, h) => {
    fill(context, w, h, back);
    const unit = Math.min(w / size[0], h / size[1]);
    inTiles(context, w / 2 - at[0] * unit, h / 2 - at[1] * unit, unit, () => draw(context));
  };
const svg = (text) => async (context, w, h) => {
  fill(context, w, h, "#fff6e3");
  await drawSvg(context, text, w, h, { pad: 22 });
};

export const SECTION = {
  id: "farma-przychodnia",
  title: "Sowia Farma — Przychodnia „Anty-Bul”",
  range: [17000, 17499],
  note: "Przychodnia w Sowiogrodzie, zaraz za Pralnią (otwiera się listem Wujka Romana). Błędy w nazwach — „Anty-Bul”, „Bulolog”, „Dzupolog”, „Szponobul”, „Niekciej”, „Oczolog” — są celowe. Lekarze ruszają się jak mieszkańcy; tu stoją spokojnie.",
  groups: [
    {
      title: "Budynek i wnętrze",
      items: [
        item(
          "farma:przychodnia:budynek",
          "Przychodnia „Anty-Bul”",
          "Jasnoniebieski budynek z różowym dachem, okrągłym znakiem z dwoma plastrami na krzyż i serduszkiem, szyldem „przychodnia Anty-Bul”, zasłonkami w oknach i miętowymi drzwiami z serduszkiem.",
          "Na ulicy Sowiogrodu za Pralnią, gdy przychodnia jest otwarta — stuknij, żeby wejść.",
          FARMA,
          front(),
          { size: cardOf(FRONT, 50) },
        ),
        item(
          "farma:przychodnia:budynek-zima",
          "Przychodnia „Anty-Bul” zimą",
          "Ten sam budynek ze śniegiem na dachu i soplami; znak z plastrami wystaje ze śniegu.",
          "Na ulicy Sowiogrodu w zimie.",
          FARMA,
          front(DAY.zima),
          { size: cardOf(FRONT, 50) },
        ),
        item(
          "farma:przychodnia:wnetrze",
          "Przychodnia w środku",
          "Rejestracja przy drzwiach, sześć stanowisk lekarzy z tabliczkami i plakatami, podłoga w kratkę i dwie niebieskie ławki poczekalni.",
          "Po wejściu do przychodni.",
          FARMA,
          inside(),
          { size: cardOf([CLINIC_W, HOUSE_H], 34) },
        ),
        item(
          "farma:przychodnia:rejestracja",
          "Rejestracja",
          "Biała lada z różowym blatem, na niej dzwonek, ulotki i słoik kolorowych lizaków; nad nią tablica „Karta Pacjenta” z sześcioma kółkami na pieczątki.",
          `${PLACE}, przy drzwiach — stuknij, żeby otworzyć Kartę Pacjenta.`,
          FARMA,
          inBox([3.6, 4], [1.5, 2.4], (context) => drawReception(context, 0, 3), WALL),
          { size: [234, 260] },
        ),
        ...[
          ["gazetka", "Ławka z gazetką", "Niebieska ławka, na niej gazetka „Sowie Wieści”.", 0],
          ["skarpetka", "Ławka ze skarpetką", "Niebieska ławka, na niej zapomniana różowa skarpetka.", 1],
        ].map(([key, name, what, at]) =>
          item(
            `farma:przychodnia:lawka-${key}`,
            name,
            what,
            `${PLACE}, w poczekalni — stuknij, żeby przeczytać, co na niej leży.`,
            FARMA,
            inBox([3.4, 1.6], [1.5, 0.55], (context) => drawWaitingBench(context, 0, 0, 3, at)),
            { size: [238, 112] },
          ),
        ),
        item(
          "farma:przychodnia:znak",
          "Znak przychodni",
          "Biało-różowa tarcza z dwoma plastrami na krzyż i czerwonym serduszkiem.",
          "Na dachu przychodni i na ścianie przy rejestracji.",
          FARMA,
          inBox([1.2, 1.2], [0, 0], (context) => drawClinicSign(context, 0, 0, 0.46), WALL),
          { size: SQUARE },
        ),
        item(
          "farma:przychodnia:dyplom",
          "Dyplom Honorowej Asystentki",
          "Biała kartka „DYPLOM” w złotej ramce, z różową pieczęcią.",
          `${PLACE}, na ścianie przy rejestracji (w miejscu znaku) — po sześciu wyleczonych pacjentach.`,
          FARMA,
          inBox([1.2, 1], [0, 0], (context) => drawDiploma(context, 0, 0), WALL),
          { size: [156, 130] },
        ),
      ],
    },
    {
      title: "Lekarze",
      note: "Ten sam rysunek stoi na stanowisku, w oknie rozmowy i na liście w Karcie Pacjenta.",
      items: DOCTOR_IDS.map((id) =>
        item(
          `farma:przychodnia:lekarz-${id}`,
          `${DOCTORS[id].title} — ${DOCTORS[id].name}`,
          LOOKS[id],
          `${PLACE} (${JOBS[id]}), w rozmowie i na liście lekarzy w Karcie Pacjenta.`,
          FARMA,
          inBox([2.2, 2.2], [0, -0.92], (context) => {
            drawDoctor(context, id, 0, 0, STILL);
            if (id === "niekciej") drawSnooze(context, 0, 0);
          }),
          { size: [170, 170] },
        ),
      ),
    },
    {
      title: "Tabliczki i plakaty nad stanowiskami",
      items: DOCTOR_IDS.map((id) =>
        item(
          `farma:przychodnia:plakat-${id}`,
          `Stanowisko: ${DOCTORS[id].title}`,
          `Tabliczka „${DOCTORS[id].title}”. ${POSTERS[id]}`,
          `${PLACE}, na ścianie za lekarzem.`,
          FARMA,
          inBox([2.1, 2.3], [0, 1.12], (context) => drawStation(context, id, 0), WALL),
          { size: [168, 184] },
        ),
      ),
    },
    {
      title: "Znaczki i ikonki",
      items: [
        item(
          "farma:przychodnia:znaczek-plaster",
          "Znaczek plasterka",
          "Beżowy plaster na jasnej okrągłej plakietce.",
          "Nad chorym mieszkańcem na ulicy Sowiogrodu (gdy dostał już dziś prezent).",
          FARMA,
          inBox([1, 1], [0, 0], (context) => plasterMark(context, 0, 0), "#e6f4fb"),
          { size: SQUARE },
        ),
        item(
          "farma:przychodnia:znaczek-lekarstwo",
          "Znaczek lekarstwa",
          "Miętowa buteleczka z korkiem i serduszkiem na różowej okrągłej plakietce.",
          "Nad chorym mieszkańcem, gdy jego lekarstwo jest gotowe — stuknij go i wybierz „Daj lekarstwo”.",
          FARMA,
          inBox([1, 1], [0, 0], (context) => plasterMark(context, 0, 0, true), "#e6f4fb"),
          { size: SQUARE },
        ),
        item(
          "farma:przychodnia:wykrzyknik",
          "Wykrzyknik nad lekarzem",
          "Czerwony wykrzyknik na żółtym kółku.",
          `${PLACE}, podskakuje nad lekarzem, do którego Sówka ma teraz sprawę.`,
          FARMA,
          inBox([0.8, 0.8], [0, 0], (context) => drawDoctorCall(context, 0, 0), WALL),
          { size: SQUARE },
        ),
        item(
          "farma:przychodnia:plaster",
          "Plaster",
          "Beżowy plaster z jaśniejszym opatrunkiem i kropeczkami.",
          "Na szyldzie i w znaku przychodni, na nodze Szponobula i na plakacie Bulologa.",
          FARMA,
          inBox([1.2, 1.2], [0, 0], (context) => drawPlaster(context, 0, 0, 0.9, -0.5), WALL),
          { size: SQUARE },
        ),
        item(
          "farma:przychodnia:ikonka",
          "Ikonka przychodni",
          "Różowe kółko z dwoma plastrami na krzyż i serduszkiem.",
          "Na mapie przy przychodni, na karcie „Poranek”, gdy przychodzi nowy pacjent, w oknach przychodni i w Przedsionku kopalni przy zabiegu dnia.",
          FARMA,
          svg(clinicIcon()),
          { size: [120, 120] },
        ),
        item(
          "farma:przychodnia:ikonka-lekarstwo",
          "Ikonka lekarstwa",
          "Miętowa buteleczka z korkiem i serduszkiem na białej etykiecie.",
          "W oknie lekarza, w Karcie Pacjenta i w rozmowie z chorym, gdy lekarstwo jest gotowe.",
          FARMA,
          svg(medicineIcon()),
          { size: [120, 120] },
        ),
        item(
          "farma:przychodnia:pieczatka",
          "Pieczątka",
          "Różowe kółko z czerwonym serduszkiem w przerywanej obwódce.",
          "W Karcie Pacjenta — jedna za każdego wyleczonego pacjenta (płaci się nią za zabieg dnia).",
          FARMA,
          svg(stampIcon()),
          { size: [120, 120] },
        ),
        item(
          "farma:przychodnia:pieczatka-pusta",
          "Miejsce na pieczątkę",
          "Puste kółko z szarą przerywaną obwódką.",
          "W Karcie Pacjenta, gdy brakuje pieczątek.",
          FARMA,
          svg(stampIcon({ full: false })),
          { size: [120, 120] },
        ),
      ],
    },
  ],
};
