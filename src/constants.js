export const SYSTEM_ID = "operation-noel";
export const SOCKET_CHANNEL = `system.${SYSTEM_ID}`;
export const SESSION_SETTING = "session";
export const STATS = ["bricole", "baratin", "baston"];

export function systemPath(relativePath) {
  return `systems/${SYSTEM_ID}/${relativePath}`;
}

export function t(key, data) {
  if (data) {
    return game.i18n.format(key, data);
  }
  return game.i18n.localize(key);
}
