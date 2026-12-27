import React, { useEffect, useRef, useState } from "react";
import { BRIDGES, LAKE, RIVER, ROADS } from "./srinagar";
import { playerState } from "../player/state";
import { useGameStore } from "../../store/gameStore";
import { HILL_REGIONS, busStand, isBlockedIn, placesOf } from "../regions/regions";
import { arrivalSpot } from "./srinagar";
import { SHOPS, doorstep } from "../shops/shopData";
import { objectiveTarget } from "../missions/target";

function draw(g, size, centre, span) {
  const { region, mission } = useGameStore.getState();
  const k = size / span;
  const X = (x) => (x - centre[0]) * k + size / 2, Z = (z) => (z - centre[1]) * k + size / 2;
  const path = (points) => { g.beginPath(); points.forEach(([x, z], i) => g[i ? "lineTo" : "moveTo"](X(x), Z(z))); };
  const line = (points, width, color) => { path(points); g.strokeStyle = color; g.lineWidth = Math.max(1.5, width * k); g.stroke(); };
  const dot = ([x, z], color, r = 3) => { g.fillStyle = color; g.beginPath(); g.arc(X(x), Z(z), r, 0, Math.PI * 2); g.fill(); };
  g.fillStyle = "#26352b"; g.fillRect(0, 0, size, size);
  if (region === "srinagar") {
    path(LAKE); g.fillStyle = "#3f7880"; g.fill();
    line(RIVER.points, RIVER.width, "#3f7880");
    for (const r of ROADS) line(r.points, r.width, "#b8aa8b");
    for (const b of BRIDGES) dot(b.at, "#e8d7a6", 2);
  } else {
    const r = HILL_REGIONS[region];
    if (r.riverWidth) line(Array.from({ length: 81 }, (_, i) => { const z = -400 + i * 10; return [r.riverX(z), z]; }), r.riverWidth, "#3f7880");
    line(r.road, 7, "#b8aa8b");
  }
  for (const p of placesOf(region)) dot(p.at, "#e8d7a6");
  for (const s of SHOPS) if (s.region === region) dot(s.at, "#7fd3c4", 4);
  dot(busStand(region), "#5aa9ff", 4);
  const target = objectiveTarget(mission, region);
  if (target) {
    // Off-map objectives stick to the rim so there is always a direction to follow.
    const dx = X(target[0]) - size / 2, dz = Z(target[1]) - size / 2, d = Math.hypot(dx, dz), f = Math.min(1, (size / 2 - 14) / (d || 1));
    g.fillStyle = "#ffd36b"; g.beginPath(); g.arc(size / 2 + dx * f, size / 2 + dz * f, 7, 0, Math.PI * 2); g.fill();
  }
  g.save();
  g.translate(X(playerState.x), Z(playerState.z));
  g.rotate(Math.PI - playerState.yaw);
  g.fillStyle = "#ff6b4a";
  g.beginPath(); g.moveTo(0, -8); g.lineTo(5, 6); g.lineTo(-5, 6); g.fill();
  g.restore();
}

export default function MapPanel() {
  const canvas = useRef();
  const [open, setOpen] = useState(false);
  const region = useGameStore((s) => s.region);

  useEffect(() => {
    const onKey = (event) => { if (event.code === "KeyM") setOpen((value) => !value); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const g = canvas.current?.getContext("2d");
      if (g) draw(g, 332, [playerState.x, playerState.z], 420);
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  // Land just south of a place, nudged to the nearest open ground.
  function travel(place) {
    const bridge = BRIDGES.includes(place);
    let spot = [place.at[0], place.at[1] + (bridge ? 0 : region === "srinagar" ? 34 : 14)];
    if (region === "srinagar") spot = arrivalSpot(spot);
    else for (let d = 0; d < 60 && isBlockedIn(region, ...spot); d += 2) spot = [spot[0], spot[1] + 2];
    useGameStore.getState().set({ travel: spot });
    setOpen(false);
  }

  return <>
    <button className="minimap" onClick={(event) => { event.currentTarget.blur(); setOpen(!open); }} aria-label="Open map and fast travel">
      <canvas ref={canvas} width="332" height="332" />
      <span className="map-north">N</span>
    </button>
    {open && <div className="travel-list">
      <span className="hud-kicker">FAST TRAVEL (M TO CLOSE)</span>
      {[...placesOf(region), ...(region === "srinagar" ? BRIDGES : [])].map((p) => <button key={p.name} onClick={() => travel(p)}>{p.name}</button>)}
    </div>}
  </>;
}
