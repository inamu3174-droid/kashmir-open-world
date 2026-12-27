import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BRIDGES, HILLS, LAKE, RIVER, ROADS, random, heightAt, toWorld } from "./srinagar";
import { asphaltTexture, groundTexture, woodTexture } from "./textures";
import { useGroundWeather } from "../world/useGroundWeather";
import { useLevel } from "../../gfx/level";
import { level2 } from "../../gfx/materials/materials";

// Flat strip following a polyline, with texture length measured along the path.
export function ribbon(points, width, y) {
  const positions = [], uvs = [], index = [];
  let travelled = 0;
  points.forEach(([x, z], i) => {
    const [px, pz] = points[Math.max(0, i - 1)], [nx, nz] = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(nx - px, nz - pz) || 1;
    const ox = (-(nz - pz) / length) * width / 2, oz = ((nx - px) / length) * width / 2;
    if (i) travelled += Math.hypot(x - px, z - pz);
    positions.push(x + ox, y, z + oz, x - ox, y, z - oz);
    uvs.push(0, travelled / 10, 1, travelled / 10);
    if (i) { const k = i * 2; index.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const waterVertex = `
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
const waterFragment = `
  uniform float uTime; uniform vec3 uSky; uniform vec3 uDeep;
  varying vec3 vWorld;
  #include <fog_pars_fragment>
  void main() {
    vec2 p = vWorld.xz;
    float a = cos(p.x * .31 + p.y * .12 + uTime * 1.3) + .6 * cos(p.x * .83 - p.y * .57 - uTime * 1.9);
    float b = cos(p.y * .37 - p.x * .09 + uTime * 1.1) + .6 * cos(p.y * .91 + p.x * .44 + uTime * 1.6);
    vec3 n = normalize(vec3(a * .06, 1.0, b * .06));
    vec3 view = normalize(cameraPosition - vWorld);
    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 3.0);
    float glint = pow(max(dot(reflect(-view, n), normalize(vec3(-.4, .7, .5))), 0.0), 140.0);
    gl_FragColor = vec4(mix(uDeep, uSky, .15 + .75 * fresnel) + glint * uSky, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

export function useWaterMaterial() {
  const material = useMemo(() => new THREE.ShaderMaterial({
    fog: true,
    side: THREE.DoubleSide,
    vertexShader: waterVertex,
    fragmentShader: waterFragment,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uTime: { value: 0 }, uSky: { value: new THREE.Color() }, uDeep: { value: new THREE.Color("#163c3d") }
    }])
  }), []);
  // The water mirrors whatever colour the sky fog is right now.
  useFrame(({ clock, scene }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    if (scene.fog) material.uniforms.uSky.value.copy(scene.fog.color);
  });
  return material;
}

function Hill({ at, radius, height, color }) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(radius * 2, radius * 2, 64, 64);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i) + at[0], p.getZ(i) + at[1]) - 0.15);
    g.computeVertexNormals();
    return g;
  }, [at, radius, height]);
  return <mesh geometry={geometry} position={[at[0], 0, at[1]]} receiveShadow>
    <meshStandardMaterial color={color} roughness={1} />
  </mesh>;
}

// Zabarwan to the east and the far Pir Panjal ring, snow capped.
export function Mountains({ season }) {
  const peaks = useMemo(() => {
    const rand = random(99), [cx, cz] = toWorld(34.1, 74.84), list = [];
    for (let ring = 0; ring < 2; ring++) {
      for (let i = 0; i < 46; i++) {
        const angle = (i / 46) * Math.PI * 2 + ring * 0.07;
        const distance = 2400 + ring * 500 + rand() * 180;
        const height = 190 + rand() * 190 + ring * 140;
        const geometry = new THREE.ConeGeometry(height * 1.5, height, 11, 8);
        const p = geometry.attributes.position, colors = [];
        for (let v = 0; v < p.count; v++) {
          const level = p.getY(v) / height + 0.5;
          const bump = level < 0.98 ? Math.sin(p.getX(v) * 0.05 + p.getZ(v) * 0.07) * 24 : 0;
          p.setX(v, p.getX(v) + bump); p.setZ(v, p.getZ(v) - bump);
          const snowLine = season === "Winter" ? 0.12 : 0.68;
          const color = new THREE.Color(level + bump * 0.003 > snowLine ? "#eef2f5" : ring ? "#52646b" : "#3f5546");
          colors.push(color.r, color.g, color.b);
        }
        geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
        geometry.computeVertexNormals();
        list.push({ geometry, position: [cx + Math.cos(angle) * distance, height / 2 - 12, cz + Math.sin(angle) * distance] });
      }
    }
    return list;
  }, [season]);
  return peaks.map((peak, i) => <mesh key={i} geometry={peak.geometry} position={peak.position}>
    <meshStandardMaterial vertexColors roughness={1} />
  </mesh>);
}

