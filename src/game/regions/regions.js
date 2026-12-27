// Each region is its own map. Only the one the player is in gets built and drawn.
import { BOUNDS, LANDMARKS, areaName as srinagarArea, heightAt as srinagarHeight, isBlocked as srinagarBlocked, inLake, distanceToLine, RIVER, random } from "../map/srinagar.js";
import { hitsShop, SHOPS } from "../shops/shopData.js";

const bumps = (x, z) => Math.sin(x * 0.031) * Math.cos(z * 0.027) * 7 + Math.sin(x * 0.083 + z * 0.061) * 2.5;
const ease = (d, over) => Math.min(1, Math.max(0, d / over));

function valley({ bend, flat, steep }) {
  const riverX = (z) => Math.sin(z / 95) * bend;
  return {
    riverX,
    height: (x, z) => {
      const d = Math.max(0, Math.abs(x - riverX(z)) - flat);
      return d * steep + bumps(x, z) * ease(d, 40);
    }
  };
}
const meadow = {
  height: (x, z) => {
    const d = Math.max(0, Math.hypot(x, z) - 120), north = Math.max(0, -z - 70);
    return d * 0.12 + north * 0.34 + bumps(x, z) * ease(d, 50);
  }
};

export const HILL_REGIONS = {
  gulmarg: {
    name: "Gulmarg", tagline: "Meadow of flowers and the gondola", spawn: [0, 40], bounds: 360, riverWidth: 0, ...meadow,
    road: [[0, 120], [0, 60], [12, 0], [30, -55]],
    places: [["St Mary's Church", -55, -10], ["Gondola Station", 30, -60], ["Golf Meadow", -10, -30], ["Maharani Temple", 70, 25], ["Apharwat Viewpoint", 66, -318]]
  },
  pahalgam: {
    name: "Pahalgam", tagline: "The Lidder valley", spawn: [34, 55], bounds: 340, riverWidth: 16, bridges: [0, -130, 150],
    ...valley({ bend: 22, flat: 62, steep: 0.55 }),
    road: [[34, 320], [34, 120], [34, 0], [30, -140], [20, -300]],
    places: [["Pahalgam Market", 45, 40], ["Lidder Riverside", 20, -40], ["Mamal Temple", -45, 20], ["Betaab Valley Road", 24, -250]]
  },
  sonamarg: {
    name: "Sonamarg", tagline: "Meadow of gold and Thajiwas glacier", spawn: [34, 55], bounds: 340, riverWidth: 12, bridges: [0, -150],
    ...valley({ bend: 34, flat: 72, steep: 0.85 }), snowLine: 45,
    road: [[34, 320], [40, 140], [36, 0], [48, -150], [40, -300]],
    places: [["Sonamarg Bazaar", 45, 45], ["Sindh Riverside", 18, -30], ["Thajiwas Glacier", -105, -200], ["Zojila Road", 40, -285]]
  }
};
export const REGION_NAMES = { srinagar: "Srinagar", gulmarg: "Gulmarg", pahalgam: "Pahalgam", sonamarg: "Sonamarg" };
export const busStand = (region) => (region === "srinagar" ? [-10, 14] : [HILL_REGIONS[region].spawn[0] + 8, HILL_REGIONS[region].spawn[1] + 8]);
export const spawnOf = (region) => (region === "srinagar" ? [0, 14] : HILL_REGIONS[region].spawn);

export const placesOf = (region) => (region === "srinagar"
  ? LANDMARKS.map((l) => ({ name: l.name, at: l.at }))
  : HILL_REGIONS[region].places.map(([name, x, z]) => ({ name, at: [x, z] })));
export const TOTAL_PLACES = Object.keys(REGION_NAMES).reduce((n, r) => n + placesOf(r).length, 0);

export const heightIn = (region, x, z) => (region === "srinagar" ? srinagarHeight(x, z) : HILL_REGIONS[region].height(x, z));

export function inWater(region, x, z) {
  if (region === "srinagar") return inLake(x, z) || distanceToLine(x, z, RIVER.points) < RIVER.width / 2;
  const r = HILL_REGIONS[region];
  return r.riverWidth > 0 && Math.abs(x - r.riverX(z)) < r.riverWidth / 2;
}

export function roadDistance(region, x, z) {
  return distanceToLine(x, z, HILL_REGIONS[region].road);
}

// Cabins and trees of the hill regions, laid out once per region.
const cache = {};
export function scenery(region) {
  if (cache[region]) return cache[region];
  const r = HILL_REGIONS[region], rand = random(region.length * 977), huts = [], trees = [];
  const free = (x, z, pad) => !inWater(region, x, z) && !inWater(region, x + pad, z) && !inWater(region, x - pad, z) &&
    roadDistance(region, x, z) > pad + 4 && Math.hypot(x - r.spawn[0], z - r.spawn[1]) > pad + 14 &&
    r.places.every(([, px, pz]) => Math.hypot(x - px, z - pz) > pad + 14) &&
    SHOPS.every((s) => s.region !== region || Math.hypot(x - s.at[0], z - s.at[1]) > pad + 12);
  for (let tries = 0; huts.length < 34 && tries < 4000; tries++) {
    const x = rand() * 220 - 110, z = rand() * 260 - 120;
    if (r.height(x, z) < 6 && free(x, z, 7) && huts.every((h) => Math.hypot(x - h.x, z - h.z) > 17))
      huts.push({ x, z, w: 6 + rand() * 3, d: 5 + rand() * 2, tone: rand() });
  }
  while (trees.length < 1500) {
    const x = (rand() * 2 - 1) * r.bounds * 1.2, z = (rand() * 2 - 1) * r.bounds * 1.2;
    // Lift corridors in Gulmarg stay clear of trees.
    if (region === "gulmarg" && z < -55 && x > -170 && x < 90 && (Math.abs(x - 30 - (-60 - z) * 0.15) < 16 || Math.abs(x + 45 - (z + 75) * 0.5) < 14)) continue;
    if (free(x, z, 3) && huts.every((h) => Math.hypot(x - h.x, z - h.z) > 8) && (rand() < 0.3 || Math.hypot(x, z) > 110))
      trees.push({ x, z, size: 0.7 + rand() * 0.9 });
  }
  return (cache[region] = { huts, trees });
}

export function isBlockedIn(region, x, z, openDoors = {}) {
  if (hitsShop(region, x, z, openDoors)) return true;
  if (region === "srinagar") return srinagarBlocked(x, z);
  const r = HILL_REGIONS[region];
  if (Math.abs(x) > r.bounds || Math.abs(z) > r.bounds) return true;
  if (inWater(region, x, z) && !(r.bridges || []).some((bz) => Math.abs(z - bz) < 4)) return true;
  return scenery(region).huts.some((h) => Math.abs(x - h.x) < h.w / 2 + 0.5 && Math.abs(z - h.z) < h.d / 2 + 0.5);
}

export function areaIn(region, x, z) {
  if (region === "srinagar") return srinagarArea(x, z);
  const near = HILL_REGIONS[region].places.find(([, px, pz]) => Math.hypot(x - px, z - pz) < 40);
  return near ? near[0] : HILL_REGIONS[region].name;
}

export const worldBounds = (region) => (region === "srinagar" ? BOUNDS : null);
