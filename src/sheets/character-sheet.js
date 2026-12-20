import { STATS, systemPath, t } from "../constants.js";
import { gainPanache } from "../rules/panache.js";
import { rollAttack, rollDamage, rollTest, useItem } from "../dice/rolls.js";
import { heal } from "../rules/health.js";
import { openPlayerGuide } from "../content/importer.js";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

// +1 passe par les règles de soin (plafond, réveil du KO) ; -1 retire simplement un PV.
function adjustedPv(pv, amount) {
  if (amount > 0) {
    return heal(pv, amount).value;
  }
  return Math.max(0, pv.value + amount);
}

export class CharacterSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["operation-noel", "noel-sheet", "noel-character"],
    position: { width: 560, height: 680 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      roll: CharacterSheet.#onRoll,
      panache: CharacterSheet.#onPanache,
      guide: () => openPlayerGuide(),
      attack: CharacterSheet.#onAttack,
      pv: CharacterSheet.#onPv,
      guard: CharacterSheet.#onGuard,
      itemRoll: CharacterSheet.#onItemRoll,
      itemUse: CharacterSheet.#onItemUse,
      itemEdit: CharacterSheet.#onItemEdit,
      itemDelete: CharacterSheet.#onItemDelete
    }
  };

  static PARTS = {
    main: { template: systemPath("templates/actor/character-sheet.hbs") }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const system = this.document.system;
    return {
      ...context,
      actor: this.document,
      system,
      editable: this.isEditable,
      ko: system.pv.value === 0,
      stats: STATS.map((stat) => ({ id: stat, label: t(`NOEL.Stats.${stat}`), hint: t(`NOEL.StatHints.${stat}`), value: system.stats[stat] })),
      items: this.document.items.contents.map((item) => ({
        id: item.id,
        name: item.name,
        img: item.img,
        effet: item.system.effet,
        degats: item.system.degats,
        quantite: item.system.quantite,
        heals: item.system.soin > 0 || item.system.soinComplet
      }))
    };
  }

  static #onRoll(event, target) {
    rollTest(this.document, target.dataset.stat, { skipDialog: event.shiftKey });
  }

  static #onPanache(event, target) {
    const amount = Number(target.dataset.amount);
    this.document.update({ "system.panache": gainPanache(this.document.system.panache, amount) });
  }

  static #onAttack(event, target) {
    rollAttack(this.document, target.dataset.mode, { skipDialog: event.shiftKey });
  }

  // Ajustement manuel des PV ; les vrais coups passent par les cartes de dégâts.
  static #onPv(event, target) {
    const pv = this.document.system.pv;
    const amount = Number(target.dataset.amount);
    this.document.update({ "system.pv.value": adjustedPv(pv, amount) });
  }

  // Se défendre : l'action du tour est sacrifiée, -3 sur la prochaine attaque reçue.
  static #onGuard() {
    this.document.update({ "system.garde": !this.document.system.garde });
  }

  static #onItemUse(event, target) {
    const item = this.document.items.get(target.closest("[data-item-id]").dataset.itemId);
    if (item) {
      useItem(item);
    }
  }

  static #onItemRoll(event, target) {
    const item = this.document.items.get(target.closest("[data-item-id]").dataset.itemId);
    rollDamage({ formula: item?.system.degats, label: item?.name, actor: this.document });
  }

  static #onItemEdit(event, target) {
    this.document.items.get(target.closest("[data-item-id]").dataset.itemId)?.sheet.render({ force: true });
  }

  static #onItemDelete(event, target) {
    this.document.items.get(target.closest("[data-item-id]").dataset.itemId)?.delete();
  }
}
