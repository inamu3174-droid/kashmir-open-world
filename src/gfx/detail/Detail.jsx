import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TYPES, nearParts, silhouettes } from "./parts";
import { playerState } from "../../game/player/state";

const MOVE = 12; // rebuild after the player has walked this far

// One InstancedMesh per part type.
function Part({ type, items, night }) {
  const spec = TYPES[type], ref = useRef();
  const geometry = useMemo(() => new RoundedBoxGeometry(...spec.size, 1, spec.radius), [spec]);
  const capacity = useRef(0);
  capacity.current = Math.max(capacity.current, Math.ceil(items.length / 256) * 256, 256);

  useLayoutEffect(() => {
    const mesh = ref.current, o = new THREE.Object3D(), color = new THREE.Color();
    o.rotation.order = "YXZ";
    items.forEach((p, i) => {
      o.position.set(p.x, p.y, p.z); o.rotation.set(p.pitch || 0, p.turn, 0); o.scale.set(p.sx, p.sy, p.sz); o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix); mesh.setColorAt(i, color.set(p.color));
    });
    mesh.count = items.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items, capacity.current]);

  return <instancedMesh key={capacity.current} ref={ref} args={[geometry, undefined, capacity.current]} castShadow={!!spec.shadow} receiveShadow>
    <meshStandardMaterial roughness={0.85} emissive={spec.glow ? "#ffc76b" : "#000000"} emissiveIntensity={spec.glow && night ? 2.5 : 0} />
  </instancedMesh>;
}

function Silhouettes() {
  const items = useMemo(silhouettes, []);
  const ref = useRef();
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), color = new THREE.Color();
    items.forEach((b, i) => {
      o.position.set(b.x, b.h / 2, b.z); o.rotation.set(0, b.turn, 0); o.scale.set(b.w, b.h, b.d); o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
      ref.current.setColorAt(i, color.set("#4d5a62").multiplyScalar(0.8 + b.tone * 0.4));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [items]);
  // The scene fog gives these their haze.
  return <instancedMesh ref={ref} args={[undefined, undefined, items.length]}>
    <boxGeometry /><meshStandardMaterial roughness={1} />
  </instancedMesh>;
}

export default function Detail({ quality, night }) {
  const [centre, setCentre] = useState(() => [playerState.x, playerState.z]);
  useFrame(() => {
    if (Math.hypot(playerState.x - centre[0], playerState.z - centre[1]) > MOVE) setCentre([playerState.x, playerState.z]);
  });
  const parts = useMemo(() => nearParts(centre[0], centre[1], quality), [centre, quality]);
  return <group>
    {Object.keys(TYPES).map((type) => <Part key={type} type={type} items={parts[type]} night={night} />)}
    <Silhouettes />
  </group>;
}
