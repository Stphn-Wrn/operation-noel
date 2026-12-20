const { fields } = foundry.data;

export class ObjetModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      degats: new fields.StringField({ initial: "" }),
      soin: new fields.NumberField({ required: true, nullable: false, integer: true, initial: 0, min: 0 }),
      soinComplet: new fields.BooleanField({ initial: false }),
      quantite: new fields.NumberField({ required: true, nullable: false, integer: true, initial: 1, min: 0 }),
      effet: new fields.StringField({ initial: "" })
    };
  }
}
