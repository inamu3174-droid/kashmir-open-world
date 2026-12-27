// With ?capture in the address, time only moves when the screenshot script says so.
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { CAPTURE, setLevel } from "./level";
import { useGameStore } from "../store/gameStore";
import { spawnOf } from "../game/regions/regions";

export const capture = { draw: !CAPTURE };
const STEP = 1 / 30;
const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

export function CaptureDriver() {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    if (!CAPTURE) return;
    // Simulate from zero to the chosen moment in fixed steps, then draw that moment once.
    window.__shot = async ({ t = 5, level = 0, state = {} }) => {
      setLevel(level);
      useGameStore.getState().set({ started: true, paused: false, travel: state.position || spawnOf(state.region || "srinagar"), ...state });
      await new Promise((resolve) => setTimeout(resolve, 500));
      const frames = Math.max(1, Math.round(t / STEP));
      for (let i = 1; i < frames; i++) {
        advance(i * STEP);
        if (i % 15 === 0) await pause();
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
      capture.draw = true;
      advance(frames * STEP);
      capture.draw = false;
    };
    return () => { delete window.__shot; };
  }, [advance]);
  return null;
}
