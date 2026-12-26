import React, { useEffect, useRef, useState } from "react";
import { BRIDGES, LAKE, LANDMARKS, RIVER, ROADS, arrivalSpot } from "./srinagar";
import { playerState } from "../player/Player.jsx";
import { useGameStore } from "../../store/gameStore";

function draw(g, size, centre, span) {
  const k = size / span;
  const X = (x) => (x - centre[0]) * k + size / 2, Z = (z) => (z - centre[1]) * k + size / 2;
  const path = (points) => { g.beginPath(); points.forEach(([x, z], i) => g[i ? "lineTo" : "moveTo"](X(x), Z(z))); };
  g.fillStyle = "#26352b"; g.fillRect(0, 0, size, size);
  path(LAKE); g.fillStyle = "#3f7880"; g.fill();
  path(RIVER.points); g.strokeStyle = "#3f7880"; g.lineWidth = Math.max(2, RIVER.width * k); g.stroke();
  g.strokeStyle = "#b8aa8b";
  for (const r of ROADS) { path(r.points); g.lineWidth = Math.max(1.5, r.width * k); g.stroke(); }
  g.fillStyle = "#e8d7a6";
  for (const p of [...LANDMARKS, ...BRIDGES]) g.fillRect(X(p.at[0]) - 2, Z(p.at[1]) - 2, 4, 4);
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

  function travel(place) {
    // Land on the bridge deck, or just south of a landmark.
    const bridge = BRIDGES.includes(place);
    useGameStore.getState().set({ travel: arrivalSpot([place.at[0], place.at[1] + (bridge ? 0 : 34)]) });
    setOpen(false);
  }

  return <>
    <button className="minimap" onClick={(event) => { event.currentTarget.blur(); setOpen(!open); }} aria-label="Open map and fast travel">
      <canvas ref={canvas} width="332" height="332" />
      <span className="map-north">N</span>
    </button>
    {open && <div className="travel-list">
      <span className="hud-kicker">FAST TRAVEL (M TO CLOSE)</span>
      {[...LANDMARKS, ...BRIDGES].map((p) => <button key={p.name} onClick={() => travel(p)}>{p.name}</button>)}
    </div>}
  </>;
}
