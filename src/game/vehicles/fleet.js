// Rideable vehicles: shared mutable state, moved by the player controller.
import { BOUNDS, hitsBoat, isBlocked, isWater, toWorld } from "../map/srinagar.js";

export const SPECS = {
  car: { max: 22, boost: 34, reverse: 8, accel: 1.6, turn: 1.8, nose: 2.2 },
  shikara: { max: 7, boost: 11, reverse: 3, accel: 1.1, turn: 1.3, nose: 3 }
};

export const blockedFor = (type, x, z) =>
  type === "car" ? isBlocked(x, z)
    : x < BOUNDS.minX || x > BOUNDS.maxX || z < BOUNDS.minZ || z > BOUNDS.maxZ || !isWater(x, z) || hitsBoat(x, z);

// Nearest open ground, used to step out of a vehicle. Returns null in open water.
export function landingSpot(x, z, reach = 14) {
  for (let radius = 3; radius <= reach; radius += 1) {
    for (let step = 0; step < 24; step++) {
      const a = (step / 24) * Math.PI * 2;
      const px = x + Math.sin(a) * radius, pz = z + Math.cos(a) * radius;
      if (!isBlocked(px, pz)) return [px, pz];
    }
  }
  return null;
}

function search(start, test) {
  for (let radius = 0; radius < 320; radius += 2) {
    for (let step = 0; step < 32; step++) {
      const a = (step / 32) * Math.PI * 2;
      const x = start[0] + Math.sin(a) * radius, z = start[1] + Math.cos(a) * radius;
      if (test(x, z)) return [x, z];
    }
  }
  return start;
}

function spawn(type, lat, lon, heading, n) {
  const fits = type === "car"
    ? (x, z) => [0, 2.5, -2.5].every((d) => !isBlocked(x + Math.sin(heading) * d, z + Math.cos(heading) * d))
    : (x, z) => !blockedFor("shikara", x, z) && landingSpot(x, z, 9) !== null;
  const [x, z] = search(toWorld(lat, lon), fits);
  if (type === "shikara") {
    // Point the bow toward the longest stretch of open water.
    const run = (h) => { let d = 0; while (d < 80 && !blockedFor(type, x + Math.sin(h) * (d + 4), z + Math.cos(h) * (d + 4))) d += 2; return d; };
    heading = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2).reduce((best, h) => (run(h) > run(best) ? h : best), heading);
  }
  return { id: `${type}-${n}`, type, x, z, heading, speed: 0 };
}

const create = () => [
  spawn("car", 34.0712, 74.8100, Math.PI / 2, 0),
  spawn("car", 34.0766, 74.8096, Math.PI, 1),
  spawn("car", 34.0806, 74.8302, Math.PI / 2, 2),
  spawn("car", 34.1286, 74.8402, 0, 3),
  spawn("shikara", 34.0838, 74.8372, 1.2, 0),
  spawn("shikara", 34.0860, 74.8530, 0.2, 1),
  spawn("shikara", 34.1280, 74.8450, 1.5, 2),
  spawn("shikara", 34.1240, 74.8840, -1.5, 3)
];

export const FLEET = create();
export const resetFleet = () => create().forEach((v, i) => Object.assign(FLEET[i], v));
export const nearestVehicle = (x, z) => FLEET.find((v) => Math.hypot(v.x - x, v.z - z) < (v.type === "car" ? 5 : 10));

// Advance one vehicle. throttle and steer are -1..1.
export function drive(v, throttle, steer, boost, dt) {
  const spec = SPECS[v.type];
  const target = throttle >= 0 ? throttle * (boost ? spec.boost : spec.max) : throttle * spec.reverse;
  v.speed += (target - v.speed) * (1 - Math.exp(-spec.accel * dt));
  // Cars only turn while rolling; a shikara can be paddled round on the spot.
  const grip = v.type === "car" ? Math.max(-1, Math.min(1, v.speed / 8)) : 0.7;
  v.heading -= steer * spec.turn * grip * dt;
  const fx = Math.sin(v.heading), fz = Math.cos(v.heading), lead = Math.sign(v.speed) * spec.nose;
  const x = v.x + fx * v.speed * dt, z = v.z + fz * v.speed * dt;
  if (blockedFor(v.type, x, z) || blockedFor(v.type, x + fx * lead, z + fz * lead)) v.speed = 0;
  else { v.x = x; v.z = z; }
}
