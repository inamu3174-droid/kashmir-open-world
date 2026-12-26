import React, { useMemo } from "react";
import { LANDMARKS, heightAt, inLake, random, toWorld } from "./srinagar";

function Material({color, roughness=.86, metalness=0}) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={metalness}/>;
}

function GhantaGhar() {
  const brick="#8f4936", dark="#49352e", trim="#d0b18a";
  return <group position={[0,0,-24]}>
    {/* circular stone plinth and stepped base */}
    <mesh position={[0,.12,0]} receiveShadow><cylinderGeometry args={[5.1,5.35,.24,48]}/><Material color="#b9b3a3"/></mesh>
    <mesh position={[0,.34,0]}><cylinderGeometry args={[4.55,4.8,.22,48]}/><Material color="#d1c7b2"/></mesh>
    <mesh position={[0,1.9,0]} castShadow receiveShadow><boxGeometry args={[4.35,3.25,4.35]}/><Material color={brick}/></mesh>
    {[-1,1].map(s=><mesh key={s} position={[s*2.2,1.9,0]}><boxGeometry args={[.18,3.25,4.5]}/><Material color={trim}/></mesh>)}
    <mesh position={[0,3.56,0]}><boxGeometry args={[4.8,.28,4.8]}/><Material color={dark}/></mesh>
    {/* tall brick shaft */}
    <mesh position={[0,7.35,0]} castShadow><boxGeometry args={[3.7,7.35,3.7]}/><Material color={brick}/></mesh>
    {[-1,1].map(s=><mesh key={s} position={[s*1.88,7.35,0]}><boxGeometry args={[.16,7.45,3.82]}/><Material color={trim}/></mesh>)}
    {[4.15,10.65].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[4.05,.22,4.05]}/><Material color={dark}/></mesh>)}
    {/* recessed arched entry */}
    <mesh position={[0,1.35,2.19]}><boxGeometry args={[1.25,2.2,.12]}/><Material color="#3c302b"/></mesh>
    <mesh position={[0,2.52,2.28]}><torusGeometry args={[.62,.12,8,24,Math.PI]}/><Material color={trim}/></mesh>
    {/* four clock faces with deep frames */}
    {[[0,0,1],[0,Math.PI,1],[0,Math.PI/2,1],[0,-Math.PI/2,1]].map((v,i)=><group key={i} position={[Math.sin(i*Math.PI/2)*1.92,8.15,Math.cos(i*Math.PI/2)*1.92]} rotation={[0,i*Math.PI/2,0]}>
      <mesh><boxGeometry args={[2.05,2.05,.22]}/><Material color={dark}/></mesh>
      <mesh position={[0,0,.13]}><circleGeometry args={[.88,48]}/><meshStandardMaterial color="#e8dfc8"/></mesh>
      <mesh position={[0,0,.18]}><ringGeometry args={[.91,.99,48]}/><meshStandardMaterial color={trim}/></mesh>
      {Array.from({length:12},(_,n)=><mesh key={n} position={[Math.sin(n*Math.PI/6)*.72,Math.cos(n*Math.PI/6)*.72,.2]}><boxGeometry args={[.055,.13,.025]}/><meshBasicMaterial color="#292b29"/></mesh>)}
      <mesh position={[0,.12,.22]}><boxGeometry args={[.055,.52,.035]}/><meshBasicMaterial color="#292b29"/></mesh>
      <mesh position={[.18,-.08,.23]} rotation={[0,0,-.62]}><boxGeometry args={[.05,.42,.035]}/><meshBasicMaterial color="#292b29"/></mesh>
      <mesh position={[0,0,.25]}><circleGeometry args={[.07,16]}/><meshBasicMaterial color="#9c6542"/></mesh>
    </group>)}
    {/* projecting cornice and Kashmiri pagoda roof */}
    <mesh position={[0,10.95,0]}><boxGeometry args={[4.8,.3,4.8]}/><Material color={trim}/></mesh>
    <mesh position={[0,11.25,0]}><boxGeometry args={[4.35,.28,4.35]}/><Material color={dark}/></mesh>
    <mesh position={[0,12.15,0]}><cylinderGeometry args={[2.25,2.45,1.45,4]}/><Material color={brick}/></mesh>
    <mesh position={[0,13.05,0]}><boxGeometry args={[4.9,.24,4.9]}/><Material color={dark}/></mesh>
    <mesh position={[0,13.62,0]}><coneGeometry args={[2.55,1.15,4]}/><Material color="#5a4638"/></mesh>
    <mesh position={[0,14.45,0]}><coneGeometry args={[1.65,1.2,4]}/><Material color="#8e4936"/></mesh>
    <mesh position={[0,15.22,0]}><coneGeometry args={[.85,1.05,4]}/><Material color="#493c32"/></mesh>
    <mesh position={[0,16.05,0]}><cylinderGeometry args={[.045,.08,1.1,8]}/><Material color="#d4b77e" metalness={.55}/></mesh>
    <mesh position={[0,16.7,0]}><sphereGeometry args={[.18,12,10]}/><meshStandardMaterial color="#d8bd83" metalness={.45}/></mesh>
    <mesh position={[0,17.25,0]} rotation={[0,0,Math.PI/2]}><boxGeometry args={[1.2,.025,.025]}/><meshBasicMaterial color="#d7d1c4"/></mesh>
  </group>;
}
function Houseboat({position, rotation=0}) {
  return <group position={position} rotation={[0,rotation,0]}>
    <mesh position={[0,.42,0]} castShadow><boxGeometry args={[11,1,3.8]}/><Material color="#51392f"/></mesh>
    <mesh position={[0,1.65,0]} castShadow><boxGeometry args={[8.2,2.2,3.25]}/><Material color="#a17b58"/></mesh>
    <mesh position={[0,2.85,0]}><boxGeometry args={[8.8,.28,3.65]}/><Material color="#3d5140"/></mesh>
    {[-2.8,-.95,.95,2.8].map(x=><group key={x} position={[x,1.85,1.65]}><mesh><boxGeometry args={[1.25,1.15,.08]}/><Material color="#294c56" roughness={.3}/></mesh><mesh position={[0,.62,.02]}><boxGeometry args={[1.4,.12,.2]}/><Material color="#d0ad79"/></mesh></group>)}
    <mesh position={[0,3.15,0]}><boxGeometry args={[4.8,.35,3.3]}/><Material color="#77543c"/></mesh>
    <mesh position={[0,3.55,0]}><coneGeometry args={[2.7,.85,4]}/><Material color="#435641"/></mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*5.2,.95,0]}><cylinderGeometry args={[.08,.08,.9,8]}/><Material color="#d1b17e"/></mesh>)}
  </group>;
}

