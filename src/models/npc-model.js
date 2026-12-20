const { fields } = foundry.data;

function integer(initial) {
  return new fields.NumberField({ required: true, nullable: false, integer: true, initial, min: 0 });
}

export class NpcModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      role: new fields.StringField({ initial: "" }),
      pv: new fields.SchemaField({ value: integer(0), max: integer(0) }),
      defense: integer(12),
      attaque: new fields.StringField({ initial: "" }),
      faiblesse: new fields.StringField({ initial: "" }),
      description: new fields.HTMLField({ initial: "" })
    };
  }
}
