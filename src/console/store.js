import { SESSION_SETTING, SOCKET_CHANNEL, SYSTEM_ID, t } from "../constants.js";
import { initialSession, runConsoleAction } from "../rules/console-session.js";

// Le réacteur du MJ aux événements, branché au démarrage par onEvent.
const listeners = { announce: null };

// État de la console (chrono, fragments, indices, terminal), rangé dans un réglage de monde.
// Seul le MJ actif l'écrit : les joueurs lui envoient leurs saisies de terminal par le socket.
export const ConsoleStore = {
  session() {
    return { ...initialSession(), ...game.settings.get(SYSTEM_ID, SESSION_SETTING) };
  },

  // Réaction du MJ aux événements marquants (chat, sons, pouvoirs remis à zéro).
  onEvent(handler) {
    listeners.announce = handler;
  },

  dispatch(action) {
    const gm = game.users.activeGM;
    if (!gm) {
      ui.notifications.warn(t("NOEL.Errors.NoGM"));
      return;
    }
    if (gm.isSelf) {
      this.apply(game.user.id, action);
      return;
    }
    game.socket.emit(SOCKET_CHANNEL, { type: "action", userId: game.user.id, action });
  },

  // Exécuté uniquement chez le MJ actif.
  async apply(userId, action) {
    const user = game.users.get(userId);
    const next = runConsoleAction(this.session(), action, {
      isGM: Boolean(user?.isGM),
      userId,
      now: Date.now(),
      eventId: foundry.utils.randomID()
    });
    if (!next) {
      return;
    }
    await game.settings.set(SYSTEM_ID, SESSION_SETTING, next);
    if (next.event) {
      await listeners.announce?.(next.event, next);
    }
  },

  async reset() {
    await game.settings.set(SYSTEM_ID, SESSION_SETTING, initialSession());
  }
};

// Un message du socket par type : les actions de la console, et ce que d'autres modules y branchent.
const SOCKET_HANDLERS = {
  action(message) {
    if (!game.users.activeGM?.isSelf) {
      return;
    }
    ConsoleStore.apply(message.userId, message.action);
  }
};

export function onSocketMessage(type, handler) {
  SOCKET_HANDLERS[type] = handler;
}

export function emitSocketMessage(type, payload) {
  game.socket.emit(SOCKET_CHANNEL, { ...payload, type, userId: game.user.id });
}

export function registerSocket() {
  game.socket.on(SOCKET_CHANNEL, (message) => {
    SOCKET_HANDLERS[message?.type]?.(message);
  });
}