function Bridge({ at, angle, wood }) {
  const span = RIVER.width + 14;
  return <group position={[at[0], 0, at[1]]} rotation={[0, angle, 0]}>
    <mesh position={[0, 0.02, 0]} receiveShadow><boxGeometry args={[span, 0.35, 9]} /><meshStandardMaterial map={wood} /></mesh>
    {[-4.4, 4.4].map((z) => <group key={z} position={[0, 0, z]}>
      <mesh position={[0, 1.25, 0]} castShadow><boxGeometry args={[span, 0.16, 0.2]} /><meshStandardMaterial map={wood} /></mesh>
      {Array.from({ length: 17 }, (_, i) => <mesh key={i} position={[-span / 2 + (i * span) / 16, 0.65, 0]} castShadow>
        <boxGeometry args={[0.22, 1.25, 0.22]} /><meshStandardMaterial map={wood} />
      </mesh>)}
    </group>)}
    {[-12, 0, 12].map((x) => <mesh key={x} position={[x, -0.45, 0]}><boxGeometry args={[2.4, 0.9, 10]} /><meshStandardMaterial color="#6b5340" /></mesh>)}
  </group>;
}

export default function Terrain({ season }) {
  const assets = useMemo(() => {
    const lake = new THREE.ShapeGeometry(new THREE.Shape(LAKE.map(([x, z]) => new THREE.Vector2(x, -z))));
    lake.rotateX(-Math.PI / 2);
    return {
      ground: groundTexture(),
      asphalt: asphaltTexture(),
      wood: woodTexture(),
      lake,
      river: ribbon(RIVER.points, RIVER.width, 0),
      banks: ribbon(RIVER.points, RIVER.width + 5, 0),
      roads: ROADS.map((r, i) => ribbon(r.points, r.width, 0.09 + i * 0.004))
    };
  }, []);
  const water = useWaterMaterial();
  const roadMaterial = useMemo(() => new THREE.MeshStandardMaterial({ map: assets.asphalt, roughness: 0.95, side: THREE.DoubleSide }), [assets]);
  const groundRef = useRef();
  const ground = { Spring: "#7d9455", Summer: "#6f8650", Autumn: "#94794c", Winter: "#e3e8ea" }[season];

  const pbr = useLevel((s) => s.level >= 2);
  const road = pbr ? level2().road : roadMaterial;
  const activeGround = useRef();
  useFrame(() => { activeGround.current = pbr ? level2().ground : groundRef.current; });
  useGroundWeather(activeGround, ground, road);

  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[700, -0.12, -700]} receiveShadow>
      <planeGeometry args={[8400, 8400]} />{pbr ? <primitive key="pbr" object={level2().ground} attach="material" /> : <meshStandardMaterial key="flat" ref={groundRef} map={assets.ground} roughness={1} />}
    </mesh>
    <mesh geometry={assets.banks} position={[0, -0.04, 0]}>{pbr ? <primitive key="pbr" object={level2().bank} attach="material" /> : <meshStandardMaterial key="flat" color="#8d836f" side={THREE.DoubleSide} />}</mesh>
    <mesh geometry={assets.river} position={[0, 0.02, 0]} material={water} />
    <mesh geometry={assets.lake} position={[0, 0.04, 0]} material={water} />
    {assets.roads.map((geometry, i) => <mesh key={i} geometry={geometry} material={road} receiveShadow />)}
    {BRIDGES.map((b) => <Bridge key={b.name} at={b.at} angle={b.angle} wood={assets.wood} />)}
    {HILLS.map((hill, i) => <Hill key={i} {...hill} color={ground} />)}
    <Mountains season={season} />
  </group>;
}
