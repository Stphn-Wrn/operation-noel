import { SYSTEM_ID, t } from "../constants.js";
import { FRAGMENTS, SCENES } from "../data/scenario.js";
import { postEvent } from "../chat/events.js";
import { HealthService } from "../health/health-service.js";
import { SoundAdapter } from "../adapters/sound-adapter.js";
import { arrivalText, raceSummary } from "./race-app.js";

// Ce que la table voit et entend quand la console change. Une réaction par type d'événement.
const REACTIONS = {
  async fragmentFound(event, session) {
    SoundAdapter.play("fragmentFound");
    const found = FRAGMENTS.filter((fragment) => session.fragments[fragment]).length;
    await postEvent({
      icon: "fa-key",
      title: t("NOEL.Chat.FragmentFound", { color: t(`NOEL.Fragments.${event.fragment}`) }),
      body: `<p>${t("NOEL.Chat.FragmentCount", { found, total: FRAGMENTS.length })}</p>`
    });
  },

  // Arrivée au Grand Sapin : le fragment bleu est coché par la console, la table l'apprend ici, avec le bilan.
  async raceFinished(event, session) {
    SoundAdapter.play("fragmentFound");
    const found = FRAGMENTS.filter((fragment) => session.fragments[fragment]).length;
    const lines = [arrivalText(event), ...raceSummary(event), t("NOEL.Chat.FragmentCount", { found, total: FRAGMENTS.length })];
    await postEvent({
      icon: "fa-sleigh",
      title: t("NOEL.Race.Finished"),
      body: lines.map((line) => `<p>${line}</p>`).join("")
    });
  },

  async hint(event) {
    await postEvent({ icon: "fa-lightbulb", title: t("NOEL.Chat.Hint"), body: `<p>${event.hint.text}</p>`, alias: event.hint.speaker });
  },

  async sceneChanged(event) {
    const scene = SCENES.find((entry) => entry.id === event.sceneId);
    const characters = game.actors.filter((actor) => actor.type === "personnage" && actor.system.pouvoirUtilise);
    for (const actor of characters) {
      await actor.update({ "system.pouvoirUtilise": false });
    }
    await HealthService.endOfScene();
    await postEvent({ icon: "fa-clapperboard", title: scene.title, body: `<p>${t("NOEL.Chat.SceneSlot", { minutes: scene.minutes })}</p>` });
  },

  async secretFound(event) {
    await postEvent({ icon: "fa-user-secret", title: t("NOEL.Chat.SecretFound"), body: `<p>${event.note}</p>`, whisperGM: true });
  },

  async unlocked() {
    SoundAdapter.play("unlocked");
  },

  async denied() {
    SoundAdapter.play("denied");
  },

  async serverOpened() {
    SoundAdapter.play("serverOpened");
    await postEvent({ icon: "fa-server", title: t("NOEL.Chat.ServerOpened"), body: `<p>${t("NOEL.Chat.ServerOpenedBody")}</p>` });
  }
};

export async function announceConsoleEvent(event, session) {
  await REACTIONS[event.type]?.(event, session);
  Hooks.callAll(`${SYSTEM_ID}.consoleEvent`, event, session);
}
