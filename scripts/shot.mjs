// Freeze the game at a chosen moment and save a screenshot.
//   npm run shot -- --level 0 --t 5 --out shots/level0.png
// Options: --minutes 1110 --season Winter --weather Rain --region gulmarg --x 0 --z 14 --width 1600 --height 900
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { createServer } from "vite";
import { chromium } from "playwright";

const names = ["level", "t", "out", "minutes", "season", "weather", "region", "x", "z", "width", "height", "quality"];
const { values: a } = parseArgs({ options: Object.fromEntries(names.map((n) => [n, { type: "string" }])) });
const level = Number(a.level ?? 0), out = a.out ?? `shots/level${level}.png`;
const state = { minutes: Number(a.minutes ?? 570), season: a.season ?? "Summer", weather: a.weather ?? "Clear", region: a.region ?? "srinagar", quality: a.quality ?? "High" };
if (a.x !== undefined || a.z !== undefined) state.position = [Number(a.x ?? 0), Number(a.z ?? 14)];

const server = await createServer({ server: { port: 5199 }, logLevel: "warn" });
await server.listen();
const browser = await chromium.launch({ args: ["--use-angle=default", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
const errors = [];
let page;
try {
  page = await browser.newPage({ viewport: { width: Number(a.width ?? 1600), height: Number(a.height ?? 900) }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${server.resolvedUrls.local[0]}?capture&level=${level}`);
  await page.waitForFunction(() => window.__shot, null, { timeout: 180000 });
  await page.evaluate((options) => window.__shot(options), { t: Number(a.t ?? 5), level, state });
  await mkdir(dirname(out), { recursive: true });
  await page.screenshot({ path: out, timeout: 180000 });
  console.log(`saved ${out}`, await page.evaluate(() => window.__stats));
} catch (error) {
  process.exitCode = 1;
  console.log(`failed: ${error.message}`);
  await page?.screenshot({ path: out, timeout: 60000 }).catch(() => {});
} finally {
  if (errors.length) console.log("Browser errors:\n" + errors.slice(0, 30).join("\n"));
  await browser.close();
  await server.close();
}
