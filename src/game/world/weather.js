// Sky and weather values that drift smoothly from one setting to the next.
export const live = { wet: 0, snow: 0, night: 0 };

const KEYS = [
  // minute, sun direction, sunlight, power, ambient, sky top, horizon, night
  [0, [0.3, 0.6, -0.4], "#9fb6e0", 0.5, 0.35, "#050a18", "#152236", 1],
  [290, [0.3, 0.6, -0.4], "#9fb6e0", 0.5, 0.35, "#050a18", "#152236", 1],
  [360, [1, 0.14, -0.2], "#ffc199", 1.3, 0.55, "#6f87b5", "#e8b9a0", 0],
  [570, [0.6, 0.55, 0.4], "#fff0d5", 2.4, 0.75, "#5b93cf", "#bfd5e0", 0],
  [840, [-0.2, 0.9, 0.3], "#fffaf0", 2.7, 0.8, "#4a86cc", "#b4d2e8", 0],
  [1110, [-1, 0.12, 0.15], "#ff9a55", 1.4, 0.5, "#5a6596", "#e8a070", 0],
  [1210, [0.3, 0.6, -0.4], "#9fb6e0", 0.5, 0.35, "#050a18", "#152236", 1],
  [1440, [0.3, 0.6, -0.4], "#9fb6e0", 0.5, 0.35, "#050a18", "#152236", 1]
];

export const WEATHER = {
  Clear: { near: 500, far: 5600, dim: 1, gray: 0 },
  Cloudy: { near: 150, far: 1500, dim: 0.55, gray: 0.75 },
  Rain: { near: 60, far: 800, dim: 0.4, gray: 0.85 },
  Snow: { near: 40, far: 550, dim: 0.55, gray: 0.8 },
  Fog: { near: 8, far: 220, dim: 0.5, gray: 0.95 }
};

export function skyAt(minutes) {
  let i = 1;
  while (i < KEYS.length - 1 && KEYS[i][0] <= minutes) i++;
  const a = KEYS[i - 1], b = KEYS[i], t = Math.max(0, Math.min(1, (minutes - a[0]) / (b[0] - a[0])));
  return { a, b, t };
}

export function stepGround(weather, dt) {
  const move = (value, target, up, down) => value < target ? Math.min(target, value + up * dt) : Math.max(target, value - down * dt);
  live.wet = move(live.wet, weather === "Rain" ? 1 : 0, 0.15, 0.03);
  live.snow = move(live.snow, weather === "Snow" ? 1 : 0, 0.05, 0.02);
}
