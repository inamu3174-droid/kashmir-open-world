import React, { useEffect, useRef, useState } from "react";
import {
  MapPin, CloudSun, Clock3, Play, Pause, Settings2, Volume2,
  Maximize2, X, Mountain, VolumeX
} from "lucide-react";
import GameScene from "./game/GameScene.jsx";
import MapPanel from "./game/map/MapPanel.jsx";
import { useGameStore, DEFAULTS } from "./store/gameStore";
import { AboutPanel, ExplorePanel, GamePanels, MissionCard, SettingsList, SettingsPanel, goTo } from "./components/Panels.jsx";
import { loadSave, writeSave } from "./systems/saveSystem";
import { startAudio } from "./game/audio/sound";
import { resetFleet } from "./game/vehicles/fleet";
import { CAPTURE, setLevel } from "./gfx/level";

function Joystick({ onMove, look = false }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const origin = useRef(null);
  const previous = useRef(null);
  function handleMove(event) {
    if (!origin.current) return;
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;
    const length = Math.max(1, Math.hypot(dx, dy));
    const scale = Math.min(1, 48 / length);
    const x = dx * scale, y = dy * scale;
    setKnob({ x, y });
    if (look) {
      const px = event.clientX - previous.current.x;
      const py = event.clientY - previous.current.y;
      onMove(px, py);
      previous.current = { x: event.clientX, y: event.clientY };
    } else onMove({ x: x / 48, y: -y / 48 });
  }
  function stopMove() {
    origin.current = null;
    previous.current = null;
    setKnob({ x: 0, y: 0 });
    if (!look) onMove({ x: 0, y: 0 });
  }
  return <div className={look ? "joystick look-joystick" : "joystick"}
    onPointerDown={(event) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      origin.current = { x: event.clientX, y: event.clientY };
      previous.current = { x: event.clientX, y: event.clientY };
    }}
    onPointerMove={handleMove} onPointerUp={stopMove} onPointerCancel={stopMove}>
    <div className="joystick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}/>
    {look && <span className="look-mark">LOOK</span>}
  </div>;
}

function MouseLook({ lookRef, enabled }) {
  const pointer = useRef(null);
  if (!enabled) return null;
  return <div className="mouse-look-surface"
    onPointerDown={(event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      pointer.current = { x: event.clientX, y: event.clientY };
    }}
    onPointerMove={(event) => {
      if (!pointer.current) return;
      lookRef.current.x += event.clientX - pointer.current.x;
      lookRef.current.y += event.clientY - pointer.current.y;
      pointer.current = { x: event.clientX, y: event.clientY };
    }}
    onPointerUp={() => { pointer.current = null; }}
    onPointerCancel={() => { pointer.current = null; }}
  />;
}

