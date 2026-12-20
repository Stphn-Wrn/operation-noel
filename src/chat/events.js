import { systemPath, t } from "../constants.js";
import { ChatAdapter } from "../adapters/dice-adapter.js";

const EVENT_CARD = systemPath("templates/chat/event-card.hbs");

// Sans alias ni acteur, la carte parle au nom du jeu.
function speakerAliasFor(alias, actor) {
  if (!alias && !actor) {
    return t("NOEL.Title");
  }
  return alias;
}

// Carte d'annonce dans le chat : catastrophe, indice, fragment, coup reçu, soin…
export async function postEvent({ icon, title, body, alias = null, actor = null, whisperGM = false, rolls = [], flags = {} }) {
  const content = await foundry.applications.handlebars.renderTemplate(EVENT_CARD, { icon, title, body });
  return ChatAdapter.post({ content, alias: speakerAliasFor(alias, actor), actor, rolls, whisperGM, flags });
}
