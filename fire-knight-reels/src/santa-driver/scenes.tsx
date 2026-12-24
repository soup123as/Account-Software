import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Handset } from "../call/Handset";
import { C, E, FONT, SAFE, TYPE, ip, noise1, prog, rand } from "../fk/theme";
import { Display, Label, Reticle, Stack, TypeOn } from "../fk/ui";
import { Cam, toScreen } from "../shop/fx";
import { TopFade } from "../shop/scenes1";
import { Drive, GIFT } from "./Drive";
import { HomeStreet, SPOT } from "./Home";
import { Ride } from "./Ride";
import { Street, VAN_X } from "./Street";
import { HEART, TaxiProps, bay } from "./Taxi";
import { ON_LEAD, Shot, Spot, Tag, ats, leave, mixCam, move, push } from "./kit";
import { X_LEN, X_START } from "./timing";

/* ------------------------------------------------------------------ */
/* Small things the scenes share                                       */
/* ------------------------------------------------------------------ */
/** A lamp switched on: on, a dip, then up. */
export const flick = (f: number, t0: number) => (f < t0 ? 0 : f < t0 + 2 ? 0.8 : f < t0 + 4 ? 0.25 : ip(f, [t0 + 4, t0 + 9], [0.6, 1]));
/** The hazard lamps: on half of every 22 frames. */
export const blink = (f: number, t0: number) => (f < t0 ? 0 : (f - t0) % 22 < 11 ? 1 : 0);
/** The open car's outline thins as the camera closes in. */
const lineAt = (z: number) => 2.6 * Math.pow(z, -0.74);
const RUN = 46; // px a frame that the night road goes past
/** Distance along the night road: one clock for every shot that has it, so the cuts match. */
const roadAt = (scene: "risk" | "fire" | "sense" | "spray", f: number) => (X_START[scene] + f) * RUN;

const WIDE: Cam = { z: 1.1, cx: 520, cy: 1130, ay: 1050 };
const BAY: Cam = { z: 4.2, cx: 257, cy: 1163, ay: 1085 };
const BAY_FAR: Cam = { z: 3.1, cx: 272, cy: 1160, ay: 1085 };
const ghost = (z: number) => ip(z, [1.7, 3], [0, 1]);
/** In a close-up the head lamp steps back, so that the bay is what is lit. */
const lampAt = (z: number) => 1 - 0.68 * ghost(z);

