import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SHOPS, insideShop } from "./shopData";
import { heightIn } from "../regions/regions";
import { playerState } from "../player/state";
import { useGameStore } from "../../store/gameStore";

function sign(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 96;
  const g = canvas.getContext("2d");
  g.fillStyle = "#1f3f3a"; g.fillRect(0, 0, 512, 96);
  g.fillStyle = "#f3e6c2"; g.font = "bold 38px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 256, 50, 490);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Box({ p, s, c }) {
  return <mesh position={p} castShadow receiveShadow><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>;
}

function Shop({ shop, region }) {
  const door = useRef(), roof = useRef();
  const name = useMemo(() => sign(shop.name), [shop.name]);
  useFrame((_, dt) => {
    const open = useGameStore.getState().openDoors[shop.id];
    door.current.rotation.y = THREE.MathUtils.damp(door.current.rotation.y, open ? -1.9 : 0, 8, dt);
    // The roof lifts away while you are inside, so the camera can see you.
    roof.current.visible = !insideShop(shop, playerState.x, playerState.z);
  });
  return <group position={[shop.at[0], heightIn(region, ...shop.at), shop.at[1]]}>
    <Box p={[0, 0.03, 0]} s={[10, 0.1, 8]} c="#7a5a3e" />
    <Box p={[0, 2, -4]} s={[10.4, 4, 0.4]} c="#b98f6a" />
    {[-5, 5].map((x) => <Box key={x} p={[x, 2, 0]} s={[0.4, 4, 8]} c="#b98f6a" />)}
    {[-3.1, 3.1].map((x) => <Box key={x} p={[x, 2, 4]} s={[3.8, 4, 0.4]} c="#a87654" />)}
    <Box p={[0, 3.5, 4]} s={[2.4, 1, 0.4]} c="#a87654" />
    <group ref={door} position={[-1.2, 0, 4]}><Box p={[1.2, 1.5, 0]} s={[2.4, 3, 0.16]} c="#4a2f1c" /></group>
    <mesh position={[0, 4.5, 4.25]}><planeGeometry args={[7, 1.3]} /><meshBasicMaterial map={name} /></mesh>
    <group ref={roof}>
      <Box p={[0, 4.2, 0]} s={[11, 0.4, 9]} c="#56453a" />
    </group>
    {/* counter, shelves and shopkeeper */}
    <Box p={[0, 0.6, -2.6]} s={[4.8, 1.2, 1]} c="#6b4a30" />
    {[1.4, 2.4].map((y) => <Box key={y} p={[0, y, -3.6]} s={[8, 0.12, 0.5]} c="#5a3d28" />)}
    {[-3.2, -2, -0.8, 0.8, 2, 3.2].map((x, i) => <Box key={x} p={[x, 1.75, -3.6]} s={[0.6, 0.6, 0.35]} c={["#c9762a", "#8d3f34", "#d8b25a", "#627d69"][i % 4]} />)}
    <mesh position={[1.6, 1.5, -3.2]} castShadow><capsuleGeometry args={[0.34, 0.9, 4, 10]} /><meshStandardMaterial color="#33415c" /></mesh>
    <mesh position={[1.6, 2.45, -3.2]}><sphereGeometry args={[0.27, 12, 10]} /><meshStandardMaterial color="#b98563" /></mesh>
    <pointLight position={[0, 3.2, 0]} color="#ffd59a" intensity={12} distance={12} />
  </group>;
}

export default function Shops({ region }) {
  return SHOPS.filter((s) => s.region === region).map((s) => <Shop key={s.id} shop={s} region={region} />);
}
