import React, { useEffect, useRef, useState } from "react";
import {
  MapPin, CloudSun, Clock3, Play, Pause, Settings2, Volume2,
  Maximize2, X, Mountain, LocateFixed
} from "lucide-react";
import GameScene from "./game/GameScene.jsx";
import { useGameStore } from "./store/gameStore";

function Joystick({ onMove }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const origin = useRef(null);

  function handleMove(event) {
    if (!origin.current) return;
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;
    const length = Math.max(1, Math.hypot(dx, dy));
    const scale = Math.min(1, 48 / length);
    const x = dx * scale;
    const y = dy * scale;
    setKnob({ x, y });
    onMove({ x: x / 48, y: -y / 48 });
  }

  function stopMove() {
    origin.current = null;
    setKnob({ x: 0, y: 0 });
    onMove({ x: 0, y: 0 });
  }

  return (
    <div
      className="joystick"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        origin.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerMove={handleMove}
      onPointerUp={stopMove}
      onPointerCancel={stopMove}
    >
      <div
        className="joystick-knob"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}

const settingOptions = [
  { label: "GRAPHICS QUALITY", key: "quality", options: ["Low", "Medium", "High"] },
  { label: "SEASON", key: "season", options: ["Spring", "Summer", "Autumn", "Winter"] },
  { label: "WEATHER", key: "weather", options: ["Clear", "Cloudy", "Rain", "Snow", "Fog"] },
  { label: "TIME OF DAY", key: "timeOfDay", options: ["Dawn", "Morning", "Afternoon", "Evening", "Night"] }
];

export default function App() {
  const game = useGameStore();
  const [mobileMove, setMobileMove] = useState({ x: 0, y: 0 });
  const [run, setRun] = useState(false);
  const [clock, setClock] = useState("09:42");
  const jumpPulse = useRef(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setClock((value) => {
        let [hours, minutes] = value.split(":").map(Number);
        minutes += 1;
        if (minutes === 60) {
          minutes = 0;
          hours = (hours + 1) % 24;
        }
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
      });
    }, 12000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") {
        useGameStore.getState().set({ paused: !useGameStore.getState().paused });
      }
      if (event.code === "Space" && useGameStore.getState().started && !useGameStore.getState().paused) {
        jumpPulse.current = true;
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function startGame() {
    game.set({ started: true, paused: false });
  }

  return (
    <main className="game-shell">
      <div className="world-layer">
        <GameScene mobileMove={mobileMove} jumpPulse={jumpPulse} run={run} />
      </div>

      {!game.started && (
        <section className="intro-screen">
          <div className="intro-top">
            <span className="eyebrow"><i className="live-dot" /> AN OPEN WORLD EXPERIENCE</span>
            <span>KASHMIR · INDIA</span>
          </div>
          <div className="intro-copy">
            <p className="eyebrow">THE VALLEY IS YOURS TO DISCOVER</p>
            <h1>KASHMIR<br /><em>OPEN WORLD</em></h1>
            <p className="intro-sub">
              Beyond the mountains. Along the water.<br />
              Find your own way through the valley.
            </p>
            <button className="primary-button" onClick={startGame}>
              <Play size={15} fill="currentColor" /> ENTER THE VALLEY
            </button>
            <div className="intro-foot">
              <span>WASD TO MOVE</span>
              <span>DRAG TO LOOK</span>
              <span>SPACE TO JUMP</span>
            </div>
          </div>
          <div className="intro-bottom">
            <span>01 / SRINAGAR REGION</span>
            <span>BUILT FOR EXPLORATION</span>
            <span>V.0.1 — FIRST LIGHT</span>
          </div>
        </section>
      )}

      {game.started && (
        <>
          <header className="hud-top">
            <div className="location-card">
              <span className="hud-kicker">CURRENT AREA</span>
              <strong><MapPin size={14} /> {game.location}</strong>
              <small>SRINAGAR · KASHMIR</small>
            </div>
            <div className="hud-right">
              <div className="weather-pill">
                <CloudSun size={16} /> {game.weather}<i />{game.season}
              </div>
              <div className="time-pill"><Clock3 size={15} /> {clock}</div>
              <button className="icon-button" onClick={() => game.set({ paused: true })} aria-label="Pause">
                <Pause size={17} />
              </button>
            </div>
          </header>

          <div className="minimap">
            <div className="map-grid" />
            <div className="map-water" />
            <div className="map-road" />
            <span className="map-player"><LocateFixed size={15} /></span>
            <span className="map-label">SRINAGAR</span>
            <span className="map-north">N</span>
          </div>

          <div className="hud-bottom">
            <div className="control-hint">
              <span>W</span><span>A</span><span>S</span><span>D</span><small>MOVE</small>
              <span className="key-wide">SHIFT</span><small>RUN</small>
            </div>
            <div className="hud-actions">
              <button className="icon-button" aria-label="Audio"><Volume2 size={17} /></button>
              <button className="icon-button" onClick={() => document.documentElement.requestFullscreen?.()} aria-label="Fullscreen">
                <Maximize2 size={17} />
              </button>
              <button className="icon-button" onClick={() => game.set({ paused: true })} aria-label="Settings">
                <Settings2 size={17} />
              </button>
            </div>
          </div>

          <div className="mobile-controls">
            <Joystick onMove={setMobileMove} />
            <div className="mobile-right">
              <button
                className="touch-action"
                onPointerDown={() => setRun(true)}
                onPointerUp={() => setRun(false)}
                onPointerCancel={() => setRun(false)}
              >RUN</button>
              <button className="touch-action jump-button" onPointerDown={() => { jumpPulse.current = true; }}>
                JUMP
              </button>
            </div>
          </div>
        </>
      )}

      {game.started && game.paused && (
        <div className="pause-overlay">
          <section className="pause-panel">
            <div className="panel-top">
              <span className="eyebrow">KASHMIR OPEN WORLD</span>
              <button className="icon-button" onClick={() => game.set({ paused: false })} aria-label="Close pause menu">
                <X size={18} />
              </button>
            </div>
            <h2>PAUSED</h2>
            <p className="panel-sub">Take a moment. The valley will wait.</p>
            <div className="pause-options">
              <button className="primary-button" onClick={() => game.set({ paused: false })}>
                <Play size={15} /> RESUME EXPLORING
              </button>
              <button className="secondary-button" onClick={() => game.set({ settingsOpen: !game.settingsOpen })}>
                <Settings2 size={15} /> SETTINGS
              </button>
              {game.settingsOpen && (
                <div className="settings-list">
                  {settingOptions.map((setting) => (
                    <label key={setting.key}>
                      {setting.label}
                      <select
                        value={game[setting.key]}
                        onChange={(event) => game.set({ [setting.key]: event.target.value })}
                      >
                        {setting.options.map((option) => <option key={option}>{option}</option>)}
                      </select>
                    </label>
                  ))}
                </div>
              )}
              <button
                className="secondary-button"
                onClick={() => game.set({ started: false, paused: false, settingsOpen: false })}
              >
                <Mountain size={15} /> RETURN TO TITLE
              </button>
            </div>
          </section>
        </div>
      )}

      <div className="build-mark">KOW <span>·</span> EARLY ACCESS BUILD</div>
    </main>
  );
}
