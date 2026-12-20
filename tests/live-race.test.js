import { test } from "node:test";
import assert from "node:assert/strict";
import { LANES, STAGES, STAGE_BREAK_MS, TIME_LIMIT_MS, TRACK_DISTANCE, createLiveRace, createTrack, stageOf, stepLiveRace, visibleObstacles } from "../src/rules/live-race.js";

function allRoles() {
  return { pilote: true, copilote: true, mecanicien: true, dresseur: true, gardien: true, navigateur: true, radio: true };
}

// Une course sans obstacle ni événement aléatoire, pour tester une règle à la fois.
function quietRace(overrides = {}) {
  const race = createLiveRace({ seed: 1, roles: allRoles() });
  return { ...race, obstacles: [], nextPromptAt: Infinity, nextNestAt: Infinity, nextCallAt: Infinity, drift: 0, ...overrides };
}

test("la piste est la même pour une même graine, et ses obstacles restent dans les couloirs", () => {
  const first = createTrack(42);
  const second = createTrack(42);
  const other = createTrack(43);

  assert.deepEqual(first, second);
  assert.notDeepEqual(first, other);
  assert.ok(first.length > 10);
  assert.ok(first.every((obstacle) => obstacle.lane >= 0 && obstacle.lane < LANES));
  assert.ok(first.every((obstacle) => obstacle.at < TRACK_DISTANCE));
});

test("le traîneau avance selon le niveau de vitesse", () => {
  const race = quietRace({ level: 2 });
  const after = stepLiveRace(race, 1000, []);

  assert.equal(after.time, 1000);
  assert.equal(after.distance, 6.75);
});

test("le pilote change de couloir sans sortir de la piste", () => {
  const race = quietRace({ lane: 1 });
  const left = stepLiveRace(race, 0, [{ role: "pilote", key: "left" }, { role: "pilote", key: "left" }]);
  const right = stepLiveRace(race, 0, [{ role: "pilote", key: "right" }, { role: "pilote", key: "right" }]);

  assert.equal(left.lane, 0);
  assert.equal(right.lane, LANES - 1);
});

test("une touche n'agit que pour le poste qui la tape", () => {
  const race = quietRace({ lane: 1, level: 2 });
  const after = stepLiveRace(race, 0, [{ role: "mecanicien", key: "left" }, { role: "pilote", key: "up" }]);

  assert.equal(after.lane, 1);
  assert.equal(after.level, 2);
});

test("percuter un obstacle dans son couloir ralentit et fait glisser un cadeau", () => {
  const race = quietRace({ lane: 0, level: 3, distance: 9, obstacles: [{ id: 1, at: 10, lane: 0, kind: "sapin" }] });
  const after = stepLiveRace(race, 1000, []);

  assert.equal(after.collisions, 1);
  assert.deepEqual(after.hits, [1]);
  assert.equal(after.level, 1);
  assert.equal(after.slide.side === "left" || after.slide.side === "right", true);
});

test("un obstacle dans un autre couloir est évité", () => {
  const race = quietRace({ lane: 1, level: 3, distance: 9, obstacles: [{ id: 1, at: 10, lane: 0, kind: "sapin" }] });
  const after = stepLiveRace(race, 1000, []);

  assert.equal(after.collisions, 0);
});

test("sans gardien des cadeaux, une collision fait perdre un cadeau aussitôt", () => {
  const race = quietRace({ roles: { ...allRoles(), gardien: false }, lane: 0, level: 3, distance: 9, obstacles: [{ id: 1, at: 10, lane: 0, kind: "sapin" }] });
  const after = stepLiveRace(race, 1000, []);

  assert.equal(after.giftsLost, 1);
  assert.equal(after.slide, null);
});

test("le gardien rattrape un cadeau du bon côté, sinon il tombe à la fin du délai", () => {
  const race = quietRace({ level: 0, slide: { side: "left", until: 2000 } });
  const caught = stepLiveRace(race, 100, [{ role: "gardien", key: "catchLeft" }]);
  const wrongSide = stepLiveRace(race, 100, [{ role: "gardien", key: "catchRight" }]);
  const dropped = stepLiveRace(race, 2500, []);

  assert.equal(caught.slide, null);
  assert.equal(caught.giftsSaved, 1);
  assert.equal(wrongSide.slide.side, "left");
  assert.equal(dropped.slide, null);
  assert.equal(dropped.giftsLost, 1);
});

