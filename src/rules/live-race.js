// La course de traîneau en direct : chaque poste a son écran et ses touches. Pur et déterministe :
// (état, durée écoulée, touches reçues) → nouvel état. Le hasard vient d'une graine rangée dans l'état.

export const LANES = 3;
export const TRACK_DISTANCE = 1500;
export const RADAR_RANGE = 55;
export const MAX_LEVEL = 4;
export const TIME_LIMIT_MS = 300_000;
export const STAGE_BREAK_MS = 3000;

// Les trois étapes : chacune a son décor, l'écart entre ses obstacles et le rythme de ses événements
// (1 = normal, plus petit = plus fréquent). Le début de chaque étape est dégagé pour le répit.
export const STAGES = [
  { key: "atelier", from: 0, gap: [16, 26], events: 1 },
  { key: "foret", from: 500, gap: [11, 19], events: 1 },
  { key: "tempete", from: 1000, gap: [9, 16], events: 0.75 }
];
const STAGE_CLEAR = 60;

export function stageOf(distance) {
  return Math.max(0, STAGES.findLastIndex((stage) => distance >= stage.from));
}
export const PROMPT_LETTERS = ["r", "e", "n", "s"];
export const NEEDLE_LIMIT = 100;
export const ON_COURSE = 50;

const START_LEVEL = 2;
const SPEED_PER_LEVEL = 3.375;
// L'allure monte avec le parcours : ×1 au départ, ×2 au pied du Grand Sapin.
const PACE_GAIN = 1;
const SULK_MAX_LEVEL = 1;
const SULK_MS = 4000;
const COLLISION_LEVEL = 1;
const HEAT_MAX = 100;
const HEAT_AFTER_STALL = 50;
const STALL_MS = 3000;
const HEAT_RISE_PER_LEVEL = 9;
const HEAT_COOLING = 12;
const COOL_LEVEL = 2;
export const PROMPT_MS = 3000;
export const SLIDE_MS = 2500;
const LANE_CHANGE_SLIDE_CHANCE = 0.25;
const OBSTACLE_KINDS = ["sapin", "bonhomme", "inspecteur", "travaux"];
const NEEDLE_NUDGE = 15;
const MAX_DRIFT = 25;
const OFF_COURSE_FACTOR = 0.5;
export const CALL_MS = 8000;
const HOLD_MAX_LEVEL = 1;
const HOLD_MS = 4000;

// Générateur pseudo-aléatoire (mulberry32) : une graine entière donne toujours la même suite.
function nextRandom(seed) {
  const state = (seed + 0x6d2b79f5) >>> 0;
  const first = Math.imul(state ^ (state >>> 15), 1 | state);
  const mixed = (first + Math.imul(first ^ (first >>> 7), 61 | first)) ^ first;
  return { value: ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296, seed: state };
}

function between(random, min, max) {
  return min + random * (max - min);
}

function pickFrom(list, random) {
  return list[Math.min(list.length - 1, Math.floor(random * list.length))];
}

// Le début de l'étape suivante si « at » tombe dans sa zone dégagée, sinon « at » lui-même.
function skipStageStart(at) {
  for (const stage of STAGES.slice(1)) {
    if (at >= stage.from && at <= stage.from + STAGE_CLEAR) {
      return stage.from + STAGE_CLEAR + 1;
    }
  }
  return at;
}

// La piste : des obstacles plus ou moins serrés selon l'étape, jamais dans les 20 premiers mètres,
// au début d'une étape ni au pied du Grand Sapin.
export function createTrack(seed) {
  return layObstacles([], seed >>> 0, 20);
}

// Pose un obstacle à « at », puis le suivant un écart plus loin, jusqu'au pied du Grand Sapin.
function layObstacles(obstacles, rng, at) {
  if (at >= TRACK_DISTANCE - 10) {
    return obstacles;
  }
  const lane = nextRandom(rng);
  const kind = nextRandom(lane.seed);
  const gap = nextRandom(kind.seed);
  const obstacle = { id: obstacles.length + 1, at: Math.round(at * 10) / 10, lane: Math.floor(lane.value * LANES), kind: pickFrom(OBSTACLE_KINDS, kind.value) };
  const next = skipStageStart(at + between(gap.value, ...STAGES[stageOf(at)].gap));
  return layObstacles([...obstacles, obstacle], gap.seed, next);
}

