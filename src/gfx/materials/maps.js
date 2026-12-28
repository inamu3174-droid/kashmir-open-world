// Seamless PBR maps painted from one height field per material, so cracks and joints line up.
// orm texture: red = ambient occlusion, green = roughness, blue = metalness (always 0 or 1).
import { random } from "../../game/map/srinagar.js";

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const srgb = (l) => (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055) * 255;

// Value noise that repeats every whole tile, which is what makes the maps seamless.
function noise(seed) {
  const rand = random(seed), table = Float32Array.from({ length: 4096 }, rand);
  const at = (x, y, p) => table[((((x % p) + p) % p) * 61 + (((y % p) + p) % p) * 7) & 4095];
  return (u, v, p) => {
    const x = u * p, y = v * p, ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return mix(mix(at(ix, iy, p), at(ix + 1, iy, p), sx), mix(at(ix, iy + 1, p), at(ix + 1, iy + 1, p), sx), sy);
  };
}

// Each recipe returns { h: height in metres, c: linear albedo, r: roughness } for a point of the tile.
export const RECIPES = {
  // Bricks 21 x 6.5 cm with 1 cm mortar: 8 across and 24 courses.
  brick: { metres: [1.76, 1.8], make: (n, rand) => {
    const tones = Array.from({ length: 8 * 24 }, rand);
    return (u, v) => {
      const row = Math.floor(v * 24), x = u * 8 + (row % 2) * 0.5, col = Math.floor(x) % 8;
      const edge = Math.min(Math.min(x % 1, 1 - (x % 1)) * 0.22, Math.min((v * 24) % 1, 1 - ((v * 24) % 1)) * 0.075);
      const face = smooth(0.004, 0.009, edge + (n(u, v, 64) - 0.5) * 0.004), tone = tones[row * 8 + col], grain = n(u, v, 128);
      const brick = [0.31, 0.13, 0.075].map((c) => c * (0.7 + tone * 0.6) * (0.85 + grain * 0.3));
      return { h: face * (0.008 + grain * 0.0015 + n(u, v, 16) * 0.0015), c: [0.3, 0.27, 0.23].map((m, i) => mix(m * (0.85 + grain * 0.3), brick[i], face)), r: mix(0.95, 0.82 + tone * 0.08, face) };
    };
  } },
  concrete: { metres: [2, 2], make: (n) => (u, v) => {
    const big = n(u, v, 4), fine = n(u, v, 128), mid = n(u, v, 24);
    const crack = 1 - smooth(0.001, 0.006, Math.abs(n(u, v, 6) * 0.7 + n(u, v, 19) * 0.3 - 0.5));
    const pit = smooth(0.78, 0.86, n(u, v, 90));
    const c = 0.3 * (0.82 + big * 0.3 + (fine - 0.5) * 0.2) * (1 - crack * 0.2) * (1 - pit * 0.25);
    return { h: mid * 0.002 + fine * 0.001 - crack * 0.0015 - pit * 0.002, c: [c * 1.03, c, c * 0.95], r: 0.85 + fine * 0.1 };
  } },
  asphalt: { metres: [2, 2], make: (n) => (u, v) => {
    const stone = n(u, v, 160), mid = n(u, v, 40), big = n(u, v, 5);
    const crack = 1 - smooth(0.003, 0.012, Math.abs(n(u, v, 5) * 0.65 + n(u, v, 17) * 0.35 - 0.5));
    const chip = smooth(0.62, 0.8, stone);
    const c = clamp(0.055 + chip * 0.045 + (big - 0.5) * 0.03 - crack * 0.03, 0.045, 0.1);
    return { h: chip * 0.004 + mid * 0.002 - crack * 0.006, c: [c, c, c * 1.04], r: 0.9 - chip * 0.12 };
  } },
  // Corrugated painted tin, 7.6 cm pitch. The roof tint comes from each instance's colour.
  tin: { metres: [1.52, 1.52], make: (n) => (u, v) => {
    const wave = 0.5 + 0.5 * Math.cos(u * 20 * Math.PI * 2);
    const rust = smooth(0.62, 0.78, n(u, v, 6) * 0.6 + n(u, v, 40) * 0.4);
    const seam = 1 - smooth(0.004, 0.012, Math.abs(v - 0.5) * 1.52);
    const paint = 0.55 + (n(u, v, 96) - 0.5) * 0.08 - seam * 0.2;
    const c = [mix(paint, 0.16, rust), mix(paint, 0.07, rust), mix(paint, 0.035, rust)];
    return { h: wave * 0.018 + seam * 0.003 - rust * 0.0008, c, r: mix(0.42, 0.85, rust) };
  } },
  // Soil and short grass, left grey so the season can tint it.
  soil: { metres: [4, 4], make: (n) => (u, v) => {
    const clump = n(u, v, 48), blade = n(u, v, 192), patch = n(u, v, 6);
    const c = clamp(0.45 + clump * 0.3 + (blade - 0.5) * 0.35 + (patch - 0.5) * 0.25, 0.15, 0.8);
    return { h: clump * 0.025 + blade * 0.008, c: [c, c, c * 0.92], r: 0.95 };
  } },
  glass: { metres: [1, 1], make: (n) => (u, v) => {
    const smudge = smooth(0.55, 0.8, n(u, v, 7) * 0.7 + n(u, v, 31) * 0.3);
    return { h: n(u, v, 3) * 0.0015, c: [0.018, 0.028, 0.035], r: 0.06 + smudge * 0.12 };
  } }
};

export function buildMaps(name, size = 512) {
  const recipe = RECIPES[name], seed = 100 + Object.keys(RECIPES).indexOf(name);
  const sample = recipe.make(noise(seed), random(seed + 50));
  const height = new Float32Array(size * size);
  const color = new Uint8Array(size * size * 4), normal = new Uint8Array(size * size * 4), orm = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, p = sample(x / size, y / size);
    height[i] = p.h;
    color.set([...p.c.map((c) => Math.round(srgb(Math.min(c, 0.8)))), 255], i * 4);
    orm.set([255, Math.round(clamp(p.r) * 255), 0, 255], i * 4);
  }
  const at = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  const dx = recipe.metres[0] / size, dy = recipe.metres[1] / size, r = Math.max(2, Math.round(size / 128));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    const sx = (at(x + 1, y) - at(x - 1, y)) / (2 * dx), sy = (at(x, y + 1) - at(x, y - 1)) / (2 * dy), len = Math.hypot(sx, sy, 1);
    normal.set([(-sx / len) * 127.5 + 127.5, (-sy / len) * 127.5 + 127.5, (1 / len) * 127.5 + 127.5, 255], i);
    // Occlusion: how far this point sits below its neighbours.
    let around = 0;
    for (const [ox, oy] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r], [r, -r], [-r, r]]) around += at(x + ox, y + oy);
    orm[i] = Math.round(clamp(1 - Math.max(0, around / 8 - height[y * size + x]) * 120, 0.35, 1) * 255);
  }
  return { size, metres: recipe.metres, color, normal, orm };
}