test("le mécanicien règle la vitesse entre 0 et 4", () => {
  const race = quietRace({ level: 3 });
  const faster = stepLiveRace(race, 0, [{ role: "mecanicien", key: "up" }, { role: "mecanicien", key: "up" }]);
  const slower = stepLiveRace({ ...race, level: 1 }, 0, [{ role: "mecanicien", key: "down" }, { role: "mecanicien", key: "down" }]);

  assert.equal(faster.level, 4);
  assert.equal(slower.level, 0);
});

test("trop vite trop longtemps, le moteur surchauffe et cale, puis repart", () => {
  const race = quietRace({ level: 4, heat: 95 });
  const stalled = stepLiveRace(race, 1000, []);
  const stillStalled = stepLiveRace(stalled, 1000, [{ role: "mecanicien", key: "up" }]);
  const restarted = stepLiveRace(stillStalled, 2500, []);

  assert.ok(stalled.stalledUntil > stalled.time);
  assert.equal(stalled.level, 0);
  assert.equal(stillStalled.level, 0);
  assert.equal(restarted.stalledUntil, null);
});

test("à vitesse raisonnable, le moteur refroidit", () => {
  const after = stepLiveRace(quietRace({ level: 2, heat: 50 }), 1000, []);

  assert.ok(after.heat < 50);
});

test("le dresseur calme un renne avec la bonne lettre, sinon les rennes boudent", () => {
  const race = quietRace({ level: 3, prompt: { letter: "r", until: 3000 } });
  const calmed = stepLiveRace(race, 100, [{ role: "dresseur", key: "letter", letter: "r" }]);
  const wrong = stepLiveRace(race, 100, [{ role: "dresseur", key: "letter", letter: "s" }]);
  const missed = stepLiveRace(race, 3500, []);

  assert.equal(calmed.prompt, null);
  assert.equal(calmed.reindeerCalmed, 1);
  assert.equal(wrong.prompt, null);
  assert.ok(wrong.sulkUntil > wrong.time);
  assert.ok(missed.sulkUntil > missed.time);
});

test("quand les rennes boudent, la vitesse est bridée", () => {
  const race = quietRace({ level: 4, heat: 0, sulkUntil: 5000 });
  const after = stepLiveRace(race, 1000, []);

  assert.equal(after.distance, 3.375);
});

test("sans dresseur, les rennes ne font pas de caprices", () => {
  const race = createLiveRace({ seed: 7, roles: { ...allRoles(), dresseur: false } });
  const current = Array.from({ length: 30 }).reduce(
    (state) => stepLiveRace(state, 1000, []),
    { ...race, obstacles: [], level: 0 }
  );

  assert.equal(current.prompt, null);
  assert.equal(current.sulkUntil, null);
});

test("atteindre le Grand Sapin termine la course", () => {
  const race = quietRace({ level: 2, distance: TRACK_DISTANCE - 1 });
  const after = stepLiveRace(race, 1000, []);

  assert.equal(after.finished, true);
  assert.equal(after.distance, TRACK_DISTANCE);
  assert.equal(stepLiveRace(after, 1000, [{ role: "pilote", key: "left" }]), after);
});

test("au-delà du temps limite, le traîneau arrive quand même, en retard", () => {
  const race = quietRace({ level: 0, time: TIME_LIMIT_MS - 500 });
  const after = stepLiveRace(race, 1000, []);

  assert.equal(after.finished, true);
  assert.equal(after.late, true);
});

test("seuls les obstacles devant le traîneau, à portée de radar, sont visibles", () => {
  const race = quietRace({ distance: 20, obstacles: [{ id: 1, at: 15, lane: 0 }, { id: 2, at: 30, lane: 1 }, { id: 3, at: 80, lane: 2 }] });

  assert.deepEqual(visibleObstacles(race).map((obstacle) => obstacle.id), [2]);
});

test("le navigateur ramène l'aiguille de la boussole vers le cap", () => {
  const race = quietRace({ needle: 40 });
  const after = stepLiveRace(race, 0, [{ role: "navigateur", key: "left" }, { role: "navigateur", key: "left" }]);

  assert.equal(after.needle, 10);
});

