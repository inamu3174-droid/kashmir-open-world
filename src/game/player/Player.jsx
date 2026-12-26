import React, { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useGameStore, timeOfDay } from "../../store/gameStore";
import { LANDMARKS, areaName, distanceToLine, heightAt, inLake, isBlocked, RIVER } from "../map/srinagar";
import { drive, landingSpot, nearestVehicle } from "../vehicles/fleet";
import { INFO } from "../interaction/info";
import { footstep, updateAudio } from "../audio/sound";

export const playerState = { x: 0, z: 14, yaw: Math.PI };
const angleDelta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export default function Player({ mobileMove, lookRef, jumpPulse, interactPulse, run }) {
  const ref = useRef(), leftLeg = useRef(), rightLeg = useRef(), leftArm = useRef(), rightArm = useRef();
  const velocity = useRef(new THREE.Vector3()), vy = useRef(0), height = useRef(0);
  const yaw = useRef(0), pitch = useRef(0.32), riding = useRef(null), idleLook = useRef(0), step = useRef(0), placed = useRef(false);
  const [, get] = useKeyboardControls();
  const { camera } = useThree();

  useEffect(() => { placed.current = false; }, []);

  useFrame((_, rawDt) => {
    const body = ref.current;
    if (!body) return;
    const dt = Math.min(rawDt, 0.04), keys = get(), store = useGameStore.getState(), pos = body.position;
    const active = store.started && !store.paused;

    if (!placed.current || store.travel) {
      const [x, z] = store.travel || store.position;
      pos.set(x, heightAt(x, z), z);
      camera.position.set(x, pos.y + 6, z + 9);
      riding.current = null; height.current = 0; velocity.current.set(0, 0, 0); placed.current = true;
      store.set({ travel: null, mode: "walk" });
    }

    const look = lookRef.current;
    if (active && (look.x || look.y)) {
      yaw.current -= look.x * 0.0042 * store.sensitivity;
      pitch.current = THREE.MathUtils.clamp(pitch.current + look.y * 0.0032 * store.sensitivity, 0.08, 0.82);
      idleLook.current = 0;
    } else idleLook.current += dt;
    look.x = 0; look.y = 0;

    const forwardInput = active ? (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0) + mobileMove.y : 0;
    const sideInput = active ? (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + mobileMove.x : 0;
    const sprint = !!(run || keys.run);
    const vehicle = riding.current;
    let prompt = "", action = null, speed = 0;

    if (vehicle) {
      if (active) drive(vehicle, THREE.MathUtils.clamp(forwardInput, -1, 1), THREE.MathUtils.clamp(sideInput, -1, 1), sprint, dt);
      speed = vehicle.speed;
      pos.set(vehicle.x, vehicle.type === "car" ? heightAt(vehicle.x, vehicle.z) : 0.05, vehicle.z);
      body.rotation.y = vehicle.heading;
      if (idleLook.current > 1.2) yaw.current += angleDelta(yaw.current, vehicle.heading + Math.PI) * (1 - Math.exp(-2.5 * dt));
      const spot = landingSpot(vehicle.x, vehicle.z);
      if (!spot) prompt = "Row closer to the shore to get out";
      else if (Math.abs(speed) < 4) {
        prompt = vehicle.type === "car" ? "Get out of the car" : "Step ashore";
        action = () => {
          vehicle.speed = 0; riding.current = null; height.current = 0;
          pos.set(spot[0], heightAt(...spot), spot[1]);
          useGameStore.getState().set({ mode: "walk" });
        };
      }
    } else {
      const input = new THREE.Vector2(sideInput, forwardInput);
      if (input.length() > 1) input.normalize();
      const forward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
      const right = new THREE.Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current));
      const target = new THREE.Vector3().addScaledVector(forward, input.y).addScaledVector(right, input.x).multiplyScalar(sprint ? 18 : 6);
      const rate = target.lengthSq() > 0.001 ? 19 : 14;
      velocity.current.x = THREE.MathUtils.damp(velocity.current.x, target.x, rate, dt);
      velocity.current.z = THREE.MathUtils.damp(velocity.current.z, target.z, rate, dt);
      if (active) {
        // Each axis is tested separately so the player slides along walls and shorelines.
        const nextX = pos.x + velocity.current.x * dt; if (!isBlocked(nextX, pos.z)) pos.x = nextX;
        const nextZ = pos.z + velocity.current.z * dt; if (!isBlocked(pos.x, nextZ)) pos.z = nextZ;
        if (jumpPulse.current && height.current === 0) vy.current = 7.1;
        vy.current -= 20 * dt;
        height.current = Math.max(0, height.current + vy.current * dt);
        if (height.current === 0) vy.current = 0;
        pos.y = heightAt(pos.x, pos.z) + height.current;
      }
      speed = Math.hypot(velocity.current.x, velocity.current.z);
      if (speed > 0.22) body.rotation.y += angleDelta(body.rotation.y, Math.atan2(velocity.current.x, velocity.current.z)) * (1 - Math.exp(-13 * dt));

      const near = nearestVehicle(pos.x, pos.z);
      const landmark = LANDMARKS.find((l) => Math.hypot(pos.x - l.at[0], pos.z - l.at[1]) < 45);
      if (near) {
        prompt = near.type === "car" ? "Drive the car" : "Board the shikara";
        action = () => {
          riding.current = near; near.speed = 0; velocity.current.set(0, 0, 0);
          useGameStore.getState().set({ mode: near.type });
        };
      } else if (landmark) {
        prompt = `About ${landmark.name}`;
        action = () => useGameStore.getState().set({ message: { title: landmark.name, text: INFO[landmark.name], at: Date.now() } });
      }
      if (landmark && active && !store.discovered.includes(landmark.name)) {
        const discovered = [...store.discovered, landmark.name];
        store.set({ discovered, message: { title: `Discovered ${landmark.name}`, text: `${discovered.length} of ${LANDMARKS.length} places found`, at: Date.now() } });
      }
    }

    if (active && interactPulse.current && action) action();
    interactPulse.current = false;
    jumpPulse.current = false;

    const walking = !riding.current && speed > 0.22 && height.current === 0 && active;
    const stride = walking ? Math.sin((step.current += dt * (sprint ? 16 : 11))) : 0;
    if (walking && Math.sign(stride) !== Math.sign(Math.sin(step.current - dt * (sprint ? 16 : 11)))) footstep();
    const seated = !!riding.current;
    leftLeg.current.rotation.x = seated ? -1.45 : stride * 0.55;
    rightLeg.current.rotation.x = seated ? -1.45 : -stride * 0.55;
    leftArm.current.rotation.x = -stride * 0.4;
    rightArm.current.rotation.x = stride * 0.4;
    body.visible = riding.current?.type !== "car";

    const distance = riding.current ? 13 : 8.5, horizontal = distance * Math.cos(pitch.current);
    const goal = new THREE.Vector3(pos.x + Math.sin(yaw.current) * horizontal, pos.y + 1.65 + distance * Math.sin(pitch.current), pos.z + Math.cos(yaw.current) * horizontal);
    goal.y = Math.max(goal.y, heightAt(goal.x, goal.z) + 2);
    camera.position.lerp(goal, 1 - Math.exp(-(riding.current ? 12 : 7) * dt));
    camera.lookAt(pos.x, pos.y + 1.55, pos.z);

    playerState.x = pos.x; playerState.z = pos.z; playerState.yaw = body.rotation.y;
    const area = areaName(pos.x, pos.z);
    if (area !== store.location || prompt !== store.prompt) store.set({ location: area, prompt });
    // Saved without a re-render; never saved afloat, so a reload starts on dry land.
    if (active && !riding.current) useGameStore.getState().position = [pos.x, pos.z];
    updateAudio({
      volume: store.volume, paused: !active, weather: store.weather, night: timeOfDay(store.minutes) === "Night",
      nearWater: inLake(pos.x, pos.z) || distanceToLine(pos.x, pos.z, RIVER.points) < 45, speed, driving: riding.current?.type === "car"
    });
  });

  return <group ref={ref}>
    <mesh castShadow position={[0, 1.15, 0]}><capsuleGeometry args={[0.36, 0.8, 6, 12]} /><meshStandardMaterial color="#6d6f70" roughness={0.95} /></mesh>
    <mesh castShadow position={[0, 1.92, 0]}><sphereGeometry args={[0.28, 18, 14]} /><meshStandardMaterial color="#c99572" roughness={0.8} /></mesh>
    <mesh castShadow position={[0, 2.08, 0]}><sphereGeometry args={[0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45]} /><meshStandardMaterial color="#3c3029" /></mesh>
    {[[leftLeg, -0.16], [rightLeg, 0.16]].map(([leg, x]) => <group key={x} ref={leg} position={[x, 0.72, 0]}>
      <mesh castShadow position={[0, -0.32, 0]}><capsuleGeometry args={[0.12, 0.46, 4, 8]} /><meshStandardMaterial color="#343c3b" /></mesh>
      <mesh position={[0, -0.64, 0.07]}><boxGeometry args={[0.24, 0.13, 0.4]} /><meshStandardMaterial color="#292b29" /></mesh>
    </group>)}
    {[[leftArm, -0.45], [rightArm, 0.45]].map(([arm, x]) => <group key={x} ref={arm} position={[x, 1.5, 0]}>
      <mesh castShadow position={[0, -0.3, 0]}><capsuleGeometry args={[0.11, 0.5, 4, 8]} /><meshStandardMaterial color="#6d6f70" roughness={0.95} /></mesh>
    </group>)}
  </group>;
}
