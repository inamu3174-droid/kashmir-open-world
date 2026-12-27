import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import { useGameStore } from "../../store/gameStore";
import { live, skyAt, stepGround, WEATHER } from "./weather";

const vertex = `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const fragment = `
  uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uSun; uniform vec3 uSunColor; uniform float uDisc;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    vec3 color = mix(uHorizon, uTop, pow(max(d.y, 0.0), 0.55));
    float s = max(dot(d, uSun), 0.0);
    color += uSunColor * (pow(s, 900.0) * 3.0 + pow(s, 12.0) * 0.25) * uDisc;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const KINDS = { Rain: [30, "#b7cbd8", 0.11, 4000], Snow: [4, "#ffffff", 0.28, 4000], Leaves: [1.6, "#d97b24", 0.35, 500] };

// Fades in while wanted and fades out afterwards.
function Falling({ kind, active }) {
  const ref = useRef(), [fall, color, size, count] = KINDS[kind];
  const positions = useMemo(() => Float32Array.from({ length: count * 3 }, (_, i) =>
    i % 3 === 1 ? Math.random() * 50 : Math.random() * 90 - 45), [count]);
  useFrame(({ camera }, dt) => {
    const material = ref.current.material;
    material.opacity = THREE.MathUtils.damp(material.opacity, active ? 0.8 : 0, 0.7, dt);
    ref.current.visible = material.opacity > 0.02;
    if (!ref.current.visible) return;
    const attribute = ref.current.geometry.attributes.position;
    for (let i = 0; i < attribute.count; i++) {
      let y = attribute.getY(i) - dt * fall;
      if (y < 0) y += 50;
      attribute.setY(i, y);
    }
    attribute.needsUpdate = true;
    ref.current.position.set(camera.position.x, camera.position.y - 20, camera.position.z);
  });
  return <points ref={ref} frustumCulled={false} visible={false}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
    <pointsMaterial color={color} size={size} transparent opacity={0} depthWrite={false} />
  </points>;
}

export default function Atmosphere({ shadows }) {
  const weather = useGameStore((s) => s.weather), season = useGameStore((s) => s.season);
  const night = useGameStore((s) => s.minutes < 300 || s.minutes >= 1170);
  const { scene } = useThree();
  const sun = useRef(), ambient = useRef(), dome = useRef(), mix = useRef({ ...WEATHER[weather] });
  const colors = useMemo(() => ({ top: new THREE.Color(), horizon: new THREE.Color(), light: new THREE.Color(), other: new THREE.Color(), gray: new THREE.Color(), sun: new THREE.Vector3(), next: new THREE.Vector3() }), []);
  const material = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: vertex, fragmentShader: fragment,
    uniforms: { uTop: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color() }, uDisc: { value: 1 } }
  }), []);

  useFrame(({ camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.1), state = useGameStore.getState(), target = WEATHER[state.weather], now = mix.current;
    for (const key of ["near", "far", "dim", "gray"]) now[key] = THREE.MathUtils.damp(now[key], target[key], 0.7, dt);
    stepGround(state.weather, dt);
    const { a, b, t } = skyAt(state.minutes);
    colors.sun.set(...a[1]).lerp(colors.next.set(...b[1]), t).normalize();
    colors.light.set(a[2]).lerp(colors.other.set(b[2]), t);
    colors.top.set(a[5]).lerp(colors.other.set(b[5]), t);
    colors.horizon.set(a[6]).lerp(colors.other.set(b[6]), t);
    live.night = a[7] + (b[7] - a[7]) * t;
    colors.gray.set("#a7b1b6").multiplyScalar(1 - live.night * 0.85);
    colors.top.lerp(colors.gray, now.gray);
    colors.horizon.lerp(colors.gray, now.gray);
    if (!scene.fog) scene.fog = new THREE.Fog("#ffffff", 100, 1000);
    scene.fog.color.copy(colors.horizon); scene.fog.near = now.near; scene.fog.far = now.far;
    const u = material.uniforms;
    u.uTop.value.copy(colors.top); u.uHorizon.value.copy(colors.horizon); u.uSun.value.copy(colors.sun);
    u.uSunColor.value.copy(colors.light); u.uDisc.value = 1 - now.gray;
    dome.current.position.copy(camera.position);
    const light = sun.current;
    light.color.copy(colors.light);
    light.intensity = (a[3] + (b[3] - a[3]) * t) * now.dim;
    light.position.copy(camera.position).addScaledVector(colors.sun, 160);
    light.target.position.copy(camera.position);
    light.target.updateMatrixWorld();
    ambient.current.color.copy(colors.horizon);
    ambient.current.intensity = (a[4] + (b[4] - a[4]) * t) * 1.4;
  });

  return <>
    <mesh ref={dome} material={material} renderOrder={-1} frustumCulled={false}><sphereGeometry args={[6500, 24, 16]} /></mesh>
    {night && weather === "Clear" && <Stars radius={2500} depth={200} count={3000} factor={20} fade />}
    <hemisphereLight ref={ambient} args={["#ffffff", "#4d4a35", 1]} />
    <directionalLight ref={sun} castShadow={shadows} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.4}
      shadow-camera-left={-110} shadow-camera-right={110} shadow-camera-top={110} shadow-camera-bottom={-110} shadow-camera-far={400} />
    <Falling kind="Rain" active={weather === "Rain"} />
    <Falling kind="Snow" active={weather === "Snow"} />
    <Falling kind="Leaves" active={season === "Autumn"} />
  </>;
}
