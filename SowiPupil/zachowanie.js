// Sowi Pupil — co zwierzątko robi samo, gdy gracz tylko patrzy (Analiza 17, rozdz. 5.3 i 5.4): spacery po pokoiku,
// ziewanie, prośby, zabawa zabawkami i popisowa animacja. Humbaczek zostaje w swojej wodzie. Używa: main.js.
const HOME = 200;
const RANGE = [128, 272];
const SPEED = [26, 44, 74, 40];

export function createBehaviour({
  view,
  scene,
  pet,
  toys,
  reducedMotion,
  random = Math.random,
  onToy = () => {},
  onNeed = () => {},
}) {
  let wait = 5;
  let target = null;

  const pause = (from = 5, to = 11) => (wait = from + random() * (to - from));
  const stand = () => {
    target = null;
    view.play(pet().dolegliwosc ? "chore" : "stoi");
  };

  function next() {
    const { potrzeby, gatunek, etap, dolegliwosc } = pet();
    pause();
    if (dolegliwosc) return;
    const lowest = Object.entries(potrzeby)
      .filter(([id]) => ["brzuszek", "humor", "czystosc"].includes(id))
      .sort((a, b) => a[1] - b[1])[0];
    const roll = random();
    if (potrzeby.energia <= 35 && roll < 0.4) view.play("ziewa");
    else if (lowest[1] < 55 && roll < 0.45) {
      view.play("prosi");
      onNeed(lowest[0]);
    } else if (roll < 0.6 && gatunek !== "humbak" && !reducedMotion()) {
      target = RANGE[0] + random() * (RANGE[1] - RANGE[0]);
      view.play("chodzi");
    } else if (roll < 0.78 && toys().length) onToy(toys()[Math.floor(random() * toys().length)]);
    else if (roll < 0.9) view.play("popis");
    else view.lookAt((random() - 0.5) * 2, (random() - 0.5) * 1.4);
    if (etap === 0) wait *= 0.8;
  }

  return {
    // `free` — nikt nie karmi, nie myje i nie głaszcze.
    update(dt, free) {
      if (target !== null) {
        const { x } = scene.spot();
        const step = SPEED[pet().etap] * dt;
        if (Math.abs(target - x) <= step) {
          scene.place({ x: target });
          stand();
        } else scene.place({ x: x + Math.sign(target - x) * step });
        return;
      }
      if (!free) return;
      wait -= dt;
      if (wait <= 0) next();
    },
    // Do środka pokoiku (przed karmieniem, kąpielą i snem) — od razu, z podskokiem w wykonaniu widoku.
    home() {
      target = null;
      scene.place({ x: HOME });
      pause();
    },
    rest: () => pause(),
    // Zatrzymuje spacer tam, gdzie zwierzątko właśnie jest (gracz je dotknął).
    stop: () => (target = null),
    walking: () => target !== null,
    next,
  };
}