test("l'aiguille dérive avec le temps, et hors du cap le traîneau avance deux fois moins vite", () => {
  const drifting = stepLiveRace(quietRace({ needle: 0, drift: 20, level: 0 }), 1000, []);
  const offCourse = stepLiveRace(quietRace({ needle: 80, level: 2 }), 1000, []);

  assert.equal(drifting.needle, 20);
  assert.equal(offCourse.distance, 3.375);
});

test("sans navigateur, la boussole ne dérive pas", () => {
  const race = createLiveRace({ seed: 3, roles: { ...allRoles(), navigateur: false } });
  const current = Array.from({ length: 20 }).reduce(
    (state) => stepLiveRace(state, 1000, []),
    { ...race, obstacles: [], level: 0 }
  );

  assert.equal(current.needle, 0);
});

test("la tour appelle la radio : le code s'affiche sur l'écran d'un autre poste", () => {
  const race = quietRace({ nextCallAt: 1000 });
  const after = stepLiveRace(race, 1000, []);

  assert.match(after.call.code, /^\d{2}$/);
  assert.notEqual(after.call.shownTo, "radio");
  assert.equal(after.roles[after.call.shownTo], true);
});

test("la radio répond avec le bon code, sinon la tour bride la vitesse", () => {
  const race = quietRace({ level: 3, call: { code: "47", shownTo: "mecanicien", until: 8000, typed: "" } });
  const answered = stepLiveRace(race, 0, [{ role: "radio", key: "digit", digit: "4" }, { role: "radio", key: "digit", digit: "7" }]);
  const wrong = stepLiveRace(race, 0, [{ role: "radio", key: "digit", digit: "4" }, { role: "radio", key: "digit", digit: "2" }]);
  const halfway = stepLiveRace(race, 0, [{ role: "radio", key: "digit", digit: "4" }]);
  const silent = stepLiveRace(race, 9000, []);

  assert.equal(answered.call, null);
  assert.equal(answered.callsAnswered, 1);
  assert.equal(halfway.call.typed, "4");
  assert.equal(wrong.call, null);
  assert.ok(wrong.holdUntil > wrong.time);
  assert.ok(silent.holdUntil > silent.time);
});

test("sans radio, la tour n'appelle pas", () => {
  const race = createLiveRace({ seed: 5, roles: { ...allRoles(), radio: false } });
  const current = Array.from({ length: 40 }).reduce(
    (state) => stepLiveRace(state, 1000, []),
    { ...race, obstacles: [], level: 0 }
  );

  assert.equal(current.call, null);
});

test("sans mécanicien, le moteur reste en vitesse de croisière, même après un choc", () => {
  const race = quietRace({ roles: { ...allRoles(), mecanicien: false }, lane: 0, level: 2, distance: 9, obstacles: [{ id: 1, at: 10, lane: 0, kind: "sapin" }] });
  const crashed = stepLiveRace(race, 1000, []);
  const after = stepLiveRace(crashed, 1000, []);

  assert.equal(crashed.collisions, 1);
  assert.equal(after.level, 2);
});

test("à l'entraînement, chaque poste est coché dès qu'il a réussi son geste", () => {
  const race = { ...quietRace({ practice: true }), prompt: { letter: "r", until: 5000 }, slide: { side: "left", until: 5000 }, call: { code: "42", shownTo: "pilote", until: 5000, typed: "" } };
  const after = stepLiveRace(race, 0, [
    { role: "pilote", key: "right" },
    { role: "mecanicien", key: "up" },
    { role: "dresseur", key: "letter", letter: "r" },
    { role: "gardien", key: "catchLeft" },
    { role: "navigateur", key: "left" },
    { role: "radio", key: "digit", digit: "4" },
    { role: "radio", key: "digit", digit: "2" }
  ]);

  assert.deepEqual(after.learned, { pilote: true, copilote: false, mecanicien: true, dresseur: true, gardien: true, navigateur: true, radio: true });
});

test("le copilote est coché quand le pilote esquive un obstacle qu'il avait devant lui", () => {
  const race = quietRace({ lane: 1, obstacles: [{ id: 1, at: 10, lane: 1, kind: "sapin" }] });
  const after = stepLiveRace(race, 0, [{ role: "pilote", key: "left" }]);

  assert.equal(after.learned.copilote, true);
});

test("une erreur ne coche pas le poste", () => {
  const race = { ...quietRace(), prompt: { letter: "r", until: 5000 } };
  const after = stepLiveRace(race, 0, [{ role: "dresseur", key: "letter", letter: "s" }]);

  assert.equal(after.learned.dresseur, false);
});

