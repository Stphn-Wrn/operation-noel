// Chrono de session et de scène, calculé à partir d'horodatages. Pur : l'heure est toujours passée en paramètre.

const MINUTE = 60_000;
const WARNING_RATIO = 0.8;

export function initialTimer() {
  return { running: false, startedAt: null, accumulated: 0, sceneIndex: 0, sceneOffset: 0 };
}

export function elapsedMs(timer, now) {
  if (timer.running) {
    return timer.accumulated + now - timer.startedAt;
  }
  return timer.accumulated;
}

export function startTimer(timer, now) {
  if (timer.running) {
    return null;
  }
  return { ...timer, running: true, startedAt: now };
}

export function pauseTimer(timer, now) {
  if (!timer.running) {
    return null;
  }
  return { ...timer, running: false, startedAt: null, accumulated: elapsedMs(timer, now) };
}

export function goToScene(timer, index, now, sceneCount) {
  if (index < 0 || index >= sceneCount || index === timer.sceneIndex) {
    return null;
  }
  return { ...timer, sceneIndex: index, sceneOffset: elapsedMs(timer, now) };
}

function sceneStatus(sceneMs, budgetMs) {
  if (sceneMs > budgetMs) {
    return "late";
  }
  if (sceneMs >= budgetMs * WARNING_RATIO) {
    return "warning";
  }
  return "ok";
}

// Où en est la table : temps de session, temps de la scène, dépassement de créneau, avance ou retard sur le planning.
export function sceneReport(timer, now, scenes) {
  const scene = scenes[timer.sceneIndex];
  const sessionMs = elapsedMs(timer, now);
  const sceneMs = sessionMs - timer.sceneOffset;
  const budgetMs = scene.minutes * MINUTE;
  const plannedEndMs = (scene.start + scene.minutes) * MINUTE;
  return {
    scene,
    sessionMs,
    sceneMs,
    budgetMs,
    remainingMs: budgetMs - sceneMs,
    overMs: Math.max(0, sceneMs - budgetMs),
    scheduleDeltaMs: Math.max(0, sessionMs - plannedEndMs),
    status: sceneStatus(sceneMs, budgetMs)
  };
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function clockSign(ms) {
  if (ms < 0) {
    return "-";
  }
  return "";
}

export function formatClock(ms) {
  const sign = clockSign(ms);
  const totalSeconds = Math.floor(Math.abs(ms) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${sign}${hours}:${pad(minutes)}:${pad(seconds)}`;
}
