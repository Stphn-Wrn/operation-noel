import { test } from "node:test";
import assert from "node:assert/strict";
import { initialSession, runConsoleAction } from "../src/rules/console-session.js";

function context(overrides = {}) {
  return { isGM: true, userId: "gm", now: 0, eventId: "e1", ...overrides };
}

test("un joueur ne peut que cliquer sur l'écran du Pôle Nord", () => {
  const toggled = runConsoleAction(initialSession(), { type: "toggleFragment", fragment: "rouge" }, context({ isGM: false }));
  const clicked = runConsoleAction(initialSession(), { type: "explorer", click: { kind: "login", password: "noel" } }, context({ isGM: false, userId: "p1" }));

  assert.equal(toggled, null);
  assert.equal(clicked.terminal.attempts, 1);
  assert.deepEqual(clicked.event, { type: "denied", id: "e1", userId: "p1" });
});

test("trouver un fragment l'annonce à la table, le retirer non", () => {
  const found = runConsoleAction(initialSession(), { type: "toggleFragment", fragment: "bleu" }, context());
  const lost = runConsoleAction(found, { type: "toggleFragment", fragment: "bleu" }, context());

  assert.equal(found.fragments.bleu, true);
  assert.deepEqual(found.event, { type: "fragmentFound", fragment: "bleu", id: "e1", userId: "gm" });
  assert.equal(lost.fragments.bleu, false);
  assert.equal(lost.event, null);
});

test("un fragment inconnu est refusé", () => {
  assert.equal(runConsoleAction(initialSession(), { type: "toggleFragment", fragment: "jaune" }, context()), null);
});

test("chaque indice demandé passe au suivant de la scène en cours", () => {
  const inOffice = runConsoleAction(initialSession(), { type: "goToScene", index: 1 }, context());
  const first = runConsoleAction(inOffice, { type: "nextHint" }, context());
  const second = runConsoleAction(first, { type: "nextHint" }, context());

  assert.equal(first.event.type, "hint");
  assert.equal(first.event.hint.index, 0);
  assert.equal(second.event.hint.index, 1);
  assert.equal(second.hints.bureau, 2);
});

test("après le dernier indice de la scène, il n'y a plus rien à donner", () => {
  const once = runConsoleAction(initialSession(), { type: "nextHint" }, context());

  assert.equal(runConsoleAction(once, { type: "nextHint" }, context()), null);
});

test("passer à la scène suivante le signale pour remettre les pouvoirs à zéro", () => {
  const next = runConsoleAction(initialSession(), { type: "goToScene", index: 1 }, context({ now: 5_000 }));

  assert.equal(next.timer.sceneIndex, 1);
  assert.equal(next.event.type, "sceneChanged");
});

test("le MJ montre ou cache le terminal aux joueurs", () => {
  const shown = runConsoleAction(initialSession(), { type: "showTerminal", shown: true }, context());

  assert.equal(shown.terminalShown, true);
});

test("le MJ peut montrer une image du réseau sans passer par le terminal", () => {
  const shown = runConsoleAction(initialSession(), { type: "showImage", imageId: "schema-traineau" }, context());
  const unknown = runConsoleAction(initialSession(), { type: "showImage", imageId: "selfie" }, context());
  const byPlayer = runConsoleAction(initialSession(), { type: "showImage", imageId: "schema-traineau" }, context({ isGM: false }));

  assert.equal(shown.event.type, "imageOpened");
  assert.equal(shown.event.image.src, "assets/network/schema-traineau.jpg");
  assert.equal(unknown, null);
  assert.equal(byPlayer, null);
});

test("un joueur peut cliquer dans l'explorateur, et la clé du serveur vient des fragments du MJ", () => {
  const loggedIn = runConsoleAction(initialSession(), { type: "explorer", click: { kind: "login", password: "RUDOLPH88" } }, context({ isGM: false, userId: "p1" }));
  const state = ["rouge", "bleu", "vert"].reduce(
    (current, fragment) => runConsoleAction(current, { type: "toggleFragment", fragment }, context()),
    loggedIn
  );
  const opened = runConsoleAction(state, { type: "explorer", click: { kind: "go", path: "/serveur" } }, context({ isGM: false, userId: "p1" }));

  assert.equal(opened.terminal.location, "/serveur");
  assert.deepEqual(opened.event, { type: "serverOpened", id: "e1", userId: "p1" });
});

test("les joueurs prennent un poste, mais seul le MJ montre la course et donne le départ", () => {
  const shown = runConsoleAction(initialSession(), { type: "race", race: { kind: "show", shown: true } }, context({ isGM: false }));
  const started = runConsoleAction(initialSession(), { type: "race", race: { kind: "start", seed: 4 } }, context({ isGM: false }));
  const assigned = runConsoleAction(initialSession(), { type: "race", race: { kind: "assign", role: "radio", actorId: "a1", actorName: "Bernard" } }, context({ isGM: false }));

  assert.equal(shown, null);
  assert.equal(started, null);
  assert.equal(assigned.race.roles.radio, "a1");
});

test("l'arrivée de la course coche le fragment bleu et l'annonce", () => {
  const session = { ...initialSession(), race: { ...initialSession().race, status: "running", seed: 1 } };
  const result = { timeMs: 90_000, collisions: 1, giftsLost: 0, late: false };
  const finished = runConsoleAction(session, { type: "race", race: { kind: "finish", result } }, context());

  assert.equal(finished.fragments.bleu, true);
  assert.deepEqual(finished.event, { type: "raceFinished", ...result, narrative: false, id: "e1", userId: "gm" });
});
