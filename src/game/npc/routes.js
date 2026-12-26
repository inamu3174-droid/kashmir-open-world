// Paths that pedestrians and traffic follow along the roads.
import { ROADS, isWater, random } from "../map/srinagar.js";

export function makeRoute(road) {
  const lengths = [0];
  for (let i = 1; i < road.points.length; i++)
    lengths.push(lengths[i - 1] + Math.hypot(road.points[i][0] - road.points[i - 1][0], road.points[i][1] - road.points[i - 1][1]));
  return { ...road, lengths, total: lengths[lengths.length - 1] };
}

// Position at a distance that bounces between the two ends, keeping to one side.
export function along(route, distance, offset) {
  const { points, lengths, total } = route;
  const cycle = ((distance % (total * 2)) + total * 2) % (total * 2);
  const forward = cycle <= total, d = forward ? cycle : total * 2 - cycle;
  let i = 1;
  while (i < lengths.length - 1 && lengths[i] < d) i++;
  const [ax, az] = points[i - 1], [bx, bz] = points[i], span = lengths[i] - lengths[i - 1] || 1;
  const t = (d - lengths[i - 1]) / span, ux = (bx - ax) / span, uz = (bz - az) / span, dir = forward ? 1 : -1;
  return {
    x: ax + (bx - ax) * t - uz * dir * offset,
    z: az + (bz - az) * t + ux * dir * offset,
    heading: Math.atan2(ux * dir, uz * dir)
  };
}

function populate(count, seed, offsetFor, speed) {
  const rand = random(seed), routes = ROADS.map(makeRoute);
  const total = routes.reduce((sum, r) => sum + r.total, 0);
  return Array.from({ length: count }, () => {
    let pick = rand() * total, route = routes[0];
    for (const r of routes) { if (pick < r.total) { route = r; break; } pick -= r.total; }
    return { route, start: rand() * route.total * 2, speed: speed(rand), offset: offsetFor(route), tone: rand() };
  });
}

const pavement = (route) => (route.name === "Lal Chowk Link" ? 3.2 : route.width / 2 + 0.8);
export const WALKERS = populate(420, 5, pavement, (rand) => 1.2 + rand());
export const TRAFFIC = populate(28, 11, (route) => route.width / 4, (rand) => 7 + rand() * 6);
export const walkable = (x, z) => !isWater(x, z);
