// Sowia Farma — arkusze Przychodni „Anty-Bul” (prośba właściciela z 2026-12-23): rozmowa z lekarzem (dymek dnia,
// sprawa pacjenta, zabieg dnia), „Karta Pacjenta” w rejestracji (pieczątki, bieżący pacjent, lista lekarzy) i oddanie
// lekarstwa choremu na ulicy (część okna „Rozmowa” — ui/friends.js przez `patient`). Zasady — sim/clinic.js, teksty
// i lekarze — data/clinic.js, portrety — ten sam rysunek co w środku przychodni (render/art/clinic.js). Bez emoji;
// błędy w nazwach („Anty-Bul”, „bul”, „Niekciej”…) są celowe.
import { dziupaki, plural } from "../config.js";
import { CURES, CURE_PRICE, DIPLOMA, DOCTORS, DOCTOR_IDS, NEED_NAMES, PATIENT_DATIVE } from "../data/clinic.js";
import { FRIENDS } from "../data/friends.js";
import { itemInfo } from "../data/items.js";
import { drawDoctor } from "../render/art/clinic.js";
import {
  askOpinion,
  clinicOf,
  cureCheck,
  currentCase,
  doctorLine,
  giveMedicine,
  giveNeeds,
  medicineFor,
  needsOf,
  planNeeds,
  takeCure,
} from "../sim/clinic.js";
import { activeCure } from "../sim/cures.js";
import { flowerIcon } from "./friend-icons.js";
import { iconElement, iconRatio } from "./icons.js";
import { button, el, finishRow, svgSpan } from "./sheets.js";
import { clinicIcon, doneIcon, medicineIcon, sparkleIcon, stampIcon } from "./svg-icons.js";
import { caseStepText } from "./texts.js";

const PORTRAIT_PX = Object.freeze({ talk: 84, list: 48 });
// Pudełko portretu (kafelki): bok i linia stóp — paw i bocian potrzebują więcej miejsca.
const PORTRAIT_BOX = Object.freeze({ piorkolog: [2.1, 1.98], szponobul: [2.0, 1.92], niekciej: [1.5, 1.32] });
const DEFAULT_BOX = Object.freeze([1.6, 1.44]);
const REASONS = Object.freeze({
  "juz-dzis": "Jeden zabieg dziennie wystarczy — następny jutro.",
  "bez-pieczatek": "Nie masz pieczątki. Dostaniesz ją za wyleczonego pacjenta.",
  "za-malo-dziupakow": "Za mało Dziupaków na zabieg.",
  "brak-skladnikow": "Jeszcze nie masz wszystkich składników.",
  zamknieta: "Przychodnia jest jeszcze zamknięta.",
});
const portraits = new Map();

/** Płótno z portretem lekarza `id` (kwadrat `px` pikseli, z pamięci). */
export function doctorCanvas(id, px) {
  const size = Math.max(16, Math.round(px));
  const key = `${id}|${size}`;
  let canvas = portraits.get(key);
  if (!canvas) {
    canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
    const [box, feet] = PORTRAIT_BOX[id] || DEFAULT_BOX;
    const context = canvas.getContext("2d");
    context.setTransform(size / box, 0, 0, size / box, 0, 0);
    drawDoctor(context, id, box / 2, feet);
    portraits.set(key, canvas);
  }
  return canvas;
}

/** „3 dowolne warzywa” — składnik sprawy z liczbą i odmianą. */
export const needText = (selector, count) => `${count} × ${plural(count, NEED_NAMES[selector] || ["", "", ""])}`;

/** „2 × Rzodkiewka, 1 × Mak” — co lekarz weźmie (ta sama rzecz z plecaka i ze skrzyni razem). */
export function planText(plan) {
  const sums = new Map();
  for (const { key, count } of plan || []) sums.set(key, (sums.get(key) || 0) + count);
  return [...sums].map(([key, count]) => `${count} × ${itemInfo(key).name}`).join(", ");
}

/**
 * Arkusze przychodni. ctx: { sheets (`show`), state(), toast(text), play(name, options), refresh(), save(), joy(),
 * onCured(id) (płatki nad pacjentem), thresholdNote(id, wynik) (zapowiedź nagrody przyjaźni — ui/friends.js) }.
 */
