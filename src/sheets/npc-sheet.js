import { SYSTEM_ID, systemPath } from "../constants.js";
import { rollDamage } from "../dice/rolls.js";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;
const { TextEditor } = foundry.applications.ux;

export class NpcSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["operation-noel", "noel-sheet", "noel-npc"],
    position: { width: 520, height: 640 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      attack: NpcSheet.#onAttack,
      pv: NpcSheet.#onPv
    }
  };

  static PARTS = {
    main: { template: systemPath("templates/actor/npc-sheet.hbs") }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const system = this.document.system;
    return {
      ...context,
      actor: this.document,
      system,
      editable: this.isEditable,
      quickDamage: this.document.getFlag(SYSTEM_ID, "quickDamage") ?? [],
      descriptionHTML: await TextEditor.implementation.enrichHTML(system.description, { relativeTo: this.document })
    };
  }

  static #onAttack() {
    rollDamage({ formula: this.document.system.attaque, label: this.document.name, actor: this.document });
  }

  // Les raccourcis du PNJ (crème anglaise, phase réussie…) et ±1 : le MJ ajuste les PV d'un clic.
  static #onPv(event, target) {
    const pv = this.document.system.pv;
    const value = Math.min(pv.max, Math.max(0, pv.value + Number(target.dataset.amount)));
    this.document.update({ "system.pv.value": value });
  }
}
