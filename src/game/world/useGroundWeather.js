import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { live } from "./weather";

// Rain darkens and glosses the ground and roads; snowfall slowly whitens them.
export function useGroundWeather(groundRef, groundColor, road) {
  const colors = useMemo(() => ({ base: new THREE.Color(), white: new THREE.Color("#e9eef0"), road: new THREE.Color() }), []);
  useFrame(() => {
    const ground = groundRef.current;
    if (ground) {
      ground.color.copy(colors.base.set(groundColor)).lerp(colors.white, live.snow * 0.85).multiplyScalar(1 - live.wet * 0.3);
      ground.roughness = 1 - live.wet * 0.35;
    }
    if (road) {
      road.color.setScalar(1 - live.wet * 0.45).lerp(colors.white, live.snow * 0.5);
      road.roughness = 0.95 - live.wet * 0.7;
      road.metalness = live.wet * 0.3;
    }
  });
}
