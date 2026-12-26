import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { ROADS, heightAt, isWater } from "./srinagar";
import { along, makeRoute } from "../npc/routes";

const SPOTS = ROADS.flatMap((road) => {
  const route = makeRoute(road), list = [];
  for (let d = 12; d < route.total; d += 34) {
    const p = along(route, d, road.width / 2 + 1.8);
    if (!isWater(p.x, p.z)) list.push(p);
  }
  return list;
});

export default function StreetLights({ night }) {
  const posts = useRef(), bulbs = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    SPOTS.forEach((p, i) => {
      o.position.set(p.x, heightAt(p.x, p.z) + 2.5, p.z); o.updateMatrix(); posts.current.setMatrixAt(i, o.matrix);
      o.position.y += 2.6; o.updateMatrix(); bulbs.current.setMatrixAt(i, o.matrix);
    });
    for (const mesh of [posts.current, bulbs.current]) { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); }
  }, []);
  return <group>
    <instancedMesh ref={posts} args={[null, null, SPOTS.length]}>
      <cylinderGeometry args={[0.08, 0.12, 5, 6]} /><meshStandardMaterial color="#303a37" />
    </instancedMesh>
    <instancedMesh ref={bulbs} args={[null, null, SPOTS.length]}>
      <sphereGeometry args={[0.28, 8, 6]} />
      <meshStandardMaterial color="#f6dfad" emissive="#ffc76b" emissiveIntensity={night ? 3 : 0.1} />
    </instancedMesh>
  </group>;
}
