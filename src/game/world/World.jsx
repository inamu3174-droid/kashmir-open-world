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
  const [w,h,d]=size, floors=Math.max(2,Math.floor(h/2.7)), count=Math.max(2,Math.floor(w/1.9));
  const signColors=["#244a49","#34485a","#704331","#455b42","#5a3d52"];
  const sign=signColors[seed%signColors.length];
  return <group position={position}>
    <mesh position={[0,h/2,0]} castShadow receiveShadow><boxGeometry args={[w,h,d]}/><Material color={color}/></mesh>
    {/* shopfront glazing and traditional timber framing */}
    {shop&&<group position={[0,1.12,d/2+.12]}>
      <mesh><boxGeometry args={[w*.9,2.05,.16]}/><Material color="#263b3c" roughness={.28}/></mesh>
      {[-.3,.3].map(x=><mesh key={x} position={[x*w*.9,0,.1]}><boxGeometry args={[.07,1.92,.05]}/><Material color="#c4a477"/></mesh>)}
      <mesh position={[0,1.23,.12]}><boxGeometry args={[w*.96,.52,.22]}/><Material color={sign}/></mesh>
      <mesh position={[0,1.55,.25]}><boxGeometry args={[w*.72,.055,.035]}/><Material color="#d7bd8a"/></mesh>
      <mesh position={[0,2.02,.12]}><boxGeometry args={[w*1.02,.13,.42]}/><Material color="#e0d0b5"/></mesh>
      {[-.32,0,.32].map(x=><mesh key={x} position={[x*w,1.05,.36]}><boxGeometry args={[w*.27,.12,.62]}/><Material color={seed%2?"#8d4935":"#42605b"}/></mesh>)}
    </group>}
    {Array.from({length:floors},(_,floor)=>Array.from({length:count},(_,i)=>{
      const x=(i-(count-1)/2)*(w/count), y=3.05+floor*2.35;
      return <group key={`${floor}-${i}`}>
        <mesh position={[x,y,d/2+.08]}><boxGeometry args={[Math.min(1.25,w/count*.72),1.38,.13]}/><Material color="#604b3c"/></mesh>
        <mesh position={[x,y,d/2+.16]}><boxGeometry args={[Math.min(1.02,w/count*.58),1.12,.08]}/><Material color={seed%3===0?"#29434a":"#344f55"} roughness={.25}/></mesh>
        <mesh position={[x,y,d/2+.22]}><boxGeometry args={[.065,1.16,.04]}/><Material color="#d1b78c"/></mesh>
        <mesh position={[x,y,d/2+.23]}><boxGeometry args={[1.08,.065,.04]}/><Material color="#d1b78c"/></mesh>
        <mesh position={[x,y-.78,d/2+.28]}><boxGeometry args={[1.3,.12,.48]}/><Material color="#a98b68"/></mesh>
        {style==="heritage"&&<mesh position={[x,y+.79,d/2+.18]}><boxGeometry args={[1.45,.12,.34]}/><Material color="#bda17a"/></mesh>}
      </group>;
    }))}
    {Array.from({length:floors-1},(_,i)=><mesh key={i} position={[0,2.55+i*2.35,d/2+.18]}><boxGeometry args={[w+.28,.15,.38]}/><Material color="#8c7259"/></mesh>)}
    {/* projecting green metal shop awnings */}
    {shop&&<mesh position={[0,2.22,d/2+.55]} rotation={[-.12,0,0]}><boxGeometry args={[w*1.02,.12,.95]}/><Material color={seed%2?"#426052":"#31544e"}/></mesh>}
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
function Road({position, size, vertical=false, color="#343a3a", markings=true}) {
  const [w,l]=size;
  return <group position={position} rotation={[-Math.PI/2,0,0]}>
    <mesh receiveShadow><planeGeometry args={[w,l]}/><meshStandardMaterial color={color} roughness={.96}/></mesh>
    {markings&&Array.from({length:Math.floor(l/7)},(_,i)=><mesh key={i} position={[0,-l/2+3.5+i*7,.012]}><planeGeometry args={[.16,3.2]}/><meshBasicMaterial color="#e4d6ad"/></mesh>)}
    <mesh position={[-w/2+.65,0,.018]}><planeGeometry args={[.12,l]}/><meshBasicMaterial color="#c9b98e"/></mesh>
    <mesh position={[w/2-.65,0,.018]}><planeGeometry args={[.12,l]}/><meshBasicMaterial color="#c9b98e"/></mesh>
  </group>;
}

