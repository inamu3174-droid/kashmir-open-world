import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { LIFTS, BUS_ROUTE, BUS_STOPS, cableAt, towerCount } from "./routes";
import { along } from "../npc/routes";
import { life } from "../npc/crowd";
import { busStand, heightIn } from "../regions/regions";

export function Buses() {
  const refs = useRef([]);
  useFrame(() => life.buses.forEach((bus, i) => {
    refs.current[i].position.set(bus.x, 0, bus.z);
    refs.current[i].rotation.y = bus.heading;
  }));
  return <>
    {life.buses.map((_, i) => <group key={i} ref={(node) => { refs.current[i] = node; }}>
      <mesh position={[0, 1.9, 0]} castShadow><boxGeometry args={[2.7, 2.6, 8]} /><meshStandardMaterial color="#d8a31f" roughness={0.5} /></mesh>
      <mesh position={[0, 2.3, 0]}><boxGeometry args={[2.76, 1, 7.2]} /><meshStandardMaterial color="#24343a" roughness={0.15} metalness={0.5} /></mesh>
      <mesh position={[0, 3.3, 0]}><boxGeometry args={[2.6, 0.18, 7.6]} /><meshStandardMaterial color="#f1ead8" /></mesh>
      {[[-1.3, 2.6], [1.3, 2.6], [-1.3, -2.6], [1.3, -2.6]].map(([x, z], k) => <mesh key={k} position={[x, 0.6, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.6, 0.6, 0.35, 14]} /><meshStandardMaterial color="#17181a" />
      </mesh>)}
    </group>)}
    {BUS_STOPS.map((stop) => {
      const p = along(BUS_ROUTE, stop.at, 6.2);
      return <group key={stop.name} position={[p.x, 0, p.z]} rotation={[0, p.heading, 0]}>
        <mesh position={[0, 2.8, 0]}><boxGeometry args={[2, 0.15, 3.4]} /><meshStandardMaterial color="#35594f" /></mesh>
        {[-1.5, 1.5].map((z) => <mesh key={z} position={[0.8, 1.4, z]}><boxGeometry args={[0.12, 2.8, 0.12]} /><meshStandardMaterial color="#2c3432" /></mesh>)}
      </group>;
    })}
  </>;
}

// Stand for the tourist bus between regions.
export function BusStand({ region }) {
  const [x, z] = busStand(region);
  return <group position={[x, heightIn(region, x, z), z]}>
    <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.1, 0.1, 3.2, 8]} /><meshStandardMaterial color="#2c3432" /></mesh>
    <mesh position={[0, 3.2, 0]}><boxGeometry args={[1.8, 0.9, 0.15]} /><meshStandardMaterial color="#2f7d8f" emissive="#2f7d8f" emissiveIntensity={0.4} /></mesh>
  </group>;
}

export function Lifts({ riding }) {
  const cabins = useRef({});
  // Idle cabins circulate along each cable.
  useFrame(({ clock }) => LIFTS.forEach((lift) => [0, 0.25, 0.5, 0.75].forEach((offset, i) => {
    const cabin = cabins.current[lift.id + i];
    if (!cabin) return;
    const f = (offset + (clock.elapsedTime * lift.speed) / lift.length / 2) % 1;
    const p = cableAt(lift, f);
    cabin.position.set(p.x + 3, p.y - 2, p.z);
    cabin.visible = riding.current?.lift.id !== lift.id || i > 1;
  })));
  return LIFTS.map((lift) => {
    const n = towerCount(lift);
    return <group key={lift.id}>
      {Array.from({ length: n + 1 }, (_, i) => {
        const p = cableAt(lift, i / n);
        return <mesh key={i} position={[p.x, p.y - lift.clearance / 2, p.z]} castShadow>
          <boxGeometry args={[0.7, lift.clearance, 0.7]} /><meshStandardMaterial color="#70777c" metalness={0.5} />
        </mesh>;
      })}
      {Array.from({ length: n }, (_, i) => {
        const a = cableAt(lift, i / n), b = cableAt(lift, (i + 1) / n);
        const length = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
        return <mesh key={i} position={[(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2]}
          ref={(node) => node?.lookAt(b.x, b.y, b.z)}>
          <boxGeometry args={[0.12, 0.12, length]} /><meshStandardMaterial color="#222" />
        </mesh>;
      })}
      {[0, 1, 2, 3].map((i) => <mesh key={i} ref={(node) => { cabins.current[lift.id + i] = node; }} castShadow>
        <boxGeometry args={lift.id === "gondola" ? [2, 2.1, 2.4] : [2.2, 0.3, 0.9]} /><meshStandardMaterial color={lift.color} transparent opacity={0.92} />
      </mesh>)}
    </group>;
  });
}
