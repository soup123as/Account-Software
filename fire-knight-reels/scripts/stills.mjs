// Stills of any composition as a contact sheet, many at once from one kept bundle.
//
// usage: node scripts/stills.mjs <compId> <name> <scale> <f1,f2,...|every:N[:from:to]> ['<props json>']
//   e.g. node scripts/stills.mjs SantaDriver cuts 0.3 every:30 '{"showSafe":true,"audio":null}'
//        node scripts/stills.mjs SantaDriverThumbnail cover 1 0
//   It prints the path of the contact sheet; the single frames lie beside it.
//
// Against scripts/frames.mjs: the webpack bundle is kept for as long as src/ and public/ (without public/audio)
// stay the same, and seven tabs render at once. 28 frames at 0.3 take 12 to 18 s.
//   TABS=<n>            tabs at once (7)
//   COLS=<n>            columns of the sheet (5)
//   FK_STILLS=<folder>  where the sheets and the kept bundle go (a folder in the system's temp directory)
// One call at a time: a second one may replace the bundle that the first one is reading.
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [id, name, scale, spec, props = "{}"] = process.argv.slice(2);
if (!spec) {
  console.error("usage: node scripts/stills.mjs <compId> <name> <scale> <f1,f2,...|every:N[:from:to]> ['<props json>']");
  process.exit(1);
}
const inputProps = JSON.parse(props);
const root = process.env.FK_STILLS ?? path.join(os.tmpdir(), "fk-stills");
const out = path.join(root, `${name}-${Date.now()}`);
fs.mkdirSync(out, { recursive: true });

const CHROME = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = fs.existsSync(CHROME) ? CHROME : null;

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const sources = [...walk("src"), ...walk("public").filter((f) => !f.startsWith(path.join("public", "audio") + path.sep))];
const key = createHash("md5").update(sources.map((f) => `${f}:${fs.statSync(f).mtimeMs}`).join("|")).digest("hex").slice(0, 12);
const bundles = path.join(root, "bundle");
const serveUrl = path.join(bundles, key);
if (!fs.existsSync(path.join(serveUrl, "index.html"))) {
  fs.rmSync(bundles, { recursive: true, force: true });
  fs.mkdirSync(bundles, { recursive: true });
  await bundle({ entryPoint: path.resolve("src/index.ts"), outDir: serveUrl });
}

const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, browserExecutable });
let frames;
if (spec.startsWith("every:")) {
  const [step, from = 0, to = composition.durationInFrames] = spec.split(":").slice(1).map(Number);
  frames = Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);
} else frames = spec.split(",").map(Number);

const queue = frames.map((frame, i) => ({ frame, i }));
const tab = async () => {
  for (let job = queue.shift(); job; job = queue.shift()) {
    const output = path.join(out, `${String(job.i).padStart(3, "0")}_f${job.frame}.jpg`);
    await renderStill({ serveUrl, composition, frame: job.frame, output, imageFormat: "jpeg", jpegQuality: 90, scale: Number(scale), inputProps, puppeteerInstance: browser, browserExecutable, logLevel: "error" });
  }
};
await Promise.all(Array.from({ length: Number(process.env.TABS ?? 7) }, tab));
await browser.close({ silent: true });
execFileSync("python3", [path.resolve("scripts/sheet.py"), out, process.env.COLS ?? "5"], { stdio: "inherit" });
