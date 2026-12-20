import { systemPath } from "../constants.js";
import { rollDamage } from "../dice/rolls.js";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

export class ObjetSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["operation-noel", "noel-sheet", "noel-item"],
    position: { width: 440, height: "auto" },
    form: { submitOnChange: true },
    actions: {
      roll: ObjetSheet.#onRoll
    }
  };

  static PARTS = {
    main: { template: systemPath("templates/item/objet-sheet.hbs") }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    return { ...context, item: this.document, system: this.document.system, editable: this.isEditable };
  }

  static #onRoll() {
    rollDamage({ formula: this.document.system.degats, label: this.document.name, actor: this.document.actor });
  }
}
