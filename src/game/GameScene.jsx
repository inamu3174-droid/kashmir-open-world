import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls, Loader } from "@react-three/drei";
import World from "./world/World.jsx";
import Player from "./player/Player.jsx";
import { useGameStore, timeOfDay } from "../store/gameStore";

const map = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },
  { name: "run", keys: ["Shift"] }
];

export default function GameScene(props) {
  const season = useGameStore((s) => s.season), weather = useGameStore((s) => s.weather);
  const phase = useGameStore((s) => timeOfDay(s.minutes)), quality = useGameStore((s) => s.quality);
  return <KeyboardControls map={map}>
    <Canvas shadows={quality !== "Low"} dpr={quality === "Low" ? 0.8 : quality === "Medium" ? 1 : [1, 1.5]}
      camera={{ position: [0, 5, 22], fov: 62, near: 0.5, far: 9000 }}>
      <Suspense fallback={null}>
        <World season={season} weather={weather} timeOfDay={phase} quality={quality} />
        <Player {...props} />
      </Suspense>
    </Canvas>
    <Loader />
  </KeyboardControls>;
}
