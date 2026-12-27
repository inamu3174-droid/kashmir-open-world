import { currentStep } from "./missions.js";
import { SHOPS, doorstep } from "../shops/shopData.js";
import { FLEET } from "../vehicles/fleet.js";
import { LIFTS, BUS_ROUTE, BUS_STOPS } from "../transport/routes.js";
import { along } from "../npc/routes.js";
import { busStand } from "../regions/regions.js";

// Where the player should head next, in the region they are in now.
export function objectiveTarget(progress, region) {
  const step = currentStep(progress);
  if (!step) return null;
  if (step.type === "buy") {
    const shop = SHOPS.find((s) => s.id === step.shop);
    return region === shop.region ? doorstep(shop) : busStand(region);
  }
  if (step.type === "reach") return step.region === region ? step.at : busStand(region);
  if (step.mode === "gondola") return region === "gulmarg" ? LIFTS[0].from : busStand(region);
  if (region !== "srinagar") return busStand(region);
  if (step.mode === "bus") { const p = along(BUS_ROUTE, BUS_STOPS[0].at, 6.2); return [p.x, p.z]; }
  const boat = FLEET.find((v) => v.type === "shikara");
  return [boat.x, boat.z];
}