test("à l'entraînement, les événements arrivent plus tôt et il n'y a pas de temps limite", () => {
  const practice = createLiveRace({ seed: 3, roles: allRoles(), practice: true });
  const normal = createLiveRace({ seed: 3, roles: allRoles() });
  const timeless = stepLiveRace({ ...practice, obstacles: [], level: 0, time: TIME_LIMIT_MS }, 1000, []);

  assert.ok(practice.nextPromptAt < normal.nextPromptAt);
  assert.ok(practice.nextNestAt < normal.nextNestAt);
  assert.ok(practice.nextCallAt < normal.nextCallAt);
  assert.equal(timeless.finished, false);
});

test("le traîneau accélère au fur et à mesure du parcours", () => {
  const start = stepLiveRace(quietRace({ level: 2, distance: 0 }), 1000, []);
  const middle = stepLiveRace(quietRace({ level: 2, distance: TRACK_DISTANCE / 2 }), 1000, []);
  const end = stepLiveRace(quietRace({ level: 2, distance: TRACK_DISTANCE - 20 }), 1000, []);

  const startGain = start.distance;
  const middleGain = middle.distance - TRACK_DISTANCE / 2;
  const endGain = end.distance - (TRACK_DISTANCE - 20);
  assert.ok(middleGain > startGain);
  assert.ok(endGain > middleGain);
  assert.ok(endGain <= startGain * 2.01);
});

test("la course compte trois étapes, de l'atelier au Grand Sapin", () => {
  assert.deepEqual(STAGES.map((stage) => stage.key), ["atelier", "foret", "tempete"]);
  assert.equal(stageOf(0), 0);
  assert.equal(stageOf(STAGES[1].from - 1), 0);
  assert.equal(stageOf(STAGES[1].from), 1);
  assert.equal(stageOf(STAGES[2].from), 2);
  assert.equal(stageOf(TRACK_DISTANCE), 2);
});

test("passer une étape l'annonce et ouvre un court répit sans nouvel événement", () => {
  const race = quietRace({ distance: STAGES[1].from - 1, level: 2, time: 10_000, nextPromptAt: 10_500, nextNestAt: 10_500, nextCallAt: 10_500 });
  const crossed = stepLiveRace(race, 1000, []);
  const during = stepLiveRace(crossed, 500, []);

  assert.equal(crossed.stage, 1);
  assert.equal(crossed.stageBreakUntil, 11_000 + STAGE_BREAK_MS);
  assert.equal(during.prompt, null);
  assert.equal(during.slide, null);
  assert.equal(during.call, null);
  assert.ok(during.nextPromptAt >= crossed.stageBreakUntil);
});

test("la piste laisse le champ libre au début de chaque étape", () => {
  const track = createTrack(11);

  for (const stage of STAGES.slice(1)) {
    assert.ok(track.every((obstacle) => obstacle.at < stage.from || obstacle.at > stage.from + 50));
  }
  assert.ok(track.some((obstacle) => stageOf(obstacle.at) === 2));
});

test("dans la tempête, les obstacles sont plus serrés que dans l'atelier", () => {
  const track = createTrack(5);
  const count = (index) => track.filter((obstacle) => stageOf(obstacle.at) === index).length;

  assert.ok(count(2) > count(0));
});

test("une course commence dans l'atelier, avec cinq minutes de limite", () => {
  const race = createLiveRace({ seed: 1, roles: allRoles() });

  assert.equal(race.stage, 0);
  assert.equal(race.stageBreakUntil, null);
  assert.equal(TIME_LIMIT_MS, 300_000);
});

test("chaque étape, chaque obstacle, le traîneau et chaque écran de poste ont leur image", async () => {
  const { existsSync } = await import("node:fs");
  const files = [
    ...STAGES.map((stage) => `${stage.key}.jpg`),
    ...[...new Set(createTrack(1).map((obstacle) => obstacle.kind))].map((kind) => `obstacle-${kind}.png`),
    "traineau.png",
    ...["renne-calme", "renne-boude", "boussole-cadran", "boussole-aiguille", "cargaison", "cadeau-glisse", "moteur", "tour-controle", "pilote-renes"].map((name) => `${name}.png`)
  ];

  for (const file of files) {
    assert.ok(existsSync(new URL(`../assets/race/${file}`, import.meta.url)), file);
  }
});
