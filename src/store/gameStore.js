import { create } from "zustand";
import { loadSave } from "../systems/saveSystem";

export const DEFAULTS = {
  season: "Summer", weather: "Clear", minutes: 9 * 60 + 30, quality: "High",
  volume: 0.6, sensitivity: 1, discovered: [], position: [0, 14]
};
export const TIME_PRESETS = { Dawn: 330, Morning: 570, Afternoon: 840, Evening: 1110, Night: 1320 };
export const timeOfDay = (minutes) =>
  minutes < 300 ? "Night" : minutes < 420 ? "Dawn" : minutes < 720 ? "Morning" : minutes < 1050 ? "Afternoon" : minutes < 1170 ? "Evening" : "Night";

// Phones and tablets start on a lighter preset.
const touch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;

export const useGameStore = create((set) => ({
  ...DEFAULTS, quality: touch ? "Medium" : "High", ...loadSave(),
  started: false, paused: false, settingsOpen: false, location: "Lal Chowk",
  travel: null, prompt: "", message: null, mode: "walk",
  set: (patch) => set(patch)
}));
