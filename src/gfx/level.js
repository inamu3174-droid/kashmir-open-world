// One number controls every visual upgrade: 0 is the original look, 9 is everything.
import { create } from "zustand";

const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
export const CAPTURE = params.has("capture");
const clamp = (n) => (Number.isFinite(n) ? Math.min(9, Math.max(0, Math.round(n))) : 0);

export const useLevel = create(() => ({ level: clamp(Number(params.get("level") ?? 0)) }));
export const setLevel = (n) => useLevel.setState({ level: clamp(n) });