function StreetLamp({position}) {
  return <group position={position}>
    <mesh position={[0,2.5,0]}><cylinderGeometry args={[.07,.11,5,8]}/><Material color="#343b39" metalness={.55}/></mesh>
    <mesh position={[0,5.05,0]}><boxGeometry args={[.5,.18,.5]}/><Material color="#303a37"/></mesh>
    <mesh position={[0,5.35,0]}><sphereGeometry args={[.2,12,10]}/><meshStandardMaterial color="#f6dfad" emissive="#f2c879" emissiveIntensity={.35}/></mesh>
    <mesh position={[0,5.62,0]}><coneGeometry args={[.32,.18,8]}/><Material color="#303a37"/></mesh>
  </group>;
}
function PlazaBench({position,rotation=0}) {
  return <group position={position} rotation={[0,rotation,0]}>
    <mesh position={[0,.55,0]}><boxGeometry args={[2.2,.16,.55]}/><Material color="#684a35"/></mesh>
    <mesh position={[0,.9,-.22]}><boxGeometry args={[2.2,.55,.12]}/><Material color="#79563c"/></mesh>
    {[-.8,.8].map(x=><mesh key={x} position={[x,.28,0]}><boxGeometry args={[.12,.55,.48]}/><Material color="#343b38" metalness={.35}/></mesh>)}
  </group>;
}
function Bollards({position,count=8,spacing=1.5}) {
  return <group position={position}>{Array.from({length:count},(_,i)=><group key={i} position={[(i-(count-1)/2)*spacing,0,0]}>
    <mesh position={[0,.42,0]}><cylinderGeometry args={[.16,.2,.84,10]}/><Material color="#77766d"/></mesh>
    <mesh position={[0,.86,0]}><cylinderGeometry args={[.18,.16,.12,10]}/><Material color="#c8b991"/></mesh>
  </group>)}</group>;
}
function MarketStall({position,color="#a65d42"}) {
  return <group position={position}>
    <mesh position={[0,.75,0]}><boxGeometry args={[2.2,1.45,1.2]}/><Material color="#8a674a"/></mesh>
    <mesh position={[0,1.62,0]}><boxGeometry args={[2.65,.16,1.6]}/><Material color={color}/></mesh>
    {[-1,1].map(x=><mesh key={x} position={[x*1.05,1.2,0]}><cylinderGeometry args={[.045,.045,1.6,6]}/><Material color="#594b3b"/></mesh>)}
    {[-.65,0,.65].map(x=><mesh key={x} position={[x,.25,.64]}><boxGeometry args={[.52,.42,.08]}/><Material color={x===0?"#b88d4e":"#627d69"}/></mesh>)}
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
    <mesh position={[0,.18,0]}><boxGeometry args={[5.8,.28,.78]}/><Material color="#9a6747"/></mesh>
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

    {/* Lal Chowk's pedestrian-first Ghanta Ghar plaza */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.025,-24]} receiveShadow><planeGeometry args={[31,29]}/><Material color="#c9c1ad"/></mesh>
    {Array.from({length:16},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[-14.5+i*1.9,-.012,-24]}><planeGeometry args={[.055,28]}/><meshBasicMaterial color="#a89e89"/></mesh>)}
    {Array.from({length:14},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,-.01,-37+i*2]}><planeGeometry args={[30,.055]}/><meshBasicMaterial color="#a89e89"/></mesh>)}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.008,-24]}><ringGeometry args={[5.5,6.1,64]}/><meshBasicMaterial color="#8d806b"/></mesh>
    <Bollards position={[-13,0,-24]} count={12} spacing={2.1}/><Bollards position={[13,0,-24]} count={12} spacing={2.1}/>
    <PlazaBench position={[-10,0,-13]} rotation={Math.PI/2}/><PlazaBench position={[10,0,-13]} rotation={-Math.PI/2}/>
    <PlazaBench position={[-10,0,-35]} rotation={Math.PI/2}/><PlazaBench position={[10,0,-35]} rotation={-Math.PI/2}/>
    <StreetLamp position={[-13,0,-11]}/><StreetLamp position={[13,0,-11]}/><StreetLamp position={[-13,0,-38]}/><StreetLamp position={[13,0,-38]}/>
    <MarketStall position={[-8,0,-5]} color="#476252"/><MarketStall position={[8,0,-5]} color="#8a4d3b"/>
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
