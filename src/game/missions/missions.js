import { LANDMARKS, toWorld } from "../map/srinagar.js";

const place = (name) => LANDMARKS.find((l) => l.name === name).at;

// Each step is finished by one kind of event: reach, buy or ride.
export const MISSIONS = [
  { title: "A cup to start", reward: 100, steps: [
    { text: "Open the door of the Lal Chowk Tea Stall and buy a noon chai", type: "buy", item: "noonchai", shop: "chai" }
  ] },
  { title: "Morning on the Dal", reward: 250, steps: [
    { text: "Board a shikara on Dal Lake", type: "ride", mode: "shikara" },
    { text: "Row out to the middle of the lake", type: "reach", region: "srinagar", at: toWorld(34.094, 74.853), radius: 60, mode: "shikara" }
  ] },
  { title: "Delivery to the old city", reward: 400, steps: [
    { text: "Buy a kangri at the Polo View Shawl House", type: "buy", item: "kangri", shop: "pashmina" },
    { text: "Take it to Khanqah-e-Moula", type: "reach", region: "srinagar", at: place("Khanqah-e-Moula"), radius: 45 }
  ] },
  { title: "City bus", reward: 150, steps: [
    { text: "Ride a city bus from any bus stop", type: "ride", mode: "bus" }
  ] },
  { title: "Above the meadows", reward: 500, steps: [
    { text: "Take the tourist bus from the Lal Chowk stand to Gulmarg", type: "reach", region: "gulmarg", at: [0, 40], radius: 500 },
    { text: "Ride the gondola", type: "ride", mode: "gondola" },
    { text: "Walk to the Apharwat Viewpoint", type: "reach", region: "gulmarg", at: [66, -318], radius: 25 }
  ] },
  { title: "The far valleys", reward: 800, steps: [
    { text: "Visit the Lidder Riverside in Pahalgam", type: "reach", region: "pahalgam", at: [20, -40], radius: 40 },
    { text: "Stand at the Thajiwas Glacier in Sonamarg", type: "reach", region: "sonamarg", at: [-105, -200], radius: 45 }
  ] }
];

export const currentStep = (progress) => MISSIONS[progress.index]?.steps[progress.step] || null;

function matches(step, event) {
  if (step.type !== event.type) return false;
  if (step.type === "buy") return step.item === event.item;
  if (step.type === "ride") return step.mode === event.mode;
  return step.region === event.region && (!step.mode || step.mode === event.mode) &&
    Math.hypot(event.x - step.at[0], event.z - step.at[1]) < step.radius;
}

// Returns null if nothing changed, otherwise the new progress and any reward.
export function advance(progress, event) {
  const step = currentStep(progress);
  if (!step || !matches(step, event)) return null;
  const mission = MISSIONS[progress.index];
  if (progress.step + 1 < mission.steps.length) return { progress: { index: progress.index, step: progress.step + 1 }, reward: 0, done: null };
  return { progress: { index: progress.index + 1, step: 0 }, reward: mission.reward, done: mission.title };
}
