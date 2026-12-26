import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";

function Material({color, roughness=.86, metalness=0}) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={metalness}/>;
}

function Window({position, width=1, height=1.25, color="#243d42"}) {
  return <group position={position}>
    <mesh><boxGeometry args={[width+.18,height+.18,.12]}/><Material color="#594b3d"/></mesh>
    <mesh position={[0,0,.075]}><boxGeometry args={[width,height,.08]}/><Material color={color} roughness={.3}/></mesh>
    <mesh position={[0,0,.13]}><boxGeometry args={[.07,height,.04]}/><Material color="#d2b98c"/></mesh>
    <mesh position={[0,0,.14]}><boxGeometry args={[width,.06,.04]}/><Material color="#d2b98c"/></mesh>
    <mesh position={[0,-height/2-.14,.18]}><boxGeometry args={[width+.34,.12,.38]}/><Material color="#9a7958"/></mesh>
  </group>;
}

function Building({position, size=[7,8,7], color="#b99576", roof="#55473d", shop=false, seed=0, style="heritage"}) {
  const [w,h,d]=size;
  const floors=Math.max(2,Math.floor(h/2.7));
  const count=Math.max(2,Math.floor(w/1.9));
  return <group position={position}>
    <mesh position={[0,h/2,0]} castShadow receiveShadow><boxGeometry args={[w,h,d]}/><Material color={color}/></mesh>
    <mesh position={[0,.24,d/2+.04]}><boxGeometry args={[w+.16,.42,.16]}/><Material color="#594638"/></mesh>
    {Array.from({length:floors},(_,floor)=>Array.from({length:count},(_,i)=>{
      const x=(i-(count-1)/2)*(w/count);
      const y=1.55+floor*2.45;
      return <group key={`${floor}-${i}`}>
        <Window position={[x,y,d/2+.09]} width={Math.min(1.05,w/count*.68)} height={floor===0&&shop?1.45:1.12} color={seed%3===0?"#31515a":"#293f45"}/>
        {style==="heritage"&&floor>0&&<mesh position={[x,y+.7,d/2+.22]}><boxGeometry args={[Math.min(1.45,w/count*.88),.12,.46]}/><Material color="#b99b72"/></mesh>}
      </group>;
    }))}
    {Array.from({length:floors-1},(_,i)=><mesh key={i} position={[0,2.75+i*2.45,d/2+.18]}><boxGeometry args={[w+.28,.16,.42]}/><Material color="#8c7259"/></mesh>)}
    {shop&&<group position={[0,.95,d/2+.2]}>
      <mesh><boxGeometry args={[w*.82,1.8,.18]}/><Material color="#243d3a" roughness={.45}/></mesh>
      <mesh position={[0,1.02,.04]}><boxGeometry args={[w*.9,.22,.32]}/><Material color="#b68c58"/></mesh>
      <mesh position={[0,-1.02,.08]}><boxGeometry args={[w*.88,.16,.34]}/><Material color="#d0b17c"/></mesh>
    </group>}
    <mesh position={[0,h+.22,0]} castShadow><boxGeometry args={[w+.38,.44,d+.38]}/><Material color={roof}/></mesh>
    <mesh position={[0,h+.62,0]}><boxGeometry args={[w*.82,.28,d*.82]}/><Material color={style==="heritage"?"#76604c":"#66574a"}/></mesh>
    {style==="heritage"&&[-1,1].map(side=><mesh key={side} position={[side*(w/2-.45),h+.82,0]}><boxGeometry args={[.18,.55,d*.72]}/><Material color="#d0b58b"/></mesh>)}
    <mesh position={[0,.12,0]}><boxGeometry args={[w+.3,.24,d+.3]}/><Material color="#756653"/></mesh>
  </group>;
}

function ChinarTree({position, autumn=false}) {
  return <group position={position}>
    <mesh position={[0,1.9,0]} castShadow><cylinderGeometry args={[.25,.42,3.8,9]}/><Material color="#594738"/></mesh>
    {[[0,4.25,0,2.1],[-1.05,3.9,.15,1.35],[1.05,3.9,-.1,1.4],[0,5.15,.1,1.25]].map((v,i)=><mesh key={i} position={v.slice(0,3)} castShadow><sphereGeometry args={[v[3],12,9]}/><Material color={autumn?(i%2?"#b56b39":"#9a5635"):(i%2?"#527454":"#3d6249")}/></mesh>)}
  </group>;
}

