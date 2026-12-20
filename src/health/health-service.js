import { t } from "../constants.js";
import { heal, recoverAfterScene, takeDamage } from "../rules/health.js";
import { pick } from "../rules/random-pick.js";
import { postEvent } from "../chat/events.js";

const KO_STATUS = "unconscious";
const KO_FLAVORS = ["Unconscious", "Gifts", "Printer", "Tinsel", "Meeting"];

function paragraphs(lines) {
  return lines.filter(Boolean).map((line) => `<p>${line}</p>`).join("");
}

function hasGuard(actor) {
  return actor.type === "personnage";
}

// Adaptateur entre les règles de santé et les acteurs Foundry : met à jour les PV et raconte le résultat.
// La sieste syndicale soigne tout ; les autres soins donnent leur montant.
function healAmount(pv, { amount, full }) {
  if (full) {
    return pv.max;
  }
  return amount;
}

function revivedLine(result, actor) {
  if (result.revived) {
    return t("NOEL.Health.Revived", { name: actor.name });
  }
  return null;
}

export const HealthService = {
  async damage(actor, amount) {
    const pv = actor.system.pv;
    const result = takeDamage({ value: pv.value, guarded: hasGuard(actor) && actor.system.garde }, amount);
    const update = { "system.pv.value": result.value };
    if (hasGuard(actor)) {
      update["system.garde"] = result.guarded;
    }
    await actor.update(update);

    const lines = [];
    if (result.guardUsed) {
      lines.push(t("NOEL.Health.GuardUsed"));
    }
    if (result.severity) {
      lines.push(t(`NOEL.Health.Severity.${result.severity}`));
    }
    if (result.knockedOut) {
      lines.push(`<strong>${t("NOEL.Health.KnockedOut", { name: actor.name, how: t(`NOEL.Health.KoFlavors.${pick(KO_FLAVORS, Math.random)}`) })}</strong>`);
    }
    return postEvent({
      icon: "fa-heart-crack",
      title: t("NOEL.Health.Hit", { name: actor.name, taken: result.taken, value: result.value, max: pv.max }),
      body: paragraphs(lines)
    });
  },

  async heal(actor, { amount = 0, full = false, source = "" }) {
    const pv = actor.system.pv;
    const result = heal({ value: pv.value, max: pv.max }, healAmount(pv, { amount, full }));
    await actor.update({ "system.pv.value": result.value });
    return postEvent({
      icon: "fa-mug-hot",
      title: t("NOEL.Health.Healed", { name: actor.name, healed: result.healed, value: result.value, max: pv.max }),
      body: paragraphs([source, revivedLine(result, actor)])
    });
  },

  // Fin de scène : les KO récupèrent 3 PV, les gardes tombent.
  async endOfScene() {
    for (const actor of game.actors.filter((entry) => entry.type === "personnage")) {
      const value = recoverAfterScene(actor.system.pv);
      if (value === actor.system.pv.value && !actor.system.garde) {
        continue;
      }
      await actor.update({ "system.pv.value": value, "system.garde": false });
    }
  },

  // Le jeton porte l'état KO tant que l'acteur est à 0 PV. Appelé chez le MJ actif seulement.
  async syncKnockout(actor) {
    const pv = actor.system.pv;
    if (!pv || pv.max <= 0) {
      return;
    }
    const knocked = pv.value === 0;
    if (knocked === actor.statuses.has(KO_STATUS)) {
      return;
    }
    await actor.toggleStatusEffect(KO_STATUS, { active: knocked, overlay: true });
  }
};
