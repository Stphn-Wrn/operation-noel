import { systemPath, t } from "../constants.js";
import { assetUrl } from "../assets/assets.js";
import { explorerView } from "../rules/explorer.js";
import { ConsoleStore } from "./store.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const ENTRY_ICONS = { folder: "fa-folder", text: "fa-file-lines", image: "fa-file-image" };
const PLACE_ICONS = { current: "fa-location-dot", visited: "fa-check", unknown: "fa-circle-question", locked: "fa-lock" };

function entryIcon(entry) {
  if (entry.locked) {
    return "fa-lock";
  }
  return ENTRY_ICONS[entry.kind];
}

function entryAction(entry) {
  if (entry.kind === "folder") {
    return "go";
  }
  return "open";
}

function crumbLabel(crumb) {
  if (crumb.path === "/") {
    return t("NOEL.Explorer.Home");
  }
  return crumb.label;
}

function openedSource(opened) {
  if (opened.src) {
    return assetUrl(systemPath(opened.src));
  }
  return null;
}

function openedContext(opened) {
  if (!opened) {
    return null;
  }
  return { ...opened, src: openedSource(opened), isImage: opened.kind === "image", text: opened.lines.join("\n") };
}

// L'écran du Pôle Nord, partagé : on clique sur les lieux, dossiers et fichiers, et toute la table voit le même écran.
export class TerminalApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "operation-noel-terminal",
    tag: "form",
    classes: ["operation-noel", "noel-terminal"],
    window: { title: "NOEL.Terminal.Title", icon: "fas fa-desktop", resizable: true },
    position: { width: 820, height: 560 },
    form: { handler: TerminalApp.#onSubmit, submitOnChange: false, closeOnSubmit: false },
    actions: {
      go: TerminalApp.#onGo,
      open: TerminalApp.#onOpen,
      closeFile: () => TerminalApp.#click({ kind: "close" })
    }
  };

  static PARTS = {
    main: { template: systemPath("templates/console/terminal.hbs") }
  };

  async _prepareContext() {
    const session = ConsoleStore.session();
    const view = explorerView(session.terminal, { fragments: session.fragments });
    return {
      ...view,
      crumbs: view.crumbs.map((crumb) => ({ ...crumb, label: crumbLabel(crumb) })),
      places: view.places.map((place) => ({ ...place, icon: PLACE_ICONS[place.status] })),
      entries: view.entries.map((entry) => ({ ...entry, icon: entryIcon(entry), action: entryAction(entry) })),
      opened: openedContext(view.opened)
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    this.element.querySelector("input[name='password']")?.focus();
  }

  static #click(click) {
    ConsoleStore.dispatch({ type: "explorer", click });
  }

  static #onGo(event, target) {
    TerminalApp.#click({ kind: "go", path: target.dataset.path });
  }

  static #onOpen(event, target) {
    TerminalApp.#click({ kind: "open", path: target.dataset.path });
  }

  // Entrée dans le formulaire : le mot de passe à l'écran de connexion, sinon un chemin tapé dans la barre d'adresse.
  static async #onSubmit(event, form, formData) {
    const { password, address } = formData.object;
    if (address !== undefined) {
      TerminalApp.#click({ kind: "type", path: address });
      return;
    }
    form.querySelector("input[name='password']").value = "";
    TerminalApp.#click({ kind: "login", password });
  }
}

export function openTerminal() {
  const opened = foundry.applications.instances.get(TerminalApp.DEFAULT_OPTIONS.id);
  if (opened) {
    opened.bringToFront();
    return opened;
  }
  const app = new TerminalApp();
  app.render({ force: true });
  return app;
}

export function terminalApp() {
  return foundry.applications.instances.get(TerminalApp.DEFAULT_OPTIONS.id) ?? null;
}
