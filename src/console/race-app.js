import { systemPath, t } from "../constants.js";
import { CALL_MS, MAX_LEVEL, NEEDLE_LIMIT, ON_COURSE, PROMPT_MS, RADAR_RANGE, SLIDE_MS, STAGES, STAGE_BREAK_MS, TRACK_DISTANCE, createTrack, visibleObstacles } from "../rules/live-race.js";
import { RACE_ROLES, normalizeRace } from "../rules/sleigh-race.js";
import { ConsoleStore, emitSocketMessage } from "./store.js";
import { RaceHost } from "./race-host.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const ROLE_ICONS = {
  pilote: "fa-compass",
  copilote: "fa-binoculars",
  mecanicien: "fa-gauge-high",
  dresseur: "fa-horse-head",
  gardien: "fa-gift",
  navigateur: "fa-location-arrow",
  radio: "fa-tower-broadcast",
  overview: "fa-eye"
};
const HOT = 75;

// Ce que chaque écran affiche (fabrique de panneaux) : le pilote a la piste, mais sans les obstacles.
const PANELS = {
  pilote: { blind: true },
  copilote: { road: true },
  mecanicien: { engine: true },
  dresseur: { reindeer: true },
  gardien: { cargo: true },
  navigateur: { compass: true },
  radio: { radio: true },
  overview: { road: true, overview: true }
};

// Les touches de chaque poste (stratégies) : la touche du clavier devient une commande pour la course.
const KEY_BINDINGS = {
  pilote: { arrowleft: { key: "left" }, arrowright: { key: "right" } },
  mecanicien: { arrowup: { key: "up" }, arrowdown: { key: "down" } },
  dresseur: { r: { key: "letter", letter: "r" }, e: { key: "letter", letter: "e" }, n: { key: "letter", letter: "n" }, s: { key: "letter", letter: "s" } },
  gardien: { q: { key: "catchLeft" }, a: { key: "catchLeft" }, d: { key: "catchRight" } },
  navigateur: { j: { key: "left" }, l: { key: "right" } }
};

function race() {
  return normalizeRace(ConsoleStore.session().race);
}

function dispatchRace(action) {
  ConsoleStore.dispatch({ type: "race", race: action });
}

function roleName(role) {
  return t(`NOEL.Race.Roles.${role}.name`);
}

// Mode test du MJ : propre à son navigateur, il lui donne les écrans et les touches de tous les postes occupés.
const gmMode = { playsAll: false };

// Les postes que joue l'utilisateur : ceux de ses personnages. Le MJ tient les postes
// dont le personnage n'appartient à aucun joueur (pour remplacer un absent), ou tous en mode test.
function myRoles(state) {
  return RACE_ROLES.filter((role) => {
    const actor = game.actors.get(state.roles[role] ?? "");
    if (!actor?.isOwner) {
      return false;
    }
    if (!game.user.isGM) {
      return true;
    }
    if (gmMode.playsAll) {
      return true;
    }
    return !actor.hasPlayerOwner;
  });
}

// Chiffres du clavier : la rangée du haut (même en AZERTY, sans Maj) ou le pavé numérique.
function digitOf(event) {
  const match = /^(?:Digit|Numpad)(\d)$/.exec(event.code);
  if (match) {
    return match[1];
  }
  if (/^\d$/.test(event.key)) {
    return event.key;
  }
  return null;
}

function inputsForKey(event, roles) {
  const inputs = [];
  const key = event.key.toLowerCase();
  for (const role of roles) {
    if (role === "radio") {
      const digit = digitOf(event);
      if (digit !== null) {
        inputs.push({ role, key: "digit", digit });
      }
      continue;
    }
    const binding = KEY_BINDINGS[role]?.[key];
    if (binding) {
      inputs.push({ role, ...binding });
    }
  }
  return inputs;
}

function sendInput(input) {
  if (game.users.activeGM?.isSelf) {
    RaceHost.queue(game.user.id, input);
    return;
  }
  emitSocketMessage("raceInput", { input });
}

