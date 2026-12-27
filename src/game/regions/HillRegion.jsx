import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { HILL_REGIONS, scenery } from "./regions";
import { Instances, hipRoof } from "../map/City.jsx";
import { Mountains, ribbon, useWaterMaterial } from "../map/Terrain.jsx";
import { groundTexture, asphaltTexture, woodTexture, facadeTexture, roofTexture } from "../map/textures";
import { useGroundWeather } from "../world/useGroundWeather";

const placeWall = (o, h) => { o.position.set(h.x, h.y + 2.5, h.z); o.scale.set(h.w, 5, h.d); };
const placeTrunk = (o, t) => { o.position.set(t.x, t.y + t.size, t.z); o.scale.set(t.size, 2 * t.size, t.size); };

// Drape a flat ribbon over the hills.
function drape(geometry, height, lift) {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)) + lift);
  geometry.computeVertexNormals();
  return geometry;
}
function densify(points, step = 6) {
  return points.slice(1).flatMap((b, i) => {
    const a = points[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step);
    return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }).concat([points[points.length - 1]]);
}

function Landmark({ name, x, y, z }) {
  const stone = <meshStandardMaterial color="#8f8a7d" roughness={1} />;
  if (name === "St Mary's Church") return <group position={[x, y, z]}>
    <mesh position={[0, 3.5, 0]} castShadow><boxGeometry args={[8, 7, 14]} />{stone}</mesh>
    <mesh position={[0, 8.5, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1.7]}><coneGeometry args={[6, 3.5, 4]} /><meshStandardMaterial color="#3f6b4c" /></mesh>
    <mesh position={[0, 11, 6]}><boxGeometry args={[0.3, 3, 0.3]} />{stone}</mesh>
    <mesh position={[0, 11.5, 6]}><boxGeometry args={[1.6, 0.3, 0.3]} />{stone}</mesh>
  </group>;
  if (name.includes("Temple")) return <group position={[x, y, z]}>
    <mesh position={[0, 2.5, 0]} castShadow><boxGeometry args={[6, 5, 6]} />{stone}</mesh>
    <mesh position={[0, 7, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[5, 4, 4]} /><meshStandardMaterial color="#b33b2e" /></mesh>
  </group>;
  if (name.includes("Glacier")) return <group position={[x, y, z]}>
    {[[0, 0, 26], [-18, -12, 18], [16, -20, 22]].map(([dx, dz, r], i) => <mesh key={i} position={[dx, -r * 0.1, dz]} scale={[1, 0.28, 1.4]} castShadow>
      <icosahedronGeometry args={[r, 2]} /><meshStandardMaterial color="#e4f2fa" roughness={0.3} flatShading />
    </mesh>)}
  </group>;
  // Every other place gets a wooden name post.
  return <group position={[x, y, z]}>
    <mesh position={[0, 1.2, 0]}><boxGeometry args={[0.3, 2.4, 0.3]} /><meshStandardMaterial color="#5d4a39" /></mesh>
    <mesh position={[0, 2.5, 0]} castShadow><boxGeometry args={[3.4, 1, 0.2]} /><meshStandardMaterial color="#8a6040" /></mesh>
  </group>;
}

export default function HillRegion({ region, season }) {
  const r = HILL_REGIONS[region], winter = season === "Winter";
  const water = useWaterMaterial(), groundRef = useRef();
  const assets = useMemo(() => {
    const size = r.bounds * 3.2;
    const terrain = new THREE.PlaneGeometry(size, size, 240, 240);
    terrain.rotateX(-Math.PI / 2);
    const p = terrain.attributes.position, colors = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = r.height(x, z);
      const wet = r.riverWidth && Math.abs(x - r.riverX(z)) < r.riverWidth / 2 + 2;
      p.setY(i, wet ? -1.2 : h);
      const snowy = r.snowLine !== undefined ? h > r.snowLine : h > 80;
      const color = new THREE.Color(wet ? "#8d836f" : snowy ? "#f1f5f7" : h > 28 ? "#8c9a74" : "#ffffff");
      colors.push(color.r, color.g, color.b);
    }
    terrain.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    terrain.computeVertexNormals();
    const ground = groundTexture(); ground.repeat.set(70, 70);
    const long = Array.from({ length: 121 }, (_, i) => -r.bounds * 1.5 + (i * r.bounds * 3) / 120);
    return {
      terrain, ground,
      road: drape(ribbon(densify(r.road), 7, 0), r.height, 0.35),
      river: r.riverWidth ? ribbon(long.map((z) => [r.riverX(z), z]), r.riverWidth + 3, 0) : null,
      asphalt: new THREE.MeshStandardMaterial({ map: asphaltTexture(), side: THREE.DoubleSide }),
      wood: woodTexture(),
      box: new THREE.BoxGeometry(1, 1, 1),
      roof: hipRoof(),
      trunk: new THREE.CylinderGeometry(0.3, 0.5, 1, 6),
      pine: new THREE.ConeGeometry(1, 1, 8),
      wall: new THREE.MeshStandardMaterial({ map: facadeTexture(), roughness: 0.9 }),
      tin: new THREE.MeshStandardMaterial({ map: roofTexture(), side: THREE.DoubleSide, roughness: 0.55 }),
      bark: new THREE.MeshStandardMaterial({ color: "#4d3b2c" }),
      needle: new THREE.MeshStandardMaterial({ roughness: 1 })
    };
  }, [region]);
  const items = useMemo(() => {
    const { huts, trees } = scenery(region);
    const ground = (o) => ({ ...o, y: r.height(o.x, o.z) });
    return { huts: huts.map(ground), trees: trees.map(ground) };
  }, [region]);
  const placers = useMemo(() => ({
    roof: (o, h) => {
      o.position.set(h.x, h.y + 5, h.z); o.scale.set(h.w * 1.2, 3, h.d * 1.3);
      return winter ? "#f4f7fa" : ["#8d3f34", "#56695c", "#3f6b72"][Math.floor(h.tone * 3)];
    },
    // Three stacked tiers make a deodar.
    tier: (level) => (o, t, i) => {
      o.position.set(t.x, t.y + (3.2 + level * 1.9) * t.size, t.z); o.scale.set((2.4 - level * 0.6) * t.size, 3 * t.size, (2.4 - level * 0.6) * t.size);
      return winter ? (level ? "#dfe7e9" : "#8fa39a") : ["#2f5236", "#355c3b", "#294a33"][i % 3];
    }
  }), [winter]);
  const tiers = useMemo(() => [0, 1, 2].map(placers.tier), [placers]);

  useGroundWeather(groundRef, winter ? "#e3e8ea" : { Spring: "#7d9e50", Summer: "#66904a", Autumn: "#a08a4a" }[season] || "#e3e8ea", assets.asphalt);

  return <group>
    <mesh geometry={assets.terrain} receiveShadow><meshStandardMaterial ref={groundRef} map={assets.ground} vertexColors roughness={1} /></mesh>
    {assets.river && <mesh geometry={assets.river} position={[0, -0.35, 0]} material={water} />}
    <mesh geometry={assets.road} material={assets.asphalt} receiveShadow />
    {(r.bridges || []).map((z) => <group key={z} position={[r.riverX(z), 0, z]}>
      <mesh position={[0, 0.02, 0]} receiveShadow><boxGeometry args={[r.riverWidth + 6, 0.3, 8]} /><meshStandardMaterial map={assets.wood} /></mesh>
      {[-3.9, 3.9].map((side) => <mesh key={side} position={[0, 1.1, side]}><boxGeometry args={[r.riverWidth + 6, 0.2, 0.2]} /><meshStandardMaterial map={assets.wood} /></mesh>)}
    </group>)}
    <Instances items={items.huts} geometry={assets.box} material={assets.wall} place={placeWall} />
    <Instances items={items.huts} geometry={assets.roof} material={assets.tin} place={placers.roof} />
    <Instances items={items.trees} geometry={assets.trunk} material={assets.bark} place={placeTrunk} />
    {tiers.map((place, i) => <Instances key={i} items={items.trees} geometry={assets.pine} material={assets.needle} place={place} />)}
    {r.places.map(([name, x, z]) => <Landmark key={name} name={name} x={x} y={r.height(x, z)} z={z} />)}
    <Mountains season={season} />
  </group>;
}
