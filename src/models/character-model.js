import { STARTING_PANACHE } from "../rules/panache.js";
import { STARTING_PV } from "../rules/health.js";

const { fields } = foundry.data;

function statField() {
  return new fields.NumberField({ required: true, nullable: false, integer: true, initial: 0, min: -5, max: 10 });
}

export class CharacterModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      role: new fields.StringField({ initial: "" }),
      specialite: new fields.StringField({ initial: "" }),
      stats: new fields.SchemaField({ bricole: statField(), baratin: statField(), baston: statField() }),
      panache: new fields.NumberField({ required: true, nullable: false, integer: true, initial: STARTING_PANACHE, min: 0 }),
      pv: new fields.SchemaField({
        value: new fields.NumberField({ required: true, nullable: false, integer: true, initial: STARTING_PV, min: 0 }),
        max: new fields.NumberField({ required: true, nullable: false, integer: true, initial: STARTING_PV, min: 1 })
      }),
      garde: new fields.BooleanField({ initial: false }),
      pouvoir: new fields.StringField({ initial: "" }),
      pouvoirUtilise: new fields.BooleanField({ initial: false }),
      secret: new fields.StringField({ initial: "" }),
      habitude: new fields.StringField({ initial: "" }),
      notes: new fields.StringField({ initial: "" })
    };
  }
}
