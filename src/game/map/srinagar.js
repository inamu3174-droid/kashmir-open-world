// Srinagar map data. Positions are approximate real latitude/longitude,
// entered by hand (not surveyed), then scaled to 1 world unit = 4 metres.
const ORIGIN = { lat: 34.0715, lon: 74.8097 }; // Lal Chowk
export const SCALE = 0.25;

export function toWorld(lat, lon) {
  const x = (lon - ORIGIN.lon) * 92200 * SCALE;
  const z = -(lat - ORIGIN.lat) * 111000 * SCALE;
  return [x, z];
}
const line = (points) => points.map(([lat, lon]) => toWorld(lat, lon));

export const BOUNDS = { minX: -520, maxX: 2000, minZ: -2300, maxZ: 420 };

export const RIVER = {
  width: 34,
  points: line([
    [34.0660, 74.8300], [34.0678, 74.8200], [34.0690, 74.8140], [34.0705, 74.8082],
    [34.0730, 74.8058], [34.0775, 74.8048], [34.0835, 74.8055], [34.0885, 74.8035], [34.0920, 74.8025],
    [34.0950, 74.7985], [34.0990, 74.7960], [34.1040, 74.7930]
  ])
};

export const LAKE = line([
  [34.0850, 74.8345], [34.0835, 74.8420], [34.0880, 74.8520], [34.0860, 74.8640],
  [34.0900, 74.8760], [34.1010, 74.8825], [34.1180, 74.8860], [34.1340, 74.8780],
  [34.1420, 74.8620], [34.1330, 74.8480], [34.1265, 74.8445], [34.1150, 74.8400],
  [34.1020, 74.8390], [34.0940, 74.8340]
]);

export const ROADS = [
  { name: "Residency Road", width: 9, points: line([[34.0718, 74.8098], [34.0718, 74.8160], [34.0735, 74.8225], [34.0802, 74.8300]]) },
  { name: "MA Road", width: 9, points: line([[34.0718, 74.8098], [34.0737, 74.8140], [34.0752, 74.8215], [34.0802, 74.8300]]) },
  { name: "Boulevard Road", width: 11, points: line([[34.0802, 74.8300], [34.0830, 74.8350], [34.0815, 74.8430], [34.0855, 74.8520], [34.0840, 74.8640], [34.0878, 74.8765], [34.1000, 74.8850]]) },
  { name: "Maulana Azad Road", width: 8, points: line([[34.0718, 74.8098], [34.0780, 74.8095], [34.0850, 74.8100], [34.0970, 74.8110]]) },
  { name: "Foreshore Road", width: 9, points: line([[34.0970, 74.8110], [34.1040, 74.8250], [34.1120, 74.8340], [34.1200, 74.8370], [34.1288, 74.8405], [34.1380, 74.8460]]) },
  { name: "Old City Road", width: 6, points: line([[34.0760, 74.8095], [34.0840, 74.8080], [34.0930, 74.8055], [34.0970, 74.8098], [34.1000, 74.8120]]) },
  { name: "West Bank Road", width: 6, points: line([[34.0738, 74.8028], [34.0780, 74.8020], [34.0860, 74.8010], [34.0915, 74.7990], [34.0990, 74.7925]]) }
];

// The seven historic bridges, in order going downstream.
export const BRIDGES = [
  ["Amira Kadal", 34.0730, 74.8059],
  ["Habba Kadal", 34.0815, 74.8054],
  ["Fateh Kadal", 34.0866, 74.8044],
  ["Zaina Kadal", 34.0903, 74.8030],
  ["Aali Kadal", 34.0928, 74.8015],
  ["Nawa Kadal", 34.0958, 74.7980],
  ["Safa Kadal", 34.0990, 74.7960]
].map(([name, lat, lon]) => {
  // Snap each bridge onto the river and turn its deck across the current.
  const [x, z] = toWorld(lat, lon);
  let best = { distance: Infinity };
  for (let i = 1; i < RIVER.points.length; i++) {
    const [ax, az] = RIVER.points[i - 1], dx = RIVER.points[i][0] - ax, dz = RIVER.points[i][1] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const px = ax + dx * t, pz = az + dz * t, distance = Math.hypot(x - px, z - pz);
    if (distance < best.distance) best = { distance, at: [px, pz], angle: Math.atan2(-dx, -dz) };
  }
  return { name, at: best.at, angle: best.angle };
});



