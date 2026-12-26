import * as THREE from "three";
import { random } from "./srinagar";

// All textures are painted on canvas at load time, so the repo needs no image files.
function make(size, repeat, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  paint(g, size, random(size + repeat[0] * 31));
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(...repeat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
function speckle(g, size, rand, count, alpha) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    g.fillRect(rand() * size, rand() * size, 2, 2);
  }
}

// Maharaji brick with timber lacing and carved wooden windows, typical of old Srinagar.
export const facadeTexture = () => make(512, [1, 1], (g, s, rand) => {
  g.fillStyle = "#d9c7b0"; g.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 16) {
    for (let x = (y / 16) % 2 ? -20 : 0; x < s; x += 40) {
      const v = 165 + rand() * 60;
      g.fillStyle = `rgb(${v + 20},${v - 25},${v - 55})`;
      g.fillRect(x + 1, y + 1, 37, 13);
    }
  }
  g.fillStyle = "#5a3d28";
  for (const y of [0, 244, 500]) g.fillRect(0, y, s, 12);
  for (const y of [55, 305]) {
    for (const x of [40, 205, 370]) {
      g.fillStyle = "#4a2f1c"; g.fillRect(x - 8, y - 8, 118, 156);
      g.fillStyle = "#1f333b"; g.fillRect(x, y, 102, 140);
      g.strokeStyle = "#c9a878"; g.lineWidth = 4;
      for (let k = 0; k <= 3; k++) { g.beginPath(); g.moveTo(x + k * 34, y); g.lineTo(x + k * 34, y + 140); g.stroke(); }
      for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(x, y + k * 35); g.lineTo(x + 102, y + k * 35); g.stroke(); }
      g.fillStyle = "#6b4a30"; g.fillRect(x - 14, y + 146, 130, 14);
    }
  }
  speckle(g, s, rand, 2500, 0.08);
});

// Corrugated tin roof sheets.
export const roofTexture = () => make(256, [3, 2], (g, s, rand) => {
  g.fillStyle = "#cfd0cc"; g.fillRect(0, 0, s, s);
  for (let x = 0; x < s; x += 16) {
    g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x, 0, 5, s);
    g.fillStyle = "rgba(255,255,255,.45)"; g.fillRect(x + 8, 0, 3, s);
  }
  for (let i = 0; i < 30; i++) {
    g.fillStyle = `rgba(120,60,30,${rand() * 0.22})`;
    g.fillRect(rand() * s, rand() * s, 6 + rand() * 30, 4 + rand() * 50);
  }
});

export const groundTexture = () => make(512, [130, 130], (g, s, rand) => {
  g.fillStyle = "#c8c8c0"; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 9000; i++) {
    const v = 150 + rand() * 105;
    g.fillStyle = `rgb(${v},${v},${v - 15})`;
    g.fillRect(rand() * s, rand() * s, 2 + rand() * 4, 2 + rand() * 4);
  }
});

export const asphaltTexture = () => make(256, [1, 1], (g, s, rand) => {
  g.fillStyle = "#44474a"; g.fillRect(0, 0, s, s);
  speckle(g, s, rand, 6000, 0.14);
  g.fillStyle = "#ddd3ae"; g.fillRect(s / 2 - 3, 0, 6, s * 0.55);
  g.fillStyle = "#b9b4a2"; g.fillRect(8, 0, 4, s); g.fillRect(s - 12, 0, 4, s);
});

export const woodTexture = () => make(256, [2, 1], (g, s, rand) => {
  g.fillStyle = "#8a6040"; g.fillRect(0, 0, s, s);
  for (let x = 0; x < s; x += 24) { g.fillStyle = "rgba(30,15,5,.55)"; g.fillRect(x, 0, 2, s); }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(40,20,8,${rand() * 0.3})`;
    g.fillRect(rand() * s, rand() * s, 1, 10 + rand() * 40);
  }
});

// Lit panes for night, aligned with the facade windows.
export const windowGlowTexture = () => make(512, [1, 1], (g, s, rand) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, s, s);
  g.fillStyle = "#fff";
  for (const y of [55, 305]) for (const x of [40, 205, 370]) {
    if (rand() < 0.4) continue;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) g.fillRect(x + i * 34 + 3, y + j * 35 + 3, 28, 29);
  }
});
