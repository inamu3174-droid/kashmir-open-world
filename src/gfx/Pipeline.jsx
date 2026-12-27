// Owns the final draw. Level 0 draws straight to the screen, as the game always has.
// Level 1 and up draw into a half float buffer and tone map once, at the end.
import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useLevel } from "./level";
import { capture } from "./capture";

function createOutput() {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const material = new THREE.ShaderMaterial({
    uniforms: { uScene: { value: target.texture } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    // Three.js applies the renderer's tone mapping and colour space here, and only here.
    fragmentShader: `uniform sampler2D uScene; varying vec2 vUv;
      void main(){ gl_FragColor = texture2D(uScene, vUv);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    depthTest: false, depthWrite: false
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(quad);
  return { target, scene, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), material, quad };
}

export default function Pipeline() {
  const output = useMemo(createOutput, []);
  const size = useThree((s) => s.size), dpr = useThree((s) => s.viewport.dpr);

  useEffect(() => { output.target.setSize(Math.floor(size.width * dpr), Math.floor(size.height * dpr)); }, [output, size, dpr]);
  useEffect(() => () => { output.target.dispose(); output.material.dispose(); output.quad.geometry.dispose(); }, [output]);

  // Priority 1 runs after every other frame callback and replaces the automatic render.
  useFrame(({ gl, scene, camera }) => {
    if (!capture.draw) return;
    // Count every pass of the frame, so the numbers are complete.
    gl.info.autoReset = false;
    gl.info.reset();
    if (useLevel.getState().level === 0) gl.render(scene, camera);
    else {
      gl.setRenderTarget(output.target);
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      gl.render(output.scene, output.camera);
    }
    window.__stats = { drawCalls: gl.info.render.calls, triangles: gl.info.render.triangles };
  }, 1);

  return null;
}
