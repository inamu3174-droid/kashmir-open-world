// Rules that dress each existing house and line the streets. No house is moved.
import { BOUNDS, HOUSES, LANDMARKS, ROADS, SHOP_SITES, hitsHouse, isWater, random } from "../../game/map/srinagar.js";
import { along, makeRoute } from "../../game/npc/routes.js";

export const NEAR_RADIUS = 90;

// name: size in metres, corner radius, colour, casts a shadow, glows
export const TYPES = {
  post:    { size: [0.18, 1, 0.18], radius: 0.05, color: "#5a3d28" },
  lintel:  { size: [1, 0.12, 0.16], radius: 0.03, color: "#8a6a48" },
  sill:    { size: [1, 0.1, 0.3], radius: 0.03, color: "#a98b68" },
  jamb:    { size: [0.09, 1, 0.12], radius: 0.02, color: "#8a6a48" },
  ledge:   { size: [1, 0.16, 0.34], radius: 0.05, color: "#6e513a", shadow: true },
  slab:    { size: [1, 0.14, 0.45], radius: 0.04, color: "#6b4a30", shadow: true },
  rail:    { size: [1, 0.08, 0.08], radius: 0.03, color: "#4a2f1c" },
  baluster:{ size: [0.07, 0.8, 0.07], radius: 0.02, color: "#4a2f1c" },
  canopy:  { size: [1, 0.1, 0.45], radius: 0.03, color: "#56695c", shadow: true },
  pipe:    { size: [0.14, 1, 0.14], radius: 0.065, color: "#5f686b" },
  door:    { size: [1.15, 2.2, 0.1], radius: 0.04, color: "#3f2a1b" },
  sign:    { size: [2.2, 0.55, 0.1], radius: 0.05, color: "#ffffff" },
  wallLamp:{ size: [0.2, 0.32, 0.2], radius: 0.07, color: "#f2d9a0", glow: true },
  pole:    { size: [0.2, 8, 0.2], radius: 0.08, color: "#4c4238", shadow: true },
  arm:     { size: [1.3, 0.1, 0.1], radius: 0.03, color: "#4c4238" },
  wire:    { size: [0.035, 0.035, 1], radius: 0.012, color: "#1d1f20" }
};

const SIGNS = ["#1f4d4a", "#2c3f63", "#7a3326", "#3f5a35", "#8a6a1f"];

// Which side of the house looks onto the nearest road: +1 or -1 along its local z.
function frontSide(house) {
  let best = Infinity, side = 1;
  for (const road of ROADS) for (let i = 1; i < road.points.length; i++) {
    const [ax, az] = road.points[i - 1], dx = road.points[i][0] - ax, dz = road.points[i][1] - az;
    const t = Math.max(0, Math.min(1, ((house.x - ax) * dx + (house.z - az) * dz) / (dx * dx + dz * dz || 1)));
    const ox = ax + dx * t - house.x, oz = az + dz * t - house.z, d = Math.hypot(ox, oz);
    if (d < best) { best = d; side = ox * Math.sin(house.angle) + oz * Math.cos(house.angle) >= 0 ? 1 : -1; }
  }
  return side;
}

const cache = new Map();
export function houseParts(index) {
  if (cache.has(index)) return cache.get(index);
  const h = HOUSES[index], rand = random(5000 + index), list = [];
  const side = frontSide(h), turn = h.angle + (side > 0 ? 0 : Math.PI);
  const sin = Math.sin(turn), cos = Math.cos(turn), face = h.d / 2;
  // lx runs along the front, ly is height, out is distance in front of the wall.
  const add = (type, lx, ly, out, { sx = 1, sy = 1, sz = 1, color } = {}) => {
    const lz = face + out;
    list.push({ type, x: h.x + lx * cos + lz * sin, y: ly, z: h.z - lx * sin + lz * cos, turn, sx, sy, sz, color: color || TYPES[type].color });
  };

  // Frames sit exactly over the windows painted on the wall texture.
  const winW = (102 / 512) * h.w, winH = (140 / 512) * h.height;
  const columns = [91, 256, 421].map((u) => (u / 512 - 0.5) * h.w);
  const rows = [(1 - 125 / 512) * h.height, (1 - 375 / 512) * h.height];
  rows.forEach((y, row) => columns.forEach((x, column) => {
    if (row === 1 && column === 1) return; // the door goes here
    add("lintel", x, y + winH / 2 + 0.06, 0.06, { sx: winW + 0.24 });
    add("sill", x, y - winH / 2 - 0.05, 0.13, { sx: winW + 0.3 });
    for (const s of [-1, 1]) add("jamb", x + (s * (winW + 0.09)) / 2, y, 0.05, { sy: winH });
  }));

  for (const s of [-1, 1]) add("post", (s * h.w) / 2, h.height / 2, 0, { sy: h.height });
  add("ledge", 0, h.height * 0.5, 0.12, { sx: h.w + 0.2 });
  add("ledge", 0, h.height - 0.08, 0.12, { sx: h.w + 0.3 });

  const pipeX = (rand() < 0.5 ? -1 : 1) * (h.w / 2 - 0.3);
  add("pipe", pipeX, h.height / 2, 0.12, { sy: h.height });

  // The door starts at the ground; a sign or lamp hangs only above or beside it.
  const doorHeight = Math.min(2.2, Math.max(1.7, h.height * 0.32));
  add("door", 0, doorHeight / 2, 0.04, { sy: doorHeight / 2.2, color: rand() < 0.5 ? "#3f2a1b" : "#2f4a45" });
  if (rand() < 0.45) add("sign", 0, doorHeight + 0.4, 0.14, { sx: 0.85 + rand() * 0.5, color: SIGNS[Math.floor(rand() * SIGNS.length)] });
  if (rand() < 0.35) add("wallLamp", (rand() < 0.5 ? -1 : 1) * 0.85, doorHeight - 0.2, 0.14);

  // Carved wooden balcony (a "dub") on some upper floors.
  const balconyY = rows[0] - winH / 2 - 0.2;
  if (balconyY > 2.8 && rand() < 0.4) {
    const width = Math.min(h.w * 0.7, winW + 1.1 + rand());
    add("slab", 0, balconyY, 0.22, { sx: width });
    add("rail", 0, balconyY + 0.85, 0.4, { sx: width });
    for (let x = -width / 2 + 0.08; x <= width / 2; x += 0.34) add("baluster", x, balconyY + 0.45, 0.4);
    add("canopy", 0, rows[0] + winH / 2 + 0.3, 0.22, { sx: width + 0.15 });
  }
  cache.set(index, list);
  return list;
}

