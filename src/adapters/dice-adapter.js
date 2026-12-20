// Adaptateur vers les dés et le chat de Foundry : le reste du système ne connaît ni Roll ni ChatMessage.
export const DiceAdapter = {
  async evaluate(formula, data = {}) {
    const roll = new Roll(formula, data);
    await roll.evaluate();
    return roll;
  },

  isValid(formula) {
    if (!formula) {
      return false;
    }
    return Roll.validate(formula);
  }
};

export const ChatAdapter = {
  async post({ content, actor = null, alias = null, rolls = [], flags = {}, whisperGM = false }) {
    const speaker = ChatMessage.getSpeaker({ actor });
    if (alias) {
      speaker.alias = alias;
    }
    const data = { content, speaker, rolls, flags };
    if (whisperGM) {
      data.whisper = ChatMessage.getWhisperRecipients("GM").map((user) => user.id);
    }
    return ChatMessage.create(data);
  }
};
