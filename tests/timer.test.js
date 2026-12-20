import { test } from "node:test";
import assert from "node:assert/strict";
import { elapsedMs, formatClock, goToScene, initialTimer, pauseTimer, sceneReport, startTimer } from "../src/rules/timer.js";

const MINUTE = 60_000;

function scenes() {
  return [
    { id: "a", start: 0, minutes: 10 },
    { id: "b", start: 10, minutes: 20 }
  ];
}

test("le chrono compte le temps écoulé depuis son démarrage, pauses comprises", () => {
  const started = startTimer(initialTimer(), 1_000);
  const paused = pauseTimer(started, 1_000 + 5 * MINUTE);
  const restarted = startTimer(paused, 1_000 + 60 * MINUTE);

  assert.equal(elapsedMs(paused, 999 * MINUTE), 5 * MINUTE);
  assert.equal(elapsedMs(restarted, 1_000 + 62 * MINUTE), 7 * MINUTE);
});

test("démarrer un chrono qui tourne, ou mettre en pause un chrono arrêté, ne change rien", () => {
  const started = startTimer(initialTimer(), 0);

  assert.equal(startTimer(started, 10), null);
  assert.equal(pauseTimer(initialTimer(), 10), null);
});

test("une scène est à l'heure, presque finie, puis en retard sur son créneau", () => {
  const timer = startTimer(initialTimer(), 0);

  assert.equal(sceneReport(timer, 5 * MINUTE, scenes()).status, "ok");
  assert.equal(sceneReport(timer, 9 * MINUTE, scenes()).status, "warning");
  const late = sceneReport(timer, 13 * MINUTE, scenes());
  assert.equal(late.status, "late");
  assert.equal(late.overMs, 3 * MINUTE);
});

test("changer de scène remet son chrono à zéro sans toucher au chrono de session", () => {
  const timer = goToScene(startTimer(initialTimer(), 0), 1, 12 * MINUTE, scenes().length);
  const report = sceneReport(timer, 15 * MINUTE, scenes());

  assert.equal(report.scene.id, "b");
  assert.equal(report.sceneMs, 3 * MINUTE);
  assert.equal(report.sessionMs, 15 * MINUTE);
});

test("on ne sort pas du planning en changeant de scène", () => {
  const timer = initialTimer();

  assert.equal(goToScene(timer, -1, 0, 2), null);
  assert.equal(goToScene(timer, 2, 0, 2), null);
  assert.equal(goToScene(timer, 0, 0, 2), null);
});

test("le retard de session se mesure par rapport à la fin prévue de la scène", () => {
  const timer = goToScene(startTimer(initialTimer(), 0), 1, 25 * MINUTE, scenes().length);
  const report = sceneReport(timer, 34 * MINUTE, scenes());

  assert.equal(report.scheduleDeltaMs, 4 * MINUTE);
});

test("les durées s'affichent en heures, minutes et secondes", () => {
  assert.equal(formatClock(0), "0:00:00");
  assert.equal(formatClock(3_725_000), "1:02:05");
  assert.equal(formatClock(-90_000), "-0:01:30");
});
