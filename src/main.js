import { SESSION_SETTING, SYSTEM_ID, systemPath, t } from "./constants.js";
import { CharacterModel } from "./models/character-model.js";
import { NpcModel } from "./models/npc-model.js";
import { ObjetModel } from "./models/item-model.js";
import { CharacterSheet } from "./sheets/character-sheet.js";
import { NpcSheet } from "./sheets/npc-sheet.js";
import { ObjetSheet } from "./sheets/item-sheet.js";
import { bindChatCard, drawGift, rollAttack, rollCatastrophe, rollComplication, rollTest } from "./dice/rolls.js";
import { initialSession } from "./rules/console-session.js";
import { ConsoleStore, onSocketMessage, registerSocket } from "./console/store.js";
import { RaceHost } from "./console/race-host.js";
import { announceConsoleEvent } from "./console/announcer.js";
import { openConsole, renderConsole } from "./console/gm-console.js";
import { openTerminal, terminalApp } from "./console/terminal-app.js";
import { openRace, raceApp } from "./console/race-app.js";
import { installScenario, openPlayerGuide } from "./content/importer.js";
import { HealthService } from "./health/health-service.js";
import { assetUrl, configureAssets } from "./assets/assets.js";

const INSTALL_OFFERED_SETTING = "installOffered";
// Dernière image montrée par le MJ : on ne la rouvre pas à chaque mise à jour de la session.
const shownImage = { lastEventId: null };

// Une image ouverte dans le terminal (ou montrée par le MJ) s'affiche chez toute la table.
function showImageEvent(event) {
  if (event?.type !== "imageOpened" || event.id === shownImage.lastEventId) {
    return;
  }
  shownImage.lastEventId = event.id;
  const { ImagePopout } = foundry.applications.apps;
  new ImagePopout({ src: assetUrl(systemPath(event.image.src)), caption: event.image.caption, window: { title: event.image.title } }).render({ force: true });
}

// Une fenêtre partagée (terminal, course) s'ouvre et se ferme chez les joueurs quand le MJ la montre
// ou la cache ; ouverte, elle se redessine à chaque changement.
function syncSharedWindow(shown, opened, open) {
  if (!game.user.isGM && shown && !opened) {
    open();
    return;
  }
  if (!game.user.isGM && !shown && opened) {
    opened.close();
    return;
  }
  opened?.render();
}

function onSessionChanged(session) {
  renderConsole();
  showImageEvent(session?.event);
  syncSharedWindow(Boolean(session?.terminalShown), terminalApp(), openTerminal);
  syncSharedWindow(Boolean(session?.race?.shown), raceApp(), openRace);
  RaceHost.sync(session?.race);
}

// La course en direct : les touches des joueurs vont au MJ actif, l'état de la course revient à tous.
function registerRaceNetwork() {
  onSocketMessage("raceInput", (message) => {
    if (game.users.activeGM?.isSelf) {
      RaceHost.queue(message.userId, message.input);
    }
  });
  onSocketMessage("raceSnapshot", (message) => raceApp()?.applySnapshot(message.snapshot));
  RaceHost.onSnapshot((snapshot) => raceApp()?.applySnapshot(snapshot));
}

function registerSettings() {
  game.settings.register(SYSTEM_ID, SESSION_SETTING, {
    scope: "world",
    config: false,
    type: Object,
    default: initialSession(),
    onChange: onSessionChanged
  });
  game.settings.register(SYSTEM_ID, INSTALL_OFFERED_SETTING, {
    scope: "world",
    config: false,
    type: Boolean,
    default: false
  });
}

function registerDocuments() {
  CONFIG.Actor.dataModels.personnage = CharacterModel;
  CONFIG.Actor.dataModels.pnj = NpcModel;
  CONFIG.Item.dataModels.objet = ObjetModel;
  CONFIG.Combat.initiative = { formula: "1d20 + @stats.baston", decimals: 0 };

  const { DocumentSheetConfig } = foundry.applications.apps;
  DocumentSheetConfig.registerSheet(Actor, SYSTEM_ID, CharacterSheet, { types: ["personnage"], makeDefault: true, label: "NOEL.Sheets.Character" });
  DocumentSheetConfig.registerSheet(Actor, SYSTEM_ID, NpcSheet, { types: ["pnj"], makeDefault: true, label: "NOEL.Sheets.Npc" });
  DocumentSheetConfig.registerSheet(Item, SYSTEM_ID, ObjetSheet, { types: ["objet"], makeDefault: true, label: "NOEL.Sheets.Item" });
}

// Monde neuf : le MJ se voit proposer une seule fois d'installer le scénario.
async function offerInstall() {
  if (!game.user.isGM || game.settings.get(SYSTEM_ID, INSTALL_OFFERED_SETTING)) {
    return;
  }
  await game.settings.set(SYSTEM_ID, INSTALL_OFFERED_SETTING, true);
  const confirmed = await foundry.applications.api.DialogV2.confirm({
    window: { title: t("NOEL.Install.Title") },
    content: `<p>${t("NOEL.Install.Offer")}</p>`
  });
  if (confirmed) {
    await installScenario();
  }
}