/* ------------------------------------------------------------------ */
/* 1-2 STREET - "Har Santa laal kapdon mein nahi aata. Koi taxi chalata */
/* hai. Koi delivery karta hai."                                       */
/* Frame 0 is the poster: a taxi on a Christmas street, and in the wet  */
/* road under it Santa's sleigh. On "taxi" the roof sign and the lamps  */
/* come on and the reflection turns into the taxi's own; in the pause   */
/* the camera swings along the kerb to the loaded mini-truck.          */
/* ------------------------------------------------------------------ */
const STREET_LEN = X_LEN.street + X_LEN.van;
export const S1Street: React.FC = () => {
  const f = useCurrentFrame();
  const k = ats("street", "koi", "taxi", "chalata", "chalataHai");
  const v = ats("street", "koi2", "delivery", "karta", "kartaHai");
  const on = k[1];
  const p0 = X_LEN.street - 6;
  const p1 = p0 + 17;
  const pan = (x: number) => ip(x, [p0, p1], [0, 1], E.inOut);
  const a = push({ z: 1, cx: 540, cy: 1080, ay: 960 }, f, 0, p0, 0.05);
  const b = push({ z: 0.98, cx: VAN_X + 372, cy: 1080, ay: 960 }, f, p1, STREET_LEN, 0.03);
  const cam = mixCam(a, b, pan(f));
  const blur = Math.min(34, Math.abs(pan(f + 0.5) - pan(f - 0.5)) * 1160 * 0.26);
  const sleigh = 1 - prog(f, on - 1, on + 22, E.inOut);
  const stir = sleigh > 0 && sleigh < 1 ? Math.sin(Math.PI * sleigh) : 0;
  const lamp = flick(f, on - ON_LEAD);
  const o1 = leave(k[0]);
  const o2 = leave(v[0]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        {/* in sRGB: blurred in linear light, 8 bits crush the dark road into one hard step */}
        <filter id="swing" x="-6%" y="0%" width="112%" height="100%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: blur > 0.6 ? "url(#swing)" : undefined }}>
        <Shot cam={cam}>
          <Street t={f} taxi={{ sign: 0.16 + 0.84 * lamp, lights: 0.1 + 0.9 * lamp }} sleigh={sleigh} ripple={1 + 3 * stir} van={f > p0 - 2} />
        </Shot>
      </AbsoluteFill>
      <TopFade to={800} />
      <Stack top={380}>
        <Display words={["HAR", { w: "SANTA", c: C.gold }]} at={-70} out={o1} />
        <TypeOn words={["laal", "kapdon", "mein"]} at={-60} out={o1} color={C.fa} />
        <TypeOn words={["nahi", "aata."]} at={-40} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Koi"]} heard={[k[0]]} out={o2} color={C.fa} />
        <Display words={[{ w: "TAXI", c: C.gold }]} heard={[k[1]]} out={o2} />
        <TypeOn words={["chalata", "hai."]} heard={[k[2], k[3]]} out={o2} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Koi"]} heard={[v[0]]} out={STREET_LEN - 7} color={C.fa} />
        <Display words={[{ w: "DELIVERY", c: C.gold }]} heard={[v[1]]} out={STREET_LEN - 7} />
        <TypeOn words={["karta", "hai."]} heard={[v[2], v[3]]} out={STREET_LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3 DAY - "Koi subah se shaam tak gaadi chalakar apna ghar chalata hai. */
/* Aur ghar par koi uske laaye hue gifts ka nahi…"                     */
/* A whole working day through one windscreen: day on "subah", dusk on   */
/* "shaam", night by "apna ghar". Then the camera goes to the present on */
/* the dashboard, and on "nahi" the light leaves it.                    */
/* ------------------------------------------------------------------ */
export const S3Day: React.FC = () => {
  const f = useCurrentFrame();
  const a = ats("day", "koi3", "subah", "se", "shaam", "tak");
  const b = ats("day", "gaadi", "chalakar", "apna");
  const c = ats("day", "ghar", "chalata2", "chalata2Hai");
  const g = ats("day", "aur", "ghar2", "par", "koi4");
  const h = ats("day", "uske", "laaye", "hue");
  const i = ats("day", "gifts", "ka", "giftsNahi");
  const LEN = X_LEN.day;
  const tod = ip(f, [0, a[0], a[1] + 3, a[2] + 4, a[4], b[0] + 9, c[0] + 2], [0.05, 0.3, 0.85, 1.05, 1.8, 2.2, 3]);
  const day = Math.max(0, 1 - Math.abs(tod - 1));
  const wide: Cam = { z: 1, cx: 540, cy: 960, ay: 940 };
  const cam = push(move(push(wide, f, 0, g[0], 0.05), { z: 2.5, cx: GIFT.x + 26, cy: GIFT.y - 62, ay: 1070 }, f, g[0] - 4, i[0] + 2), f, i[0] + 2, LEN, 0.04);
  const dark = prog(f, i[2] - 2, i[2] + 10);
  const out1 = leave(g[0]);
  const out2 = LEN - 7;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.42 - 0.2 * day}>
        <Drive t={f} s={f * 0.52 + 30} tod={tod} speedo={0.42 + 0.03 * noise1(f * 0.05, 9)} home={0.32 * prog(f, g[0], i[0]) * (1 - dark)} />
      </Shot>
      <AbsoluteFill style={{ background: "#000", opacity: 0.2 * day + 0.42 * dark }} />
      <Spot x={540} y={1080} r={720} o={prog(f, g[0] + 10, i[0])} />
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Koi", "subah", "se", "shaam", "tak"]} heard={a} out={out1} color={C.fa} />
        <TypeOn words={["gaadi", "chalakar", "apna"]} heard={b} out={out1} color={C.fa} />
        <Display words={[{ w: "GHAR", c: C.gold }, "CHALATA", "HAI."]} heard={c} out={out1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Aur", "ghar", "par", "koi"]} heard={g} out={out2} color={C.fa} />
        <TypeOn words={["uske", "laaye", "hue"]} heard={h} out={out2} color={C.fa} />
        <Display words={[{ w: "GIFTS", c: C.gold }, "KA", "NAHI…"]} heard={i} out={out2} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4 HOME - "…uske lautne ka intezaar karta hai."                       */
/* The house, the lit window, and next to it the empty parking space.   */
/* On "intezaar" somebody inside moves the curtain. Nobody is seen.     */
/* ------------------------------------------------------------------ */
export const S4Home: React.FC = () => {
  const f = useCurrentFrame();
  const u = ats("home", "uske2");
  const l = ats("home", "lautne", "lautneKa");
  const w = ats("home", "intezaar", "karta2", "karta2Hai");
  const LEN = X_LEN.home;
  const cam = move({ z: 0.84, cx: 760, cy: 1300, ay: 1240 }, { z: 0.98, cx: 730, cy: 1300, ay: 1262 }, f, -6, LEN + 4);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <HomeStreet t={f + 60} peek={0.92 * prog(f, w[0] - 3, w[0] + 13, E.inOut) + 0.04 * noise1(f * 0.08, 3)} porch={0.5} />
      </Shot>
      <TopFade to={740} />
      <Stack top={380}>
        <TypeOn words={["uske"]} heard={u} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "LAUTNE", c: C.gold }, "KA"]} heard={l} out={LEN - 7} />
        <TypeOn words={["intezaar", "karta", "hai."]} heard={w} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5 RISK - "Lekin gaadi ke andar ek electrical fault ya overheating,   */
/* kab emergency ban jaaye, pata nahi chalta."                         */
/* The taxi on the night road. Its front opens on "andar"; the exhaust  */
/* manifold starts to glow by "overheating"; on "emergency" the rubber  */
/* hose over it sags towards it; on "pata nahi" the bonnet closes and   */
/* the car is a car again.                                             */
/* ------------------------------------------------------------------ */
export const S5Risk: React.FC = () => {
  const f = useCurrentFrame();
  const a = ats("risk", "lekin", "gaadi2", "ke", "andar");
  const b = ats("risk", "ek", "electrical", "fault", "ya");
  const o = ats("risk", "overheating");
  const k = ats("risk", "kab");
  const e = ats("risk", "emergency");
  const j = ats("risk", "ban", "jaaye");
  const p = ats("risk", "pata", "pataNahi", "chalta");
  const LEN = X_LEN.risk;
  const close = prog(f, p[0] - 5, p[0] + 15, E.inOut);
  let cam = move(push(WIDE, f, 0, 30, 0.03), BAY_FAR, f, a[1] - 2, b[1] + 4);
  cam = push(cam, f, b[1] + 4, p[0] - 6, 0.12);
  cam = mixCam(cam, WIDE, prog(f, p[0] - 6, p[0] + 26, E.cam));
  const heat = ip(f, [b[0], o[0] - 4, o[0] + 12, e[0] + 6, p[0]], [0.03, 0.2, 0.55, 0.72, 0.86]);
  const out1 = leave(k[0]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Ride
          t={f}
          s={roadAt("risk", f)}
          near={ghost(cam.z)}
          taxi={{ lights: lampAt(cam.z), sign: 1, xf: prog(f, a[2] - 4, a[3] + 10, E.inOut) * (1 - close), heat, sag: ip(f, [e[0], p[0]], [0, 0.55], E.inOut), smoke: ip(f, [e[0] + 6, p[0]], [0, 0.3]), ghostWheel: ghost(cam.z), line: lineAt(cam.z) }}
        />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Lekin", "gaadi", "ke", "andar"]} heard={a} out={out1} color={C.fa} />
        <TypeOn words={["ek", "electrical", "fault", "ya"]} heard={b} out={out1} color={C.fa} />
        <Display words={[{ w: "OVERHEATING,", c: C.gold }]} heard={o} out={out1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["kab"]} heard={k} out={LEN - 8} color={C.fa} />
        <Display words={[{ w: "EMERGENCY", c: C.gold }]} heard={e} out={LEN - 8} />
        <TypeOn words={["ban", "jaaye,"]} heard={j} out={LEN - 8} color={C.fa} />
        <TypeOn words={["pata", "nahi", "chalta."]} heard={p} out={LEN - 8} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6 POV - "Sochiye, aap driving kar rahe hain"                         */
/* The driver's seat at night. Everything is calm. The voice runs on    */
/* into the next shot without a breath, so the caption leaves with the  */
/* cut.                                                                */
/* ------------------------------------------------------------------ */
export const S6Pov: React.FC = () => {
  const f = useCurrentFrame();
  const a = ats("pov", "sochiye", "aap");
  const d = ats("pov", "driving");
  const k = ats("pov", "kar", "rahe", "hain");
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={push({ z: 1, cx: 540, cy: 960, ay: 940 }, f, 0, X_LEN.pov, 0.05)}>
        <Drive t={f + 300} s={f * 0.52 + 210} tod={3} speedo={0.44 + 0.02 * noise1(f * 0.05, 9)} />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Sochiye,", "aap"]} heard={a} color={C.fa} />
        <Display words={[{ w: "DRIVING", c: C.gold }]} heard={d} />
        <TypeOn words={["kar", "rahe", "hain"]} heard={k} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7 FIRE - "aur bonnet ke andar aag shuru ho chuki hai. Toh bonnet ke  */
/* andar... kaun dekh raha hai?"                                       */
/* The same moment under the bonnet: the hose lies on the red manifold, */
/* smokes, and catches on "aag". For the question the camera pulls back  */
/* to the whole car on an empty road: nobody is looking.                */
/* ------------------------------------------------------------------ */
export const S7Fire: React.FC = () => {
  const f = useCurrentFrame();
  const a = ats("fire", "aur2", "bonnet", "ke2", "andar2");
  const g = ats("fire", "aag", "shuru");
  const h = ats("fire", "ho", "chuki", "chukiHai");
  const t = ats("fire", "toh", "bonnet2", "ke3", "andar3");
  const k = ats("fire", "kaun", "dekh");
  const r = ats("fire", "raha", "rahaHai");
  const LEN = X_LEN.fire;
  let cam = push(BAY, f, 0, t[0], 0.06);
  cam = mixCam(cam, { ...WIDE, z: 1.16 }, prog(f, t[2] - 4, k[0] + 6, E.cam));
  cam = push(cam, f, k[0] + 6, LEN, 0.03);
  const flame = ip(f, [g[0] - 2, g[0] + 8, h[2], t[0], k[0]], [0, 0.34, 0.62, 0.8, 0.95]);
  const o1 = leave(t[0]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Ride
          t={f + 200}
          s={roadAt("fire", f)}
          near={ghost(cam.z)}
          taxi={{ lights: lampAt(cam.z), sign: 1, xf: 1, heat: ip(f, [0, g[0]], [0.88, 1]), sag: ip(f, [0, g[0] - 6], [0.55, 1], E.inOut), smoke: ip(f, [0, g[0]], [0.35, 1]), flame, ghostWheel: ghost(cam.z), line: lineAt(cam.z) }}
        />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["aur", "bonnet", "ke", "andar"]} heard={a} out={o1} color={C.fa} />
        <Display words={[{ w: "AAG", c: C.gold }, "SHURU"]} heard={g} out={o1} />
        <TypeOn words={["ho", "chuki", "hai."]} heard={h} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Toh", "bonnet", "ke", "andar..."]} heard={t} out={LEN - 8} color={C.fa} />
        <Display words={[{ w: "KAUN", c: C.gold }, "DEKH"]} heard={k} out={LEN - 8} />
        <Display words={["RAHA", "HAI?"]} heard={r} out={LEN - 8} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 8 PRODUCT - "The Sentinel. Aag aur tezi se badhti garmi"             */
/* The brochure's render on a studio card. On "Aag" the card shows one  */
/* sensor module close, and what it senses is named on its word.        */
/* ------------------------------------------------------------------ */
const Senses: React.FC<{ heard?: number[][]; out?: number }> = ({ heard, out }) => {
  const t = (i: number) => (heard ? { heard: heard[i] } : { at: -200 });
  return (
    <>
      <TypeOn words={["Aag", "aur", "tezi", "se"]} {...t(0)} out={out} color={C.fa} />
      <TypeOn words={["badhti", "garmi"]} {...t(1)} out={out} color={C.fa} />
    </>
  );
};

const CARD = { w: 840, h: 560, top: 820 };
export const S8Product: React.FC = () => {
  const f = useCurrentFrame();
  const n = ats("product", "the", "sentinel");
  const a = ats("product", "aag2", "aur3", "tezi", "se2");
  const b = ats("product", "badhti", "garmi");
  const LEN = X_LEN.product;
  const p = prog(f, -2, 11, E.out);
  const m = prog(f, a[0] - 12, a[0] - 1, E.inOut); // the system gives way to one module, there as the voice goes on
  const sweep = ip(f, [n[1], n[1] + 28], [-30, 130], E.inOut);
  const W = 780;
  const Hh = (W * 343) / 941;
  const MW = 860;
  const MH = (MW * 568) / 800;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <div
        style={{
          position: "absolute",
          left: 540 - CARD.w / 2,
          top: CARD.top,
          width: CARD.w,
          height: CARD.h,
          borderRadius: 28,
          overflow: "hidden",
          background: "#ffffff",
          boxShadow: "0 40px 120px rgba(0,0,0,0.75), 0 0 0 1px rgba(250,250,250,0.08)",
          opacity: p,
          translate: `0 ${(1 - p) * 50}px`,
          scale: `${0.96 + 0.04 * p}`,
          filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
        }}
      >
        <div style={{ position: "absolute", inset: 0, opacity: 1 - m, scale: `${1 + 0.5 * m}`, transformOrigin: "88% 62%" }}>
          <div style={{ position: "absolute", left: CARD.w / 2 - 330, top: CARD.h / 2 + 122, width: 660, height: 44, borderRadius: "50%", background: "rgba(0,0,0,0.3)", filter: "blur(22px)" }} />
          <Img src={staticFile("product/sentinel-brochure.png")} style={{ position: "absolute", left: (CARD.w - W) / 2, top: (CARD.h - Hh) / 2 - 6, width: W, height: Hh, scale: `${1 + prog(f, 0, LEN) * 0.035}` }} />
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: m }}>
          <Img src={staticFile("product/sentinel-module.png")} style={{ position: "absolute", left: -150, top: (CARD.h - MH) / 2, width: MW, height: MH, scale: `${0.94 + 0.06 * m + prog(f, a[0], LEN) * 0.03}` }} />
        </div>
        {/* the renders sit on white: grade the card to a studio light grey */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #e4e4e4 0%, #d6d6d6 55%, #bdbdbd 100%)", mixBlendMode: "multiply" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.28) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
      </div>
      <Tag x={680} y={CARD.top + 196} p={prog(f, a[0] - ON_LEAD, a[0] + 6, E.out)}>
        Flame
      </Tag>
      <Tag x={680} y={CARD.top + 264} p={prog(f, b[1] - ON_LEAD, b[1] + 6, E.out)}>
        Rising heat
      </Tag>
      <div style={{ position: "absolute", left: 120, top: CARD.top + CARD.h + 30, opacity: prog(f, n[1] + 4, n[1] + 14) }}>
        <Label style={{ color: C.silver }}>
          The Sentinel <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={380}>
        <Display words={["THE", { w: "SENTINEL.", c: C.gold }]} heard={n} out={leave(a[0])} />
      </Stack>
      <Stack top={380}>
        <Senses heard={[a, b]} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* The viewfinder on the fire: brackets that close on it               */
/* ------------------------------------------------------------------ */
const Finder: React.FC<{ cam: Cam; p: number; lock: number; w?: number; h?: number }> = ({ cam, p, lock, w = 300, h = 290 }) => {
  if (p <= 0) return null;
  const c = bay(HEART.x, HEART.y - 66);
  const s = toScreen(cam, c.x, c.y);
  const k = (cam.z / BAY.z) * (1.5 - 0.5 * lock);
  return <Reticle x={s.x - (w * k) / 2} y={s.y - (h * k) / 2} w={w * k} h={h * k} color={lock >= 1 ? C.gold : "rgba(250,250,250,0.85)"} p={p} len={44 * k} thick={3} />;
};

/* ------------------------------------------------------------------ */
/* 9 SENSE - "detect karta hai."                                       */
/* Back under the same bonnet, now with a Sentinel module on the        */
/* firewall: the viewfinder locks on the flame on "detect" and the       */
/* module's light turns red.                                           */
/* ------------------------------------------------------------------ */
export const S9Sense: React.FC = () => {
  const f = useCurrentFrame();
  const d = ats("sense", "detect", "karta3", "karta3Hai");
  const LEN = X_LEN.sense;
  const cam = push({ ...BAY, z: 4.05 }, f, 0, LEN, 0.05);
  const lock = prog(f, d[0] - 4, d[0] + 5, E.out);
  const st = prog(f, d[0], d[0] + 4);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Ride t={f + 420} s={roadAt("sense", f)} near={ghost(cam.z)}
          taxi={{ lights: lampAt(cam.z), sign: 1, xf: 1, heat: 1, sag: 1, smoke: 0.9, flame: 0.82, sentinel: 1, state: st, fov: prog(f, -4, 10, E.out), ghostWheel: 1, line: lineAt(cam.z) }} />
      </Shot>
      <Finder cam={cam} p={prog(f, -3, 4)} lock={lock} />
      <TopFade to={800} />
      <Stack top={380}>
        <Senses out={LEN - 7} />
        <Display words={[{ w: "DETECT", c: C.gold }, "KARTA", "HAI."]} heard={d} out={LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 10 ALERT - "Phone par alert bhejta hai."                             */
/* A phone by itself on black, so the picture does not say whose it is. */
/* The banner drops on "alert". What is on the screen is illustrative.  */
/* ------------------------------------------------------------------ */
export const S10Alert: React.FC = () => {
  const f = useCurrentFrame();
  const ph = ats("alert", "phone", "par2");
  const al = ats("alert", "alert", "bhejta", "bhejtaHai");
  const LEN = X_LEN.alert;
  const up = prog(f, -3, 12, E.out);
  const p = prog(f, al[0] - ON_LEAD, al[0] + 8, E.out);
  const buzz = f >= al[0] && f < al[0] + 14 ? Math.sin(f * 2.7) * 3 * (1 - (f - al[0]) / 14) : 0;
  const k = 1.42 + 0.05 * prog(f, 0, LEN);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 620px 520px at 540px 1130px, rgba(227,40,28,${0.16 * p}) 0%, rgba(0,0,0,0) 100%)` }} />
      <div style={{ position: "absolute", left: 540 - 190, top: 750, transformOrigin: "50% 0%", scale: `${k}`, translate: `${buzz}px ${(1 - up) * 90}px`, opacity: up }}>
        <Handset
          screen="lock"
          t={f}
          time="9:12"
          day="Thursday, 24 December"
          notes={[{ app: "THE SENTINEL", title: "Fire detected", body: "Engine bay · Module 1", danger: true, p }]}
        />
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 1330px, rgba(0,0,0,0.92) 1560px, #000 1700px)" }} />
      <Stack top={380}>
        <TypeOn words={["Phone", "par"]} heard={ph} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "ALERT", c: C.gold }, "BHEJTA", "HAI."]} heard={al} out={LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 11 SPRAY - "Aur jahan aag hai, wahin... automatic suppression shuru  */
/* kar sakta hai."                                                     */
/* The whole car in x-ray: cylinder in the boot, a module in the cabin   */
/* and one in the engine bay, and only one place burning. On "wahin" the */
/* camera goes there; on "suppression" that module discharges its water  */
/* mist on to the fire. Nothing electrical is drawn in the bay. The      */
/* flame sinks into the mist; the picture does not say it is out.        */
/* ------------------------------------------------------------------ */
export const S11Spray: React.FC = () => {
  const f = useCurrentFrame();
  const a = ats("spray", "aur4", "jahan", "aag3", "hai", "wahin");
  const s = ats("spray", "automatic");
  const u = ats("spray", "suppression");
  const k = ats("spray", "shuru2", "kar2", "sakta", "saktaHai");
  const LEN = X_LEN.spray;
  let cam = push({ ...WIDE, z: 1.14, cx: 538 }, f, 0, a[4] - 6, 0.03);
  cam = mixCam(cam, BAY, prog(f, a[4] - 6, a[4] + 20, E.cam));
  cam = push(cam, f, a[4] + 20, LEN, 0.05);
  const go = u[0] - 2;
  const mist = prog(f, go, go + 6);
  const down = ip(f, [go + 4, go + 34], [0, 1], E.inOut);
  const lock = prog(f, a[2] - 4, a[2] + 5, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Ride
          t={f + 520}
          s={roadAt("spray", f)}
          near={ghost(cam.z)}
          taxi={{
            lights: lampAt(cam.z),
            sign: 1,
            xf: 1,
            xb: 1,
            sentinel: 1,
            state: 1,
            heat: 1 - 0.42 * down,
            sag: 1,
            smoke: 0.9 - 0.35 * down,
            flame: 0.85 - 0.71 * down,
            mist,
            ghostWheel: ghost(cam.z),
            line: lineAt(cam.z),
          }}
        />
      </Shot>
      <Finder cam={cam} p={prog(f, a[2] - 6, a[2] + 2) * (1 - prog(f, go - 2, go + 6))} lock={lock} />
      <TopFade to={800} />
      <Stack top={372}>
        <TypeOn words={["Aur", "jahan", "aag", "hai,", "wahin..."]} heard={a} out={LEN - 8} color={C.fa} />
        <Display words={[{ w: "AUTOMATIC", c: C.gold }]} heard={s} out={LEN - 8} size={104} />
        <Display words={["SUPPRESSION"]} heard={u} out={LEN - 8} size={104} />
        <TypeOn words={["shuru", "kar", "sakta", "hai."]} heard={k} out={LEN - 8} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 12 STOP - "Taaki aapka poora dhyaan... gaadi safely rokne par rahe." */
/* The driver's seat again. The hazard lamps start, the car runs out on */
/* to the shoulder and stands on "rahe". A thin haze over the bonnet.    */
/* ------------------------------------------------------------------ */
const V0 = 0.44; // metres a frame before the brakes
export const S12Stop: React.FC = () => {
  const f = useCurrentFrame();
  const a = ats("stop", "taaki", "aapka");
  const d = ats("stop", "poora", "dhyaan");
  const g = ats("stop", "gaadi3", "safely", "rokne", "par3", "rahe2");
  const LEN = X_LEN.stop;
  const b0 = 14;
  const b1 = LEN - 10; // standing still
  const n = b1 - b0;
  const x = Math.max(0, Math.min(n, f - b0));
  const s = 330 + V0 * Math.min(f, b0) + V0 * x - (0.5 * V0 * x * x) / n;
  const v = f < b0 ? 1 : 1 - x / n;
  const over = prog(f, d[0], g[2], E.inOut);
  const steer = -13 * Math.sin(Math.PI * prog(f, d[0] - 4, g[2] + 4)) * Math.cos(Math.PI * prog(f, d[0] + 10, g[2] + 10));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={push({ z: 1.02, cx: 540, cy: 960, ay: 940 }, f, 0, LEN, 0.04)}>
        <Drive t={f + 640} s={s} tod={3} drift={-1.75 * over} steer={steer} speedo={0.44 * v} hazard={blink(f, 10) * 1} haze={0.55 + 0.15 * prog(f, 0, 40)} lead={0} />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Taaki", "aapka"]} heard={a} out={LEN - 7} color={C.fa} />
        <Display words={["POORA", { w: "DHYAAN...", c: C.gold }]} heard={d} out={LEN - 7} />
        <TypeOn words={["gaadi", "safely", "rokne", "par", "rahe."]} heard={g} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 13 ARRIVE - "Kyunki ghar par intezaar gaadi ka nahi,"                 */
/* Home. The taxi rolls into the empty space, and in the wet road under  */
/* it is the sleigh again: he is their Santa.                           */
/* ------------------------------------------------------------------ */
export const S13Arrive: React.FC = () => {
  const f = useCurrentFrame();
  const a = ats("arrive", "kyunki", "ghar3", "par4", "intezaar2");
  const g = ats("arrive", "gaadi4", "ka2", "nahi2");
  const LEN = X_LEN.arrive;
  const roll = prog(f, -14, 50, E.out);
  const car = SPOT + 980 * (1 - roll);
  const taxi: Omit<TaxiProps, "t"> = { lights: 1, sign: 1, brake: prog(f, 18, 26), wheel: -car * 0.9 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={move({ z: 0.57, cx: 905, cy: 1300, ay: 1190 }, { z: 0.62, cx: 895, cy: 1300, ay: 1200 }, f, -10, LEN + 10)}>
        <HomeStreet t={f + 900} peek={0.12 + 0.06 * noise1(f * 0.06, 2)} porch={0.5} car={car} taxi={taxi} sleigh={1} />
      </Shot>
      <TopFade to={760} />
      <Stack top={380}>
        <TypeOn words={["Kyunki", "ghar", "par", "intezaar"]} heard={a} out={LEN - 7} color={C.fa} />
        <Display words={["GAADI", "KA", "NAHI,"]} heard={g} out={LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 14 DOOR - "gaadi chalane wale ka hota hai. This Christmas, the        */
/* greatest gift is coming home safely."                                */
/* Parked, seen from the driver's seat: the curtain is pulled aside, the  */
/* porch lamp comes on, and the door opens. Its light reaches the present */
/* on the dashboard. Nobody is drawn.                                   */
/* ------------------------------------------------------------------ */
export const S14Door: React.FC = () => {
  const f = useCurrentFrame();
  const g = ats("door", "gaadi5");
  const w = ats("door", "chalane", "wale", "ka3");
  const h = ats("door", "hota", "hotaHai");
  const c = ats("door", "this", "christmas");
  const t = ats("door", "theW", "greatest", "gift", "is");
  const m = ats("door", "coming", "home");
  const y = ats("door", "safely2");
  const LEN = X_LEN.door;
  const peek = prog(f, w[0] - 4, w[0] + 9, E.inOut) * (1 - prog(f, h[1] + 6, h[1] + 18, E.inOut));
  const porch = 0.42 + 0.58 * flick(f, h[0]);
  const open = 0.3 * prog(f, c[0] - 4, c[1] + 12, E.inOut) + 0.7 * prog(f, t[2] - 4, m[1] + 4, E.inOut);
  const cam = push({ z: 1.02, cx: 540, cy: 960, ay: 940 }, f, 0, LEN + 6, 0.05);
  const o1 = leave(c[0]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Drive t={f + 1000} tod={3} hands={0} speedo={0} home={0.12 + 0.88 * open} s={12}>
          <rect x={-200} y={-200} width={1480} height={1500} fill="#020306" />
          <g transform="translate(556 1134) scale(0.66) translate(-478 -1300)">
            <HomeStreet t={f + 1000} peek={peek} porch={porch} open={open} />
          </g>
        </Drive>
      </Shot>
      <TopFade to={720} />
      <Stack top={380}>
        <TypeOn words={["gaadi"]} heard={g} out={o1} color={C.fa} />
        <Display words={[{ w: "CHALANE", c: C.gold }, { w: "WALE", c: C.gold }, "KA"]} heard={w} out={o1} />
        <TypeOn words={["hota", "hai."]} heard={h} out={o1} color={C.fa} />
      </Stack>
      <Stack top={350}>
        <TypeOn words={["This", "Christmas,"]} heard={c} out={LEN - 6} color={C.fa} />
        <TypeOn words={["the", "greatest", "gift", "is"]} heard={t} out={LEN - 6} color={C.fa} />
        <Display words={["COMING", { w: "HOME", c: C.gold }]} heard={m} out={LEN - 6} size={104} />
        <Display words={["SAFELY."]} heard={y} out={LEN - 6} size={104} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 15 END - "Merry Christmas from The Fire Knight."                     */
/* The greeting, then the shield on the name, then the line and the      */
/* contact, one after another; 2.5 s after the last word.                */
/* ------------------------------------------------------------------ */
const EMBLEM_H = 300;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 450;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

/** One string of warm bulbs over the end card, out of focus: the only decoration. */
const Bulbs: React.FC<{ p: number; t: number }> = ({ p, t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: p }}>
    <defs>
      <radialGradient id="ebG">
        <stop offset="0" stopColor="#ffe7b8" stopOpacity="1" />
        <stop offset="0.25" stopColor="#ffbe5a" stopOpacity="0.55" />
        <stop offset="1" stopColor="#ff9a2a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <path d="M-20 150 Q 270 268 560 158 T 1120 150" stroke="#2b241b" strokeWidth={3} fill="none" />
    {Array.from({ length: 17 }, (_, i) => {
      const u = i / 16;
      const x = -20 + u * 1120;
      const half = x < 560 ? (x + 20) / 580 : (x - 560) / 560;
      const y = x < 560 ? 150 + 4 * half * (1 - half) * 56 + 4 : 156 - 4 * half * (1 - half) * 50 + 6;
      const k = 0.72 + 0.28 * noise1(t * 0.07 + i * 3, 41);
      return (
        <g key={i} opacity={prog(p, u * 0.5, u * 0.5 + 0.5)}>
          <circle cx={x} cy={y + 8} r={44 + 8 * rand(i)} fill="url(#ebG)" opacity={0.6 * k} />
          <circle cx={x} cy={y + 8} r={9} fill="#fff0cf" opacity={0.85 * k} />
        </g>
      );
    })}
  </svg>
);

export const S15End: React.FC = () => {
  const f = useCurrentFrame();
  const [me, ch, fm, fk, tg, nm] = ats("end", "merry", "christmas2", "from", "fireKnight", "tag", "num");
  const em = prog(f, fk - 4, fk + 10, E.out);
  const sheen = ip(f, [fk + 8, fk + 34], [-30, 130], E.inOut);
  const wm = prog(f, fk, fk + 12, E.out);
  const tag = prog(f, tg - 4, tg + 6, E.out);
  const num = prog(f, nm - 4, nm + 8, E.out);
  const emblemSrc = staticFile("brand/emblem.png");
  const top = 520;
  const tagTop = top + EMBLEM_H + 40 + WORD_H + 44;
  const rise = (t0: number): React.CSSProperties => {
    const p = prog(f, t0 - 3, t0 + 6, E.out);
    return { display: "inline-block", translate: `0 ${(1 - p) * 110}%`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined, opacity: p > 0 ? 1 : 0 };
  };
  const mask: React.CSSProperties = { display: "inline-block", overflow: "hidden", verticalAlign: "bottom", padding: "0 0.03em" };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Bulbs p={prog(f, 0, 26, E.out)} t={f} />
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: 334, textAlign: "center", fontFamily: FONT.display, fontSize: 104, lineHeight: 1.04, letterSpacing: "0.01em", color: C.white, whiteSpace: "nowrap" }}>
        <span style={mask}>
          <span style={rise(me)}>MERRY</span>
        </span>{" "}
        <span style={mask}>
          <span style={{ ...rise(ch), color: C.gold }}>CHRISTMAS</span>
        </span>
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: 458, textAlign: "center", fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.18em", color: C.ash, opacity: prog(f, fm - 2, fm + 5) }}>FROM</div>
      <div style={{ position: "absolute", left: 540 - EMBLEM_W / 2, top, width: EMBLEM_W, height: EMBLEM_H, opacity: em, translate: `0 ${(1 - em) * 40}px`, scale: `${0.94 + 0.06 * em}`, filter: em < 1 ? `blur(${(1 - em) * 12}px)` : undefined }}>
        <Img src={emblemSrc} style={{ width: "100%", height: "100%", display: "block" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen - 14}%, rgba(255,255,255,0.55) ${sheen}%, rgba(255,255,255,0) ${sheen + 14}%)`,
            WebkitMaskImage: `url(${emblemSrc})`,
            WebkitMaskSize: "100% 100%",
            mixBlendMode: "screen",
          }}
        />
      </div>
      <div style={{ position: "absolute", left: 540 - WORD_W / 2, top: top + EMBLEM_H + 40, width: WORD_W, height: WORD_H, clipPath: `inset(0 ${(1 - wm) * 100}% 0 0)`, opacity: wm > 0 ? 1 : 0 }}>
        <Img src={staticFile("brand/wordmark-light.png")} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop, textAlign: "center", fontFamily: FONT.sans, fontWeight: 500, fontSize: TYPE.support, letterSpacing: "-0.01em", color: C.fa, opacity: tag, translate: `0 ${(1 - tag) * 14}px` }}>
        Because every <span style={{ color: C.gold }}>second</span> matters.
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop + 96, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: num, translate: `0 ${(1 - num) * 18}px` }}>
        <Label style={{ fontSize: 22 }}>WhatsApp {WHATSAPP}</Label>
        <Label style={{ fontSize: 20 }}>thefireknight.in</Label>
      </div>
    </AbsoluteFill>
  );
};
