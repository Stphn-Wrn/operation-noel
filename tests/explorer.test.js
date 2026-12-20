import { test } from "node:test";
import assert from "node:assert/strict";
import { explorerView, initialScreen, runExplorer } from "../src/rules/explorer.js";

function world(fragmentCount) {
  const names = ["rouge", "bleu", "vert"];
  return { fragments: Object.fromEntries(names.map((name, index) => [name, index < fragmentCount])) };
}

function loggedIn() {
  return runExplorer(initialScreen(), { kind: "login", password: "RUDOLPH88" }, world(0)).terminal;
}

test("un mauvais mot de passe est refusé et compté", () => {
  const result = runExplorer(initialScreen(), { kind: "login", password: "noel" }, world(0));

  assert.equal(result.terminal.locked, true);
  assert.equal(result.terminal.attempts, 1);
  assert.equal(result.event.type, "denied");
  assert.match(result.terminal.notice.join("\n"), /post-it/);
});

test("le mot de passe du post-it ouvre le bureau et affiche la mission", () => {
  const result = runExplorer(initialScreen(), { kind: "login", password: "rudolph 88" }, world(0));

  assert.equal(result.terminal.locked, false);
  assert.equal(result.event.type, "unlocked");
  assert.equal(result.terminal.location, "/bureau");
  assert.equal(explorerView(result.terminal, world(0)).opened.name, "mission.txt");
});

test("verrouillé, seul le mot de passe est accepté", () => {
  assert.equal(runExplorer(initialScreen(), { kind: "go", path: "/fabrique" }, world(0)), null);
});

test("cliquer sur un lieu y emmène, ferme le fichier ouvert et le marque visité", () => {
  const result = runExplorer(loggedIn(), { kind: "go", path: "/fabrique" }, world(0));
  const view = explorerView(result.terminal, world(0));

  assert.equal(view.location, "/fabrique");
  assert.equal(view.opened, null);
  assert.equal(view.places.find((place) => place.name === "bureau").status, "visited");
  assert.equal(view.places.find((place) => place.name === "fabrique").status, "current");
  assert.equal(view.places.find((place) => place.name === "garage").status, "unknown");
});

test("le dossier du Grinch est invisible, s'ouvre en tapant son nom, puis reste affiché", () => {
  const hiddenView = explorerView(loggedIn(), world(0));
  const entered = runExplorer(loggedIn(), { kind: "type", path: ".grinch" }, world(0));
  const back = runExplorer(entered.terminal, { kind: "go", path: "/bureau" }, world(0)).terminal;
  const again = runExplorer(back, { kind: "go", path: "/bureau/.grinch" }, world(0));

  assert.equal(hiddenView.entries.some((entry) => entry.name === ".grinch"), false);
  assert.equal(runExplorer(loggedIn(), { kind: "go", path: "/bureau/.grinch" }, world(0)), null);
  assert.equal(entered.terminal.location, "/bureau/.grinch");
  assert.equal(explorerView(back, world(0)).entries.some((entry) => entry.name === ".grinch"), true);
  assert.equal(entered.event.type, "secretFound");
  assert.match(entered.event.note, /Grinch/);
  assert.equal(again.event, null);
});

test("le dossier secret du Père Noël est masqué, signalé au MJ, et cache une photo", () => {
  const entered = runExplorer(loggedIn(), { kind: "type", path: "/bureau/.ne_pas_ouvrir" }, world(0));
  const photo = runExplorer(entered.terminal, { kind: "open", path: "/bureau/.ne_pas_ouvrir/test_cheminee.jpg" }, world(0));

  assert.equal(explorerView(loggedIn(), world(0)).entries.some((entry) => entry.name === ".ne_pas_ouvrir"), false);
  assert.equal(entered.event.type, "secretFound");
  assert.match(entered.event.note, /Père Noël/);
  assert.equal(explorerView(photo.terminal, world(0)).opened.src, "assets/network/secret/cheminee.jpg");
});

test("la photo de badge du Grinch est la vraie photo", () => {
  const entered = runExplorer(loggedIn(), { kind: "type", path: "/bureau/.grinch" }, world(0)).terminal;
  const photo = runExplorer(entered, { kind: "open", path: "/bureau/.grinch/photo_grinch.jpg" }, world(0));

  assert.equal(explorerView(photo.terminal, world(0)).opened.src, "assets/network/photo-grinch.jpg");
});

