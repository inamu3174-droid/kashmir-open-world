import React from "react";
import { X } from "lucide-react";
import { useGameStore, TIME_PRESETS, timeOfDay } from "../store/gameStore";
import { HILL_REGIONS, REGION_NAMES, spawnOf } from "../game/regions/regions";
import { ITEMS, SHOPS } from "../game/shops/shopData";
import { MISSIONS, currentStep } from "../game/missions/missions";
import { missionEvent } from "../game/player/Player.jsx";

function Panel({ title, onClose, children }) {
  return <div className="pause-overlay panel-overlay">
    <section className="pause-panel" role="dialog" aria-label={title}>
      <div className="panel-top">
        <span className="eyebrow">{title}</span>
        <button className="icon-button" onClick={onClose} aria-label="Close"><X size={18} /></button>
      </div>
      <div className="pause-options">{children}</div>
    </section>
  </div>;
}

const choices = [
  ["GRAPHICS QUALITY", "quality", ["Low", "Medium", "High"]],
  ["SEASON", "season", ["Spring", "Summer", "Autumn", "Winter"]],
  ["WEATHER", "weather", ["Clear", "Cloudy", "Rain", "Snow", "Fog"]]
];
const sliders = [["SOUND VOLUME", "volume", 0, 1], ["MUSIC VOLUME", "music", 0, 1], ["CAMERA SENSITIVITY", "sensitivity", 0.4, 2]];

export function SettingsList() {
  const game = useGameStore();
  return <div className="settings-list">
    {choices.map(([label, key, options]) => <label key={key}>{label}
      <select value={game[key]} onChange={(e) => game.set({ [key]: e.target.value })}>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </label>)}
    <label>TIME OF DAY
      <select value={timeOfDay(game.minutes)} onChange={(e) => game.set({ minutes: TIME_PRESETS[e.target.value] })}>
        {Object.keys(TIME_PRESETS).map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
    {sliders.map(([label, key, min, max]) => <label key={key}>{label}
      <input type="range" min={min} max={max} step="0.05" value={game[key]} onChange={(e) => game.set({ [key]: Number(e.target.value) })} />
    </label>)}
  </div>;
}

export const SettingsPanel = ({ onClose }) => <Panel title="SETTINGS" onClose={onClose}><SettingsList /></Panel>;

export const AboutPanel = ({ onClose }) => <Panel title="ABOUT" onClose={onClose}>
  <p className="panel-sub">Kashmir Open World is an exploration game set in Srinagar, Gulmarg, Pahalgam and Sonamarg. Places are approximate and compressed, and every model, texture and sound is generated in code.</p>
  <p className="panel-sub">WASD move · Shift run · Space jump · E interact · M map · Esc pause. On touch screens use the on-screen sticks and buttons.</p>
</Panel>;

export function RegionList({ onPick, current }) {
  return Object.entries(REGION_NAMES).map(([id, name]) => <button key={id} className="secondary-button" disabled={id === current} onClick={() => onPick(id)}>
    {name.toUpperCase()}{id === current ? " · YOU ARE HERE" : ""}
  </button>);
}
export const ExplorePanel = ({ onClose, onPick }) => <Panel title="EXPLORE KASHMIR" onClose={onClose}>
  <p className="panel-sub">Choose where to begin.</p>
  <RegionList onPick={onPick} />
</Panel>;

export function goTo(region) {
  useGameStore.getState().set({ region, travel: spawnOf(region), panel: null, location: REGION_NAMES[region],
    message: { title: REGION_NAMES[region], text: HILL_REGIONS[region]?.tagline || "The summer capital, on the Jhelum and Dal Lake.", at: Date.now() } });
}

// Shop counter and tourist bus, opened from inside the game.
export function GamePanels() {
  const game = useGameStore();
  if (!game.panel) return null;
  const close = () => game.set({ panel: null });
  if (game.panel.type === "travel") return <Panel title="TOURIST BUS" onClose={close}><RegionList current={game.region} onPick={goTo} /></Panel>;

  const shop = SHOPS.find((s) => s.id === game.panel.id);
  function buy(item) {
    const state = useGameStore.getState(), price = ITEMS[item][1];
    if (state.money < price) return;
    state.set({ money: state.money - price, inventory: { ...state.inventory, [item]: (state.inventory[item] || 0) + 1 } });
    missionEvent({ type: "buy", item });
  }
  return <Panel title={shop.name.toUpperCase()} onClose={close}>
    <p className="panel-sub">{shop.keeper}: “Welcome. What would you like?” You have ₹{game.money}.</p>
    {shop.stock.map((item) => <button key={item} className="secondary-button shop-item" disabled={game.money < ITEMS[item][1]} onClick={() => buy(item)}>
      <span>{ITEMS[item][0]}{game.inventory[item] ? ` (you have ${game.inventory[item]})` : ""}</span><span>₹{ITEMS[item][1]}</span>
    </button>)}
  </Panel>;
}

export function MissionCard() {
  const mission = useGameStore((s) => s.mission), money = useGameStore((s) => s.money);
  const step = currentStep(mission);
  return <div className="mission-card">
    <span className="hud-kicker">{step ? MISSIONS[mission.index].title.toUpperCase() : "ALL MISSIONS COMPLETE"} · ₹{money}</span>
    <span>{step ? step.text : "Explore the valley as you like."}</span>
  </div>;
}
