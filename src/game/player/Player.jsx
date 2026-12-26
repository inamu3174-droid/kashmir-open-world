import React,{useRef} from "react";
import {useFrame,useThree} from "@react-three/fiber";
import {useKeyboardControls} from "@react-three/drei";
import * as THREE from "three";
import {useGameStore} from "../../store/gameStore";

export default function Player({mobileMove,jumpPulse,run}) {
  const ref=useRef();
  const vy=useRef(0),ground=useRef(true),lastArea=useRef("");
  const [,get]=useKeyboardControls();
  const {camera}=useThree();
  useFrame((_,dt)=>{
    if(!ref.current)return;
    const k=get();
    const f=(k.forward?1:0)-(k.backward?1:0)+(mobileMove?.y||0);
    const s=(k.right?1:0)-(k.left?1:0)+(mobileMove?.x||0);
    const d=new THREE.Vector3(s,0,-f);
    if(d.lengthSq()>1)d.normalize();
    const a=Math.atan2(camera.position.x-ref.current.position.x,camera.position.z-ref.current.position.z);
    d.applyAxisAngle(new THREE.Vector3(0,1,0),a);
    const speed=(run||k.run)?10:6;
    ref.current.position.x=THREE.MathUtils.clamp(ref.current.position.x+d.x*speed*dt,-95,95);
    ref.current.position.z=THREE.MathUtils.clamp(ref.current.position.z+d.z*speed*dt,-115,45);
    if(jumpPulse.current&&ground.current){vy.current=7;ground.current=false;jumpPulse.current=false;}
    vy.current-=19*dt;
    ref.current.position.y+=vy.current*dt;
    if(ref.current.position.y<0){ref.current.position.y=0;vy.current=0;ground.current=true;}
    if(d.lengthSq()>.01)ref.current.rotation.y=THREE.MathUtils.damp(ref.current.rotation.y,Math.atan2(d.x,d.z),10,dt);
    const desired=new THREE.Vector3(ref.current.position.x+Math.sin(a)*7.5,4.6,ref.current.position.z+Math.cos(a)*7.5);
    camera.position.lerp(desired,1-Math.exp(-5*dt));
    camera.lookAt(ref.current.position.x,2.2,ref.current.position.z);
    const x=ref.current.position.x,z=ref.current.position.z;
    const area=x>36&&z<-4?"Dal Lake":x>17&&z<-4?"Dal Lake Boulevard":z<-16?"Lal Chowk":"Srinagar Old City";
    if(lastArea.current!==area){lastArea.current=area;useGameStore.getState().set({location:area});}
  });
  return (
    <group ref={ref} position={[0,0,7]}>
      <mesh castShadow position={[0,1.05,0]}><capsuleGeometry args={[.42,1.05,5,10]}/><meshStandardMaterial color="#273d36"/></mesh>
      <mesh castShadow position={[0,2,0]}><sphereGeometry args={[.34,16,12]}/><meshStandardMaterial color="#c99a76"/></mesh>
    </group>
  );
}