export function createClinicSheets(ctx) {
  const portrait = (id, size) => {
    const holder = el("span", "farma-portrait farma-doctor-portrait");
    holder.append(iconElement(doctorCanvas(id, size * iconRatio()), size, "farma-portrait-img"));
    return holder;
  };
  const gain = (icon, text, className = "") => {
    const node = el("p", `farma-talk-gain ${className}`.trim());
    node.append(svgSpan(icon), el("span", "", text));
    return node;
  };
  // Zmiana w zapisie: odświeżenie ekranu i zapis farmy.
  const changed = () => {
    ctx.refresh();
    ctx.save();
  };

  /** Część okna lekarza o bieżącym pacjencie (null — ten lekarz nie ma teraz z nim nic wspólnego). */
  function caseSection(state, id) {
    const entry = currentCase(state);
    if (!entry || entry.doctor !== id) return null;
    const box = el("section", "farma-group farma-case");
    box.dataset.case = entry.id;
    box.dataset.stage = entry.stage;
    box.append(
      el("h3", "", `Pacjent: ${FRIENDS[entry.who].short}`),
      el("p", "farma-case-bul", `„${entry.bul}”`),
      el("p", "farma-note", entry.diagnosis),
    );
    if (entry.stage !== "nowa") {
      box.append(gain(entry.stage === "lek" ? medicineIcon() : clinicIcon(), caseStepText(state)));
      return box;
    }
    const needs = needsOf(state, entry);
    const list = el("div", "farma-ingredients");
    for (const { selector, need, have, ok } of needs.list) {
      const chip = el(
        "span",
        `farma-ingredient${ok ? "" : " is-missing"}`,
        `${needText(selector, need)} (masz ${have})`,
      );
      chip.dataset.need = selector;
      if (ok) chip.prepend(svgSpan(doneIcon()));
      list.append(chip);
    }
    box.append(el("p", "farma-case-label", `Na lekarstwo „${entry.medicine}”:`), list);
    if (needs.ok)
      box.append(el("p", "farma-note farma-case-plan", `Lekarz weźmie: ${planText(planNeeds(state, entry))}.`));
    box.append(
      button(
        "Oddaj składniki",
        () => {
          const result = giveNeeds(ctx.state(), id);
          if (!result.ok) {
            ctx.toast(REASONS[result.reason] || "Tej sprawy już nie ma.");
            return;
          }
          ctx.play("babelki", { volume: 0.4 });
          ctx.toast(caseStepText(ctx.state()));
          changed();
          doctor(id);
        },
        { primary: true, disabled: !needs.ok, data: { clinicGive: entry.id } },
      ),
    );
    return box;
  }

  /** Część okna lekarza o zabiegu dnia (Niekciej nie ma zabiegu). */
  function cureSection(state, id) {
    const cureId = DOCTORS[id].cure;
    if (!cureId) return null;
    const cure = CURES[cureId];
    const active = activeCure(state);
    const box = el("section", "farma-group farma-cure");
    box.dataset.cure = cureId;
    box.append(el("h3", "", `Zabieg dnia: ${cure.name}`), el("p", "farma-note", `${cure.text} — do końca dnia.`));
    if (active) {
      box.append(
        gain(
          sparkleIcon(),
          active === cureId
            ? `Działa dziś! ${cure.note}`
            : `Dziś działa już: ${CURES[active].name}. Następny zabieg jutro.`,
        ),
      );
      return box;
    }
    const take = (pay) => {
      const result = takeCure(ctx.state(), id, pay);
      if (!result.ok) {
        ctx.toast(REASONS[result.reason] || "Teraz się nie da.");
        return;
      }
      ctx.play("lisc-zloty", { volume: 0.45 });
      ctx.toast(`${result.cure.name}: ${result.cure.text} — do końca dnia.`);
      ctx.joy();
      changed();
      doctor(id);
    };
    const row = el("div", "farma-cure-actions");
    const stamps = clinicOf(state).stamps;
    row.append(
      button(dziupaki(CURE_PRICE), () => take("dziupaki"), {
        primary: true,
        disabled: !cureCheck(state, id).ok,
        data: { cureBuy: "dziupaki" },
      }),
      button(`Pieczątka (masz ${stamps})`, () => take("pieczatka"), {
        disabled: !cureCheck(state, id, "pieczatka").ok,
        data: { cureBuy: "pieczatka" },
      }),
    );
    box.append(row);
    return box;
  }

  /** Rozmowa z lekarzem `id` (stuknięcie lekarza albo „Porozmawiaj” w rejestracji). → okno albo null. */
  function doctor(id) {
    const info = DOCTORS[id];
    if (!info) return null;
    const state = ctx.state();
    const content = el("div", "farma-talk farma-doctor");
    content.dataset.doctor = id;
    const head = el("div", "farma-talk-head");
    const about = el("div", "farma-talk-info");
    about.append(el("span", "farma-talk-place", info.name), el("span", "farma-note", info.about));
    head.append(portrait(id, PORTRAIT_PX.talk), about);
    const line = doctorLine(state, id);
    content.append(head, el("p", "farma-talk-bubble", line.text));
    if (line.mood) content.append(el("p", "farma-note farma-doctor-mood", line.mood));
    if (id === "niekciej") {
      // Druga opinia: Niekciej mówi to, co zawsze — i to wystarcza.
      const entry = currentCase(state);
      if (askOpinion(state).ok) {
        const note = `Druga opinia wpisana do karty: „Nie kce mi się”. ${FRIENDS[entry.who].short} może odetchnąć — skoro jemu się nie kce, to nic poważnego. ${caseStepText(state)}`;
        content.append(gain(medicineIcon(), note, "is-opinion"));
        ctx.play("ziewniecie", { volume: 0.5, pitch: 0.8 });
        changed();
      }
    }
    for (const section of [caseSection(state, id), cureSection(state, id)]) if (section) content.append(section);
    return ctx.sheets.show({
      title: info.title,
      content,
      className: "is-talk is-doctor",
      actions: [
        { label: "Karta Pacjenta", data: { clinicCard: "1" }, onClick: () => card() },
        { label: "Zamknij", onClick: (done) => done() },
      ],
    });
  }

  /** „Karta Pacjenta” (rejestracja): pieczątki, bieżący pacjent, zabieg dnia i lista lekarzy. */
  function card() {
    const state = ctx.state();
    const clinic = clinicOf(state);
    const content = el("div", "farma-clinic");
    const row = el("div", "farma-stamps");
    row.dataset.stamps = String(clinic.stamps);
    // Sześć miejsc na pieczątki; gdy pieczątek jest więcej — wszystkie pełne i liczba w opisie.
    for (let at = 0; at < DIPLOMA.cured; at += 1) row.append(svgSpan(stampIcon({ full: at < clinic.stamps })));
    content.append(
      row,
      el(
        "p",
        "farma-note",
        `Pieczątki: ${clinic.stamps}. Jedna pieczątka to jeden zabieg za darmo. Wyleczeni pacjenci: ${clinic.cured}.`,
      ),
      el(
        "p",
        "farma-note farma-clinic-diploma",
        clinic.diploma
          ? "Na ścianie wisi Twój dyplom Honorowej Asystentki!"
          : `Po ${DIPLOMA.cured} wyleczonych pacjentach — dyplom na ścianę i ${dziupaki(DIPLOMA.money)}.`,
      ),
    );
    const entry = currentCase(state);
    const patient = el("section", "farma-group farma-case");
    patient.append(el("h3", "", "W poczekalni"));
    if (entry) {
      patient.dataset.case = entry.id;
      patient.dataset.stage = entry.stage;
      patient.append(
        el("p", "farma-case-bul", `${FRIENDS[entry.who].short}: „${entry.bul}”`),
        el("p", "farma-note", entry.complaint),
        gain(entry.stage === "lek" ? medicineIcon() : clinicIcon(), caseStepText(state)),
      );
    } else patient.append(el("p", "farma-note", "Pusto! Wszyscy zdrowi. Nowy pacjent przyjdzie za kilka dni."));
    content.append(patient);
    const active = activeCure(state);
    if (active) content.append(gain(sparkleIcon(), `Zabieg dnia: ${CURES[active].name} — ${CURES[active].text}.`));
    const doctors = el("section", "farma-group");
    doctors.append(el("h3", "", "Przyjmują"));
    const list = el("ul", "farma-items farma-doctors");
    for (const id of DOCTOR_IDS) {
      const item = el("li", "farma-item");
      item.dataset.doctor = id;
      const picture = portrait(id, PORTRAIT_PX.list);
      picture.classList.add("farma-pic");
      item.append(
        picture,
        el("span", "farma-item-name", DOCTORS[id].title),
        el("span", "farma-note", DOCTORS[id].about),
        button("Porozmawiaj", () => doctor(id), { data: { talkDoctor: id } }),
      );
      list.append(finishRow(item));
    }
    doctors.append(list);
    content.append(doctors);
    return ctx.sheets.show({
      title: "Karta Pacjenta",
      content,
      className: "is-clinic",
      actions: [{ label: "Zamknij", primary: true, onClick: (done) => done() }],
    });
  }

  /** Podziękowanie pacjenta `who` po oddaniu lekarstwa: dymek i nagrody. */
  function medicine(who) {
    const state = ctx.state();
    const result = giveMedicine(state, who);
    if (!result.ok) {
      ctx.toast("To lekarstwo jest już oddane.");
      return null;
    }
    const friend = FRIENDS[who];
    const content = el("div", "farma-talk farma-cured");
    content.dataset.cured = result.entry.id;
    content.append(
      el("p", "farma-note", `${friend.short} bierze „${result.entry.medicine}” i bul mija jak ręką odjął.`),
      el("p", "farma-talk-bubble", result.entry.thanks),
      gain(sparkleIcon(), `+${dziupaki(result.entry.pay)}`),
      gain(stampIcon(), `+1 pieczątka w Karcie Pacjenta (masz ${result.stamps})`),
    );
    if (result.friend?.added)
      content.append(
        gain(
          flowerIcon(5),
          `+${result.friend.added} ${plural(result.friend.added, ["płatek", "płatki", "płatków"])} przyjaźni${result.friend.newFlowers > 0 ? " — nowy kwiatek!" : ""}`,
        ),
      );
    if (result.friend?.thresholds?.length)
      content.append(el("p", "farma-note farma-threshold", ctx.thresholdNote(who, result.friend)));
    if (result.diploma)
      content.append(
        gain(doneIcon(), `Dyplom Honorowej Asystentki wisi już w przychodni! +${dziupaki(DIPLOMA.money)}`, "is-flower"),
      );
    ctx.play(result.diploma ? "rekord" : "zakup", { volume: 0.45 });
    ctx.onCured(who);
    changed();
    return ctx.sheets.show({
      title: `${friend.short} — zdrowie wróciło!`,
      content,
      className: "is-talk",
      actions: [{ label: "Zamknij", primary: true, onClick: (done) => done() }],
    });
  }

  /**
   * Pacjent w oknie „Rozmowa” (ui/friends.js): { node — na co się skarży i co dalej, action — przycisk „Daj lekarstwo”,
   * gdy jest gotowe } albo null (osoba jest zdrowa).
   */
  function patient(who) {
    const state = ctx.state();
    const entry = currentCase(state);
    if (!entry || entry.who !== who) return null;
    const node = el("section", "farma-group farma-case");
    node.dataset.case = entry.id;
    node.dataset.stage = entry.stage;
    const ready = medicineFor(state, who);
    node.append(
      el("p", "farma-case-bul", `„${entry.bul}”`),
      el("p", "farma-note", entry.complaint),
      gain(
        ready ? medicineIcon() : clinicIcon(),
        ready
          ? `Masz lekarstwo „${entry.medicine}” — podaj je ${PATIENT_DATIVE[who]}!`
          : `Przychodnia „Anty-Bul”: ${caseStepText(state)}`,
      ),
    );
    return {
      node,
      action: ready
        ? { label: "Daj lekarstwo", primary: true, data: { giveMedicine: who }, onClick: () => medicine(who) }
        : null,
    };
  }

  return { doctor, card, patient, medicine };
}