function GhantaGhar() {
  return <group position={[0,0,-24]}>
    <mesh position={[0,5.1,0]} castShadow><boxGeometry args={[5.2,10.2,5.2]}/><Material color="#d8d0bd"/></mesh>
    <mesh position={[0,10.7,0]}><boxGeometry args={[5.7,1.1,5.7]}/><Material color="#b6a68c"/></mesh>
    <mesh position={[0,13.2,0]}><cylinderGeometry args={[1.65,2.25,4.2,4]}/><Material color="#b9ad96"/></mesh>
    <mesh position={[0,15.55,0]}><coneGeometry args={[1.5,1.8,4]}/><Material color="#334d43"/></mesh>
    {[-1,1].map(side=><group key={side} position={[side*2.64,5.6,0]}>
      <mesh><circleGeometry args={[1.25,32]}/><meshStandardMaterial color="#efe7d3" side={2}/></mesh>
      <mesh position={[0,0,.025]}><ringGeometry args={[1.1,1.2,32]}/><meshBasicMaterial color="#354c42"/></mesh>
      <mesh position={[0,.22,.04]}><boxGeometry args={[.07,.65,.04]}/><meshBasicMaterial color="#263b32"/></mesh>
      <mesh position={[.24,-.08,.05]} rotation={[0,0,-.55]}><boxGeometry args={[.06,.48,.04]}/><meshBasicMaterial color="#263b32"/></mesh>
    </group>)}
    <mesh position={[0,1.3,2.66]}><boxGeometry args={[1.5,2.6,.12]}/><Material color="#354c42"/></mesh>
    <mesh position={[0,18,0]}><sphereGeometry args={[.22,10,10]}/><meshStandardMaterial color="#d9bd7c" emissive="#8b6b35" emissiveIntensity={.35}/></mesh>
  </group>;
}

function Road({position, size, vertical=false, color="#343a3a", markings=true}) {
  const [w,l]=size;
  return <group position={position} rotation={[-Math.PI/2,0,0]}>
    <mesh receiveShadow><planeGeometry args={[w,l]}/><meshStandardMaterial color={color} roughness={.96}/></mesh>
    {markings&&Array.from({length:Math.floor(l/7)},(_,i)=><mesh key={i} position={[0,-l/2+3.5+i*7,.012]}><planeGeometry args={[.16,3.2]}/><meshBasicMaterial color="#e4d6ad"/></mesh>)}
    <mesh position={[-w/2+.65,0,.018]}><planeGeometry args={[.12,l]}/><meshBasicMaterial color="#c9b98e"/></mesh>
    <mesh position={[w/2-.65,0,.018]}><planeGeometry args={[.12,l]}/><meshBasicMaterial color="#c9b98e"/></mesh>
  </group>;
}

function Water() {
  const ref=useRef();
  useFrame(({clock})=>{if(ref.current)ref.current.material.uniforms.uTime.value=clock.elapsedTime;});
  return <mesh ref={ref} rotation={[-Math.PI/2,0,0]} position={[58,-.035,-43]}>
    <planeGeometry args={[72,112,100,100]}/>
    <shaderMaterial transparent uniforms={{uTime:{value:0}}} vertexShader={`uniform float uTime; varying vec2 vUv; varying float vWave; void main(){vUv=uv; vec3 p=position; float a=sin(p.x*.22+uTime*1.2)*.055+cos(p.y*.19-uTime*.8)*.045; p.z+=a; vWave=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`} fragmentShader={`uniform float uTime; varying vec2 vUv; varying float vWave; void main(){float ripple=sin(vUv.x*95.0+uTime*1.5)*.035+sin(vUv.y*72.0-uTime)*.025; vec3 deep=vec3(.075,.27,.32); vec3 light=vec3(.30,.52,.53); float sheen=clamp(.42+ripple+vWave*2.0,0.0,1.0); gl_FragColor=vec4(mix(deep,light,sheen),.94);}`}/>
  </mesh>;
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
    <mesh position={[0,.18,0]}><capsuleGeometry args={[.35,4.1,4,8]}/><Material color="#9a6747"/></mesh>
    <mesh position={[0,.62,0]}><boxGeometry args={[2.15,.65,.7]}/><Material color="#d5bd8d"/></mesh>
    <mesh position={[0,1.05,0]}><coneGeometry args={[1.3,.55,4]}/><Material color="#7c4839"/></mesh>
    <mesh position={[2.5,.55,0]} rotation={[0,0,-.2]}><cylinderGeometry args={[.035,.035,3.8,6]}/><Material color="#614a36"/></mesh>
  </group>;
}

