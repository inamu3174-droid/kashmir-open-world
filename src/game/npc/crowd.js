// Moving traffic, buses and pedestrians, with collision against the player.
import { TRAFFIC, WALKERS, along } from "./routes.js";
import { busAt, BUS_PERIOD } from "../transport/routes.js";

export const life = {
  shownCars: TRAFFIC.length, shownWalkers: WALKERS.length,
  cars: TRAFFIC.map((c) => ({ ...c, d: c.start, ...along(c.route, c.start, c.offset) })),
  walkers: WALKERS.map((w) => ({ ...w, d: w.start, ...along(w.route, w.start, w.offset) })),
  buses: [0, BUS_PERIOD / 2].map((t) => ({ t, ...busAt(t) }))
};

const closing = (from, to, player, reach) => {
  const next = Math.hypot(to.x - player.x, to.z - player.z);
  return next < reach && next < Math.hypot(from.x - player.x, from.z - player.z);
};

// Everyone stops rather than walking or driving into the player.
export function stepLife(dt, player, ridingBus = -1) {
  for (const [list, reach] of [[life.cars, 4.5], [life.walkers, 1.1]]) {
    for (const item of list) {
      const d = item.d + item.speed * dt, p = along(item.route, d, item.offset);
      if (closing(item, p, player, reach + (player.radius || 0))) continue;
      item.d = d; item.x = p.x; item.z = p.z; item.heading = p.heading;
    }
  }
  life.buses.forEach((bus, i) => {
    const t = bus.t + dt, p = busAt(t);
    if (i !== ridingBus && closing(bus, p, player, 6.5)) return;
    Object.assign(bus, p, { t });
  });
}

// True if moving from one point to another would push into somebody.
export function hitsLife(from, to, radius = 0.45) {
  const hit = (list, size) => list.some((o) => Math.abs(o.x - to.x) < 9 && Math.abs(o.z - to.z) < 9 && closing(from, to, o, size + radius));
  return hit(life.cars.slice(0, life.shownCars), 1.9) || hit(life.walkers.slice(0, life.shownWalkers), 0.4) || hit(life.buses, 3);
}
