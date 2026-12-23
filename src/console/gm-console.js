import { systemPath, t } from "../constants.js";
import { FRAGMENTS, SCENES, SESSION_MINUTES } from "../data/scenario.js";
import { formatClock, sceneReport } from "../rules/timer.js";
import { gainPanache } from "../rules/panache.js";
import { allImages } from "../rules/network.js";
import { drawGift, rollCatastrophe, rollComplication } from "../dice/rolls.js";
import { installScenario } from "../content/importer.js";
import { ConsoleStore } from "./store.js";
import { openTerminal } from "./terminal-app.js";
import { openRace } from "./race-app.js";
import { normalizeRace } from "../rules/sleigh-race.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const COMPANIONS = ["dice-clock", "synced-youtube-player"];

function companions() {
  return COMPANIONS.map((id) => {
    const module = game.modules.get(id);
    return { id, title: t(`NOEL.Console.Companions.${id}`), active: Boolean(module?.active), installed: Boolean(module) };
  });
}

function timerView(session) {
  const report = sceneReport(session.timer, Date.now(), SCENES);
  return {
    session: formatClock(report.sessionMs),
    scene: formatClock(report.sceneMs),
    remaining: formatClock(report.remainingMs),
    delay: formatClock(report.scheduleDeltaMs),
    late: report.scheduleDeltaMs > 0,
    status: report.status
  };
}

// Tableau de bord du MJ : chrono, planning, indices, fragments, chaos, Panache et terminal.
// Les boutons ‹ › avancent d'un pas ; le planning désigne directement une scène.
function targetSceneIndex(dataset, session) {
  if (dataset.step) {
    return session.timer.sceneIndex + Number(dataset.step);
  }
  return Number(dataset.index);
}

export class GmConsole extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "operation-noel-console",
    classes: ["operation-noel", "noel-console"],
    window: { title: "NOEL.Console.Title", icon: "fas fa-gifts", resizable: true },
    position: { width: 520, height: 760 },
    actions: {
      start: () => ConsoleStore.dispatch({ type: "startTimer" }),
      pause: () => ConsoleStore.dispatch({ type: "pauseTimer" }),
      resetTimer: GmConsole.#onResetTimer,
      scene: GmConsole.#onScene,
      hint: () => ConsoleStore.dispatch({ type: "nextHint" }),
      fragment: (event, target) => ConsoleStore.dispatch({ type: "toggleFragment", fragment: target.dataset.fragment }),
      catastrophe: () => rollCatastrophe(),
      complication: () => rollComplication(),
      gift: () => drawGift(),
      panache: GmConsole.#onPanache,
      sheet: (event, target) => game.actors.get(target.dataset.actorId)?.sheet.render({ force: true }),
      showTerminal: GmConsole.#onShowTerminal,
      openTerminal: () => openTerminal(),
      showRace: () => ConsoleStore.dispatch({ type: "race", race: { kind: "show", shown: !ConsoleStore.session().race.shown } }),
      openRace: () => openRace(),
      resetTerminal: () => ConsoleStore.dispatch({ type: "resetTerminal" }),
      showImage: (event, target) => ConsoleStore.dispatch({ type: "showImage", imageId: target.dataset.imageId }),
      install: () => installScenario()
    }
  };

  static PARTS = {
    main: { template: systemPath("templates/console/gm-console.hbs") }
  };

  #ticker = null;

  async _prepareContext() {
    const session = ConsoleStore.session();
    const current = SCENES[session.timer.sceneIndex];
    const given = session.hints[current.id] ?? 0;
    return {
      running: session.timer.running,
      clock: timerView(session),
      sessionMinutes: SESSION_MINUTES,
      current,
      sceneIndex: session.timer.sceneIndex,
      isFirst: session.timer.sceneIndex === 0,
      isLast: session.timer.sceneIndex === SCENES.length - 1,
      scenes: SCENES.map((scene, index) => ({
        index,
        title: scene.title,
        slot: `${formatClock(scene.start * 60_000).slice(0, -3)} · ${scene.minutes} min`,
        current: index === session.timer.sceneIndex
      })),
      hints: { given, total: current.hints.length, exhausted: given >= current.hints.length },
      fragments: FRAGMENTS.map((fragment) => ({ id: fragment, label: t(`NOEL.Fragments.${fragment}`), found: session.fragments[fragment] })),
      characters: game.actors.filter((actor) => actor.type === "personnage").map((actor) => ({
        id: actor.id,
        name: actor.name,
        img: actor.img,
        panache: actor.system.panache,
        pv: actor.system.pv,
        ko: actor.system.pv.value === 0,
        guarded: actor.system.garde,
        powerUsed: actor.system.pouvoirUtilise
      })),
      terminal: {
        shown: session.terminalShown,
        locked: session.terminal.locked,
        attempts: session.terminal.attempts,
        location: session.terminal.location,
        visited: session.terminal.visited?.length ?? 0
      },
      images: allImages().map((image) => ({ id: image.id, title: image.title, path: image.path, found: (session.terminal.found ?? []).includes(image.id) })),
      race: { shown: normalizeRace(session.race).shown, statusLabel: t(`NOEL.Race.Status.${normalizeRace(session.race).status}`) },
      imagesFound: (session.terminal.found ?? []).length,
      imagesTotal: allImages().length,
      companions: companions()
    };
  }

  // Le chrono avance chaque seconde sans redessiner toute la fenêtre.
  _onRender(context, options) {
    super._onRender(context, options);
    clearInterval(this.#ticker);
    this.#ticker = setInterval(() => this.#tick(), 1000);
  }

  _onClose(options) {
    clearInterval(this.#ticker);
    this.#ticker = null;
    super._onClose(options);
  }

  #tick() {
    const clock = timerView(ConsoleStore.session());
    const root = this.element;
    if (!root) {
      return;
    }
    for (const [key, value] of Object.entries(clock)) {
      const node = root.querySelector(`[data-clock='${key}']`);
      if (node) {
        node.textContent = value;
      }
    }
    const sceneBox = root.querySelector("[data-scene-status]");
    if (sceneBox) {
      sceneBox.dataset.sceneStatus = clock.status;
    }
    root.querySelector("[data-delay]")?.classList.toggle("is-hidden", !clock.late);
  }

  static async #onResetTimer() {
    const confirmed = await foundry.applications.api.DialogV2.confirm({
      window: { title: t("NOEL.Console.ResetTimer") },
      content: `<p>${t("NOEL.Console.ResetTimerConfirm")}</p>`
    });
    if (confirmed) {
      ConsoleStore.dispatch({ type: "resetTimer" });
    }
  }

  static #onScene(event, target) {
    ConsoleStore.dispatch({ type: "goToScene", index: targetSceneIndex(target.dataset, ConsoleStore.session()) });
  }

  static #onPanache(event, target) {
    const actor = game.actors.get(target.dataset.actorId);
    if (!actor) {
      return;
    }
    actor.update({ "system.panache": gainPanache(actor.system.panache, Number(target.dataset.amount)) });
  }

  static #onShowTerminal() {
    ConsoleStore.dispatch({ type: "showTerminal", shown: !ConsoleStore.session().terminalShown });
  }
}

export function openConsole() {
  const opened = foundry.applications.instances.get(GmConsole.DEFAULT_OPTIONS.id);
  if (opened) {
    opened.bringToFront();
    return opened;
  }
  const app = new GmConsole();
  app.render({ force: true });
  return app;
}

export function renderConsole() {
  foundry.applications.instances.get(GmConsole.DEFAULT_OPTIONS.id)?.render();
}

