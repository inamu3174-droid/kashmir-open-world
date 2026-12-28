// Level 2 materials. Textures are mapped in real metres, whatever the size of the object.
import * as THREE from "three";
import { buildMaps } from "./maps";

function texture(data, size, srgb) {
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = 16;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
const sets = {};
function set(name) {
  if (sets[name]) return sets[name];
  const m = buildMaps(name);
  return (sets[name] = { metres: m.metres, map: texture(m.color, m.size, true), normalMap: texture(m.normal, m.size), orm: texture(m.orm, m.size) });
}

const NOISE = `
  float kHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float kNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(kHash(i), kHash(i + vec2(1.0, 0.0)), f.x), mix(kHash(i + vec2(0.0, 1.0)), kHash(i + vec2(1.0, 1.0)), f.x), f.y);
  }`;

// kind: "wall" (brick with glass windows), "roof", "road" (with lane paint) or "flat" (ground).
function surface(name, kind, extra = {}) {
  const s = set(name);
  const material = new THREE.MeshStandardMaterial({
    map: s.map, normalMap: s.normalMap, roughnessMap: s.orm, aoMap: s.orm, roughness: 1, metalness: 0, ...extra
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTile = { value: new THREE.Vector2(...s.metres) };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform vec2 uTile; varying vec2 vFace; varying vec3 vKWorld; varying float vBase; varying float vUp;")
      .replace("#include <uv_vertex>", `#include <uv_vertex>
        vec3 kScale = vec3(1.0);
        vec4 kWorld = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          kScale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          kWorld = instanceMatrix * kWorld;
        #endif
        kWorld = modelMatrix * kWorld;
        vKWorld = kWorld.xyz; vFace = uv; vUp = normal.y;
        vec3 kLocal = position * kScale;
        vBase = (position.y + 0.5) * kScale.y;
        ${kind === "wall" ? "vec2 kUv = vec2(abs(normal.x) > 0.5 ? kLocal.z : kLocal.x, kLocal.y) / uTile;"
          : kind === "roof" ? "vec2 kUv = vec2(kLocal.x + kLocal.z, kLocal.y * 1.6) / uTile;"
          : "vec2 kUv = kWorld.xz / uTile;"}
        vMapUv = kUv; vNormalMapUv = kUv; vRoughnessMapUv = kUv; vAoMapUv = kUv;`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vFace; varying vec3 vKWorld; varying float vBase; varying float vUp;${NOISE}`)
      .replace("#include <map_fragment>", `#include <map_fragment>
        // Large soft stains hide the repeat of the tile.
        diffuseColor.rgb *= 0.78 + 0.4 * kNoise(vKWorld.xz * 0.17 + vKWorld.y * 0.23);
        float kGlass = 0.0;
        ${kind === "wall" ? `
          // Glass where the windows are, lined up with the frames and the night glow.
          float kx = vFace.x * 512.0, ky = (1.0 - vFace.y) * 512.0;
          bool inX = (kx > 40.0 && kx < 142.0) || (kx > 205.0 && kx < 307.0) || (kx > 370.0 && kx < 472.0);
          bool inY = (ky > 55.0 && ky < 195.0) || (ky > 305.0 && ky < 445.0);
          if (inX && inY && abs(vUp) < 0.5) {
            // Position inside this window, 0 to 1, for the frame and carved wooden bars.
            float wx = (kx - (kx < 180.0 ? 40.0 : kx < 340.0 ? 205.0 : 370.0)) / 102.0;
            float wy = (ky - (ky < 250.0 ? 55.0 : 305.0)) / 140.0;
            bool bar = wx < 0.07 || wx > 0.93 || wy < 0.05 || wy > 0.95 || abs(fract(wx * 3.0) - 0.5) > 0.45 || abs(fract(wy * 4.0) - 0.5) > 0.46;
            if (bar) diffuseColor.rgb = vec3(0.3, 0.17, 0.08);
            else { kGlass = 1.0; diffuseColor.rgb = mix(vec3(0.05, 0.07, 0.09), vec3(0.2, 0.27, 0.34), (1.0 - wy) * 0.7 + 0.3 * kNoise(vKWorld.xz * 0.6 + vKWorld.y)); }
          }
          diffuseColor.rgb *= mix(0.55, 1.0, smoothstep(0.0, 1.1, vBase + 0.4 * kNoise(vKWorld.xz * 2.0)));` : ""}
        ${kind === "roof" ? `
          float kRust = (1.0 - smoothstep(0.0, 0.18, vFace.y)) * kNoise(vKWorld.xz * 3.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.14, 0.06, 0.03), kRust);` : ""}
        ${kind === "road" ? `
          bool kLine = (abs(vFace.x - 0.5) < 0.012 && fract(vFace.y) < 0.55) || vFace.x < 0.045 && vFace.x > 0.028 || vFace.x > 0.955 && vFace.x < 0.972;
          if (kLine) diffuseColor.rgb = vec3(0.5, 0.47, 0.36) * (0.7 + 0.3 * kNoise(vKWorld.xz * 6.0));` : ""}
        diffuseColor.rgb = min(diffuseColor.rgb, vec3(0.8));`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.08, kGlass);")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n if (kGlass > 0.5) normal = nonPerturbedNormal;");
  };
  material.customProgramCacheKey = () => `k-${kind}`;
  return material;
}

let cache;
export function level2() {
  return (cache ||= {
    wall: surface("brick", "wall"),
    roof: surface("tin", "roof", { side: THREE.DoubleSide }),
    road: surface("asphalt", "road", { side: THREE.DoubleSide }),
    ground: surface("soil", "flat"),
    bank: surface("concrete", "flat", { side: THREE.DoubleSide })
  });
}

// Car paint: panel gaps, scratches along the edges and dirt low down.
export function carPaint(color, height) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHalf = { value: height / 2 };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCar; varying vec3 vCarN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n vCar = position; vCarN = normal;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uHalf; varying vec3 vCar; varying vec3 vCarN;${NOISE}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        float gap = 0.0;
        if (abs(vCarN.x) > 0.7) gap = max(step(abs(vCar.z + 0.95), 0.012), max(step(abs(vCar.z - 0.15), 0.012), step(abs(vCar.z - 1.2), 0.012)));
        if (vCarN.y > 0.7) gap = step(abs(vCar.z - 1.05), 0.012);
        float edge = step(0.2, abs(vCarN.y)) * step(abs(vCarN.y), 0.9);
        float scratch = edge * step(0.84, kNoise(vec2(vCar.z * 40.0, vCar.y * 300.0 + vCar.x * 90.0)));
        float dirt = (1.0 - smoothstep(-uHalf, -uHalf * 0.2, vCar.y)) * (0.5 + 0.5 * kNoise(vCar.zy * 9.0 + vCar.x));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3), scratch * 0.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.09, 0.065, 0.045), dirt * 0.85);
        diffuseColor.rgb *= 1.0 - gap * 0.85;
        roughnessFactor = mix(roughnessFactor, 0.9, dirt);`);
  };
  material.customProgramCacheKey = () => "k-car";
  return material;
}