function Shikara({position, rotation=0}) {
  return <group position={position} rotation={[0,rotation,0]}>
    <mesh position={[0,.18,0]}><boxGeometry args={[5.8,.28,.78]}/><Material color="#9a6747"/></mesh>
    <mesh position={[0,.62,0]}><boxGeometry args={[2.15,.65,.7]}/><Material color="#d5bd8d"/></mesh>
    <mesh position={[0,1.05,0]}><coneGeometry args={[1.3,.55,4]}/><Material color="#7c4839"/></mesh>
    <mesh position={[2.5,.55,0]} rotation={[0,0,-.2]}><cylinderGeometry args={[.035,.035,3.8,6]}/><Material color="#614a36"/></mesh>
  </group>;
}

function Box({ p, s, c, r = 0 }) {
  return <mesh position={p} rotation={[0, r, 0]} castShadow receiveShadow><boxGeometry args={s} /><Material color={c} /></mesh>;
}
// Four-sided pyramid roof, aligned with square walls.
function Pyramid({ p, width, height, c }) {
  return <mesh position={p} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[width * 0.707, height, 4]} /><Material color={c} roughness={0.6} /></mesh>;
}
function Spire({ p, h = 4 }) {
  return <group position={p}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.08, 0.3, h, 8]} /><Material color="#d8b867" metalness={0.7} roughness={0.3} /></mesh>
    <mesh position={[0, h, 0]}><sphereGeometry args={[0.35, 12, 10]} /><Material color="#d8b867" metalness={0.7} roughness={0.3} /></mesh>
  </group>;
}
function Khanqah() {
  const wood = "#7a5034", trim = "#c99d65", roof = "#4d6a55";
  return <group>
    <Box p={[0, 0.6, 0]} s={[24, 1.2, 24]} c="#8d8272" />
    <Box p={[0, 6, 0]} s={[18, 10, 18]} c={wood} />
    {[-7, -3.5, 0, 3.5, 7].map((x) => <React.Fragment key={x}>
      <Box p={[x, 4.5, 9.2]} s={[2.2, 4.5, 0.4]} c="#2f4446" />
      <Box p={[x, 9, 9.2]} s={[2.2, 2, 0.4]} c={trim} />
    </React.Fragment>)}
    <Pyramid p={[0, 13, 0]} width={24} height={4} c={roof} />
    <Box p={[0, 15, 0]} s={[9, 3, 9]} c={wood} />
    <Pyramid p={[0, 18.5, 0]} width={14} height={4} c={roof} />
    <Box p={[0, 21, 0]} s={[3.5, 3, 3.5]} c={trim} />
    <Pyramid p={[0, 27, 0]} width={5} height={9} c={roof} />
    <Spire p={[0, 31, 0]} />
  </group>;
}
function Jamia() {
  const brick = "#a4634a", roof = "#4f5f52";
  return <group>
    {[[0, -22, 52, 8], [0, 22, 52, 8], [-22, 0, 8, 36], [22, 0, 8, 36]].map(([x, z, w, d], i) =>
      <Box key={i} p={[x, 4, z]} s={[w, 8, d]} c={brick} />)}
    {[[0, -22], [0, 22], [-22, 0], [22, 0]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      <Box p={[0, 8, 0]} s={[11, 16, 11]} c={brick} />
      <Box p={[0, 7, 0]} s={[z ? 4 : 11.3, 9, z ? 11.3 : 4]} c="#3a2b23" />
      <Pyramid p={[0, 18, 0]} width={14} height={4} c={roof} />
      <Box p={[0, 20.5, 0]} s={[5, 2.5, 5]} c="#7a5034" />
      <Pyramid p={[0, 25, 0]} width={6.5} height={7} c={roof} />
      <Spire p={[0, 28, 0]} h={3} />
    </group>)}
    <Box p={[0, 0.2, 0]} s={[12, 0.4, 12]} c="#c8bda8" />
  </group>;
}
function Hazratbal() {
  return <group>
    <Box p={[0, 0.5, 0]} s={[40, 1, 32]} c="#d9d5ca" />
    <Box p={[0, 6, -2]} s={[30, 11, 20]} c="#eceae2" />
    {[-11, -5.5, 0, 5.5, 11].map((x) => <Box key={x} p={[x, 4.6, 8.3]} s={[3, 7, 0.5]} c="#47636b" />)}
    <Box p={[0, 12, -2]} s={[32, 1, 22]} c="#cfcabd" />
    <mesh position={[0, 14, -2]} castShadow><cylinderGeometry args={[7, 7, 3, 32]} /><Material color="#eceae2" /></mesh>
    <mesh position={[0, 15.5, -2]} scale={[1, 1.15, 1]} castShadow><sphereGeometry args={[7, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><Material color="#f5f4ef" roughness={0.35} /></mesh>
    <Spire p={[0, 23.3, -2]} />
    <mesh position={[18, 17, 8]} castShadow><cylinderGeometry args={[1.1, 1.5, 34, 12]} /><Material color="#eceae2" /></mesh>
    <mesh position={[18, 27, 8]}><cylinderGeometry args={[2.1, 2.1, 0.7, 12]} /><Material color="#cfcabd" /></mesh>
    <mesh position={[18, 36, 8]}><coneGeometry args={[1.6, 4, 12]} /><Material color="#8f9a96" /></mesh>
  </group>;
}
function Temple() {
  const stone = "#8f8a7d";
  return <group>
    <mesh position={[0, 1.5, 0]} castShadow><cylinderGeometry args={[9, 10, 3, 8]} /><Material color={stone} /></mesh>
    <Box p={[0, 7, 0]} s={[9, 8, 9]} c={stone} />
    <Box p={[0, 5.5, 4.6]} s={[2.5, 5, 0.3]} c="#342a24" />
    <Pyramid p={[0, 13, 0]} width={11} height={4} c="#77736a" />
    <mesh position={[0, 16.5, 0]}><coneGeometry args={[3.5, 5, 8]} /><Material color={stone} /></mesh>
    <Spire p={[0, 18.5, 0]} h={2} />
  </group>;
}
function Fort() {
  const stone = "#8c7960";
  return <group>
    {[[0, -17, 40, 3], [0, 17, 40, 3], [-20, 0, 3, 34], [20, 0, 3, 34]].map(([x, z, w, d], i) =>
      <Box key={i} p={[x, 3, z]} s={[w, 9, d]} c={stone} />)}
    {[[-20, -17], [20, -17], [-20, 17], [20, 17]].map(([x, z], i) =>
      <mesh key={i} position={[x, 4, z]} castShadow><cylinderGeometry args={[4, 4.6, 12, 14]} /><Material color={stone} /></mesh>)}
    <Box p={[0, 5, 0]} s={[14, 10, 12]} c="#a08b6d" />
  </group>;
}
function Church() {
  return <group>
    <Box p={[0, 4, 0]} s={[10, 8, 18]} c="#9a7056" />
    {[-1, 1].map((s) => <mesh key={s} position={[s * 2.9, 9.6, 0]} rotation={[0, 0, -s * 0.62]} castShadow><boxGeometry args={[7.2, 0.4, 19]} /><Material color="#7d382f" /></mesh>)}
    <Box p={[0, 8, 10]} s={[5, 16, 5]} c="#9a7056" />
    <Pyramid p={[0, 19, 10]} width={6.5} height={6} c="#7d382f" />
    <Box p={[0, 24, 10]} s={[0.3, 3.5, 0.3]} c="#e8ddc2" />
    <Box p={[0, 24.5, 10]} s={[1.8, 0.3, 0.3]} c="#e8ddc2" />
  </group>;
}
function College() {
  return <group>
    <Box p={[0, 5, 0]} s={[34, 10, 11]} c="#b4553f" />
    {Array.from({ length: 9 }, (_, i) => <React.Fragment key={i}>
      <Box p={[-14 + i * 3.5, 3, 5.6]} s={[1.8, 3, 0.3]} c="#2c424a" />
      <Box p={[-14 + i * 3.5, 7.4, 5.6]} s={[1.8, 2.6, 0.3]} c="#2c424a" />
    </React.Fragment>)}
    <Box p={[0, 10.4, 0]} s={[36, 0.8, 12]} c="#e3d6bd" />
    <Box p={[0, 8, 2]} s={[8, 16, 10]} c="#b4553f" />
    <Pyramid p={[0, 18.5, 2]} width={11} height={5} c="#56695c" />
  </group>;
}
function Market() {
  return <group>{[-1, 1].map((side) => Array.from({ length: 5 }, (_, i) => <group key={`${side}${i}`} position={[-18 + i * 9, 0, side * 10]}>
    <Box p={[0, 4, 0]} s={[8, 8, 6]} c={i % 2 ? "#c9b08c" : "#a9674e"} />
    <Box p={[0, 1.6, -side * 3.1]} s={[7, 3, 0.2]} c="#23383b" />
    <Box p={[0, 3.6, -side * 3.6]} s={[7.6, 0.3, 1.4]} c={i % 2 ? "#426052" : "#8d4935"} />
    <Box p={[0, 8.3, 0]} s={[8.6, 0.6, 6.6]} c="#55473d" />
  </group>))}</group>;
}
// Indira Gandhi Tulip Garden: flower beds bloom only in spring.
function Tulips({ season }) {
  const colors = ["#c8283c", "#e9b91f", "#d9528f", "#7b3f9e", "#f1ede4"];
  return <group>{Array.from({ length: 14 }, (_, i) => <Box key={i} p={[0, 0.25, -39 + i * 6]} s={[60, 0.5, 3.5]}
    c={season === "Spring" ? colors[i % 5] : season === "Winter" ? "#e3e8ea" : "#557344"} />)}</group>;
}

const MODELS = { ghantaGhar: GhantaGhar, khanqah: Khanqah, jamia: Jamia, hazratbal: Hazratbal, temple: Temple, fort: Fort, market: Market, college: College, church: Church, tulips: Tulips };

export default function Landmarks({ season }) {
  const boats = useMemo(() => {
    const rand = random(31), list = [];
    const [minX, maxZ] = toWorld(34.083, 74.834), [maxX, minZ] = toWorld(34.096, 74.878);
    while (list.length < 30) {
      const x = minX + rand() * (maxX - minX), z = minZ + rand() * (maxZ - minZ);
      if (inLake(x, z) && inLake(x, z + 14) && inLake(x + 8, z) && inLake(x - 8, z)) list.push({ x, z, turn: rand() * 0.3 });
    }
    return list;
  }, []);
  return <group>
    {LANDMARKS.map(({ name, type, at }) => {
      const Model = MODELS[type];
      // The clock tower model is placed at z -24 internally.
      const shift = type === "ghantaGhar" ? 24 : 0;
      return <group key={name} position={[at[0], heightAt(at[0], at[1]), at[1] + shift]}><Model season={season} /></group>;
    })}
    {boats.map((b, i) => i % 3 === 0
      ? <Shikara key={i} position={[b.x, 0.1, b.z]} rotation={b.turn * 9} />
      : <Houseboat key={i} position={[b.x, 0.15, b.z]} rotation={b.turn} />)}
  </group>;
}
