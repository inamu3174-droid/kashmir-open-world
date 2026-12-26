import React, { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { heightAt } from "../map/srinagar";
import { Car } from "../vehicles/Vehicles.jsx";
import { TRAFFIC, WALKERS, along } from "./routes";

const CLOTHES = ["#6b6f73", "#4a3b32", "#2f4a45", "#7c2f34", "#c9bfa8", "#33415c"];

// All pedestrians are three instanced meshes: bodies, heads and legs.
function People({ count }) {
  const body = useRef(), head = useRef(), legs = useRef();
  useLayoutEffect(() => {
    const color = new THREE.Color();
    WALKERS.slice(0, count).forEach((w, i) => body.current.setColorAt(i, color.set(CLOTHES[Math.floor(w.tone * CLOTHES.length)])));
    body.current.instanceColor.needsUpdate = true;
  }, [count]);
  const dummy = useRef(new THREE.Object3D());
  useFrame(({ clock }) => {
    const o = dummy.current, time = clock.elapsedTime;
    WALKERS.slice(0, count).forEach((w, i) => {
      const p = along(w.route, w.start + time * w.speed, w.offset), y = heightAt(p.x, p.z);
      o.rotation.set(0, p.heading, 0); o.scale.set(1, 1, 1);
      o.position.set(p.x, y + 1.15, p.z); o.updateMatrix(); body.current.setMatrixAt(i, o.matrix);
      o.position.y = y + 1.88; o.updateMatrix(); head.current.setMatrixAt(i, o.matrix);
      const swing = Math.sin(time * w.speed * 4 + i) * 0.5;
      for (const side of [0, 1]) {
        const angle = side ? -swing : swing, lateral = side ? 0.14 : -0.14;
        o.rotation.set(angle, p.heading, 0, "YXZ");
        o.position.set(p.x + Math.cos(p.heading) * lateral, y + 0.42, p.z - Math.sin(p.heading) * lateral);
        o.updateMatrix(); legs.current.setMatrixAt(i * 2 + side, o.matrix);
      }
    });
    for (const mesh of [body.current, head.current, legs.current]) mesh.instanceMatrix.needsUpdate = true;
  });
  return <group>
    <instancedMesh key={`b${count}`} ref={body} args={[null, null, count]} frustumCulled={false} castShadow>
      <capsuleGeometry args={[0.3, 0.7, 3, 8]} /><meshStandardMaterial roughness={0.9} />
    </instancedMesh>
    <instancedMesh key={`h${count}`} ref={head} args={[null, null, count]} frustumCulled={false}>
      <sphereGeometry args={[0.24, 10, 8]} /><meshStandardMaterial color="#b98563" />
    </instancedMesh>
    <instancedMesh key={`l${count}`} ref={legs} args={[null, null, count * 2]} frustumCulled={false}>
      <boxGeometry args={[0.2, 0.85, 0.22]} /><meshStandardMaterial color="#2e3234" />
    </instancedMesh>
  </group>;
}

function Traffic({ count, night }) {
  const refs = useRef([]);
  useFrame(({ clock }) => TRAFFIC.slice(0, count).forEach((car, i) => {
    const group = refs.current[i];
    if (!group) return;
    const p = along(car.route, car.start + clock.elapsedTime * car.speed, car.offset);
    group.position.set(p.x, heightAt(p.x, p.z), p.z);
    group.rotation.y = p.heading;
  }));
  return TRAFFIC.slice(0, count).map((car, i) => <group key={i} ref={(node) => { refs.current[i] = node; }}>
    <Car color={CLOTHES[Math.floor(car.tone * CLOTHES.length)]} lights={night} />
  </group>);
}

// A flock circling above the player.
function Birds() {
  const ref = useRef();
  useFrame(({ clock, camera }) => {
    ref.current.position.set(camera.position.x, 34, camera.position.z);
    ref.current.children.forEach((bird, i) => {
      const a = clock.elapsedTime * 0.18 + i * 0.5;
      bird.position.set(Math.cos(a) * (30 + i * 2), Math.sin(a * 3 + i) * 2, Math.sin(a) * (30 + i * 2));
      bird.rotation.y = -a;
      bird.scale.y = 0.4 + Math.abs(Math.sin(clock.elapsedTime * 7 + i));
    });
  });
  return <group ref={ref}>{Array.from({ length: 11 }, (_, i) => <mesh key={i} rotation={[0, 0, Math.PI / 2]}>
    <coneGeometry args={[0.18, 1.3, 3]} /><meshBasicMaterial color="#22262a" />
  </mesh>)}</group>;
}

export default function Life({ quality, night }) {
  const level = quality === "Low" ? 0.3 : quality === "Medium" ? 0.6 : 1;
  return <>
    <People count={Math.round(WALKERS.length * level)} />
    <Traffic count={Math.round(TRAFFIC.length * level)} night={night} />
    {!night && <Birds />}
  </>;
}
