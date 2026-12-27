import React, { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useGameStore, timeOfDay } from "../../store/gameStore";
import { RIVER, distanceToLine, inLake } from "../map/srinagar";
import { REGION_NAMES, areaIn, busStand, heightIn, inWater, isBlockedIn, placesOf, TOTAL_PLACES } from "../regions/regions";
import { drive, landingSpot, nearestVehicle } from "../vehicles/fleet";
import { LIFTS, cableAt } from "../transport/routes";
import { life, stepLife, hitsLife } from "../npc/crowd";
import { SHOPS, counter, doorstep } from "../shops/shopData";
import { MISSIONS, advance } from "../missions/missions";
import { INFO } from "../interaction/info";
import { footstep, updateAudio } from "../audio/sound";
import { playerState } from "./state";

const angleDelta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const say = (title, text) => useGameStore.getState().set({ message: { title, text, at: Date.now() } });

// Feed something that happened into the current mission.
export function missionEvent(event) {
  const store = useGameStore.getState(), result = advance(store.mission, event);
  if (!result) return;
  store.set({ mission: result.progress, money: store.money + result.reward });
  if (result.done) say(`Mission complete: ${result.done}`, `₹${result.reward} earned${MISSIONS[result.progress.index] ? "" : ". All missions done!"}`);
}

