import React from "react";

function Building({ position, size=[5,5,5], color="#b99576", roof="#55473d", shop=false }) {
  const [w,h,d]=size;
  return (
    <group position={position}>
      <mesh position={[0,h/2,0]} castShadow receiveShadow>
        <boxGeometry args={[w,h,d]}/>
        <meshStandardMaterial color={color} roughness={0.88}/>
      </mesh>
      <mesh position={[0,h+0.28,0]} castShadow>
        <boxGeometry args={[w+0.35,0.55,d+0.35]}/>
        <meshStandardMaterial color={roof} roughness={0.9}/>
      </mesh>
      {shop && Array.from({length:Math.max(1,Math.floor(w/1.8))},(_,i)=>(
        <group key={i} position={[(i-(Math.floor(w/1.8)-1)/2)*1.8,1.35,d/2+0.025]}>
          <mesh><boxGeometry args={[1.05,1.5,0.08]}/><meshStandardMaterial color="#273b36" roughness={0.4}/></mesh>
          <mesh position={[0,-0.9,0.03]}><boxGeometry args={[1.35,0.16,0.14]}/><meshStandardMaterial color="#c6a36e"/></mesh>
        </group>
      ))}
      <mesh position={[0,h+0.62,0]}><boxGeometry args={[w*0.68,0.12,0.12]}/><meshStandardMaterial color="#d8c59e"/></mesh>
    </group>
  );
}

function ChinarTree({position, autumn=false}) {
  return (
    <group position={position}>
      <mesh position={[0,1.8,0]} castShadow><cylinderGeometry args={[0.28,0.42,3.6,7]}/><meshStandardMaterial color="#594738"/></mesh>
      <mesh position={[0,4.1,0]} castShadow><sphereGeometry args={[2.15,9,7]}/><meshStandardMaterial color={autumn?"#a85f35":"#45664e"} roughness={1}/></mesh>
      <mesh position={[-1.05,3.75,.1]}><sphereGeometry args={[1.25,8,6]}/><meshStandardMaterial color={autumn?"#c17a42":"#587a58"}/></mesh>
      <mesh position={[1.05,3.8,-.1]}><sphereGeometry args={[1.3,8,6]}/><meshStandardMaterial color={autumn?"#a65d36":"#3e6049"}/></mesh>
    </group>
  );
}

function GhantaGhar() {
  return (
    <group position={[0,0,-24]}>
      <mesh position={[0,5.1,0]} castShadow><boxGeometry args={[5.2,10.2,5.2]}/><meshStandardMaterial color="#d8d0bd" roughness={0.85}/></mesh>
      <mesh position={[0,10.7,0]}><boxGeometry args={[5.7,1.1,5.7]}/><meshStandardMaterial color="#b6a68c"/></mesh>
      <mesh position={[0,13.2,0]}><cylinderGeometry args={[1.65,2.25,4.2,4]}/><meshStandardMaterial color="#b9ad96"/></mesh>
      <mesh position={[0,15.55,0]}><coneGeometry args={[1.5,1.8,4]}/><meshStandardMaterial color="#334d43"/></mesh>
      <mesh position={[0,16.7,0]}><cylinderGeometry args={[.12,.12,1.2,8]}/><meshStandardMaterial color="#d6c49c"/></mesh>
      {[-1,1].map((side)=>(
        <group key={side} position={[side*2.64,5.6,0]}>
          <mesh><circleGeometry args={[1.25,32]}/><meshStandardMaterial color="#efe7d3" side={2}/></mesh>
          <mesh position={[0,0,.025]}><ringGeometry args={[1.1,1.2,32]}/><meshBasicMaterial color="#354c42"/></mesh>
          <mesh position={[0,.22,.04]}><boxGeometry args={[.07,.65,.04]}/><meshBasicMaterial color="#263b32"/></mesh>
          <mesh position={[.24,-.08,.05]} rotation={[0,0,-.55]}><boxGeometry args={[.06,.48,.04]}/><meshBasicMaterial color="#263b32"/></mesh>
        </group>
      ))}
      <mesh position={[0,1.3,2.66]}><boxGeometry args={[1.5,2.6,.12]}/><meshStandardMaterial color="#354c42"/></mesh>
      <mesh position={[0,18,0]}><sphereGeometry args={[.22,8,8]}/><meshStandardMaterial color="#d9bd7c" emissive="#8b6b35" emissiveIntensity={.3}/></mesh>
    </group>
  );
}

