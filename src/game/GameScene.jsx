import React, { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls, Loader } from "@react-three/drei";
import World from "./world/World.jsx";
import Player from "./player/Player.jsx";
import { useGameStore } from "../store/gameStore";
import Pipeline from "../gfx/Pipeline.jsx";
import { CaptureDriver } from "../gfx/capture";
import { CAPTURE } from "../gfx/level";

const map = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },
  { name: "run", keys: ["Shift"] }
];

export default function GameScene(props) {
  const season = useGameStore((s) => s.season), region = useGameStore((s) => s.region);
  const night = useGameStore((s) => s.minutes < 420 || s.minutes >= 1110), quality = useGameStore((s) => s.quality);
  const liftRef = useRef(null);
  return <KeyboardControls map={map}>
    <Canvas shadows={quality !== "Low"} dpr={quality === "Low" ? 0.8 : quality === "Medium" ? 1 : [1, 1.5]}
      camera={{ position: [0, 5, 22], fov: 62, near: 0.5, far: 9000 }}
      frameloop={CAPTURE ? "never" : "always"} gl={{ preserveDrawingBuffer: CAPTURE }}>
      <Suspense fallback={null}>
        <World region={region} season={season} night={night} quality={quality} liftRef={liftRef} />
        <Player {...props} liftRef={liftRef} />
        <Pipeline />
        <CaptureDriver />
      </Suspense>
    </Canvas>
    <Loader />
  </KeyboardControls>;
}