function isTyping(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

function formatTime(ms) {
  const seconds = Math.floor((ms ?? 0) / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function percentLeft(until, time, total) {
  return Math.max(0, Math.min(100, ((until - time) / total) * 100));
}

function isOff(snapshot) {
  return Math.abs(snapshot.needle) > ON_COURSE;
}

// La touche à taper, avec la flèche du côté du cadeau.
function slideKey(slide) {
  if (slide.side === "left") {
    return "← Q";
  }
  return "D →";
}

function slideLabel(slide) {
  if (slide.side === "left") {
    return t("NOEL.Race.SlideLeft");
  }
  return t("NOEL.Race.SlideRight");
}

// « Personnage (Joueur) » : les joueurs propriétaires du personnage, sans le MJ.
function characterLabel(actor) {
  const players = game.users.filter((user) => !user.isGM && actor.testUserPermission(user, "OWNER")).map((user) => user.name);
  if (players.length === 0) {
    return actor.name;
  }
  return `${actor.name} (${players.join(", ")})`;
}

// Un personnage déjà à un autre poste est grisé : il ne peut en tenir qu'un.
function roleOptions(state, role, characters) {
  const takenElsewhere = new Set(RACE_ROLES.filter((other) => other !== role).map((other) => state.roles[other]).filter(Boolean));
  const options = characters.map((actor) => ({ id: actor.id, name: characterLabel(actor), selected: actor.id === state.roles[role], taken: takenElsewhere.has(actor.id) }));
  const assignedId = state.roles[role];
  if (assignedId && !options.some((option) => option.id === assignedId)) {
    options.push({ id: assignedId, name: state.names[role] ?? "?", selected: true });
  }
  return options;
}

function panelContext(id) {
  return { id, icon: ROLE_ICONS[id], name: roleName(id), keys: t(`NOEL.Race.Roles.${id}.keys`), tutorial: t(`NOEL.Race.Tutorial.${id}`), ...PANELS[id] };
}

function overviewPanel() {
  return { id: "overview", icon: ROLE_ICONS.overview, name: t("NOEL.Race.Overview"), keys: "", ...PANELS.overview };
}

export function arrivalText(result) {
  if (result?.narrative) {
    return t("NOEL.Race.ArrivalNarrative");
  }
  if (result?.late) {
    return t("NOEL.Race.ArrivalLate");
  }
  return t("NOEL.Race.ArrivalRace");
}

export function raceSummary(result) {
  if (!result || result.narrative) {
    return [];
  }
  return [
    t("NOEL.Race.SummaryTime", { time: formatTime(result.timeMs) }),
    t("NOEL.Race.SummaryCollisions", { count: result.collisions }),
    t("NOEL.Race.GiftsLostCount", { count: result.giftsLost }),
    t("NOEL.Race.SummaryCrew", { saved: result.giftsSaved ?? 0, calmed: result.reindeerCalmed ?? 0, calls: result.callsAnswered ?? 0 })
  ];
}

// La vue d'ensemble du MJ et des passagers : une ligne par poste.
// Ajoute un suffixe « · X » quand la condition est vraie.
function withSuffix(text, condition, suffix) {
  if (condition) {
    return `${text} · ${suffix}`;
  }
  return text;
}

// Le texte du poste : celui de l'état actif s'il y en a un, sinon celui par défaut.
function whenActive(active, activeText, idleText) {
  if (active) {
    return activeText();
  }
  return idleText;
}

function courseLabel(snapshot) {
  if (isOff(snapshot)) {
    return t("NOEL.Race.OffCourse");
  }
  return t("NOEL.Race.OnCourse");
}

function overviewLines(snapshot) {
  const reindeer = withSuffix(
    whenActive(snapshot.prompt, () => snapshot.prompt.letter.toUpperCase(), "—"),
    snapshot.sulkUntil !== null,
    t("NOEL.Race.Sulk")
  );
  const cargo = whenActive(snapshot.slide, () => slideLabel(snapshot.slide), t("NOEL.Race.CargoOk"));
  const radio = withSuffix(
    whenActive(snapshot.call, () => t("NOEL.Race.CallTitle"), "—"),
    snapshot.holdUntil !== null,
    t("NOEL.Race.Hold")
  );
  return [
    `<strong>${roleName("mecanicien")}</strong> ${t("NOEL.Race.Speed")} ${snapshot.level}/${MAX_LEVEL} · ${t("NOEL.Race.Heat")} ${Math.round(snapshot.heat)} %`,
    `<strong>${roleName("dresseur")}</strong> ${reindeer}`,
    `<strong>${roleName("gardien")}</strong> ${cargo}`,
    `<strong>${roleName("navigateur")}</strong> ${courseLabel(snapshot)}`,
    `<strong>${roleName("radio")}</strong> ${radio}`
  ];
}

function setBadText(node, text, bad) {
  node.textContent = text;
  node.classList.toggle("is-bad", bad);
}

function timerWidth(node, event, time, total) {
  const width = whenActive(event, () => percentLeft(event.until, time, total), 0);
  node.style.width = `${width}%`;
}

function engineLabel(snapshot) {
  if (snapshot.stalledUntil !== null) {
    return t("NOEL.Race.Stalled");
  }
  if (snapshot.heat >= HOT) {
    return t("NOEL.Race.Overheating");
  }
  return t("NOEL.Race.EngineOk");
}

function radioLabel(snapshot, held) {
  if (snapshot.call) {
    return "";
  }
  if (held) {
    return t("NOEL.Race.Hold");
  }
  return t("NOEL.Race.RadioIdle");
}

// Le code de vol : sur l'écran du poste désigné, et dans la vue d'ensemble du MJ (qui l'emporte).
function codeLabel(snapshot, role) {
  if (!snapshot.call) {
    return "";
  }
  if (role === "overview" && game.user.isGM) {
    return t("NOEL.Race.CodeOverview", { code: snapshot.call.code, role: roleName(snapshot.call.shownTo) });
  }
  if (snapshot.call.shownTo === role) {
    return t("NOEL.Race.Code", { code: snapshot.call.code });
  }
  return "";
}

function learnedItem(snapshot, id) {
  if (snapshot.learned[id]) {
    return `<li class="is-done"><i class="fas fa-check"></i> ${roleName(id)}</li>`;
  }
  return `<li class=""><i class="fas fa-hourglass-half"></i> ${roleName(id)}</li>`;
}

function stageName(index) {
  return t(`NOEL.Race.Stages.${STAGES[index].key}.name`);
}

// L'annonce d'étape reste affichée pendant le répit (et au départ, pour la première étape).
function isAnnouncingStage(snapshot) {
  if (snapshot.stageBreakUntil !== null && snapshot.time < snapshot.stageBreakUntil) {
    return true;
  }
  return snapshot.stage === 0 && snapshot.time < STAGE_BREAK_MS;
}

// Mise à jour en direct d'un écran, sans redessiner la fenêtre : une fonction par élément animé.
const LIVE = {
  sleigh(node, snapshot) {
    node.style.left = `${(snapshot.lane * 100) / 3}%`;
  },

  obstacles(node, snapshot, view) {
    const obstacles = visibleObstacles({ distance: snapshot.distance, obstacles: view.track });
    node.innerHTML = obstacles.map((obstacle) => {
      const top = (1 - (obstacle.at - snapshot.distance) / RADAR_RANGE) * 78;
      const left = (obstacle.lane * 100) / 3;
      return `<div class="noel-obstacle-token" style="top:${top}%;left:${left}%" title="${t(`NOEL.Race.Obstacles.${obstacle.kind}`)}"><span class="noel-obstacle-sprite is-${obstacle.kind}"></span></div>`;
    }).join("");
  },

  speed(node, snapshot) {
    [...node.children].forEach((bar, index) => bar.classList.toggle("is-on", index < snapshot.level));
  },

  heat(node, snapshot) {
    node.style.width = `${snapshot.heat}%`;
    node.classList.toggle("is-hot", snapshot.heat >= HOT);
  },

  engine(node, snapshot) {
    setBadText(node, engineLabel(snapshot), snapshot.stalledUntil !== null || snapshot.heat >= HOT);
  },

  prompt(node, snapshot) {
    node.innerHTML = whenActive(snapshot.prompt, () => `<span>${t("NOEL.Race.PromptTitle")}</span><strong>${snapshot.prompt.letter.toUpperCase()}</strong>`, "");
  },

  promptTimer(node, snapshot) {
    timerWidth(node, snapshot.prompt, snapshot.time, PROMPT_MS);
  },

  reindeer(node, snapshot) {
    const sulking = snapshot.sulkUntil !== null;
    setBadText(node, whenActive(sulking, () => t("NOEL.Race.Sulk"), t("NOEL.Race.Calm")), sulking);
  },

  slide(node, snapshot) {
    node.innerHTML = whenActive(snapshot.slide, () => `<span>${t("NOEL.Race.SlideTitle")}</span><strong>${slideKey(snapshot.slide)}</strong>`, "");
  },

  slideTimer(node, snapshot) {
    timerWidth(node, snapshot.slide, snapshot.time, SLIDE_MS);
  },

  cargo(node, snapshot) {
    const count = t("NOEL.Race.Cargo", { saved: snapshot.giftsSaved, lost: snapshot.giftsLost });
    node.textContent = whenActive(!snapshot.slide, () => `${t("NOEL.Race.CargoOk")} ${count}`, count);
  },

  // L'aiguille tourne sur le cadran : ±100 → ±90°, la zone verte du cadran couvre le cap (±45°).
  needle(node, snapshot) {
    node.style.setProperty("--noel-needle", `${(snapshot.needle / NEEDLE_LIMIT) * 90}deg`);
    node.classList.toggle("is-off", isOff(snapshot));
  },

  // Les rênes du pilote penchent vers son couloir : le seul retour qu'il a.
  reins(node, snapshot) {
    node.style.setProperty("--noel-lane", String(snapshot.lane - 1));
  },

  engineScene(node, snapshot) {
    const stalled = snapshot.stalledUntil !== null;
    node.style.setProperty("--noel-heat", String(snapshot.heat / 100));
    node.dataset.level = String(snapshot.level);
    node.classList.toggle("is-hot", snapshot.heat >= HOT);
    node.classList.toggle("is-stalled", stalled);
  },

  reindeerScene(node, snapshot) {
    node.classList.toggle("is-sulking", snapshot.sulkUntil !== null);
    node.classList.toggle("is-calling", Boolean(snapshot.prompt));
  },

  cargoScene(node, snapshot) {
    node.dataset.side = whenActive(snapshot.slide, () => snapshot.slide.side, "");
  },

  radioScene(node, snapshot) {
    node.classList.toggle("is-calling", Boolean(snapshot.call));
    node.classList.toggle("is-held", snapshot.holdUntil !== null);
  },

  course(node, snapshot) {
    setBadText(node, courseLabel(snapshot), isOff(snapshot));
  },

  call(node, snapshot) {
    node.innerHTML = whenActive(snapshot.call, () => `<span>${t("NOEL.Race.CallTitle")}<small>${t("NOEL.Race.CallWhere", { role: roleName(snapshot.call.shownTo) })}</small></span><strong>${snapshot.call.typed.padEnd(2, "_").split("").join(" ")}</strong>`, "");
  },

  callTimer(node, snapshot) {
    timerWidth(node, snapshot.call, snapshot.time, CALL_MS);
  },

  radio(node, snapshot) {
    const held = snapshot.holdUntil !== null;
    setBadText(node, radioLabel(snapshot, held), held);
  },

  // Le code de vol n'apparaît que sur l'écran du poste désigné (et dans la vue d'ensemble du MJ).
  code(node, snapshot) {
    const text = codeLabel(snapshot, node.dataset.role);
    node.textContent = text;
    node.classList.toggle("is-visible", text !== "");
  },

  // À l'entraînement : le geste du poste est-il compris ? Le MJ voit la liste de tous les postes.
  learned(node, snapshot) {
    if (!snapshot.practice) {
      return;
    }
    const role = node.dataset.role;
    if (role === "overview") {
      node.innerHTML = RACE_ROLES.filter((id) => snapshot.roles[id]).map((id) => learnedItem(snapshot, id)).join("");
      return;
    }
    node.textContent = whenActive(snapshot.learned[role], () => t("NOEL.Race.LearnedYes"), t("NOEL.Race.LearnedNo"));
    node.classList.toggle("is-done", Boolean(snapshot.learned[role]));
  },

  // Le décor de l'étape : il sert de fond à la fenêtre et à la piste.
  stage(node, snapshot) {
    node.dataset.stage = STAGES[snapshot.stage].key;
  },

  stageBanner(node, snapshot) {
    const visible = isAnnouncingStage(snapshot);
    node.classList.toggle("is-visible", visible);
    if (!visible) {
      return;
    }
    const key = STAGES[snapshot.stage].key;
    node.innerHTML = `<strong>${t("NOEL.Race.StageLabel", { index: snapshot.stage + 1, total: STAGES.length, name: stageName(snapshot.stage) })}</strong><span>${t(`NOEL.Race.Stages.${key}.text`)}</span>`;
  },

  overview(node, snapshot) {
    node.innerHTML = overviewLines(snapshot).map((line) => `<li>${line}</li>`).join("");
  }
};

// La course de traîneau, partagée : salle d'attente, écrans des postes pendant la course, puis bilan.
export class RaceApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "operation-noel-race",
    classes: ["operation-noel", "noel-race"],
    window: { title: "NOEL.Race.Title", icon: "fas fa-sleigh", resizable: true },
    position: { width: 820, height: "auto" },
    actions: {
      start: () => dispatchRace({ kind: "start", seed: Math.floor(Math.random() * 2 ** 31) }),
      practice: () => dispatchRace({ kind: "start", seed: Math.floor(Math.random() * 2 ** 31), practice: true }),
      finish: () => dispatchRace({ kind: "finish" }),
      reset: () => dispatchRace({ kind: "reset" }),
      toggleGmPlay: () => {
        gmMode.playsAll = !gmMode.playsAll;
        raceApp()?.render();
      }
    }
  };

  static PARTS = {
    main: { template: systemPath("templates/console/race.hbs") }
  };

  #snapshot = null;
  #track = { seed: null, obstacles: [] };
  #collisions = 0;
  #keyHandler = null;
  #layout = null;

  async _prepareContext() {
    const state = race();
    const roles = myRoles(state);
    const panels = roles.map((role) => panelContext(role));
    if (game.user.isGM || panels.length === 0) {
      panels.unshift(overviewPanel());
    }
    const characters = game.actors.filter((actor) => actor.type === "personnage");
    return {
      status: state.status,
      isLobby: state.status === "lobby",
      isRunning: state.status === "running",
      practice: state.practice,
      isFinished: state.status === "finished",
      isGM: game.user.isGM,
      gmPlaysAll: gmMode.playsAll,
      spectator: !game.user.isGM && roles.length === 0,
      panels,
      roles: RACE_ROLES.map((role) => ({
        id: role,
        icon: ROLE_ICONS[role],
        name: roleName(role),
        hint: t(`NOEL.Race.Roles.${role}.hint`),
        keys: t(`NOEL.Race.Roles.${role}.keys`),
        options: roleOptions(state, role, characters)
      })),
      arrival: arrivalText(state.result),
      summary: raceSummary(state.result)
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    for (const select of this.element.querySelectorAll("select[data-role]")) {
      select.addEventListener("change", () => {
        const actorName = select.selectedOptions[0]?.textContent ?? null;
        dispatchRace({ kind: "assign", role: select.dataset.role, actorId: select.value, actorName });
      });
    }
    this.#bindKeys(context.isRunning);
    this.#fitToContent(context);
    if (context.isRunning && this.#snapshot) {
      this.applySnapshot(this.#snapshot);
    }
  }

  _onClose(options) {
    this.#bindKeys(false);
    super._onClose(options);
  }

  // Le salon, l'entraînement et la course n'ont pas la même taille : à chaque changement d'écran,
  // la fenêtre reprend la hauteur de son contenu, sans dépasser l'écran (le reste défile).
  #fitToContent(context) {
    const layout = `${context.status}:${context.practice}:${context.panels.length}`;
    if (layout === this.#layout) {
      return;
    }
    this.#layout = layout;
    const maxHeight = window.innerHeight - 40;
    this.setPosition({ height: "auto" });
    if (this.element.offsetHeight > maxHeight) {
      this.setPosition({ height: maxHeight, top: 20 });
    }
  }

  // Pendant la course, les touches des postes sont prises avant Foundry : les flèches ne bougent plus les jetons.
  #bindKeys(active) {
    if (this.#keyHandler) {
      window.removeEventListener("keydown", this.#keyHandler, { capture: true });
      this.#keyHandler = null;
    }
    if (!active) {
      return;
    }
    this.#keyHandler = (event) => {
      if (event.repeat || isTyping(event)) {
        return;
      }
      const inputs = inputsForKey(event, myRoles(race()));
      if (inputs.length === 0) {
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      inputs.forEach(sendInput);
    };
    window.addEventListener("keydown", this.#keyHandler, { capture: true });
  }

  #trackFor(seed) {
    if (this.#track.seed !== seed) {
      this.#track = { seed, obstacles: createTrack(seed) };
      this.#collisions = 0;
    }
    return this.#track.obstacles;
  }

  applySnapshot(snapshot) {
    this.#snapshot = snapshot;
    const root = this.element;
    if (!root || race().status !== "running") {
      return;
    }
    const view = { track: this.#trackFor(snapshot.seed) };
    this.#updateHeader(root, snapshot);
    for (const node of root.querySelectorAll("[data-live]")) {
      LIVE[node.dataset.live]?.(node, snapshot, view);
    }
    if (snapshot.collisions > this.#collisions) {
      for (const road of root.querySelectorAll(".noel-road")) {
        road.classList.remove("is-crashing");
        void road.offsetWidth;
        road.classList.add("is-crashing");
      }
    }
    this.#collisions = snapshot.collisions;
  }

  #updateHeader(root, snapshot) {
    const texts = {
      progress: t("NOEL.Race.Progress", { distance: Math.round(snapshot.distance), total: TRACK_DISTANCE }),
      time: formatTime(snapshot.time),
      collisions: t("NOEL.Race.Collisions", { count: snapshot.collisions }),
      gifts: t("NOEL.Race.GiftsLost", { count: snapshot.giftsLost }),
      stageLabel: t("NOEL.Race.StageLabel", { index: snapshot.stage + 1, total: STAGES.length, name: stageName(snapshot.stage) })
    };
    for (const [name, text] of Object.entries(texts)) {
      const node = root.querySelector(`[data-live='${name}']`);
      if (node) {
        node.textContent = text;
      }
    }
    const bar = root.querySelector("[data-live='progressBar']");
    if (bar) {
      bar.style.width = `${(snapshot.distance / TRACK_DISTANCE) * 100}%`;
    }
  }
}

export function openRace() {
  const opened = foundry.applications.instances.get(RaceApp.DEFAULT_OPTIONS.id);
  if (opened) {
    opened.bringToFront();
    return opened;
  }
  const app = new RaceApp();
  app.render({ force: true });
  return app;
}

export function raceApp() {
  return foundry.applications.instances.get(RaceApp.DEFAULT_OPTIONS.id) ?? null;
}