// Le rythme des événements : une vraie course, ou un entraînement où chacun essaie vite son geste.
const SCHEDULES = {
  race: { firstPrompt: [6000, 10_000], prompt: [7000, 12_000], firstNest: [14_000, 22_000], nest: [14_000, 22_000], firstCall: [12_000, 18_000], call: [15_000, 25_000] },
  practice: { firstPrompt: [2500, 4000], prompt: [5000, 8000], firstNest: [5000, 7000], nest: [8000, 12_000], firstCall: [8000, 10_000], call: [10_000, 15_000] }
};

function scheduleOf(race) {
  if (race.practice) {
    return SCHEDULES.practice;
  }
  return SCHEDULES.race;
}

// Plus le traîneau va vite, plus les événements se rapprochent.
function paced(range, race) {
  const factor = STAGES[race.stage].events / paceOf(race.distance);
  return range.map((ms) => Math.round(ms * factor));
}

function noneLearned() {
  return { pilote: false, copilote: false, mecanicien: false, dresseur: false, gardien: false, navigateur: false, radio: false };
}

// À l'entraînement, chaque poste est coché dès qu'il a réussi son geste une fois.
function learn(race, role) {
  if (race.learned[role]) {
    return race;
  }
  return { ...race, learned: { ...race.learned, [role]: true } };
}

function scheduleAfter(rng, time, min, max) {
  const roll = nextRandom(rng);
  return { at: time + Math.round(between(roll.value, min, max)), rng: roll.seed };
}

export function createLiveRace({ seed, roles, practice = false }) {
  const rng = (seed ^ 0x9e3779b9) >>> 0;
  const schedule = scheduleOf({ practice });
  const prompt = scheduleAfter(rng, 0, ...schedule.firstPrompt);
  const nest = scheduleAfter(prompt.rng, 0, ...schedule.firstNest);
  const call = scheduleAfter(nest.rng, 0, ...schedule.firstCall);
  const drift = scheduleAfter(call.rng, 0, 2000, 4000);
  return {
    seed,
    rng: drift.rng,
    roles: { ...roles },
    practice,
    learned: noneLearned(),
    stage: 0,
    stageBreakUntil: null,
    time: 0,
    distance: 0,
    lane: 1,
    level: START_LEVEL,
    heat: 0,
    stalledUntil: null,
    sulkUntil: null,
    prompt: null,
    nextPromptAt: prompt.at,
    slide: null,
    nextNestAt: nest.at,
    needle: 0,
    drift: 0,
    nextDriftAt: drift.at,
    call: null,
    nextCallAt: call.at,
    holdUntil: null,
    callsAnswered: 0,
    collisions: 0,
    hits: [],
    giftsLost: 0,
    giftsSaved: 0,
    reindeerCalmed: 0,
    finished: false,
    late: false,
    obstacles: createTrack(seed)
  };
}

function isStalled(race) {
  return race.stalledUntil !== null && race.time < race.stalledUntil;
}

function isSulking(race) {
  return race.sulkUntil !== null && race.time < race.sulkUntil;
}

function slideSide(random) {
  if (random < 0.5) {
    return "left";
  }
  return "right";
}

// Un cadeau glisse : le gardien a un court délai pour le rattraper. Sans gardien, il tombe aussitôt.
function startSlide(race) {
  if (race.slide) {
    return race;
  }
  if (!race.roles.gardien) {
    return { ...race, giftsLost: race.giftsLost + 1 };
  }
  const roll = nextRandom(race.rng);
  return { ...race, rng: roll.seed, slide: { side: slideSide(roll.value), until: race.time + SLIDE_MS } };
}

function sulk(race) {
  return { ...race, prompt: null, sulkUntil: race.time + SULK_MS };
}

