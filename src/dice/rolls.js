import { STATS, SYSTEM_ID, systemPath, t } from "../constants.js";
import { ChatAdapter, DiceAdapter } from "../adapters/dice-adapter.js";
import { SoundAdapter } from "../adapters/sound-adapter.js";
import { postEvent } from "../chat/events.js";
import { HealthService } from "../health/health-service.js";
import { createChaosEvent } from "../rules/chaos-factory.js";
import { PANACHE_BONUS, rescue, rescueAttack, resolveAttack, resolveTest, testFormula } from "../rules/test-resolver.js";
import { spendPanache } from "../rules/panache.js";

const TEST_CARD = systemPath("templates/chat/test-card.hbs");
const ATTACK_CARD = systemPath("templates/chat/attack-card.hbs");
const DAMAGE_CARD = systemPath("templates/chat/damage-card.hbs");
const { renderTemplate } = foundry.applications.handlebars;
const { DialogV2 } = foundry.applications.api;

export { postEvent };

function targetedActors() {
  return [...game.user.targets].map((token) => token.actor).filter(Boolean);
}

async function askPanache(actor, title) {
  const available = actor.system.panache;
  if (available <= 0) {
    return 0;
  }
  const options = Array.from({ length: available + 1 }, (_, points) => `<option value="${points}">${t("NOEL.Roll.PanacheOption", { points, bonus: points * PANACHE_BONUS })}</option>`);
  const result = await DialogV2.input({
    window: { title },
    content: `<div class="form-group"><label>${t("NOEL.Roll.SpendPanache")}</label><select name="points">${options.join("")}</select></div>`,
    ok: { label: t("NOEL.Roll.Roll"), icon: "fas fa-dice-d20" }
  });
  if (!result) {
    return null;
  }
  return Number(result.points);
}

// Maj + clic : pas de fenêtre, pas de Panache.
async function chosenPanache(actor, title, skipDialog) {
  if (skipDialog) {
    return 0;
  }
  return askPanache(actor, title);
}

// Choix du Panache (sauf Maj + clic), dépense, puis jet de 1d20 + caractéristique.
async function rollWithPanache(actor, stat, { title, skipDialog }) {
  const points = await chosenPanache(actor, title, skipDialog);
  if (points === null) {
    return null;
  }
  const spent = spendPanache(actor.system.panache, points);
  if (!spent.ok) {
    ui.notifications.warn(t("NOEL.Errors.NotEnoughPanache"));
    return null;
  }
  if (points > 0) {
    await actor.update({ "system.panache": spent.remaining });
  }
  const { formula, data } = testFormula({ stat: actor.system.stats[stat], panache: points });
  const roll = await DiceAdapter.evaluate(formula, data);
  return { roll, points };
}

async function spendOnePanache(actor) {
  const spent = spendPanache(actor.system.panache, 1);
  if (!spent.ok) {
    ui.notifications.warn(t("NOEL.Errors.NotEnoughPanache"));
    return false;
  }
  await actor.update({ "system.panache": spent.remaining });
  return true;
}

export async function renderTestCard(test, roll) {
  return renderTemplate(TEST_CARD, {
    stat: t(`NOEL.Stats.${test.stat}`),
    roll: await roll.render(),
    outcome: test.outcome,
    outcomeLabel: t(`NOEL.Outcomes.${test.outcome}`),
    panacheSpent: test.panacheSpent,
    rescued: test.rescued,
    canRescue: rescue(test.outcome) !== null && !test.rescued,
    isCatastrophe: test.outcome === "catastrophe",
    isComplication: test.outcome === "complication"
  });
}

export async function rollTest(actor, stat, { skipDialog = false } = {}) {
  if (!STATS.includes(stat)) {
    return null;
  }
  const rolled = await rollWithPanache(actor, stat, { title: t("NOEL.Roll.Title", { stat: t(`NOEL.Stats.${stat}`) }), skipDialog });
  if (!rolled) {
    return null;
  }
  const test = { actorUuid: actor.uuid, stat, outcome: resolveTest(rolled.roll.total).id, panacheSpent: rolled.points, rescued: false };
  const content = await renderTestCard(test, rolled.roll);
  return ChatAdapter.post({ content, actor, rolls: [rolled.roll], flags: { [SYSTEM_ID]: { test } } });
}