export default function App() {
  const game = useGameStore();
  const [mobileMove, setMobileMove] = useState({ x: 0, y: 0 });
  const lookRef = useRef({ x: 0, y: 0 });
  const [run, setRun] = useState(false);
  const jumpPulse = useRef(false);
  const interactPulse = useRef(false);
  const [menu, setMenu] = useState(null);
  const hasSave = !game.started && !!loadSave();
  const clock = `${String(Math.floor(game.minutes / 60)).padStart(2, "0")}:${String(game.minutes % 60).padStart(2, "0")}`;

  // One game minute passes each second, and progress is saved as you play.
  useEffect(() => {
    const save = () => { if (useGameStore.getState().started) writeSave(useGameStore.getState()); };
    const tick = window.setInterval(() => {
      const state = useGameStore.getState();
      if (CAPTURE || !state.started || state.paused || state.panel) return;
      state.set({ minutes: (state.minutes + 1) % 1440 });
    }, 1000);
    const saver = window.setInterval(save, 4000);
    window.addEventListener("pagehide", save);
    return () => { window.clearInterval(tick); window.clearInterval(saver); window.removeEventListener("pagehide", save); };
  }, []);

  useEffect(() => {
    if (!game.message) return;
    const timer = window.setTimeout(() => useGameStore.getState().set({ message: null }), 6000);
    return () => window.clearTimeout(timer);
  }, [game.message]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") {
        const state = useGameStore.getState();
        if (state.panel) state.set({ panel: null });
        else if (state.started) state.set({ paused: !state.paused });
      }
      if (event.code === "Space" && useGameStore.getState().started && !useGameStore.getState().paused) {
        jumpPulse.current = true;
      }
      if (event.code === "KeyE" && !event.repeat) interactPulse.current = true;
      // Keys 0 to 9 switch the graphics level.
      if (/^[0-9]$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey && !/INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) {
        setLevel(Number(event.key));
        useGameStore.getState().set({ message: { title: `Graphics level ${event.key}`, text: "Press 0 to 9 to switch", at: Date.now() } });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function startGame(fresh) {
    startAudio();
    if (fresh) {
      resetFleet();
      const { region, money, inventory, mission, openDoors, discovered, minutes, position } = DEFAULTS;
      game.set({ region, money, inventory, mission, openDoors, discovered, minutes, travel: position });
    }
    setMenu(null);
    game.set({ started: true, paused: false, panel: null, message: null });
  }

  function restart() {
    startGame(true);
    game.set({ settingsOpen: false });
  }

  return (
    <main className="game-shell">
      <div className="world-layer">
        <GameScene mobileMove={mobileMove} lookRef={lookRef} jumpPulse={jumpPulse} interactPulse={interactPulse} run={run} />
      </div>

      <MouseLook lookRef={lookRef} enabled={game.started && !game.paused} />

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
            <div className="intro-actions">
              <button className="primary-button" onClick={() => startGame(false)}>
                <Play size={15} fill="currentColor" /> {hasSave ? "CONTINUE" : "PLAY GAME"}
              </button>
              {hasSave && <button className="secondary-button" onClick={() => startGame(true)}>NEW GAME</button>}
              <button className="secondary-button" onClick={() => setMenu("explore")}>EXPLORE KASHMIR</button>
              <button className="secondary-button" onClick={() => setMenu("settings")}>SETTINGS</button>
              <button className="secondary-button" onClick={() => setMenu("about")}>ABOUT</button>
            </div>
            <div className="intro-foot">
              <span>WASD TO MOVE</span>
              <span>DRAG TO LOOK</span>
              <span>SPACE TO JUMP</span>
              <span>M FOR MAP</span>
              <span>E TO INTERACT</span>
            </div>
          </div>
          <div className="intro-bottom">
            <span>01 / SRINAGAR REGION</span>
            <span>BUILT FOR EXPLORATION</span>
            <span>V.0.1 — FIRST LIGHT</span>
          </div>
        </section>
      )}

      {!game.started && menu === "explore" && <ExplorePanel onClose={() => setMenu(null)} onPick={(region) => { startGame(false); goTo(region); }} />}
      {!game.started && menu === "settings" && <SettingsPanel onClose={() => setMenu(null)} />}
      {!game.started && menu === "about" && <AboutPanel onClose={() => setMenu(null)} />}
      {game.started && <GamePanels />}

      {game.started && (
        <>
          <header className="hud-top">
            <div className="location-card">
              <span className="hud-kicker">CURRENT AREA</span>
              <strong><MapPin size={14} /> {game.location}</strong>
              <small>{game.region.toUpperCase()} · KASHMIR</small>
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

          <MissionCard />
          <MapPanel />

          {game.prompt && (
            <button className="interact-prompt" onClick={() => { interactPulse.current = true; }}>
              <kbd>E</kbd> {game.prompt}
            </button>
          )}
          {game.message && (
            <div className="toast" role="status"><strong>{game.message.title}</strong><span>{game.message.text}</span></div>
          )}

          <div className="hud-bottom">
            <div className="control-hint">
              <span>W</span><span>A</span><span>S</span><span>D</span><small>MOVE</small>
              <span className="key-wide">SHIFT</span><small>RUN</small>
            </div>
            <div className="hud-actions">
              <button className="icon-button" aria-label={game.volume ? "Mute" : "Unmute"} onClick={(event) => { event.currentTarget.blur(); startAudio(); game.set({ volume: game.volume ? 0 : 0.6 }); }}>
                {game.volume ? <Volume2 size={17} /> : <VolumeX size={17} />}
              </button>
              <button className="icon-button" onClick={() => document.documentElement.requestFullscreen?.()} aria-label="Fullscreen">
                <Maximize2 size={17} />
              </button>
              <button className="icon-button" onClick={() => game.set({ paused: true })} aria-label="Settings">
                <Settings2 size={17} />
              </button>
            </div>
          </div>

          <div className="mobile-controls">
            <div className="mobile-left"><Joystick onMove={setMobileMove} /><span className="control-label">MOVE</span></div>
            <div className="mobile-right">
              <div className="mobile-look"><Joystick look onMove={(dx,dy) => { lookRef.current.x += dx; lookRef.current.y += dy; }} /></div>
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
              {game.settingsOpen && <SettingsList />}
              <button className="secondary-button" onClick={restart}>RESTART</button>
              <button
                className="secondary-button"
                onClick={() => { writeSave(game); game.set({ started: false, paused: false, settingsOpen: false }); }}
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
