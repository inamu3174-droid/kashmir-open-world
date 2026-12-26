import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sky, Stars } from "@react-three/drei";
import * as THREE from "three";
import Terrain from "../map/Terrain.jsx";
import City from "../map/City.jsx";
import Landmarks from "../map/Landmarks.jsx";

const TIMES = {
  Dawn: { sun: [1, 0.12, -0.2], light: "#ffc199", power: 1.3, ambient: 0.55, sky: "#c9b0a8" },
  Morning: { sun: [0.6, 0.55, 0.4], light: "#fff0d5", power: 2.4, ambient: 0.75, sky: "#b3cbd8" },
  Afternoon: { sun: [-0.2, 0.9, 0.3], light: "#fffaf0", power: 2.7, ambient: 0.8, sky: "#a9c8de" },
  Evening: { sun: [-1, 0.1, 0.15], light: "#ff9a55", power: 1.4, ambient: 0.5, sky: "#c99a83" },
  Night: { sun: [0.3, 0.6, -0.4], light: "#9fb6e0", power: 0.5, ambient: 0.28, sky: "#152236" }
};

// Sun light and its shadow box travel with the camera, so shadows stay sharp everywhere.
function Sun({ time, dim, shadows }) {
  const light = useRef();
  const offset = useMemo(() => new THREE.Vector3(...time.sun).normalize().multiplyScalar(160), [time]);
  useFrame(({ camera }) => {
    light.current.position.copy(camera.position).add(offset);
    light.current.target.position.copy(camera.position);
    light.current.target.updateMatrixWorld();
  });
  return <directionalLight ref={light} castShadow={shadows} color={time.light} intensity={time.power * dim}
    shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.4}
    shadow-camera-left={-110} shadow-camera-right={110} shadow-camera-top={110} shadow-camera-bottom={-110}
    shadow-camera-far={400} />;
}

function Precipitation({ snow }) {
  const ref = useRef();
  const positions = useMemo(() => Float32Array.from({ length: 4000 * 3 }, (_, i) =>
    i % 3 === 1 ? Math.random() * 50 : Math.random() * 90 - 45), []);
  useFrame(({ camera }, dt) => {
    const attribute = ref.current.geometry.attributes.position;
    for (let i = 0; i < attribute.count; i++) {
      let y = attribute.getY(i) - dt * (snow ? 4 : 30);
      if (y < 0) y += 50;
      attribute.setY(i, y);
    }
    attribute.needsUpdate = true;
    ref.current.position.set(camera.position.x, camera.position.y - 20, camera.position.z);
  });
  return <points ref={ref} frustumCulled={false}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
    <pointsMaterial color={snow ? "#ffffff" : "#b7cbd8"} size={snow ? 0.28 : 0.11} transparent opacity={0.8} />
  </points>;
}

export default function World({ season, weather, timeOfDay, quality }) {
  const time = TIMES[timeOfDay];
  const night = timeOfDay === "Night";
  const overcast = weather !== "Clear";
  const sky = overcast && !night ? "#a7b1b6" : time.sky;
  const [near, far] = weather === "Fog" ? [15, 220] : overcast ? [90, 900] : [500, 5600];
  return <>
    <color attach="background" args={[sky]} />
    <fog attach="fog" args={[sky, near, far]} />
    {!night && !overcast && <Sky distance={4500} sunPosition={time.sun} turbidity={5} rayleigh={1.6} />}
    {night && !overcast && <Stars radius={2500} depth={200} count={3000} factor={20} />}
    <hemisphereLight args={[sky, "#4d4a35", time.ambient * 1.4]} />
    <Sun time={time} dim={overcast ? 0.45 : 1} shadows={quality !== "Low"} />
    <Terrain season={season} sky={sky} />
    <City season={season} quality={quality} />
    <Landmarks season={season} />
    {(weather === "Rain" || weather === "Snow") && <Precipitation snow={weather === "Snow"} />}
  </>;
}