function Houseboat({position, rotation=0}) {
  return (
    <group position={position} rotation={[0,rotation,0]}>
      <mesh position={[0,.45,0]} castShadow><boxGeometry args={[10,1.1,3.1]}/><meshStandardMaterial color="#553e32"/></mesh>
      <mesh position={[0,1.75,0]} castShadow><boxGeometry args={[7.2,2.1,2.65]}/><meshStandardMaterial color="#9b7858"/></mesh>
      <mesh position={[0,2.95,0]}><boxGeometry args={[7.8,.35,3.1]}/><meshStandardMaterial color="#3f4d3d"/></mesh>
      {[-2.2,0,2.2].map((x)=> <mesh key={x} position={[x,1.9,1.35]}><boxGeometry args={[1.1,1.1,.08]}/><meshStandardMaterial color="#294d54" metalness={.15}/></mesh>)}
      <mesh position={[0,3.45,0]}><boxGeometry args={[.18,.9,.18]}/><meshStandardMaterial color="#6b4937"/></mesh>
    </group>
  );
}

function Shikara({position, rotation=0}) {
  return (
    <group position={position} rotation={[0,rotation,0]}>
      <mesh position={[0,.18,0]}><boxGeometry args={[4.8,.3,.8]}/><meshStandardMaterial color="#9a6747"/></mesh>
      <mesh position={[0,.65,0]}><boxGeometry args={[2.1,.75,.68]}/><meshStandardMaterial color="#d5bd8d"/></mesh>
      <mesh position={[0,1.12,0]}><coneGeometry args={[1.45,.6,4]}/><meshStandardMaterial color="#7c4839"/></mesh>
      <mesh position={[2.5,.6,0]} rotation={[0,0,-.2]}><cylinderGeometry args={[.035,.035,3.8,5]}/><meshStandardMaterial color="#614a36"/></mesh>
    </group>
  );
}