// La tour de contrôle n'a pas eu son code : elle bride le traîneau quelques secondes.
function hold(race) {
  return { ...race, call: null, holdUntil: race.time + HOLD_MS };
}

function isHeld(race) {
  return race.holdUntil !== null && race.time < race.holdUntil;
}

function isOffCourse(race) {
  return Math.abs(race.needle) > ON_COURSE;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// Ce que chaque touche fait bouger : couloir du pilote, régime du mécanicien, aiguille du navigateur.
const LANE_STEPS = { left: -1, right: 1 };
const LEVEL_STEPS = { up: 1, down: -1 };
const NEEDLE_STEPS = { left: -NEEDLE_NUDGE, right: NEEDLE_NUDGE };

function stepOf(steps, key) {
  return steps[key] ?? 0;
}

// Le copilote a bien guidé si le pilote quitte un couloir où un obstacle était en vue.
function learnGuidance(moved, race) {
  if (visibleObstacles(race).some((obstacle) => obstacle.lane === race.lane)) {
    return learn(moved, "copilote");
  }
  return moved;
}

// Une stratégie par poste : ce que ses touches changent.
const ROLE_INPUTS = {
  pilote(race, input) {
    const lane = clamp(race.lane + stepOf(LANE_STEPS, input.key), 0, LANES - 1);
    if (lane === race.lane) {
      return race;
    }
    const roll = nextRandom(race.rng);
    const moved = learnGuidance(learn({ ...race, lane, rng: roll.seed }, "pilote"), race);
    if (roll.value < LANE_CHANGE_SLIDE_CHANCE) {
      return startSlide(moved);
    }
    return moved;
  },

  mecanicien(race, input) {
    if (isStalled(race)) {
      return race;
    }
    const level = clamp(race.level + stepOf(LEVEL_STEPS, input.key), 0, MAX_LEVEL);
    if (level === race.level) {
      return race;
    }
    return learn({ ...race, level }, "mecanicien");
  },

  dresseur(race, input) {
    if (input.key !== "letter" || !race.prompt) {
      return race;
    }
    if (input.letter === race.prompt.letter) {
      return learn({ ...race, prompt: null, reindeerCalmed: race.reindeerCalmed + 1 }, "dresseur");
    }
    return sulk(race);
  },

  gardien(race, input) {
    if (!race.slide) {
      return race;
    }
    const side = { catchLeft: "left", catchRight: "right" }[input.key];
    if (side !== race.slide.side) {
      return race;
    }
    return learn({ ...race, slide: null, giftsSaved: race.giftsSaved + 1 }, "gardien");
  },

  navigateur(race, input) {
    const needle = clamp(race.needle + stepOf(NEEDLE_STEPS, input.key), -NEEDLE_LIMIT, NEEDLE_LIMIT);
    if (needle === race.needle) {
      return race;
    }
    return learn({ ...race, needle }, "navigateur");
  },

  radio(race, input) {
    if (input.key !== "digit" || !race.call || !/^\d$/.test(String(input.digit))) {
      return race;
    }
    const typed = race.call.typed + String(input.digit);
    if (typed.length < race.call.code.length) {
      return { ...race, call: { ...race.call, typed } };
    }
    if (typed === race.call.code) {
      return learn({ ...race, call: null, callsAnswered: race.callsAnswered + 1 }, "radio");
    }
    return hold(race);
  }
};

function applyInput(race, input) {
  const handler = ROLE_INPUTS[input?.role];
  if (!handler || !race.roles[input.role]) {
    return race;
  }
  return handler(race, input);
}

function effectiveLevel(race) {
  if (isStalled(race)) {
    return 0;
  }
  // Les rennes qui boudent et la tour qui bride plafonnent chacun le régime.
  const caps = [
    { active: isSulking(race), max: SULK_MAX_LEVEL },
    { active: isHeld(race), max: HOLD_MAX_LEVEL }
  ].filter((cap) => cap.active).map((cap) => cap.max);
  return Math.min(race.level, ...caps);
}

export function paceOf(distance) {
  return 1 + (PACE_GAIN * distance) / TRACK_DISTANCE;
}

function courseFactor(race) {
  if (isOffCourse(race)) {
    return OFF_COURSE_FACTOR;
  }
  return 1;
}

function speed(race) {
  return effectiveLevel(race) * SPEED_PER_LEVEL * paceOf(race.distance) * courseFactor(race);
}

function updateNeedle(race, seconds) {
  if (!race.roles.navigateur) {
    return race;
  }
  const needle = clamp(race.needle + race.drift * seconds, -NEEDLE_LIMIT, NEEDLE_LIMIT);
  return { ...race, needle };
}

// Au-dessus du régime de croisière, le moteur chauffe ; sinon il refroidit.
function heatChange(race, seconds) {
  if (race.level > COOL_LEVEL && !isStalled(race)) {
    return (race.level - COOL_LEVEL) * HEAT_RISE_PER_LEVEL * seconds;
  }
  return -HEAT_COOLING * seconds;
}

function updateEngine(race, seconds) {
  const heat = Math.max(0, race.heat + heatChange(race, seconds));
  if (heat >= HEAT_MAX && race.roles.mecanicien) {
    return { ...race, heat: HEAT_AFTER_STALL, level: 0, stalledUntil: race.time + STALL_MS };
  }
  return { ...race, heat: Math.min(HEAT_MAX, heat) };
}

// Ce qui expire avec le temps, dans l'ordre : chaque règle rend la course inchangée si elle ne s'applique pas.
const EXPIRY_RULES = [
  function restartEngine(race) {
    if (race.stalledUntil !== null && race.time >= race.stalledUntil) {
      return { ...race, stalledUntil: null, level: Math.max(race.level, COLLISION_LEVEL) };
    }
    return race;
  },
  function endSulk(race) {
    if (race.sulkUntil !== null && race.time >= race.sulkUntil) {
      return { ...race, sulkUntil: null };
    }
    return race;
  },
  function missPrompt(race) {
    if (race.prompt && race.time >= race.prompt.until) {
      return sulk(race);
    }
    return race;
  },
  function dropGift(race) {
    if (race.slide && race.time >= race.slide.until) {
      return { ...race, slide: null, giftsLost: race.giftsLost + 1 };
    }
    return race;
  },
  function endHold(race) {
    if (race.holdUntil !== null && race.time >= race.holdUntil) {
      return { ...race, holdUntil: null };
    }
    return race;
  },
  function missCall(race) {
    if (race.call && race.time >= race.call.until) {
      return hold(race);
    }
    return race;
  }
];

function pipe(race, steps) {
  return steps.reduce((current, step) => step(current), race);
}

function clearExpired(race) {
  return pipe(race, EXPIRY_RULES);
}

// Le poste qui affiche le code : un autre poste occupé, ou la radio elle-même si elle est seule.
function codeHolder(race, random) {
  const candidates = Object.keys(race.roles).filter((role) => race.roles[role] && role !== "radio");
  if (candidates.length === 0) {
    return "radio";
  }
  return pickFrom(candidates, random);
}

// Le code de vol s'affiche sur l'écran d'un autre poste occupé : la radio doit le demander.
function startCall(race) {
  const code = nextRandom(race.rng);
  const holder = nextRandom(code.seed);
  const shownTo = codeHolder(race, holder.value);
  const value = String(10 + Math.floor(code.value * 90));
  return { ...race, rng: holder.seed, call: { code: value, shownTo, until: race.time + CALL_MS, typed: "" } };
}

function isOnBreak(race) {
  return race.stageBreakUntil !== null && race.time < race.stageBreakUntil;
}

// Nouvelle étape : on l'annonce et on laisse souffler l'équipe, sans nouvel événement.
function enterStage(race) {
  const stage = stageOf(race.distance);
  if (stage <= race.stage) {
    return race;
  }
  const until = race.time + STAGE_BREAK_MS;
  return {
    ...race,
    stage,
    stageBreakUntil: until,
    nextPromptAt: Math.max(race.nextPromptAt, until),
    nextNestAt: Math.max(race.nextNestAt, until),
    nextCallAt: Math.max(race.nextCallAt, until)
  };
}

// Les événements à l'heure, dans l'ordre : lettre des rennes, nid de lutins, dérive de la boussole, appel de la tour.
const EVENT_SPAWNERS = [
  function spawnPrompt(race) {
    if (race.time < race.nextPromptAt) {
      return race;
    }
    const letter = nextRandom(race.rng);
    const after = scheduleAfter(letter.seed, race.time, ...paced(scheduleOf(race).prompt, race));
    const scheduled = { ...race, rng: after.rng, nextPromptAt: after.at };
    if (scheduled.roles.dresseur && !scheduled.prompt) {
      return { ...scheduled, prompt: { letter: pickFrom(PROMPT_LETTERS, letter.value), until: scheduled.time + PROMPT_MS } };
    }
    return scheduled;
  },
  function spawnNest(race) {
    if (race.time < race.nextNestAt) {
      return race;
    }
    const after = scheduleAfter(race.rng, race.time, ...paced(scheduleOf(race).nest, race));
    return startSlide({ ...race, rng: after.rng, nextNestAt: after.at });
  },
  function spawnDrift(race) {
    if (race.time < race.nextDriftAt) {
      return race;
    }
    const direction = nextRandom(race.rng);
    const after = scheduleAfter(direction.seed, race.time, 2000, 4000);
    return { ...race, rng: after.rng, nextDriftAt: after.at, drift: Math.round(between(direction.value, -MAX_DRIFT, MAX_DRIFT)) };
  },
  function spawnCall(race) {
    if (race.time < race.nextCallAt) {
      return race;
    }
    const after = scheduleAfter(race.rng, race.time, ...paced(scheduleOf(race).call, race));
    const scheduled = { ...race, rng: after.rng, nextCallAt: after.at };
    if (scheduled.roles.radio && !scheduled.call) {
      return startCall(scheduled);
    }
    return scheduled;
  }
];

function spawnEvents(race) {
  if (isOnBreak(race)) {
    return race;
  }
  return pipe(race, EVENT_SPAWNERS);
}

// Les obstacles franchis pendant ce pas : ceux du couloir du traîneau sont percutés.
function collide(race, from) {
  const crossed = race.obstacles.filter((obstacle) => obstacle.at > from && obstacle.at <= race.distance && obstacle.lane === race.lane);
  return crossed.reduce(
    (current, obstacle) => startSlide({ ...current, collisions: current.collisions + 1, hits: [...current.hits, obstacle.id], level: Math.min(current.level, COLLISION_LEVEL) }),
    race
  );
}

// Sans mécanicien, le traîneau garde sa vitesse de croisière.
function cruiseWithoutMechanic(race) {
  if (race.roles.mecanicien) {
    return race;
  }
  return { ...race, level: START_LEVEL };
}

export function stepLiveRace(race, elapsedMs, inputs) {
  if (race.finished) {
    return race;
  }
  const steered = cruiseWithoutMechanic(inputs.reduce(applyInput, race));
  const seconds = elapsedMs / 1000;
  const from = steered.distance;
  const distance = Math.min(TRACK_DISTANCE, from + speed(steered) * seconds);
  const next = pipe({ ...steered, time: steered.time + elapsedMs, distance }, [
    (current) => collide(current, from),
    enterStage,
    (current) => updateEngine(current, seconds),
    (current) => updateNeedle(current, seconds),
    clearExpired,
    spawnEvents
  ]);
  if (next.distance >= TRACK_DISTANCE) {
    return { ...next, finished: true };
  }
  if (next.time >= TIME_LIMIT_MS && !next.practice) {
    return { ...next, finished: true, late: true, distance: TRACK_DISTANCE };
  }
  return next;
}

export function visibleObstacles(race) {
  return race.obstacles.filter((obstacle) => obstacle.at > race.distance && obstacle.at <= race.distance + RADAR_RANGE);
}