// Un point de Panache transforme l'échec en réussite avec complication, sur la carte elle-même.
export async function rescueTest(message) {
  const test = message.getFlag(SYSTEM_ID, "test");
  const next = rescue(test?.outcome);
  if (!next || test.rescued) {
    return;
  }
  const actor = await fromUuid(test.actorUuid);
  if (!actor?.isOwner || !(await spendOnePanache(actor))) {
    return;
  }
  const updated = { ...test, outcome: next, rescued: true };
  const content = await renderTestCard(updated, message.rolls[0]);
  await message.update({ content, [`flags.${SYSTEM_ID}.test`]: updated });
}

function attackResultLabel(attack) {
  if (attack.hit) {
    return t("NOEL.Attack.Hit");
  }
  return t("NOEL.Attack.Miss");
}

async function renderAttackCard(attack, roll) {
  return renderTemplate(ATTACK_CARD, {
    title: t(`NOEL.Attack.Modes.${attack.mode}`),
    target: attack.targetName,
    threshold: attack.threshold,
    roll: await roll.render(),
    hit: attack.hit,
    resultLabel: attackResultLabel(attack),
    complication: attack.complication,
    damage: attack.damage,
    panacheSpent: attack.panacheSpent,
    rescued: attack.rescued,
    canRescue: !attack.hit && !attack.rescued
  });
}

// Seul un PNJ ciblé impose sa Défense ; sinon le seuil par défaut s'applique.
function targetDefense(target) {
  if (target?.type === "pnj") {
    return target.system.defense;
  }
  return null;
}

// Attaque : 1d20 + Baston, 12+ touche (ou la Défense du PNJ ciblé). Normale 1d6, spectaculaire 1d6 + 2.
export async function rollAttack(actor, mode, { skipDialog = false } = {}) {
  const target = targetedActors()[0] ?? null;
  const rolled = await rollWithPanache(actor, "baston", { title: t(`NOEL.Attack.Modes.${mode}`), skipDialog });
  if (!rolled) {
    return null;
  }
  const attack = {
    ...resolveAttack(rolled.roll.total, { mode, defense: targetDefense(target) }),
    actorUuid: actor.uuid,
    targetName: target?.name ?? null,
    panacheSpent: rolled.points,
    rescued: false
  };
  const content = await renderAttackCard(attack, rolled.roll);
  return ChatAdapter.post({ content, actor, rolls: [rolled.roll], flags: { [SYSTEM_ID]: { attack } } });
}

export async function rescueAttackCard(message) {
  const attack = message.getFlag(SYSTEM_ID, "attack");
  if (!attack || attack.rescued) {
    return;
  }
  const next = rescueAttack(attack);
  const actor = await fromUuid(attack.actorUuid);
  if (!next || !actor?.isOwner || !(await spendOnePanache(actor))) {
    return;
  }
  const updated = { ...next, rescued: true };
  const content = await renderAttackCard(updated, message.rolls[0]);
  await message.update({ content, [`flags.${SYSTEM_ID}.attack`]: updated });
}

export async function rollDamage({ formula, label, actor = null }) {
  if (!DiceAdapter.isValid(formula)) {
    ui.notifications.warn(t("NOEL.Errors.NoDamage"));
    return null;
  }
  const roll = await DiceAdapter.evaluate(formula);
  const content = await renderTemplate(DAMAGE_CARD, { label, roll: await roll.render() });
  return ChatAdapter.post({ content, actor, rolls: [roll], flags: { [SYSTEM_ID]: { damage: { total: roll.total } } } });
}

async function rollAttackDamage(message) {
  const attack = message.getFlag(SYSTEM_ID, "attack");
  const actor = await fromUuid(attack?.actorUuid ?? "");
  if (!attack?.hit) {
    return;
  }
  await rollDamage({ formula: attack.damage, label: t(`NOEL.Attack.Modes.${attack.mode}`), actor });
}

// Le MJ retire les dégâts aux cibles (PJ comme PNJ). La garde d'un PJ absorbe 3 points.
export async function applyDamage(message) {
  const damage = message.getFlag(SYSTEM_ID, "damage");
  const targets = targetedActors().filter((actor) => actor.system.pv);
  if (!damage || targets.length === 0) {
    ui.notifications.warn(t("NOEL.Errors.NoTarget"));
    return;
  }
  for (const target of targets) {
    await HealthService.damage(target, damage.total);
  }
}

