// Sowi Pupil — kąpiel (Analiza 17, rozdz. 3.5): Kózkę się czesze, Sówkę suszy po kąpieli, a Humbaczka myje gąbką.
// Palec pociera zwierzątko, pasek rośnie, a na końcu Czystość jest pełna. Zasady: opieka.js (`wash`).
import { wash } from "../opieka.js";
import { shape, blob, inkOval, line } from "../zwierzak/rysunek.js";

const tool = (body) => `<svg viewBox="0 0 72 72" aria-hidden="true">${body}</svg>`;
const W = 3.4;
export const WASHING = Object.freeze({
  szczotka: {
    tytul: "Czesanie",
    opis: "Czesz sierść szczotką — przesuwaj palcem po futerku.",
    drobiny: ["klaczek", "klaczek", "gwiazdka"],
    dzwiek: "szczotka",
    koniec: "Kłaczki poleciały jak dmuchawce. Futerko lśni!",
    obraz: tool(
      `${shape("M8 24 H64 V38 C64 42 8 42 8 38 Z", "#c98a4b", W)}${line("M14 42 V56 M22 42 V58 M30 42 V58 M38 42 V58 M46 42 V58 M54 42 V58 M60 42 V56", 3, "#3b2f4a")}${line("M14 30 H56", 3, "#ffffff")}`,
    ),
  },
  suszarka: {
    tytul: "Kąpiel i suszenie",
    opis: "Najpierw chlup, potem suszarka — przesuwaj palcem po piórkach.",
    drobiny: ["puch", "piana", "puch"],
    dzwiek: "psss",
    koniec: "Zrobiła się kula puchu. Bardzo zadowolona kula puchu.",
    obraz: tool(
      `${shape("M10 16 H44 C58 16 58 42 44 42 H10 C6 42 6 16 10 16 Z", "#ff9fb2", W)}${shape("M26 42 H42 L46 64 H32 Z", "#ff9fb2", W)}${inkOval(42, 29, 7, 7, "#ffffff", W)}${line("M2 22 H6 M0 29 H6 M2 36 H6", 3, "#5cc8e8")}`,
    ),
  },
  gabka: {
    tytul: "Kąpiel z pianką",
    opis: "Myj gąbką — przesuwaj palcem po grzbiecie i brzuszku.",
    drobiny: ["piana", "banka", "piana"],
    dzwiek: "piana",
    koniec: "Świeża woda, czysty nosek i jedna bańka na czubku głowy.",
    obraz: tool(
      `${shape("M10 28 C10 20 18 18 24 20 C34 14 50 16 56 22 C64 24 64 34 62 42 C62 54 50 56 42 54 C32 58 14 56 12 46 C8 40 8 34 10 28 Z", "#f4c542", W)}${blob("M22 30 a4 3 0 1 0 .1 0 M40 28 a5 4 0 1 0 .1 0 M30 42 a4 3 0 1 0 .1 0 M50 42 a4 3 0 1 0 .1 0", "#d99a1e")}${inkOval(18, 14, 6, 6, "#ffffff", 2.8)}${inkOval(56, 12, 5, 5, "#ffffff", 2.8)}`,
    ),
  },
});

const STEP = 0.075;

export function createWashing(dom) {
  let progress = 0;
  let done = false;

  function open() {
    const pet = dom.pet();
    const way = WASHING[dom.species().mycie];
    progress = 0;
    done = false;
    dom.goTo("mycie");
    const content = document.createElement("div");
    content.className = "pupil-mycie";
    content.innerHTML = `<button type="button" class="pupil-narzedzie" data-narzedzie aria-label="${way.tytul} — stuknij albo pocieraj zwierzątko">${way.obraz}</button><div><p>${way.opis}</p><div class="pupil-pasek" role="progressbar" aria-label="${way.tytul}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-pasek><span></span></div></div>`;
    content.querySelector("[data-narzedzie]").addEventListener("click", () => scrub("", 1));
    dom.drawer.open({
      id: "mycie",
      title: `${way.tytul}: ${pet.imie}`,
      content,
      done: "Dość",
      onClose: () => {
        dom.onStroke = null;
        dom.backHome();
      },
    });
    dom.onStroke = scrub;
  }

  function scrub(place, count) {
    if (done) return;
    const way = WASHING[dom.species().mycie];
    progress = Math.min(1, progress + STEP * count);
    dom.view.play("mycie");
    const { x, y } = dom.scene.spot();
    for (let index = 0; index < Math.min(3, count + 1); index += 1)
      dom.scene.bit(way.drobiny[index % 3], x + (Math.random() - 0.5) * 130, y - 40 - Math.random() * 130, {
        dx: (Math.random() - 0.5) * 80,
        dy: -40 - Math.random() * 50,
      });
    dom.sound(way.dzwiek);
    const bar = document.querySelector("[data-pasek]");
    if (bar) {
      bar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      bar.firstElementChild.style.transform = `scaleX(${progress})`;
    }
    if (progress >= 1) finish(way);
  }

  function finish(way) {
    done = true;
    dom.onStroke = null;
    dom.care(wash(dom.pet()));
    dom.view.play("radosc", { restart: true });
    const { x, y } = dom.scene.spot();
    dom.scene.burst(["gwiazdka", "banka"], x, y - 120, 10, 100);
    dom.sound("gwiazdka");
    dom.say(way.koniec);
    dom.later(1.5, () => dom.drawer.id() === "mycie" && dom.drawer.close());
  }

  return { open, scrub: (count = 1) => scrub("", count), progress: () => progress };
}
