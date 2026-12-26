import React,{useRef} from "react";
import {useFrame,useThree} from "@react-three/fiber";
import {useKeyboardControls} from "@react-three/drei";
import * as THREE from "three";
import {useGameStore} from "../../store/gameStore";

const SOLID_BUILDINGS=[
  [-11,-9,4.5,4.1], [11,-10,4.5,4.1], [-11,-35,5,4.6], [11,-35,5,4.6],
  [-23,-22,4,5], [23,-22,4,5], [-9,8,4.5,3.5], [10,8,4.5,3.5],
  [33,-10,4,4.5], [34,-72,4.5,4.5]
];

export default function Player({mobileMove,lookRef,jumpPulse,run}) {
  const ref=useRef(), torso=useRef(), leftLeg=useRef(), rightLeg=useRef(), leftArm=useRef(), rightArm=useRef();
  const velocity=useRef(new THREE.Vector3()), vy=useRef(0), grounded=useRef(true), lastArea=useRef("");
  const yaw=useRef(0), pitch=useRef(.32);
  const [,get]=useKeyboardControls();
  const {camera}=useThree();

  useFrame((_,rawDt)=>{
    if(!ref.current)return;
    const dt=Math.min(rawDt,.04), keys=get();
    // Mouse drag and the right-hand touch look stick both rotate the free camera.
    const look=lookRef?.current;
    if(look){
      yaw.current-=look.x*.0042;
      pitch.current=THREE.MathUtils.clamp(pitch.current+look.y*.0032,.08,.82);
      look.x=0; look.y=0;
    }
    const inputForward=(keys.forward?1:0)-(keys.backward?1:0)+(mobileMove?.y||0);
    const inputSide=(keys.right?1:0)-(keys.left?1:0)+(mobileMove?.x||0);
    const input=new THREE.Vector2(inputSide,inputForward);
    if(input.length()>1)input.normalize();
    // Movement is relative to the camera's horizontal facing direction.
    const forward=new THREE.Vector3(-Math.sin(yaw.current),0,-Math.cos(yaw.current));
    const right=new THREE.Vector3(Math.cos(yaw.current),0,-Math.sin(yaw.current));
    const desired=new THREE.Vector3().addScaledVector(forward,input.y).addScaledVector(right,input.x);
    if(desired.lengthSq()>1)desired.normalize();
    const sprint=!!(run||keys.run), maxSpeed=sprint?9.2:5.4;
    const target=desired.multiplyScalar(maxSpeed);
    velocity.current.x=THREE.MathUtils.damp(velocity.current.x,target.x,desired.lengthSq()>.001?19:14,dt);
    velocity.current.z=THREE.MathUtils.damp(velocity.current.z,target.z,desired.lengthSq()>.001?19:14,dt);
    let nextX=THREE.MathUtils.clamp(ref.current.position.x+velocity.current.x*dt,-105,105);
    let nextZ=THREE.MathUtils.clamp(ref.current.position.z+velocity.current.z*dt,-122,48);
    for(const [bx,bz,hw,hd] of SOLID_BUILDINGS){
      const px=nextX-bx,pz=nextZ-bz, ox=hw+.62-Math.abs(px), oz=hd+.62-Math.abs(pz);
      if(ox>0&&oz>0){if(ox<oz)nextX=bx+Math.sign(px||1)*(hw+.62);else nextZ=bz+Math.sign(pz||1)*(hd+.62);}
    }
    ref.current.position.x=nextX; ref.current.position.z=nextZ;
    if(jumpPulse.current&&grounded.current){vy.current=7.1;grounded.current=false;jumpPulse.current=false;}
    vy.current-=20*dt;
    ref.current.position.y=Math.max(0,ref.current.position.y+vy.current*dt);
    if(ref.current.position.y===0){vy.current=0;grounded.current=true;}
    const moving=velocity.current.length()>.22;
    if(moving){
      const facing=Math.atan2(velocity.current.x,velocity.current.z);
      ref.current.rotation.y=THREE.MathUtils.damp(ref.current.rotation.y,facing,13,dt);
    }
    const stride=moving?Math.sin(performance.now()*.012*(sprint?1.35:1))*(sprint?.62:.42):0;
    if(leftLeg.current)leftLeg.current.rotation.x=stride;
    if(rightLeg.current)rightLeg.current.rotation.x=-stride;
    if(leftArm.current)leftArm.current.rotation.x=-stride*.7;
    if(rightArm.current)rightArm.current.rotation.x=stride*.7;
    if(torso.current)torso.current.rotation.z=THREE.MathUtils.damp(torso.current.rotation.z,moving?Math.sin(performance.now()*.006)*.035:0,8,dt);

    const horizontal=8.5*Math.cos(pitch.current);
    const desiredCamera=new THREE.Vector3(
      ref.current.position.x+Math.sin(yaw.current)*horizontal,
      ref.current.position.y+1.65+8.5*Math.sin(pitch.current),
      ref.current.position.z+Math.cos(yaw.current)*horizontal
    );
    camera.position.lerp(desiredCamera,1-Math.exp(-7*dt));
    camera.lookAt(ref.current.position.x,ref.current.position.y+1.55,ref.current.position.z);
    const x=ref.current.position.x,z=ref.current.position.z;
    const area=x>36&&z<-4?"Dal Lake":x>17&&z<-4?"Dal Lake Boulevard":z<-16?"Lal Chowk":"Srinagar Old City";
    if(lastArea.current!==area){lastArea.current=area;useGameStore.getState().set({location:area});}
  });

  return <group ref={ref} position={[0,0,7]}>
    <group ref={torso}>
      <mesh castShadow position={[0,1.15,0]}><capsuleGeometry args={[.34,.78,6,12]}/><meshStandardMaterial color="#263f38" roughness={.78}/></mesh>
      <mesh castShadow position={[0,1.92,0]}><sphereGeometry args={[.29,18,14]}/><meshStandardMaterial color="#c99572" roughness={.8}/></mesh>
      <mesh castShadow position={[0,2.17,0]}><sphereGeometry args={[.3,16,10,0,Math.PI*2,0,Math.PI*.48]}/><meshStandardMaterial color="#3c3029"/></mesh>
      <mesh castShadow position={[0,1.4,.31]}><boxGeometry args={[.38,.16,.04]}/><meshStandardMaterial color="#b48a59"/></mesh>
      <group ref={leftLeg} position={[-.16,.72,0]}><mesh castShadow position={[0,-.32,0]}><capsuleGeometry args={[.12,.48,4,8]}/><meshStandardMaterial color="#343c3b"/></mesh><mesh position={[0,-.62,-.06]}><boxGeometry args={[.25,.13,.42]}/><meshStandardMaterial color="#292b29"/></mesh></group>
      <group ref={rightLeg} position={[.16,.72,0]}><mesh castShadow position={[0,-.32,0]}><capsuleGeometry args={[.12,.48,4,8]}/><meshStandardMaterial color="#343c3b"/></mesh><mesh position={[0,-.62,-.06]}><boxGeometry args={[.25,.13,.42]}/><meshStandardMaterial color="#292b29"/></mesh></group>
      <group ref={leftArm} position={[-.43,1.48,0]}><mesh castShadow position={[0,-.28,0]}><capsuleGeometry args={[.105,.48,4,8]}/><meshStandardMaterial color="#263f38"/></mesh></group>
      <group ref={rightArm} position={[.43,1.48,0]}><mesh castShadow position={[0,-.28,0]}><capsuleGeometry args={[.105,.48,4,8]}/><meshStandardMaterial color="#263f38"/></mesh></group>
    </group>
  </group>;
}
