// Every sound is synthesised in the browser, so there are no audio files to license.
let ctx, master, layers;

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

export function updateAudio({ volume, paused, weather, night, nearWater, speed, driving }) {
  if (!ctx) return;
  const ease = (param, value) => param.setTargetAtTime(value, ctx.currentTime, 0.4);
  ease(master.gain, paused ? 0 : volume);
  ease(layers.wind, weather === "Snow" ? 0.3 : weather === "Clear" ? 0.06 : 0.14);
  ease(layers.rain, weather === "Rain" ? 0.16 : 0);
  ease(layers.water, nearWater ? 0.12 : 0);
  ease(layers.city, night ? 0.08 : 0.2);
  ease(layers.engine, driving ? 0.07 : 0);
  ease(layers.rpm, 45 + Math.abs(speed) * 4);
  if (!paused && !night && weather === "Clear" && Math.random() < 0.04) tone(2200 + Math.random() * 1500, 3400, 0.12, 0.04);
}