export default function World({season, weather, timeOfDay}) {
  const winter=season==="Winter", autumn=season==="Autumn";
  const night=timeOfDay==="Night"||timeOfDay==="Evening";
  const sky=night?"#283b4a":winter?"#b7c8d0":"#a9c5c2";
  const ground=winter?"#dce3e5":autumn?"#8b7956":"#687b5a";
  return <>
    <color attach="background" args={[sky]}/><fog attach="fog" args={[sky,95,260]}/>
    <ambientLight intensity={night?.48:.82}/>
    <directionalLight castShadow position={[-25,48,25]} intensity={night?.62:2} color={night?"#b9c9e2":"#fff0d5"} shadow-mapSize-width={2048} shadow-mapSize-height={2048}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.25,-38]} receiveShadow><planeGeometry args={[240,260]}/><Material color={ground}/></mesh>
    {Array.from({length:19},(_,i)=><mesh key={i} position={[-120+i*13,17+(i%4)*5,-155-(i%3)*6]} castShadow><coneGeometry args={[18+(i%3)*3,43+(i%4)*9,6]}/><Material color={winter?"#d9e1e4":i%2?"#667d78":"#536d68"}/></mesh>)}
    {/* Lal Chowk roads, pavements and heritage market */}
    <Road position={[0,-.09,-20]} size={[52,72]} color="#363b3a"/>
    <Road position={[0,-.045,-20]} size={[7,72]} color="#77776b" markings={false}/>
    <Road position={[-17,-.08,-20]} size={[10,72]} vertical color="#4b504b"/>
    <Road position={[17,-.08,-20]} size={[10,72]} vertical color="#4b504b"/>
    <GhantaGhar/>
    <Building position={[-11,0,-9]} size={[8,9,7]} color="#b17f60" shop seed={0}/>
    <Building position={[11,0,-10]} size={[8,8,7]} color="#c1a27c" shop seed={1}/>
    <Building position={[-11,0,-35]} size={[9,10,8]} color="#b58d6c" shop seed={2}/>
    <Building position={[11,0,-35]} size={[9,9,8]} color="#9c8067" shop seed={3}/>
    <Building position={[-23,0,-22]} size={[7,7,9]} color="#b99c7c" shop seed={4}/>
    <Building position={[23,0,-22]} size={[7,8,9]} color="#a88b6c" shop seed={5}/>
    <Building position={[-9,0,8]} size={[8,6,6]} color="#bda486" shop seed={6}/>
    <Building position={[10,0,8]} size={[8,7,6]} color="#9b806b" shop seed={7}/>
    {[-29,-20,20,29].map((x,i)=><ChinarTree key={x} position={[x,0,-45+(i%2)*9]} autumn={autumn}/>)}
    {/* Boulevard: connected asphalt, curb stones and promenade */}
    <Road position={[17,-.06,-42]} size={[20,104]} vertical color="#444a48"/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[28,-.01,-42]}><planeGeometry args={[3,104]}/><Material color="#c4b38d"/></mesh>
    {Array.from({length:18},(_,i)=><mesh key={i} position={[7,-.015,-91+i*5.7]}><boxGeometry args={[.5,.18,4.8]}/><Material color="#c9c0a8"/></mesh>)}
    <Building position={[33,0,-10]} size={[7,7,8]} color="#b89b7c" seed={8}/>
    <Building position={[34,0,-72]} size={[8,8,8]} color="#a98b6d" seed={9}/>
    <ChinarTree position={[12,0,-17]} autumn={autumn}/><ChinarTree position={[12,0,-54]} autumn={autumn}/>
    {/* Dal Lake with animated water, stepped ghats, piers and boats */}
    <Water/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[25,.01,-43]}><planeGeometry args={[7,112]}/><Material color="#c3b28e"/></mesh>
    {Array.from({length:16},(_,i)=><mesh key={i} position={[29,.08,-94+i*6.5]}><boxGeometry args={[5,.22,5.5]}/><Material color={i%2?"#b7a27b":"#d0bd98"}/></mesh>)}
    {[-9,-30,-52,-75].map((z,i)=><Houseboat key={z} position={[57+(i%2)*9,.08,z]} rotation={i%2?.08:-.06}/>)}
    <Shikara position={[47,.18,-28]} rotation={.18}/><Shikara position={[72,.14,-51]} rotation={-.3}/><Shikara position={[64,.14,-9]} rotation={.4}/>
    {Array.from({length:12},(_,i)=><ChinarTree key={i} position={[-48+(i%6)*13,0,-66-Math.floor(i/6)*16]} autumn={autumn}/>)}
    {/* Stone embankment and distant lakeside structures */}
    <mesh position={[28,.3,-43]}><boxGeometry args={[.7,.65,112]}/><Material color="#8b816d"/></mesh>
    <mesh position={[89,.1,-43]}><boxGeometry args={[1,.3,112]}/><Material color="#7d8d7c"/></mesh>
  </>;
}
