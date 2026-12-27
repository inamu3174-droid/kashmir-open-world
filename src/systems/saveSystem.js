const KEY = "kashmir-open-world:v1";
export const SAVED_FIELDS = ["season", "weather", "quality", "minutes", "volume", "music", "sensitivity", "discovered", "position", "region", "money", "inventory", "mission", "openDoors"];

export function loadSave() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
export function writeSave(state) {
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(SAVED_FIELDS.map((k) => [k, state[k]])))); } catch { /* storage unavailable */ }
}