// Road from Lal Chowk to the west bank, running straight over Amira Kadal.
const deckEnd = ({ at, angle }, side) => [
  at[0] + side * Math.cos(angle) * (RIVER.width / 2 + 7),
  at[1] - side * Math.sin(angle) * (RIVER.width / 2 + 7)
];
const east = Math.cos(BRIDGES[0].angle) > 0 ? 1 : -1;
ROADS.push({ name: "Lal Chowk Link", width: 8, points: [
  toWorld(34.0718, 74.8098), deckEnd(BRIDGES[0], east), deckEnd(BRIDGES[0], -east), toWorld(34.0738, 74.8028)
] });

export const LANDMARKS = [
  ["Lal Chowk", "ghantaGhar", 34.0715, 74.8097],
  ["Khanqah-e-Moula", "khanqah", 34.0895, 74.8055],
  ["Jamia Masjid", "jamia", 34.0982, 74.8092],
  ["Hazratbal", "hazratbal", 34.1292, 74.8420],
  ["Shankaracharya", "temple", 34.0790, 74.8435],
  ["Hari Parbat", "fort", 34.1062, 74.8165],
  ["Polo View", "market", 34.0727, 74.8152],
  ["SP College", "college", 34.0766, 74.8190],
  ["All Saints Church", "church", 34.0704, 74.8200],
  ["Tulip Garden", "tulips", 34.0950, 74.8815],
  ["Nishat Garden", "garden", 34.1252, 74.8862],
  ["Shalimar Garden", "garden", 34.1495, 74.8740]
].map(([name, type, lat, lon]) => ({ name, type, at: toWorld(lat, lon) }));

export const HILLS = [
  { at: toWorld(34.0790, 74.8440), radius: 105, height: 75 }, // Shankaracharya
  { at: toWorld(34.1062, 74.8165), radius: 85, height: 40 }   // Hari Parbat
];

