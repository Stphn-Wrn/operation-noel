import { test } from "node:test";
import assert from "node:assert/strict";
import { RACE_ROLES, activeRoles, initialRace, normalizeRace, runRace } from "../src/rules/sleigh-race.js";

const GM = { isGM: true };
const PLAYER = { isGM: false };

test("la course compte sept postes, un par joueur", () => {
  assert.deepEqual(RACE_ROLES, ["pilote", "copilote", "mecanicien", "dresseur", "gardien", "navigateur", "radio"]);
});

test("chacun peut occuper un poste avant le départ, et un poste inconnu est refusé", () => {
  const assigned = runRace(initialRace(), { kind: "assign", role: "pilote", actorId: "a1", actorName: "Rudolfine" }, PLAYER);
  const emptied = runRace(assigned.race, { kind: "assign", role: "pilote", actorId: "" }, PLAYER);
  const unknown = runRace(initialRace(), { kind: "assign", role: "passager", actorId: "a2", actorName: "Kevin" }, PLAYER);

  assert.equal(assigned.race.roles.pilote, "a1");
  assert.equal(assigned.race.names.pilote, "Rudolfine");
  assert.equal(emptied.race.roles.pilote, null);
  assert.equal(emptied.race.names.pilote, null);
  assert.equal(unknown, null);
});

test("on ne change pas de poste pendant la course", () => {
  const running = { ...initialRace(), status: "running", seed: 1 };

  assert.equal(runRace(running, { kind: "assign", role: "pilote", actorId: "a1", actorName: "Kevin" }, PLAYER), null);
});

test("les postes occupés sont ceux qui jouent", () => {
  const race = { ...initialRace(), roles: { ...initialRace().roles, pilote: "a1", radio: "a2" } };

  assert.deepEqual(activeRoles(race), { pilote: true, copilote: false, mecanicien: false, dresseur: false, gardien: false, navigateur: false, radio: true });
});

test("seul le MJ donne le départ, avec une graine pour la piste", () => {
  const refused = runRace(initialRace(), { kind: "start", seed: 99 }, PLAYER);
  const started = runRace(initialRace(), { kind: "start", seed: 99 }, GM);

  assert.equal(refused, null);
  assert.equal(started.race.status, "running");
  assert.equal(started.race.seed, 99);
  assert.equal(runRace(started.race, { kind: "start", seed: 5 }, GM), null);
});

test("l'arrivée enregistre le bilan et l'annonce", () => {
  const running = { ...initialRace(), status: "running", seed: 1 };
  const result = { timeMs: 95_000, collisions: 3, giftsLost: 2, late: false };
  const finished = runRace(running, { kind: "finish", result }, GM);

  assert.equal(finished.race.status, "finished");
  assert.deepEqual(finished.race.result, { ...result, narrative: false });
  assert.deepEqual(finished.event, { type: "raceFinished", ...result, narrative: false });
});

test("le MJ peut abréger : sans bilan, l'arrivée est narrative", () => {
  const finished = runRace({ ...initialRace(), status: "running", seed: 1 }, { kind: "finish" }, GM);

  assert.equal(finished.race.result.narrative, true);
  assert.equal(finished.event.narrative, true);
  assert.equal(runRace(finished.race, { kind: "finish" }, GM), null);
});

test("seul le MJ montre la course ou la remet à zéro, et la remise à zéro garde les postes", () => {
  const shown = runRace(initialRace(), { kind: "show", shown: true }, GM);
  const refused = runRace(initialRace(), { kind: "show", shown: true }, PLAYER);
  const played = { ...initialRace(), shown: true, status: "finished", seed: 3, roles: { ...initialRace().roles, pilote: "a1" } };
  const reset = runRace(played, { kind: "reset" }, GM);

  assert.equal(shown.race.shown, true);
  assert.equal(refused, null);
  assert.equal(reset.race.status, "lobby");
  assert.equal(reset.race.seed, null);
  assert.equal(reset.race.shown, true);
  assert.equal(reset.race.roles.pilote, "a1");
});

test("une action inconnue est ignorée", () => {
  assert.equal(runRace(initialRace(), { kind: "teleport" }, GM), null);
});

test("une course enregistrée par une ancienne version repart de la salle d'attente, postes compris", () => {
  const old = { shown: true, position: 7, round: 3, roles: { pilote: "a1" }, names: { pilote: "Kevin" } };
  const race = normalizeRace(old);

  assert.equal(race.status, "lobby");
  assert.equal(race.shown, true);
  assert.equal(race.roles.pilote, "a1");
  assert.equal(race.roles.radio, null);
  assert.equal(race.position, undefined);
});

test("un personnage ne tient qu'un seul poste", () => {
  const assigned = runRace(initialRace(), { kind: "assign", role: "pilote", actorId: "a1", actorName: "Kevin" }, PLAYER);
  const twice = runRace(assigned.race, { kind: "assign", role: "radio", actorId: "a1", actorName: "Kevin" }, PLAYER);
  const again = runRace(assigned.race, { kind: "assign", role: "pilote", actorId: "a1", actorName: "Kevin" }, PLAYER);

  assert.equal(twice, null);
  assert.equal(again.race.roles.pilote, "a1");
});

test("l'entraînement se lance comme une course, puis revient au choix des postes sans rien compter", () => {
  const started = runRace(initialRace(), { kind: "start", seed: 7, practice: true }, GM);
  const ended = runRace(started.race, { kind: "finish", result: { timeMs: 60_000, collisions: 0, giftsLost: 0, late: false } }, GM);

  assert.equal(started.race.status, "running");
  assert.equal(started.race.practice, true);
  assert.equal(normalizeRace(started.race).practice, true);
  assert.equal(ended.race.status, "lobby");
  assert.equal(ended.race.practice, false);
  assert.equal(ended.race.result, null);
  assert.equal(ended.event, null);
});

test("une vraie course n'est pas un entraînement", () => {
  const started = runRace(initialRace(), { kind: "start", seed: 7 }, GM);

  assert.equal(started.race.practice, false);
});