// Raccourcis clavier : ils ouvrent les fenêtres même sans scène active (la barre d'outils de scène,
// elle, n'apparaît qu'avec une scène). Modifiables dans Configurer les contrôles.
function registerKeybindings() {
  const bindings = [
    { name: "console", label: "NOEL.Console.Title", key: "KeyC", open: openConsole, gmOnly: true },
    { name: "terminal", label: "NOEL.Terminal.Title", key: "KeyT", open: openTerminal, gmOnly: false },
    { name: "guide", label: "NOEL.Guide.Open", key: "KeyG", open: openPlayerGuide, gmOnly: false }
  ];
  for (const binding of bindings) {
    game.keybindings.register(SYSTEM_ID, binding.name, {
      name: binding.label,
      editable: [{ key: binding.key, modifiers: ["Alt"] }],
      restricted: binding.gmOnly,
      onDown: () => {
        binding.open();
        return true;
      }
    });
  }
}

// Un accès de secours dans l'onglet Acteurs, toujours visible, avec ou sans scène.
function addDirectoryButtons(html) {
  const header = html.querySelector(".header-actions") ?? html.querySelector(".directory-header");
  if (!header || html.querySelector(".noel-directory-buttons")) {
    return;
  }
  const buttons = [
    { label: "NOEL.Terminal.Title", icon: "fa-desktop", open: openTerminal, gmOnly: false },
    { label: "NOEL.Guide.Open", icon: "fa-circle-question", open: openPlayerGuide, gmOnly: false },
    { label: "NOEL.Console.Title", icon: "fa-gifts", open: openConsole, gmOnly: true }
  ].filter((button) => game.user.isGM || !button.gmOnly);
  const row = document.createElement("div");
  row.className = "noel-directory-buttons";
  for (const button of buttons) {
    const element = document.createElement("button");
    element.type = "button";
    element.innerHTML = `<i class="fas ${button.icon}"></i> ${t(button.label)}`;
    element.addEventListener("click", () => button.open());
    row.append(element);
  }
  header.after(row);
}

Hooks.on("renderActorDirectory", (app, html) => addDirectoryButtons(html));

// L'icône de pause : la couronne de Noël à la place de celle de Foundry (elle tourne toujours).
Hooks.on("renderGamePause", (app, html) => {
  const icon = html.querySelector("img");
  if (icon) {
    icon.src = assetUrl(systemPath("assets/background/pause.png"));
  }
});

Hooks.once("init", () => {
  configureAssets();
  // Sans scène active, Foundry masque le plateau : le fond de la page (le Pôle Nord) se voit.
  document.body.classList.add("operation-noel-game");
  registerSettings();
  registerKeybindings();
  registerDocuments();
  ConsoleStore.onEvent(announceConsoleEvent);
  game.system.api = { openConsole, openTerminal, openRace, openPlayerGuide, rollTest, rollAttack, health: HealthService, rollCatastrophe, rollComplication, drawGift, installScenario, store: ConsoleStore };
});

Hooks.once("ready", () => {
  registerSocket();
  registerRaceNetwork();
  RaceHost.sync(ConsoleStore.session().race);
  shownImage.lastEventId = ConsoleStore.session().event?.id ?? null;
  if (!game.user.isGM && ConsoleStore.session().terminalShown) {
    openTerminal();
  }
  if (!game.user.isGM && ConsoleStore.session().race?.shown) {
    openRace();
  }
  offerInstall();
});

Hooks.on("renderChatMessageHTML", (message, html) => bindChatCard(message, html));

// La console se tient à jour quand le Panache, les PV ou les pouvoirs changent ;
// le jeton porte l'état KO tant que l'acteur est à 0 PV (réglé une seule fois, par le MJ actif).
Hooks.on("updateActor", (actor, changes) => {
  if (actor.type === "personnage") {
    renderConsole();
  }
  if (changes.system?.pv !== undefined && game.users.activeGM?.isSelf) {
    HealthService.syncKnockout(actor);
  }
});
Hooks.on("createActor", () => renderConsole());
Hooks.on("deleteActor", () => renderConsole());

// Un bouton n'est jamais l'outil actif : un clic ouvre sa fenêtre, rien de plus.
function controlButton(name, title, icon, order, open) {
  return { name, title, icon, order, button: true, onChange: () => open() };
}

// Le traîneau ouvre une colonne : un pointeur neutre (l'outil actif), puis les boutons.
Hooks.on("getSceneControlButtons", (controls) => {
  const tools = {
    select: { name: "select", title: t("NOEL.Controls.Select"), icon: "fas fa-arrow-pointer", order: 0 },
    terminal: controlButton("terminal", t("NOEL.Terminal.Title"), "fas fa-desktop", 2, openTerminal),
    guide: controlButton("guide", t("NOEL.Guide.Open"), "fas fa-circle-question", 3, openPlayerGuide)
  };
  if (game.user.isGM) {
    tools.console = controlButton("console", t("NOEL.Console.Title"), "fas fa-gifts", 1, openConsole);
  }
  controls.operationNoel = {
    name: "operationNoel",
    title: t("NOEL.Title"),
    icon: "fas fa-sleigh",
    order: 120,
    tools,
    activeTool: "select"
  };
});