// Utility poles stand in a line along each road, with sagging wires between them.
function streetParts() {
  const list = [];
  const put = (type, x, y, z, turn, extra = {}) => list.push({ type, x, y, z, turn, pitch: 0, sx: 1, sy: 1, sz: 1, color: TYPES[type].color, ...extra });
  const clear = (x, z) => !isWater(x, z) && !hitsHouse(x, z) &&
    LANDMARKS.every((l) => Math.hypot(x - l.at[0], z - l.at[1]) > 24) && SHOP_SITES.every((s) => Math.hypot(x - s.at[0], z - s.at[1]) > 12) &&
    ROADS.every((r) => r.points.slice(1).every((b, i) => {
      const a = r.points[i], dx = b[0] - a[0], dz = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
      return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) > r.width / 2 + 0.8;
    }));
  for (const road of ROADS) {
    const route = makeRoute(road);
    let previous = null;
    for (let d = 6; d < route.total; d += 24) {
      const p = along(route, d, -(road.width / 2 + 2.8));
      if (!clear(p.x, p.z)) { previous = null; continue; }
      put("pole", p.x, 4, p.z, p.heading);
      put("arm", p.x, 7.6, p.z, p.heading);
      if (previous) for (const offset of [-0.55, 0.55]) {
        const ends = [previous, p].map((q) => [q.x + Math.cos(q.heading) * offset, q.z - Math.sin(q.heading) * offset]);
        const pieces = 6;
        for (let i = 0; i < pieces; i++) {
          const point = (k) => {
            const f = k / pieces;
            return [ends[0][0] + (ends[1][0] - ends[0][0]) * f, 7.68 - Math.sin(Math.PI * f) * 0.5, ends[0][1] + (ends[1][1] - ends[0][1]) * f];
          };
          const a = point(i), b = point(i + 1), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
          const flat = Math.hypot(dx, dz);
          put("wire", (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(dx, dz), { pitch: -Math.atan2(dy, flat), sz: Math.hypot(flat, dy) });
        }
      }
      previous = p;
    }
  }
  return list;
}
let street;
export const getStreetParts = () => (street ||= streetParts());

// Far layer: plain silhouettes outside the area the player can reach.
export function silhouettes() {
  const rand = random(8080), list = [];
  while (list.length < 1400) {
    const x = BOUNDS.minX - 500 + rand() * (BOUNDS.maxX - BOUNDS.minX + 1000);
    const z = BOUNDS.minZ - 500 + rand() * (BOUNDS.maxZ - BOUNDS.minZ + 1000);
    const outside = x < BOUNDS.minX - 40 || x > BOUNDS.maxX + 40 || z < BOUNDS.minZ - 40 || z > BOUNDS.maxZ + 40;
    if (outside) list.push({ x, z, w: 8 + rand() * 14, h: 6 + rand() * 14, d: 8 + rand() * 14, turn: rand() * Math.PI, tone: rand() });
  }
  return list;
}

// The houses the city actually draws at this graphics quality.
export const drawn = (index, quality) => quality !== "Low" || index % 3 !== 0;

export function nearParts(x, z, quality) {
  const byType = Object.fromEntries(Object.keys(TYPES).map((t) => [t, []]));
  HOUSES.forEach((h, i) => {
    if (!drawn(i, quality) || Math.abs(h.x - x) > NEAR_RADIUS || Math.abs(h.z - z) > NEAR_RADIUS || Math.hypot(h.x - x, h.z - z) > NEAR_RADIUS) return;
    for (const part of houseParts(i)) byType[part.type].push(part);
  });
  for (const part of getStreetParts()) if (Math.hypot(part.x - x, part.z - z) < NEAR_RADIUS * 2) byType[part.type].push(part);
  return byType;
}