export default function World({season, weather, timeOfDay}) {
  const winter=season==="Winter";
  const autumn=season==="Autumn";
  const night=timeOfDay==="Night" || timeOfDay==="Evening";
  const sky=night?"#283b4a":winter?"#b7c8d0":"#a9c5c2";
  const ground=winter?"#dce3e5":autumn?"#8b7956":"#687b5a";
  return (
    <>
      <color attach="background" args={[sky]}/>
      <fog attach="fog" args={[sky,75,230]}/>
      <ambientLight intensity={night?.42:.8}/>
      <directionalLight castShadow position={[-25,48,25]} intensity={night?.55:2} color={night?"#b9c9e2":"#fff0d5"}/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.22,-38]} receiveShadow>
        <planeGeometry args={[210,250]}/>
        <meshStandardMaterial color={ground} roughness={1}/>
      </mesh>

      {/* Distant Zabarwan-style mountain ridge */}
      {Array.from({length:17},(_,i)=>(
        <mesh key={i} position={[-105+i*13,17+(i%4)*5,-145-(i%3)*5]} castShadow>
          <coneGeometry args={[17+(i%3)*3,42+(i%4)*9,5]}/>
          <meshStandardMaterial color={winter?"#d9e1e4":i%2?"#667d78":"#536d68"} flatShading/>
        </mesh>
      ))}
      {Array.from({length:9},(_,i)=>(
        <mesh key={i} position={[-90+i*22,7,-102]} castShadow>
          <coneGeometry args={[15,18,6]}/><meshStandardMaterial color="#49664f"/>
        </mesh>
      ))}

      {/* Lal Chowk: market blocks and street grid */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.08,-20]}>
        <planeGeometry args={[48,65]}/><meshStandardMaterial color="#4d5048"/>
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.035,-20]}>
        <planeGeometry args={[5,65]}/><meshStandardMaterial color="#b7a98a"/>
      </mesh>
      <GhantaGhar/>
      <Building position={[-10,0,-10]} size={[8,8,7]} color="#a8795d" shop/>
      <Building position={[11,0,-11]} size={[8,7,7]} color="#c1a27c" shop/>
      <Building position={[-10,0,-34]} size={[9,9,8]} color="#b58d6c" shop/>
      <Building position={[11,0,-35]} size={[9,8,8]} color="#9c8067" shop/>
      <Building position={[-20,0,-23]} size={[6,6,9]} color="#b99c7c" shop/>
      <Building position={[21,0,-23]} size={[6,7,9]} color="#a88b6c" shop/>
      <Building position={[-8,0,7]} size={[7,5,5]} color="#bda486" shop/>
      <Building position={[10,0,8]} size={[7,6,5]} color="#9b806b" shop/>
      <Building position={[-25,0,2]} size={[7,7,8]} color="#c1a17c"/>
      <Building position={[25,0,2]} size={[7,6,8]} color="#a88668"/>
      {[-27,-17,17,27].map((x,i)=><ChinarTree key={x} position={[x,0,-43+(i%2)*8]} autumn={autumn}/>)}

      {/* Road and Boulevard leading east from the market */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[17,-.03,-39]}>
        <planeGeometry args={[18,90]}/><meshStandardMaterial color="#77786c"/>
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[57,-.12,-42]}>
        <planeGeometry args={[56,94]}/><meshStandardMaterial color="#3d7580" roughness={.18} metalness={.12}/>
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[24,.015,-39]}>
        <planeGeometry args={[1.1,90]}/><meshStandardMaterial color="#d5c39a"/>
      </mesh>
      <Building position={[23,0,-8]} size={[5,5,6]} color="#b89b7c"/>
      <Building position={[23,0,-58]} size={[6,6,7]} color="#a98b6d"/>
      <ChinarTree position={[16,0,-17]} autumn={autumn}/>
      <ChinarTree position={[16,0,-49]} autumn={autumn}/>
      <ChinarTree position={[29,0,-12]} autumn={autumn}/>

      {/* Dal Lake shoreline, ghats and houseboats */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[57,-.02,-42]}>
        <planeGeometry args={[57,100]}/>
        <meshStandardMaterial color="#477f91" roughness={.2} metalness={.12}/>
      </mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[25,.02,-42]}>
        <planeGeometry args={[5,100]}/><meshStandardMaterial color="#c3b28e"/>
      </mesh>
      {[-8,-27,-48,-67].map((z,i)=><Houseboat key={z} position={[56+(i%2)*7,.1,z]} rotation={i%2 ? .08 : -.06}/>)}
      <Shikara position={[48,.16,-28]} rotation={.18}/>
      <Shikara position={[68,.12,-51]} rotation={-.3}/>
      <Shikara position={[63,.12,-9]} rotation={.4}/>
      {[-18,-38,-59].map((z)=><group key={z} position={[18,0,z]}><mesh position={[0,.12,0]}><boxGeometry args={[7,.3,3]}/><meshStandardMaterial color="#b9a57d"/></mesh><mesh position={[0,.4,1.25]}><boxGeometry args={[7,.25,.18]}/><meshStandardMaterial color="#e1d2af"/></mesh></group>)}
      {Array.from({length:10},(_,i)=><ChinarTree key={i} position={[-45+(i%5)*13,0,-65-Math.floor(i/5)*13]} autumn={autumn}/>)}
    </>
  );
}
