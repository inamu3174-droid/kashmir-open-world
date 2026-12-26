import React,{Suspense} from "react";
import {Canvas} from "@react-three/fiber";
import {KeyboardControls,Loader} from "@react-three/drei";
import {Physics,RigidBody} from "@react-three/rapier";
import World from "./world/World.jsx";import Player from "./player/Player.jsx";import {useGameStore} from "../store/gameStore";
const map=[{name:"forward",keys:["KeyW","ArrowUp"]},{name:"backward",keys:["KeyS","ArrowDown"]},{name:"left",keys:["KeyA","ArrowLeft"]},{name:"right",keys:["KeyD","ArrowRight"]},{name:"run",keys:["Shift"]}];
function Floor(){return <RigidBody type="fixed" colliders="cuboid"><mesh position={[0,-.55,0]}><boxGeometry args={[240,1,240]}/><meshBasicMaterial transparent opacity={0}/></mesh></RigidBody>}
export default function GameScene(props){const season=useGameStore(s=>s.season),weather=useGameStore(s=>s.weather),timeOfDay=useGameStore(s=>s.timeOfDay),quality=useGameStore(s=>s.quality);return <KeyboardControls map={map}><Canvas shadows={quality!=="Low"} dpr={quality==="Low"?.8:quality==="Medium"?1:[1,1.5]} camera={{position:[0,5,15],fov:62}}><Suspense fallback={null}><Physics><World season={season} weather={weather} timeOfDay={timeOfDay}/><Floor/><Player {...props}/></Physics></Suspense></Canvas><Loader/></KeyboardControls>}
