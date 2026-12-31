// Prints the family pictures for the 3D set's frames: node scripts/photo_prints.mjs <out dir>
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import fs from "fs";
import path from "path";
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const J = { beach: ["family", 1240, 880], wedding: ["wedding", 760, 1060], swing: ["birthday", 760, 760], elders: ["grand", 760, 760], birthday: ["baby", 760, 760], selfie: ["selfie", 760, 1000], couple: ["couple", 540, 1100] };
const exe = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: exe, chromiumOptions: { gl: "angle" } });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const [n, [kind, w, h]] of Object.entries(J)) {
  const inputProps = { kind, w, h, flash: 0 };
  const composition = await selectComposition({ serveUrl, id: "PhotoPrint", inputProps, browserExecutable: exe, puppeteerInstance });
  await renderStill({ composition, serveUrl, inputProps, output: `${out}/${n}.png`, browserExecutable: exe, imageFormat: "png", puppeteerInstance });
}
fs.rmSync(serveUrl, { recursive: true, force: true });
await puppeteerInstance.close({ silent: true });
