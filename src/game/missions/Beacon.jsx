import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { objectiveTarget } from "./target";
import { useGameStore } from "../../store/gameStore";
import { heightIn } from "../regions/regions";

// A column of light over the current objective.
export default function Beacon() {
  const ref = useRef();
  useFrame(() => {
    const { mission, region } = useGameStore.getState(), target = objectiveTarget(mission, region);
    ref.current.visible = !!target;
    if (target) ref.current.position.set(target[0], heightIn(region, ...target) + 30, target[1]);
  });
  return <mesh ref={ref}>
    <cylinderGeometry args={[0.7, 0.7, 60, 12, 1, true]} />
    <meshBasicMaterial color="#ffd36b" transparent opacity={0.35} depthWrite={false} />
  </mesh>;
}
