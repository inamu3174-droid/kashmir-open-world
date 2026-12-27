// Every sound is synthesised in the browser, so there are no audio files to license.
let ctx, master, layers, musicGain, nextNote = 0, degree = 3;
// A slow, plucked melody over a soft drone, written for this game.
const SCALE = [220, 233.1, 277.2, 293.7, 329.6, 349.2, 415.3, 440, 466.2, 554.4];

function pluck(frequency, when, length, volume) {
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = "triangle"; osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(volume, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(gain).connect(musicGain);
  osc.start(when); osc.stop(when + length);
}

function playMusic() {
  if (ctx.currentTime < nextNote) return;
  degree = Math.max(0, Math.min(SCALE.length - 1, degree + Math.floor(Math.random() * 5) - 2));
  const when = ctx.currentTime + 0.05;
  pluck(SCALE[degree], when, 1.6, 0.12);
  if (Math.random() < 0.18) pluck(110, when, 4, 0.1);
  nextNote = when + [0.35, 0.7, 0.7, 1.4][Math.floor(Math.random() * 4)];
}

function noise(type, frequency) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = buffer; source.loop = true;
  filter.type = type; filter.frequency.value = frequency;
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(master);
  source.start();
  return gain.gain;
}

// Browsers only allow audio after a tap or click, so call this from a button.
export function startAudio() {
  if (ctx) return ctx.resume();
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  ctx = new Context();
  document.addEventListener("visibilitychange", () => (document.hidden ? ctx.suspend() : ctx.resume()));
  master = ctx.createGain();
  master.connect(ctx.destination);
  musicGain = ctx.createGain();
  musicGain.connect(master);
  const engine = ctx.createOscillator(), engineFilter = ctx.createBiquadFilter(), engineGain = ctx.createGain();
  engine.type = "sawtooth"; engineFilter.type = "lowpass"; engineFilter.frequency.value = 220; engineGain.gain.value = 0;
  engine.connect(engineFilter).connect(engineGain).connect(master);
  engine.start();
  layers = {
    wind: noise("lowpass", 380), rain: noise("highpass", 1800), water: noise("bandpass", 620), city: noise("lowpass", 160),
    engine: engineGain.gain, rpm: engine.frequency
  };
}

function tone(from, to, length, volume) {
  const osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
  osc.frequency.setValueAtTime(from, now);
  osc.frequency.exponentialRampToValueAtTime(to, now + length);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + length);
  osc.connect(gain).connect(master);
  osc.start(now); osc.stop(now + length);
}

export const footstep = () => ctx && tone(140, 50, 0.07, 0.12);

export function updateAudio({ volume, music, paused, weather, night, nearWater, speed, driving }) {
  if (!ctx) return;
  const ease = (param, value) => param.setTargetAtTime(value, ctx.currentTime, 0.4);
  ease(master.gain, paused ? 0 : volume);
  ease(musicGain.gain, music);
  if (music > 0 && !paused) playMusic();
  ease(layers.wind, weather === "Snow" ? 0.3 : weather === "Clear" ? 0.06 : 0.14);
  ease(layers.rain, weather === "Rain" ? 0.16 : 0);
  ease(layers.water, nearWater ? 0.12 : 0);
  ease(layers.city, night ? 0.08 : 0.2);
  ease(layers.engine, driving ? 0.07 : 0);
  ease(layers.rpm, 45 + Math.abs(speed) * 4);
  if (!paused && !night && weather === "Clear" && Math.random() < 0.04) tone(2200 + Math.random() * 1500, 3400, 0.12, 0.04);
}
