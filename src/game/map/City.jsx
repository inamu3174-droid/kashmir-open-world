import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { playerState } from "../player/state";
import { useLevel } from "../../gfx/level";
import { level2 } from "../../gfx/materials/materials";
import * as THREE from "three";
import { HOUSES, TREES } from "./srinagar";
import { facadeTexture, roofTexture, windowGlowTexture } from "./textures";

const CHUNK = 240;
const WALLS = ["#ffffff", "#f1d9c4", "#e2b9a0", "#f4ead6", "#d6c3ab"];
const ROOFS = ["#8d3f34", "#56695c", "#8b9296", "#6d5a4e", "#3f6b72"];

// Group items by map square so the GPU can skip whatever is off screen.
function chunks(items) {
  const map = new Map();
  for (const item of items) {
    const key = `${Math.floor(item.x / CHUNK)},${Math.floor(item.z / CHUNK)}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return [...map.entries()];
}

export function Instances({ items, geometry, material, place, shadows = true }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D(), color = new THREE.Color();
    items.forEach((item, i) => {
      dummy.rotation.set(0, 0, 0);
      const tint = place(dummy, item, i);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
      if (tint) ref.current.setColorAt(i, color.set(tint));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
    // A new material or geometry makes a new mesh, which needs filling again.
  }, [items, place, geometry, material]);
  // The key forces a fresh mesh when the material changes, so it is always refilled.
  return <instancedMesh key={`${geometry.uuid}-${material.uuid}-${items.length}`} ref={ref} args={[geometry, material, items.length]} castShadow={shadows} receiveShadow />;
}

// Steep hipped roof with a short ridge: unit width, height and depth.
export function hipRoof() {
  const a = [-0.5, 0, -0.5], b = [0.5, 0, -0.5], c = [0.5, 0, 0.5], d = [-0.5, 0, 0.5];
  const e = [-0.22, 1, 0], f = [0.22, 1, 0];
  const faces = [[d, c, f], [d, f, e], [b, a, e], [b, e, f], [c, b, f], [a, d, e]];
  const positions = faces.flat(2);
  const uvs = faces.flatMap((face) => face.flatMap(([x, y, z]) => [x + z, y]));
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return geometry;
}

const placeWall = (o, h) => {
  o.position.set(h.x, h.height / 2, h.z); o.rotation.y = h.angle; o.scale.set(h.w, h.height, h.d);
  return WALLS[Math.floor(h.tone * WALLS.length)];
};
const placeRoof = (o, h) => {
  o.position.set(h.x, h.height, h.z); o.rotation.y = h.angle; o.scale.set(h.w * 1.14, 2 + h.roofTone * 1.8, h.d * 1.18);
  return ROOFS[Math.floor(h.roofTone * ROOFS.length)];
};
const placeChimney = (o, h) => {
  o.position.set(h.x, h.height + 2.2, h.z); o.rotation.y = h.angle; o.scale.set(0.7, 2, 0.7);
};
const placeTrunk = (o, t) => {
  o.position.set(t.x, 2 * t.size, t.z); o.scale.set(t.size, 4 * t.size, t.size);
};

export default function City({ season, quality, night }) {
  const assets = useMemo(() => {
    const roofMap = roofTexture();
    return {
      box: new THREE.BoxGeometry(1, 1, 1),
      roof: hipRoof(),
      trunk: new THREE.CylinderGeometry(0.28, 0.45, 1, 7),
      crown: new THREE.IcosahedronGeometry(1, 1),
      wall: new THREE.MeshStandardMaterial({ map: facadeTexture(), roughness: 0.9, emissive: "#ffb765", emissiveMap: windowGlowTexture(), emissiveIntensity: 0 }),
      tin: new THREE.MeshStandardMaterial({ map: roofMap, roughness: 0.55, metalness: 0.25, side: THREE.DoubleSide }),
      brick: new THREE.MeshStandardMaterial({ color: "#7d4b3a", roughness: 1 }),
      bark: new THREE.MeshStandardMaterial({ color: "#5d4a39", roughness: 1 }),
      leaf: new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true })
    };
  }, []);
  assets.wall.emissiveIntensity = night ? 1.1 : 0;
  // Snow settles on the tin roofs in winter.
  const roofPlace = useMemo(() => (o, h) => { const tint = placeRoof(o, h); return season === "Winter" ? "#f4f7fa" : tint; }, [season]);
  const houseChunks = useMemo(() => chunks(quality === "Low" ? HOUSES.filter((_, i) => i % 3) : HOUSES), [quality]);
  const treeChunks = useMemo(() => chunks(quality === "High" ? TREES : TREES.filter((_, i) => i % 2)), [quality]);

  // Chinar leaves turn red in autumn and fall in winter.
  const placeCrown = useMemo(() => (o, t, i) => {
    const bare = season === "Winter";
    o.position.set(t.x, 5.4 * t.size, t.z);
    o.rotation.y = i;
    o.scale.set(3 * t.size, (bare ? 0.8 : 2.5) * t.size, 3 * t.size);
    const palette = {
      Spring: ["#6f9a45", "#86ab52", "#5d8a42"],
      Summer: ["#3f6b39", "#4d7a3d", "#355c34"],
      Autumn: ["#b4521f", "#c9762a", "#8f3a1d"],
      Winter: ["#d5dadb", "#bfc4c4", "#e5e9ea"]
    }[season];
    return palette[i % 3];
  }, [season]);

  // Only the map squares around the player are loaded; the rest are freed.
  const [cell, setCell] = useState("0,0");
  useFrame(() => {
    const next = `${Math.floor(playerState.x / CHUNK)},${Math.floor(playerState.z / CHUNK)}`;
    if (next !== cell) setCell(next);
  });
  const reach = quality === "Low" ? 1 : quality === "Medium" ? 2 : 3;
  const [cx, cz] = cell.split(",").map(Number);
  const near = ([key]) => { const [x, z] = key.split(",").map(Number); return Math.abs(x - cx) <= reach && Math.abs(z - cz) <= reach; };

  const pbr = useLevel((s) => s.level >= 2);
  const wall = pbr ? level2().wall : assets.wall, tin = pbr ? level2().roof : assets.tin;
  if (pbr) { wall.emissive.set("#ffb765"); wall.emissiveMap = assets.wall.emissiveMap; wall.emissiveIntensity = assets.wall.emissiveIntensity; }

  return <group>
    {houseChunks.filter(near).map(([key, items]) => <group key={`${quality}-${key}`}>
      <Instances items={items} geometry={assets.box} material={wall} place={placeWall} />
      <Instances items={items} geometry={assets.roof} material={tin} place={roofPlace} />
      <Instances items={items} geometry={assets.box} material={assets.brick} place={placeChimney} shadows={false} />
    </group>)}
    {treeChunks.filter(near).map(([key, items]) => <group key={`${quality}-${key}`}>
      <Instances items={items} geometry={assets.trunk} material={assets.bark} place={placeTrunk} />
      <Instances items={items} geometry={assets.crown} material={assets.leaf} place={placeCrown} />
    </group>)}
  </group>;
}
