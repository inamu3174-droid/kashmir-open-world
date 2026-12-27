// City buses and the two Gulmarg lifts.
import { ROADS } from "../map/srinagar.js";
import { along, makeRoute } from "../npc/routes.js";
import { HILL_REGIONS } from "../regions/regions.js";

const road = (name) => ROADS.find((r) => r.name === name).points;
export const BUS_ROUTE = makeRoute({ name: "Bus", points: [...road("Residency Road"), ...road("Boulevard Road").slice(1)] });
export const BUS_STOPS = [["Lal Chowk", 0.02], ["Dalgate", 0.2], ["Nehru Park", 0.4], ["Boulevard East", 0.68], ["Tulip Garden", 0.97]]
  .map(([name, f]) => ({ name, at: f * BUS_ROUTE.total }));
const SPEED = 12, DWELL = 8;

// The out-and-back timetable as a list of waits and drives.
const legs = [];
const order = [...BUS_STOPS.keys(), ...[...BUS_STOPS.keys()].slice(1, -1).reverse()];
order.forEach((stop, i) => {
  const next = order[(i + 1) % order.length];
  legs.push({ time: DWELL, from: stop, to: stop, next });
  legs.push({ time: Math.abs(BUS_STOPS[next].at - BUS_STOPS[stop].at) / SPEED, from: stop, to: next, next });
});
export const BUS_PERIOD = legs.reduce((sum, l) => sum + l.time, 0);

export function busAt(time) {
  let t = ((time % BUS_PERIOD) + BUS_PERIOD) % BUS_PERIOD, leg = legs[0];
  for (leg of legs) { if (t < leg.time) break; t -= leg.time; }
  const a = BUS_STOPS[leg.from].at, b = BUS_STOPS[leg.to].at, d = a + (b - a) * (t / leg.time);
  const outward = BUS_STOPS[leg.next].at > a;
  // Keep left, as traffic does in India.
  const p = along(BUS_ROUTE, d, outward ? -2.6 : 2.6);
  return {
    x: p.x, z: p.z, heading: outward ? p.heading : p.heading + Math.PI,
    stop: leg.from === leg.to ? BUS_STOPS[leg.from].name : null, next: BUS_STOPS[leg.next].name
  };
}

export const LIFTS = [
  { id: "gondola", name: "gondola", from: [30, -60], to: [66, -300], speed: 16, clearance: 9, color: "#c8342b" },
  { id: "chairlift", name: "chairlift", from: [-45, -75], to: [-140, -265], speed: 9, clearance: 5, color: "#2f6f8f" }
].map((l) => ({ ...l, length: Math.hypot(l.to[0] - l.from[0], l.to[1] - l.from[1]) }));

export const towerCount = (lift) => Math.ceil(lift.length / 45);
const ground = (x, z) => HILL_REGIONS.gulmarg.height(x, z);

// Height of the cable: straight spans between towers.
export function cableAt(lift, f) {
  const n = towerCount(lift), i = Math.min(n - 1, Math.max(0, Math.floor(f * n)));
  const point = (k) => {
    const x = lift.from[0] + (lift.to[0] - lift.from[0]) * (k / n), z = lift.from[1] + (lift.to[1] - lift.from[1]) * (k / n);
    return ground(x, z) + lift.clearance;
  };
  const x = lift.from[0] + (lift.to[0] - lift.from[0]) * f, z = lift.from[1] + (lift.to[1] - lift.from[1]) * f;
  return { x, z, y: point(i) + (point(i + 1) - point(i)) * (f * n - i) };
}