export default function Player({ mobileMove, lookRef, jumpPulse, interactPulse, run, liftRef }) {
  const ref = useRef(), leftLeg = useRef(), rightLeg = useRef(), leftArm = useRef(), rightArm = useRef();
  const velocity = useRef(new THREE.Vector3()), vy = useRef(0), height = useRef(0);
  // ride is { kind: "vehicle" | "bus" | "lift", ... } while aboard anything.
  const yaw = useRef(0), pitch = useRef(0.32), ride = useRef(null), idleLook = useRef(0), step = useRef(0), placed = useRef(false);
  const [, get] = useKeyboardControls();
  const { camera } = useThree();

  useEffect(() => { placed.current = false; }, []);

  useFrame((_, rawDt) => {
    const body = ref.current;
    if (!body) return;
    const dt = Math.min(rawDt, 0.04), keys = get(), store = useGameStore.getState(), pos = body.position, region = store.region;
    const active = store.started && !store.paused && !store.panel;
    const ground = (x, z) => heightIn(region, x, z);
    const blocked = (x, z) => isBlockedIn(region, x, z, store.openDoors);

    if (!placed.current || store.travel) {
      const [x, z] = store.travel || store.position;
      pos.set(x, ground(x, z), z);
      camera.position.set(x, pos.y + 6, z + 9);
      ride.current = null; liftRef.current = null; height.current = 0; velocity.current.set(0, 0, 0); placed.current = true;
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
    const riding = ride.current;
    let prompt = "", action = null, speed = 0, followHeading = null;

    if (active && region === "srinagar") stepLife(dt, { x: pos.x, z: pos.z }, riding?.kind === "bus" ? riding.index : -1);

    const leave = (spot) => {
      ride.current = null; liftRef.current = null; height.current = 0; velocity.current.set(0, 0, 0);
      pos.set(spot[0], ground(...spot), spot[1]);
      useGameStore.getState().set({ mode: "walk" });
    };
    const board = (next, mode) => {
      ride.current = next; velocity.current.set(0, 0, 0);
      useGameStore.getState().set({ mode });
      missionEvent({ type: "ride", mode });
    };

    if (riding?.kind === "vehicle") {
      const vehicle = riding.vehicle;
      if (active) {
        const before = { x: vehicle.x, z: vehicle.z };
        drive(vehicle, THREE.MathUtils.clamp(forwardInput, -1, 1), THREE.MathUtils.clamp(sideInput, -1, 1), sprint, dt);
        if (vehicle.type === "car" && hitsLife(before, vehicle, 1.6)) { Object.assign(vehicle, before); vehicle.speed = 0; }
      }
      speed = vehicle.speed;
      pos.set(vehicle.x, vehicle.type === "car" ? ground(vehicle.x, vehicle.z) : 0.05, vehicle.z);
      body.rotation.y = followHeading = vehicle.heading;
      const spot = landingSpot(vehicle.x, vehicle.z);
      if (!spot) prompt = "Row closer to the shore to get out";
      else if (Math.abs(speed) < 4) {
        prompt = vehicle.type === "car" ? "Get out of the car" : "Step ashore";
        action = () => { vehicle.speed = 0; leave(spot); };
      }
    } else if (riding?.kind === "bus") {
      const bus = life.buses[riding.index];
      pos.set(bus.x, 1, bus.z);
      body.rotation.y = followHeading = bus.heading;
      if (bus.stop) {
        const spot = landingSpot(bus.x, bus.z);
        if (spot) { prompt = `Get off at ${bus.stop}`; action = () => leave(spot); }
      } else prompt = `Next stop: ${bus.next}`;
    } else if (riding?.kind === "lift") {
      const { lift, up } = riding;
      if (active) riding.travelled = Math.min(lift.length, riding.travelled + lift.speed * dt);
      const f = riding.travelled / lift.length, p = cableAt(lift, up ? f : 1 - f);
      pos.set(p.x, p.y - 3, p.z);
      body.rotation.y = followHeading = Math.atan2(lift.to[0] - lift.from[0], lift.to[1] - lift.from[1]) + (up ? 0 : Math.PI);
      prompt = `Riding the ${lift.name}`;
      if (f >= 1) { const end = up ? lift.to : lift.from; leave([end[0] + 3, end[1]]); }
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
        const free = (x, z) => !blocked(x, z) && !(region === "srinagar" && hitsLife(pos, { x, z }));
        const nextX = pos.x + velocity.current.x * dt; if (free(nextX, pos.z)) pos.x = nextX;
        const nextZ = pos.z + velocity.current.z * dt; if (free(pos.x, nextZ)) pos.z = nextZ;
        if (jumpPulse.current && height.current === 0) vy.current = 7.1;
        vy.current -= 20 * dt;
        height.current = Math.max(0, height.current + vy.current * dt);
        if (height.current === 0) vy.current = 0;
        pos.y = ground(pos.x, pos.z) + height.current;
      }
      speed = Math.hypot(velocity.current.x, velocity.current.z);
      if (speed > 0.22) body.rotation.y += angleDelta(body.rotation.y, Math.atan2(velocity.current.x, velocity.current.z)) * (1 - Math.exp(-13 * dt));

      const close = (point, r) => Math.hypot(pos.x - point[0], pos.z - point[1]) < r;
      const vehicle = region === "srinagar" && nearestVehicle(pos.x, pos.z);
      const busIndex = region === "srinagar" ? life.buses.findIndex((b) => b.stop && close([b.x, b.z], 9)) : -1;
      const shop = SHOPS.find((s) => s.region === region && (close(doorstep(s), 3.5) || close(counter(s), 3.2)));
      const lift = region === "gulmarg" && LIFTS.find((l) => close(l.from, 8) || close(l.to, 8));
      const place = placesOf(region).find((p) => close(p.at, 45));

      if (shop && close(counter(shop), 3.2)) {
        prompt = `Talk to ${shop.keeper}`;
        action = () => useGameStore.getState().set({ panel: { type: "shop", id: shop.id } });
      } else if (shop) {
        const open = store.openDoors[shop.id];
        prompt = `${open ? "Close" : "Open"} the door`;
        action = () => useGameStore.getState().set({ openDoors: { ...store.openDoors, [shop.id]: !open } });
      } else if (busIndex >= 0) {
        prompt = `Board the bus to ${life.buses[busIndex].next}`;
        action = () => board({ kind: "bus", index: busIndex }, "bus");
      } else if (close(busStand(region), 4)) {
        prompt = "Tourist bus to another valley";
        action = () => useGameStore.getState().set({ panel: { type: "travel" } });
      } else if (lift) {
        const up = close(lift.from, 8);
        prompt = `Ride the ${lift.name} ${up ? "up" : "down"}`;
        action = () => { const next = { kind: "lift", lift, up, travelled: 0 }; liftRef.current = next; board(next, lift.id); };
      } else if (vehicle) {
        prompt = vehicle.type === "car" ? "Drive the car" : "Board the shikara";
        action = () => { vehicle.speed = 0; board({ kind: "vehicle", vehicle }, vehicle.type); };
      } else if (place) {
        prompt = `About ${place.name}`;
        action = () => say(place.name, INFO[place.name] || `A landmark of ${REGION_NAMES[region]}.`);
      }

      if (place && active && !store.discovered.includes(place.name)) {
        const discovered = [...store.discovered, place.name];
        store.set({ discovered });
        say(`Discovered ${place.name}`, `${discovered.length} of ${TOTAL_PLACES} places found`);
      }
    }

    if (active) missionEvent({ type: "reach", region, x: pos.x, z: pos.z, mode: useGameStore.getState().mode });
    if (active && interactPulse.current && action) action();
    interactPulse.current = false;
    jumpPulse.current = false;

    const aboard = ride.current;
    const walking = !aboard && speed > 0.22 && height.current === 0 && active;
    if (walking) {
      const before = Math.sin(step.current);
      step.current += dt * (sprint ? 16 : 11);
      if (Math.sign(before) !== Math.sign(Math.sin(step.current))) footstep();
    }
    const stride = walking ? Math.sin(step.current) : 0;
    const seated = aboard && aboard.kind !== "bus";
    leftLeg.current.rotation.x = seated ? -1.45 : stride * 0.55;
    rightLeg.current.rotation.x = seated ? -1.45 : -stride * 0.55;
    leftArm.current.rotation.x = -stride * 0.4;
    rightArm.current.rotation.x = stride * 0.4;
    body.visible = !(aboard?.kind === "bus" || aboard?.vehicle?.type === "car");

    if (followHeading !== null && idleLook.current > 1.2) yaw.current += angleDelta(yaw.current, followHeading + Math.PI) * (1 - Math.exp(-2.5 * dt));
    const indoors = SHOPS.some((s) => s.region === region && Math.abs(pos.x - s.at[0]) < 5 && Math.abs(pos.z - s.at[1]) < 4);
    const distance = aboard ? 14 : indoors ? 6 : 8.5, tilt = indoors ? Math.max(pitch.current, 0.75) : pitch.current;
    const horizontal = distance * Math.cos(tilt);
    const goal = new THREE.Vector3(pos.x + Math.sin(yaw.current) * horizontal, pos.y + 1.65 + distance * Math.sin(tilt), pos.z + Math.cos(yaw.current) * horizontal);
    goal.y = Math.max(goal.y, ground(goal.x, goal.z) + 2);
    camera.position.lerp(goal, 1 - Math.exp(-(aboard ? 12 : 7) * dt));
    camera.lookAt(pos.x, pos.y + 1.55, pos.z);

    playerState.x = pos.x; playerState.z = pos.z; playerState.yaw = body.rotation.y;
    const area = areaIn(region, pos.x, pos.z), now = useGameStore.getState();
    if (area !== now.location || prompt !== now.prompt) now.set({ location: area, prompt });
    // Saved without a re-render; never saved while aboard, so a reload starts on solid ground.
    if (active && !aboard) useGameStore.getState().position = [pos.x, pos.z];
    updateAudio({
      volume: store.volume, music: store.music, paused: !store.started || store.paused,
      weather: store.weather, night: timeOfDay(store.minutes) === "Night",
      nearWater: region === "srinagar" ? inLake(pos.x, pos.z) || distanceToLine(pos.x, pos.z, RIVER.points) < 45 : inWater(region, pos.x + 25, pos.z) || inWater(region, pos.x - 25, pos.z),
      speed, driving: aboard?.vehicle?.type === "car" || aboard?.kind === "bus"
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
