import { create } from "zustand";
export const useGameStore = create((set) => ({ started:false, paused:false, season:"Summer", weather:"Clear", timeOfDay:"Morning", quality:"High", location:"Lal Chowk", settingsOpen:false, travel:null, set:(patch)=>set(patch) }));