function segmentDistance(px, pz, [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}
export function distanceToLine(x, z, points) {
  let best = Infinity;
  for (let i = 1; i < points.length; i++) best = Math.min(best, segmentDistance(x, z, points[i - 1], points[i]));
  return best;
}
export function inLake(x, z) {
  let inside = false;
  for (let i = 0, j = LAKE.length - 1; i < LAKE.length; j = i++) {
    const [xi, zi] = LAKE[i], [xj, zj] = LAKE[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
export const onBridge = (x, z) => BRIDGES.some(({ at, angle }) => {
  const dx = x - at[0], dz = z - at[1], c = Math.cos(angle), s = Math.sin(angle);
  return Math.abs(dx * c - dz * s) < RIVER.width / 2 + 8 && Math.abs(dx * s + dz * c) < 4.5;
});
export const isWater = (x, z) =>
  (inLake(x, z) || distanceToLine(x, z, RIVER.points) < RIVER.width / 2) && !onBridge(x, z);

// Smooth dome-shaped hills; the player walks on the same function the mesh uses.
export function heightAt(x, z) {
  let h = 0;
  for (const { at, radius, height } of HILLS) {
    const d = Math.hypot(x - at[0], z - at[1]) / radius;
    if (d < 1) h = Math.max(h, height * Math.min(1, (1 + Math.cos(Math.PI * d)) / 2 * 1.15));
  }
  return h;
}

export function areaName(x, z) {
  for (const l of LANDMARKS) if (Math.hypot(x - l.at[0], z - l.at[1]) < 55) return l.name;
  for (const b of BRIDGES) if (Math.hypot(x - b.at[0], z - b.at[1]) < 30) return b.name;
  for (const r of ROADS) if (distanceToLine(x, z, r.points) < r.width + 6) return r.name;
  if (inLake(x, z)) return "Dal Lake";
  return "Srinagar";
}

// Seeded random so the city is identical on every load.
export function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clear(x, z, radius) {
  if (heightAt(x, z) > 0.5 || inLake(x, z)) return false;
  if (inLake(x + radius + 5, z) || inLake(x - radius - 5, z) || inLake(x, z + radius + 5) || inLake(x, z - radius - 5)) return false;
  if (distanceToLine(x, z, RIVER.points) < RIVER.width / 2 + radius + 3) return false;
  if (ROADS.some((r) => distanceToLine(x, z, r.points) < r.width / 2 + radius + 1.5)) return false;
  if (BRIDGES.some((b) => Math.hypot(x - b.at[0], z - b.at[1]) < RIVER.width / 2 + radius + 16)) return false;
  if (SHOP_SITES.some((s) => Math.hypot(x - s.at[0], z - s.at[1]) < 14 + radius)) return false;
  return !LANDMARKS.some((l) => Math.hypot(x - l.at[0], z - l.at[1]) < 42 + radius);
}

function findSite(lat, lon) {
  const [sx, sz] = toWorld(lat, lon);
  for (let radius = 0; radius < 160; radius += 2) {
    for (let step = 0; step < 24; step++) {
      const a = (step / 24) * Math.PI * 2;
      const x = sx + Math.sin(a) * radius, z = sz + Math.cos(a) * radius;
      // The plot and the doorstep in front of it must be dry and off the road.
      const fits = [-7, 0, 7].every((dx) => [-6, 0, 6, 10].every((dz) => {
        const px = x + dx, pz = z + dz;
        return !inLake(px, pz) && heightAt(px, pz) < 0.3 && distanceToLine(px, pz, RIVER.points) > RIVER.width / 2 + 2 &&
          ROADS.every((r) => distanceToLine(px, pz, r.points) > r.width / 2 + 0.5) &&
          LANDMARKS.every((l) => Math.hypot(px - l.at[0], pz - l.at[1]) > 24);
      }));
      if (fits) return [x, z];
    }
  }
  return [sx, sz];
}
export const SHOP_SITES = [
  { id: "chai", name: "Lal Chowk Tea Stall", keeper: "Rafiq", at: findSite(34.0719, 74.8108) },
  { id: "pashmina", name: "Polo View Shawl House", keeper: "Haleema", at: findSite(34.0732, 74.8150) },
  { id: "dryfruit", name: "Zaina Kadal Dry Fruits", keeper: "Gul Mohammad", at: findSite(34.0904, 74.8044) }
];

function buildHouses() {
  const rand = random(1947), houses = [], taken = new Map();
  const free = (x, z, r) => {
    const cx = Math.floor(x / 20), cz = Math.floor(z / 20);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++)
      for (const h of taken.get(`${cx + i},${cz + j}`) || [])
        if (Math.hypot(h.x - x, h.z - z) < h.r + r) return false;
    return true;
  };
  const add = (x, z, angle) => {
    const w = 6 + rand() * 4, d = 5 + rand() * 3, height = 5 + rand() * 6;
    const r = Math.hypot(w, d) / 2;
    if (!clear(x, z, r) || !free(x, z, r)) return;
    const house = { x, z, angle, w, d, height, r, tone: rand(), roofTone: rand() };
    const key = `${Math.floor(x / 20)},${Math.floor(z / 20)}`;
    if (!taken.has(key)) taken.set(key, []);
    taken.get(key).push(house);
    houses.push(house);
  };
  // Street frontages first, then rows behind them, along roads and both river banks.
  for (const path of [...ROADS, { ...RIVER }]) {
    for (let i = 1; i < path.points.length; i++) {
      const [ax, az] = path.points[i - 1], [bx, bz] = path.points[i];
      const length = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / length, nz = (bx - ax) / length;
      const angle = Math.atan2(-(bz - az), bx - ax);
      for (let s = 0; s < length; s += 9) {
        for (let row = 0; row < 5; row++) {
          for (const side of [-1, 1]) {
            const off = side * (path.width / 2 + 9 + row * 12 + rand() * 3);
            add(ax + ((bx - ax) * s) / length + nx * off, az + ((bz - az) * s) / length + nz * off, angle);
          }
        }
      }
    }
  }
  return houses;
}
export const HOUSES = buildHouses();

// Houseboats moored on Dal Lake.
function buildBoats() {
  const rand = random(31), list = [];
  const [minX, maxZ] = toWorld(34.083, 74.834), [maxX, minZ] = toWorld(34.096, 74.878);
  while (list.length < 22) {
    const x = minX + rand() * (maxX - minX), z = minZ + rand() * (maxZ - minZ);
    if (inLake(x, z) && inLake(x, z + 14) && inLake(x + 8, z) && inLake(x - 8, z) && !list.some((b) => Math.hypot(b.x - x, b.z - z) < 16))
      list.push({ x, z, turn: rand() * 0.3 });
  }
  return list;
}
export const BOATS = buildBoats();
export const hitsBoat = (x, z) => BOATS.some((b) => Math.abs(x - b.x) < 6 && Math.abs(z - b.z) < 3);

function buildTrees() {
  const rand = random(7), trees = [];
  for (const road of ROADS) {
    if (!/Boulevard|Foreshore|MA Road|Residency/.test(road.name)) continue;
    for (let i = 1; i < road.points.length; i++) {
      const [ax, az] = road.points[i - 1], [bx, bz] = road.points[i];
      const length = Math.hypot(bx - ax, bz - az);
      for (let s = 8; s < length; s += 17) {
        for (const side of [-1, 1]) {
          const off = side * (road.width / 2 + 3);
          const x = ax + ((bx - ax) * s - (bz - az) * off) / length;
          const z = az + ((bz - az) * s + (bx - ax) * off) / length;
          if (!isWater(x, z)) trees.push({ x, z, size: 0.8 + rand() * 0.5 });
        }
      }
    }
  }
  while (trees.length < 3200) {
    const x = BOUNDS.minX + rand() * (BOUNDS.maxX - BOUNDS.minX);
    const z = BOUNDS.minZ + rand() * (BOUNDS.maxZ - BOUNDS.minZ);
    if (clear(x, z, 4)) trees.push({ x, z, size: 0.6 + rand() * 0.8 });
  }
  return trees;
}
export const TREES = buildTrees();

export function hitsHouse(x, z) {
  return HOUSES.some((h) => {
    const dx = x - h.x, dz = z - h.z;
    if (Math.abs(dx) > 8 || Math.abs(dz) > 8) return false;
    const c = Math.cos(h.angle), s = Math.sin(h.angle);
    return Math.abs(dx * c - dz * s) < h.w / 2 + 0.5 && Math.abs(dx * s + dz * c) < h.d / 2 + 0.5;
  });
}

// Footprints of the landmark buildings: [name, half width, half depth, offset z].
const SOLID = [
  ["Lal Chowk", 2.6, 2.6], ["Khanqah-e-Moula", 12, 12], ["Hazratbal", 15, 10, -2], ["Shankaracharya", 5, 5],
  ["SP College", 17, 6], ["All Saints Church", 5, 11]
].map(([name, w, d, dz = 0]) => {
  const { at } = LANDMARKS.find((l) => l.name === name);
  return { x: at[0], z: at[1] + dz, w, d };
});
export const hitsLandmark = (x, z) => SOLID.some((b) => Math.abs(x - b.x) < b.w + 0.5 && Math.abs(z - b.z) < b.d + 0.5);
export const isBlocked = (x, z) =>
  x < BOUNDS.minX || x > BOUNDS.maxX || z < BOUNDS.minZ || z > BOUNDS.maxZ || isWater(x, z) || hitsHouse(x, z) || hitsLandmark(x, z);


// A dry, open spot to arrive at when fast travelling.
export function arrivalSpot([x, z]) {
  for (let radius = 0; radius < 90; radius += 2) {
    for (let step = 0; step < 16; step++) {
      const a = (step / 16) * Math.PI * 2;
      const px = x + Math.sin(a) * radius, pz = z + Math.cos(a) * radius;
      if (!isBlocked(px, pz)) return [px, pz];
    }
  }
  return [0, 14];
}