test("la salle serveur reste fermée sans les trois fragments, puis s'ouvre une seule fois", () => {
  const refused = runExplorer(loggedIn(), { kind: "go", path: "/serveur" }, world(2));
  const opened = runExplorer(loggedIn(), { kind: "go", path: "/serveur" }, world(3));
  const back = runExplorer(opened.terminal, { kind: "go", path: "/bureau" }, world(3)).terminal;
  const reopened = runExplorer(back, { kind: "go", path: "/serveur" }, world(3));

  assert.equal(refused.terminal.location, "/bureau");
  assert.match(refused.terminal.notice.join("\n"), /2\/3/);
  assert.equal(explorerView(loggedIn(), world(2)).places.find((place) => place.name === "serveur").status, "locked");
  assert.equal(opened.event.type, "serverOpened");
  assert.match(opened.terminal.notice.join("\n"), /moquette/);
  assert.equal(reopened.event, null);
});

test("ouvrir un texte l'affiche dans la visionneuse", () => {
  const result = runExplorer(loggedIn(), { kind: "open", path: "/bureau/santa.log" }, world(0));
  const opened = explorerView(result.terminal, world(0)).opened;

  assert.equal(opened.kind, "text");
  assert.match(opened.lines.join("\n"), /admin rights granted/);
});

test("ouvrir une image l'affiche et la compte comme trouvée", () => {
  const result = runExplorer(loggedIn(), { kind: "open", path: "/bureau/webcam_bureau.jpg" }, world(0));
  const opened = explorerView(result.terminal, world(0)).opened;

  assert.equal(opened.kind, "image");
  assert.equal(opened.src, "assets/network/webcam-bureau.jpg");
  assert.deepEqual(result.terminal.found, ["webcam-bureau"]);
});

test("on n'ouvre que les fichiers du lieu où l'on se trouve", () => {
  assert.equal(runExplorer(loggedIn(), { kind: "open", path: "/cantine/menu.txt" }, world(0)), null);
  assert.equal(runExplorer(loggedIn(), { kind: "open", path: "/bureau/inexistant.txt" }, world(0)), null);
});

test("fermer la visionneuse revient au dossier", () => {
  const closed = runExplorer(loggedIn(), { kind: "close" }, world(0)).terminal;

  assert.equal(explorerView(closed, world(0)).opened, null);
  assert.equal(closed.location, "/bureau");
});

test("un clic inconnu est ignoré", () => {
  assert.equal(runExplorer(loggedIn(), { kind: "format-c" }, world(0)), null);
});

test("le fil d'Ariane et le dossier parent suivent le lieu courant", () => {
  const inside = runExplorer(loggedIn(), { kind: "type", path: "/bureau/.grinch" }, world(0)).terminal;
  const view = explorerView(inside, world(0));

  assert.deepEqual(view.crumbs.map((crumb) => crumb.path), ["/", "/bureau", "/bureau/.grinch"]);
  assert.equal(view.parent, "/bureau");
  assert.equal(explorerView(runExplorer(loggedIn(), { kind: "go", path: "/" }, world(0)).terminal, world(0)).parent, null);
});

test("la barre d'adresse accepte un chemin absolu ou relatif, et signale un chemin introuvable", () => {
  const absolute = runExplorer(loggedIn(), { kind: "type", path: " /cantine/ " }, world(0)).terminal;
  const relative = runExplorer(loggedIn(), { kind: "type", path: "../fabrique" }, world(0)).terminal;
  const unknown = runExplorer(loggedIn(), { kind: "type", path: ".tresor" }, world(0)).terminal;

  assert.equal(absolute.location, "/cantine");
  assert.equal(relative.location, "/fabrique");
  assert.equal(unknown.location, "/bureau");
  assert.match(unknown.notice.join("\n"), /\.tresor/);
});

test("des fichiers du bureau soufflent le nom des dossiers cachés", () => {
  const log = runExplorer(loggedIn(), { kind: "open", path: "/bureau/santa.log" }, world(0)).terminal;
  const note = runExplorer(loggedIn(), { kind: "open", path: "/bureau/rappel_perso.txt" }, world(0)).terminal;

  assert.match(explorerView(log, world(0)).opened.lines.join("\n"), /\.grinch/);
  assert.match(explorerView(note, world(0)).opened.lines.join("\n"), /\.ne_pas_ouvrir/);
});

test("le journal du bureau explique que la baie du bureau mène au serveur central, verrouillé par le Grinch", () => {
  const log = runExplorer(loggedIn(), { kind: "open", path: "/bureau/santa.log" }, world(0)).terminal;
  const lines = explorerView(log, world(0)).opened.lines.join("\n");

  assert.match(lines, /serveur central/);
  assert.match(lines, /GRINCH: baie du bureau verrouillée/);
});