// Utiliser un objet de soin : sur le PJ ciblé, sinon sur son porteur. Un objet consommé disparaît.
export async function useItem(item) {
  const system = item.system;
  if (system.soin <= 0 && !system.soinComplet) {
    return null;
  }
  const target = targetedActors().find((actor) => actor.type === "personnage") ?? item.actor;
  if (!target) {
    ui.notifications.warn(t("NOEL.Errors.NoHealTarget"));
    return null;
  }
  const heal = { amount: system.soin, full: system.soinComplet, source: t("NOEL.Health.Used", { name: item.actor?.name ?? "", item: item.name }) };
  if (target.isOwner) {
    await HealthService.heal(target, heal);
  } else {
    await postEvent({
      icon: "fa-mug-hot",
      title: t("NOEL.Health.HealRequest", { item: item.name, target: target.name }),
      body: `<p>${system.effet}</p><button type="button" data-noel-action="applyHeal" data-noel-gm><i class="fas fa-heart"></i> ${t("NOEL.Chat.ApplyHeal")}</button>`,
      actor: item.actor,
      flags: { [SYSTEM_ID]: { heal: { ...heal, targetUuid: target.uuid } } }
    });
  }
  if (item.actor) {
    const left = system.quantite - 1;
    if (left <= 0) {
      await item.delete();
    } else {
      await item.update({ "system.quantite": left });
    }
  }
  return target;
}

async function applyHealCard(message) {
  const healData = message.getFlag(SYSTEM_ID, "heal");
  const target = await fromUuid(healData?.targetUuid ?? "");
  if (!target) {
    return;
  }
  await HealthService.heal(target, healData);
  await message.update({ [`flags.${SYSTEM_ID}.heal.applied`]: true });
}

export async function rollCatastrophe() {
  const roll = await DiceAdapter.evaluate("1d20");
  const event = createChaosEvent("catastrophe", { roll: roll.total });
  SoundAdapter.play("catastrophe");
  return postEvent({ icon: "fa-bomb", title: t("NOEL.Chat.Catastrophe", { roll: roll.total }), body: event.text, rolls: [roll] });
}

export async function rollComplication() {
  const roll = await DiceAdapter.evaluate("1d20");
  const event = createChaosEvent("complication", { roll: roll.total });
  return postEvent({ icon: "fa-triangle-exclamation", title: t("NOEL.Chat.Complication", { roll: roll.total }), body: event.text, rolls: [roll] });
}

export async function drawGift() {
  const event = createChaosEvent("gift", { random: Math.random });
  const body = `<p><strong>${t("NOEL.Chat.GiftTarget")}</strong> ${event.target}</p><p><strong>${t("NOEL.Chat.GiftConstraint")}</strong> ${event.constraint}</p><p class="noel-muted">${t("NOEL.Chat.GiftRules")}</p>`;
  return postEvent({ icon: "fa-gift", title: t("NOEL.Chat.Gift"), body });
}

// Boutons réservés au propriétaire du personnage qui a lancé le jet.
const OWNER_BUTTONS = {
  rescue: { flag: "test", run: rescueTest },
  rescueAttack: { flag: "attack", run: rescueAttackCard },
  attackDamage: { flag: "attack", run: rollAttackDamage }
};

// Boutons du MJ.
const GM_BUTTONS = {
  catastrophe: () => rollCatastrophe(),
  complication: () => rollComplication(),
  applyDamage: (message) => applyDamage(message),
  applyHeal: (message) => applyHealCard(message)
};

export function bindChatCard(message, html) {
  for (const [action, { flag, run }] of Object.entries(OWNER_BUTTONS)) {
    const button = html.querySelector(`[data-noel-action='${action}']`);
    if (!button) {
      continue;
    }
    const actor = fromUuidSync(message.getFlag(SYSTEM_ID, flag)?.actorUuid ?? "");
    if (actor?.isOwner) {
      button.addEventListener("click", () => run(message));
    } else {
      button.remove();
    }
  }
  for (const [action, run] of Object.entries(GM_BUTTONS)) {
    const button = html.querySelector(`[data-noel-action='${action}']`);
    if (!button) {
      continue;
    }
    if (game.user.isGM) {
      button.addEventListener("click", () => run(message));
    } else {
      button.remove();
    }
  }
  if (message.getFlag(SYSTEM_ID, "heal")?.applied) {
    html.querySelector("[data-noel-action='applyHeal']")?.remove();
  }
}
