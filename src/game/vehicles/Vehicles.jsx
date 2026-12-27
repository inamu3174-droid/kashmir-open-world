import React, { useMemo, useRef } from "react";
import { carPaint } from "../../gfx/materials/materials";
import { useFrame } from "@react-three/fiber";
import { heightAt } from "../map/srinagar";
import { FLEET } from "./fleet";
import { RoundedBox } from "@react-three/drei";
import { useLevel } from "../../gfx/level";

// From level 1 the car body and cabin get rounded edges.
function Shell({ size, position, rounded, children }) {
  return rounded
    ? <RoundedBox args={size} radius={0.18} smoothness={3} position={position} castShadow>{children}</RoundedBox>
    : <mesh position={position} castShadow><boxGeometry args={size} />{children}</mesh>;
}

export function Car({ color = "#b8362f", lights = false }) {
  const rounded = useLevel((s) => s.level >= 1), pbr = useLevel((s) => s.level >= 2);
  const paint = useMemo(() => (pbr ? carPaint(color, 0.75) : null), [pbr, color]);
  return <group>
    <Shell size={[2, 0.75, 4.2]} position={[0, 0.75, 0]} rounded={rounded}>{paint ? <primitive key="pbr" object={paint} attach="material" /> : <meshStandardMaterial key="flat" color={color} roughness={0.35} metalness={0.4} />}</Shell>
    <Shell size={[1.85, 0.65, 2.2]} position={[0, 1.4, -0.3]} rounded={rounded}><meshStandardMaterial color="#24343a" roughness={0.15} metalness={0.5} /></Shell>
    <mesh position={[0, 1.76, -0.3]}><boxGeometry args={[1.9, 0.1, 2.1]} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
    {[[-1, 1.35], [1, 1.35], [-1, -1.35], [1, -1.35]].map(([x, z], i) => <mesh key={i} position={[x, 0.45, z]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.45, 0.45, 0.3, 14]} /><meshStandardMaterial color="#17181a" />
    </mesh>)}
    {[-0.65, 0.65].map((x) => <mesh key={x} position={[x, 0.8, 2.12]}><boxGeometry args={[0.4, 0.22, 0.06]} /><meshStandardMaterial color="#fff2cc" emissive="#ffe6a3" emissiveIntensity={lights ? 2.5 : 0.15} /></mesh>)}
    {[-0.65, 0.65].map((x) => <mesh key={x} position={[x, 0.8, -2.12]}><boxGeometry args={[0.4, 0.2, 0.06]} /><meshStandardMaterial color="#7a1c18" emissive="#ff2a1a" emissiveIntensity={lights ? 1.5 : 0} /></mesh>)}
  </group>;
}

function Shikara() {
  return <group>
    <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[1.5, 0.35, 4.6]} /><meshStandardMaterial color="#8a5535" /></mesh>
    {[1, -1].map((s) => <mesh key={s} position={[0, 0.32, s * 2.9]} rotation={[s * Math.PI / 2, 0, 0]}><coneGeometry args={[0.72, 1.4, 4]} /><meshStandardMaterial color="#8a5535" /></mesh>)}
    {[[-0.65, 0.4], [0.65, 0.4], [-0.65, -1.4], [0.65, -1.4]].map(([x, z], i) => <mesh key={i} position={[x, 1.3, z]}><cylinderGeometry args={[0.05, 0.05, 1.8, 6]} /><meshStandardMaterial color="#d2a95f" /></mesh>)}
    <mesh position={[0, 2.3, -0.5]} castShadow><boxGeometry args={[1.8, 0.14, 2.4]} /><meshStandardMaterial color="#b3263a" /></mesh>
    <mesh position={[0, 0.6, -1]}><boxGeometry args={[1.2, 0.3, 0.9]} /><meshStandardMaterial color="#d8b25a" /></mesh>
  </group>;
}

export default function Vehicles({ night }) {
  const refs = useRef([]);
  useFrame(() => FLEET.forEach((v, i) => {
    const group = refs.current[i];
    if (!group) return;
    group.position.set(v.x, v.type === "car" ? heightAt(v.x, v.z) : 0.05, v.z);
    group.rotation.y = v.heading;
  }));
  return FLEET.map((v, i) => <group key={v.id} ref={(node) => { refs.current[i] = node; }}>
    {v.type === "car" ? <Car color={["#b8362f", "#e8e6df", "#2f5d8a", "#3d4a3a"][i % 4]} lights={night} /> : <Shikara />}
  </group>);
}
