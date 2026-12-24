import React from "react";
import { interpolateColors } from "remotion";
import { C, REAL, noise1, rand } from "../fk/theme";
import { Threads } from "../corp/smoke";
import { Flame } from "../shop/fx";

/**
 * A white sub-4 m sedan taxi in side view, nose to the left (world = frame coordinates, 190 px = 1 m).
 * 4.0 m long, 1.5 m tall, 2.45 m wheelbase, 15-inch wheels; a yellow TAXI light box on the roof. No badge:
 * it is a generic car.
 *
 * `xf` opens the front (the wing is cut away and the engine bay shows), `xb` opens the rest of the body
 * (seats, the Sentinel's steel cylinder in the boot, its braided hose, the cabin module). The engine bay is
 * drawn at four times the size in its own coordinates (BAY), so the same drawing serves the wide shot and
 * the close-up.
 *
 * Nothing electrical is drawn in the bay (no battery, no fuse box, no wiring, no alternator): the discharge
 * is the brochure's water-based mist, and water is never shown on or around anything electrical. The fire
 * starts from heat: the exhaust manifold overheats, a rubber hose softens, sags on to it and catches.
 */
export const GROUND = 1300;
export const WHEELS = [305, 770] as const;
export const BAY = { x: 172, y: 1098, k: 0.25 } as const;
/** A point of the engine bay (local units) in world coordinates. */
export const bay = (x: number, y: number) => ({ x: BAY.x + x * BAY.k, y: BAY.y + y * BAY.k });
export const HEART = { x: 404, y: 236 }; // where the hose touches the manifold: the seat of the fire (bay units)
export const MOD = { x: 604, y: 126 }; // the engine-bay module (bay units)
export const BOOT = { x0: 736, x1: 892, y: 1144 }; // the steel cylinder (world)
export const CABIN = { x: 566, y: 1032 }; // the cabin module (world)

const BODY =
  "M176 1262 L166 1250 Q158 1236 157 1210 Q157 1178 163 1160 Q168 1139 192 1127 C240 1108 300 1098 352 1094 L362 1090 Q420 1042 474 1021 C520 1008 610 1006 668 1016 Q732 1030 802 1082 C830 1086 868 1087 900 1090 Q912 1092 914 1104 L918 1150 Q922 1176 921 1212 Q920 1246 908 1258 L898 1262 L838 1262 A71 71 0 1 0 702 1262 L373 1262 A71 71 0 1 0 237 1262 Z";

/** The front of the body only: what the cut-away opens. */
const FRONT = "M176 1262 L166 1250 Q158 1236 157 1210 Q157 1178 163 1160 Q168 1139 192 1127 C240 1108 300 1098 352 1094 L362 1090 L372 1262 Z";

/** Steel to red to orange: the colour of the exhaust manifold as it overheats. */
const hot = (h: number, cold: string) => interpolateColors(h, [0, 0.3, 0.6, 0.85, 1], [cold, "#5d2417", "#b83a18", "#f0711f", "#ffb04a"]);

export const TaxiDefs: React.FC = () => (
  <defs>
    <linearGradient id="txBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f7f9fa" />
      <stop offset="0.34" stopColor="#dfe3e7" />
      <stop offset="0.66" stopColor="#a4abb2" />
      <stop offset="1" stopColor="#4d545b" />
    </linearGradient>
    <linearGradient id="txGlass" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0" stopColor="#33424f" />
      <stop offset="0.45" stopColor="#141c24" />
      <stop offset="1" stopColor="#070a0d" />
    </linearGradient>
    <radialGradient id="txTyre">
      <stop offset="0.62" stopColor="#0b0c0d" />
      <stop offset="0.93" stopColor="#1e2124" />
      <stop offset="1" stopColor="#0a0b0c" />
    </radialGradient>
    <linearGradient id="txAlloy" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#eef0f2" />
      <stop offset="0.5" stopColor="#a4abb2" />
      <stop offset="1" stopColor="#565d64" />
    </linearGradient>
    <linearGradient id="txSteel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8d949b" />
      <stop offset="0.14" stopColor="#f3f5f7" />
      <stop offset="0.36" stopColor="#c0c6cc" />
      <stop offset="0.66" stopColor="#858c93" />
      <stop offset="0.9" stopColor="#555c63" />
      <stop offset="1" stopColor="#868d94" />
    </linearGradient>
    <linearGradient id="txSign" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffdf6b" />
      <stop offset="1" stopColor="#f2b210" />
    </linearGradient>
    <linearGradient id="txBeam" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stopColor="#fff1d2" stopOpacity="0.55" />
      <stop offset="0.35" stopColor="#fff1d2" stopOpacity="0.2" />
      <stop offset="1" stopColor="#fff1d2" stopOpacity="0" />
    </linearGradient>
    <radialGradient id="txWarm">
      <stop offset="0" stopColor="#ffd98a" stopOpacity="0.9" />
      <stop offset="0.35" stopColor="#ffb93a" stopOpacity="0.35" />
      <stop offset="1" stopColor="#ffa41a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="txRed">
      <stop offset="0" stopColor="#ff5a42" stopOpacity="0.9" />
      <stop offset="1" stopColor="#c8221a" stopOpacity="0" />
    </radialGradient>
    <clipPath id="txClip">
      <path d={BODY} />
    </clipPath>
    <clipPath id="txFront">
      <path d={FRONT} />
    </clipPath>
    <filter id="txSoft" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="9" />
    </filter>
  </defs>
);

const Wheel: React.FC<{ cx: number; angle: number; o?: number }> = ({ cx, angle, o = 1 }) => {
  const cy = 1242;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={58} fill="url(#txTyre)" />
      <circle cx={cx} cy={cy} r={52} fill="none" stroke="#2a2d31" strokeWidth={1.6} />
      <circle cx={cx} cy={cy} r={41} fill="#0b0c0d" />
      <g transform={`rotate(${angle} ${cx} ${cy})`}>
        {Array.from({ length: 7 }, (_, i) => (i * 360) / 7).map((a) => (
          <g key={a} transform={`rotate(${a} ${cx} ${cy})`}>
            <path d={`M${cx - 6} ${cy - 9} L${cx - 11} ${cy - 39} L${cx + 11} ${cy - 39} L${cx + 6} ${cy - 9} Z`} fill="url(#txAlloy)" />
            <path d={`M${cx - 2.4} ${cy - 13} L${cx - 4.6} ${cy - 36} L${cx + 4.6} ${cy - 36} L${cx + 2.4} ${cy - 13} Z`} fill="#4d545b" opacity={0.42} />
          </g>
        ))}
      </g>
      <circle cx={cx} cy={cy} r={40.5} fill="none" stroke="url(#txAlloy)" strokeWidth={3.6} />
      <circle cx={cx} cy={cy} r={10} fill="url(#txAlloy)" stroke="#3a3f46" strokeWidth={1.2} />
      <path d={`M${cx - 47} ${cy - 27} A54 54 0 0 1 ${cx + 6} ${cy - 53.6}`} stroke="#fff" strokeWidth={1.8} fill="none" opacity={0.18} />
    </g>
  );
};

/** A braided stainless hose along a path: dark edge, steel body, braid, highlight. */
export const Braid: React.FC<{ d: string; w: number; o?: number }> = ({ d, w, o = 1 }) => (
  <g opacity={o} fill="none" strokeLinecap="round">
    <path d={d} stroke="#000" strokeWidth={w * 1.35} opacity={0.4} transform={`translate(${w * 0.2} ${w * 0.3})`} />
    <path d={d} stroke="#5a6168" strokeWidth={w} />
    <path d={d} stroke="#b4bac0" strokeWidth={w * 0.72} />
    <path d={d} stroke="#6d747b" strokeWidth={w * 0.72} strokeDasharray={`${w * 0.26} ${w * 0.3}`} strokeLinecap="butt" opacity={0.8} />
    <path d={d} stroke="#f4f6f8" strokeWidth={w * 0.16} opacity={0.65} transform={`translate(${-w * 0.14} ${-w * 0.2})`} />
  </g>
);

/**
 * The Sentinel's sensor module, three-quarter view, after the brochure's render: an oval brushed-steel face
 * with the large black sensor window near its top and the small conical nozzle under it, on an angled
 * bracket, the hose going into its back. Its face looks to the left and is turned down by `tilt` degrees.
 * About 112 units tall. `state` 0 = watching (green status light), 1 = fire detected (red).
 */
const FACE_H = 56;
const FACE_W = 21;
const oval = (x: number, w: number, h: number) => `M${x - w} ${-h + w * 1.35} A${w} ${w * 1.35} 0 0 1 ${x + w} ${-h + w * 1.35} L${x + w} ${h - w * 1.35} A${w} ${w * 1.35} 0 0 1 ${x - w} ${h - w * 1.35} Z`;
export const NOZZLE = { x: -25, y: 33 }; // the tip, in the module's own coordinates before the tilt
export const ModuleHead: React.FC<{ x: number; y: number; t: number; state: number; tilt?: number; s?: number }> = ({ x, y, t, state, tilt = 25, s = 1 }) => {
  const led = state > 0 ? REAL.lampRed : "#3BEA6A";
  const lo = state > 0 ? 0.8 + 0.2 * Math.sin(t * 0.5) : 0.7 + 0.3 * Math.sin(t * 0.1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${-tilt}) scale(${s})`}>
      {/* the housing behind the face */}
      <path d={`M0 ${-FACE_H} L30 ${-FACE_H + 7} Q46 ${-FACE_H + 12} 46 ${-FACE_H + 30} L46 ${FACE_H - 30} Q46 ${FACE_H - 12} 30 ${FACE_H - 7} L0 ${FACE_H} Z`} fill="#4d545b" />
      <path d={`M0 ${-FACE_H} L30 ${-FACE_H + 7} Q46 ${-FACE_H + 12} 46 ${-FACE_H + 30} L46 -14 L0 -20 Z`} fill="#8b9299" />
      <path d={`M2 ${-FACE_H + 2} L30 ${-FACE_H + 8.5} Q42 ${-FACE_H + 12} 44 ${-FACE_H + 24}`} stroke="#f1f3f5" strokeWidth={2.2} fill="none" opacity={0.8} />
      {/* rim, then the brushed face */}
      <path d={oval(3, FACE_W + 2.4, FACE_H + 1.6)} fill="#6a7178" />
      <path d={oval(0, FACE_W + 1.6, FACE_H + 0.8)} fill="#eef1f3" />
      <path d={oval(0, FACE_W, FACE_H - 1.4)} fill="url(#txSteel)" />
      <path d={oval(0, FACE_W - 3.4, FACE_H - 6)} fill="none" stroke="#5d646b" strokeWidth={0.8} opacity={0.5} />
      {/* the sensor window */}
      <ellipse cx={-0.6} cy={-19} rx={14.6} ry={24} fill="#3a4047" />
      <ellipse cx={-1.4} cy={-19} rx={13} ry={22} fill="#060708" />
      <ellipse cx={-2} cy={-17} rx={7.4} ry={13} fill={state > 0 ? "#3a0d08" : "#15100f"} opacity={0.9} />
      <path d="M-10.4 -26 Q-8.6 -36 -3.4 -38.4" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.75} />
      {/* the nozzle: a short steel cone */}
      <ellipse cx={-1} cy={31} rx={9.6} ry={13} fill="#565d64" />
      <path d="M-1.6 18.8 L-23 27 L-23 39 L-1.6 43.4 Z" fill="url(#txSteel)" stroke="#4d545b" strokeWidth={0.8} />
      <ellipse cx={-23} cy={33} rx={2.6} ry={6.2} fill="#0b0c0d" stroke="#d6dade" strokeWidth={1} />
      {/* the status light */}
      <circle cx={10.6} cy={11} r={3} fill={led} opacity={lo} />
      <circle cx={10.6} cy={11} r={9} fill={led} opacity={0.3 * lo} />
    </g>
  );
};

/** Where the module's nozzle tip is and which way it points, in bay units. */
export const nozzleOf = (m: { x: number; y: number }, tilt = 25, s = 1) => {
  const a = (-tilt * Math.PI) / 180;
  const p = { x: m.x + s * (NOZZLE.x * Math.cos(a) - NOZZLE.y * Math.sin(a)), y: m.y + s * (NOZZLE.x * Math.sin(a) + NOZZLE.y * Math.cos(a)) };
  return { ...p, dx: -Math.cos(a), dy: -Math.sin(a) };
};

/**
 * The water-based mist as it leaves a module: fine drops and haze thrown out along a direction, widening,
 * slowing and hanging in the bay. No solid jet: near the nozzle it is thin, and it thickens where it lands.
 */
export const MistCone: React.FC<{ id: string; x: number; y: number; dx: number; dy: number; len: number; spread: number; t: number; amount: number; clip?: string }> = ({ id, x, y, dx, dy, len, spread, t, amount, clip }) => {
  if (amount <= 0) return null;
  const a = Math.min(1, amount);
  const reach = len * Math.min(1, 0.25 + a * 1.1);
  const base = Math.atan2(dy, dx);
  const haze: React.ReactNode[] = [];
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < 120; i++) {
    const s = i * 1.93 + 5;
    const age = (t * 0.026 * (0.7 + rand(s) * 0.7) + rand(s + 1)) % 1;
    const e = 1 - Math.pow(1 - age, 1.7);
    const th = base + (rand(s + 2) + rand(s + 7) - 1) * 0.62 * spread + noise1(t * 0.03 + s, 6) * 0.12 * age;
    const r = 6 + 50 * e * (0.6 + 0.7 * rand(s + 3));
    haze.push(<ellipse key={i} cx={x + Math.cos(th) * reach * e} cy={y + Math.sin(th) * reach * e - 18 * age * age} rx={r} ry={r * 0.82} fill="#EAF2F7" opacity={0.23 * a * (1 - age * 0.72) * Math.min(1, age * 7)} />);
  }
  for (let i = 0; i < 260; i++) {
    const s = i * 1.37 + 91;
    const age = (t * 0.045 * (0.6 + rand(s) * 0.8) + rand(s + 1)) % 1;
    const e = 1 - Math.pow(1 - age, 1.5);
    const th = base + (rand(s + 2) - 0.5) * spread * 1.02;
    const d = reach * e;
    const px = x + Math.cos(th) * d;
    const py = y + Math.sin(th) * d + 30 * age * age;
    const l = (1 - age) * 7 + 1.5;
    drops.push(<path key={i} d={`M${px.toFixed(1)} ${py.toFixed(1)} l${(-Math.cos(th) * l).toFixed(1)} ${(-Math.sin(th) * l).toFixed(1)}`} stroke="#F4FAFF" strokeWidth={1.5 + rand(s + 3) * 1.7} strokeLinecap="round" opacity={(0.85 * (1 - age * 0.72) * a).toFixed(3)} />);
  }
  return (
    <g clipPath={clip}>
      <defs>
        <filter id={`${id}B`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={`${id}V`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="34" />
        </filter>
      </defs>
      <ellipse cx={x + Math.cos(base) * reach * 0.5} cy={y + Math.sin(base) * reach * 0.5} rx={reach * 0.42} ry={reach * 0.3} fill="#DCE8F0" opacity={0.2 * a} filter={`url(#${id}V)`} />
      <g filter={`url(#${id}B)`}>{haze}</g>
      {drops}
    </g>
  );
};

/** The Sentinel's refillable stainless cylinder, lying in the boot: straps, shield, gauge, hose manifold. */
const Cylinder: React.FC = () => {
  const { x0, x1, y } = BOOT;
  const h = 31;
  const y0 = y - h / 2;
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={h} rx={11} fill="url(#txSteel)" stroke="#474d54" strokeWidth={0.8} />
      <rect x={x0 + 9} y={y0 + 4.4} width={x1 - x0 - 18} height={2} rx={1} fill="#fff" opacity={0.7} />
      {[x0 + 46, x0 + 108].map((bx) => (
        <rect key={bx} x={bx - 3} y={y0 - 2} width={6} height={h + 5} rx={1.4} fill="#33393f" />
      ))}
      <g transform={`translate(${x0 + 77} ${y - 0.5}) scale(0.86)`}>
        <path d="M-8 -9.5 H8 V1 C8 6.5 4 9.5 0 11 C-4 9.5 -8 6.5 -8 1 Z" fill="#17191c" stroke="#8d949b" strokeWidth={0.9} />
        <path d="M0.4 -6.5 C3.6 -3.4 4.6 -0.6 3.4 2.6 C2.6 4.8 0.9 6 -0.4 6.6 C-3 5.4 -4.6 3 -3.8 0.2 C-3.3 -1.4 -2.2 -2.2 -1.8 -3.6 C-0.6 -2.6 -0.2 -1.4 -0.4 0 C0.9 -1.6 1.2 -4 0.4 -6.5 Z" fill="#e9ecef" />
      </g>
      <circle cx={x1 - 17} cy={y0 + h - 1} r={5} fill="#3d434a" />
      <circle cx={x1 - 17} cy={y0 + h - 1} r={3.7} fill="#f1f3f4" />
      <path d={`M${x1 - 17} ${y0 + h - 1} l2 -2.2`} stroke="#c8402c" strokeWidth={0.9} strokeLinecap="round" />
      <rect x={x0 + 8} y={y0 + h - 1} width={30} height={6} rx={1.4} fill="#6b727a" stroke="#3f454b" strokeWidth={0.6} />
    </g>
  );
};

export type BayProps = {
  t: number;
  heat?: number; // 0..1 the manifold, from cold steel to orange
  sag?: number; // 0..1 the rubber hose softens on to it
  smoke?: number;
  flame?: number; // 0..1
  module?: number; // the Sentinel's module, 0..1 opacity
  state?: number; // 1 = detected
  fov?: number; // the module's field of view, gold hairlines
  mist?: number;
  char?: number; // 0..1 the hose blackens where it burnt
};

/** The engine bay, in its own units (760 x 560; 1 unit = 0.25 world px). */
export const Bay: React.FC<BayProps> = ({ t, heat = 0, sag = 0, smoke = 0, flame = 0, module: mod = 0, state = 0, fov = 0, mist = 0, char = 0 }) => {
  const fl = flame * (0.86 + 0.14 * noise1(t * 0.55, 7));
  const h = Math.min(1, heat * (0.94 + 0.06 * noise1(t * 0.3, 3)));
  const lit = Math.min(1, h * 0.35 + fl * 0.9);
  const dip = 96 * sag;
  const hose = `M92 150 C 150 96, 250 ${112 + dip * 0.2}, 318 ${134 + dip * 0.66} S 430 ${140 + dip}, 486 ${134 + dip * 0.52} S 600 128, 652 186`;
  const ports = [232, 318, 404, 490];
  const n = nozzleOf(MOD);
  return (
    <g transform={`translate(${BAY.x} ${BAY.y}) scale(${BAY.k})`}>
      <defs>
        <linearGradient id="byWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#20252a" />
          <stop offset="1" stopColor="#0b0d0f" />
        </linearGradient>
        <linearGradient id="byBlock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d848b" />
          <stop offset="0.5" stopColor="#4d545a" />
          <stop offset="1" stopColor="#262b30" />
        </linearGradient>
        <linearGradient id="byHead" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a6adb3" />
          <stop offset="0.3" stopColor="#80878e" />
          <stop offset="1" stopColor="#4b5157" />
        </linearGradient>
        <linearGradient id="byCover" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4f55" />
          <stop offset="0.25" stopColor="#24272b" />
          <stop offset="1" stopColor="#121416" />
        </linearGradient>
        <radialGradient id="byGlow">
          <stop offset="0" stopColor={REAL.fireYellow} stopOpacity="0.95" />
          <stop offset="0.35" stopColor={REAL.fireOrange} stopOpacity="0.55" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <filter id="bySoft" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="byLick" x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.016 0.034" numOctaves="2" seed={Math.floor(t / 2) % 50} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={34} xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
        <clipPath id="byClip">
          <path d="M16 656 L-24 608 Q-56 552 -60 448 Q-60 320 -36 248 Q-16 164 80 116 C272 40 512 0 720 -16 L760 -32 L800 656 Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#byClip)">
        {/* the far inner wing and the floor of the bay */}
        <rect x={-80} y={-60} width={900} height={740} fill="url(#byWall)" />
        <path d="M120 300 Q 380 210 700 270 L700 330 Q 380 270 120 356 Z" fill="#2c3238" opacity={0.7} />
        <path d="M-60 560 L760 560" stroke="#30363c" strokeWidth={16} />
        {/* the strut top, behind the engine */}
        <path d="M596 236 h70 l14 34 h-98 z" fill="#3a4046" />
        <circle cx={631} cy={238} r={15} fill="#59606750" stroke="#6a7178" strokeWidth={3} />

        {/* radiator, its tanks, the shroud and the fan edge-on */}
        <rect x={6} y={152} width={42} height={330} rx={3} fill="#5a6168" />
        {Array.from({ length: 27 }, (_, i) => (
          <rect key={i} x={8} y={156 + i * 12} width={38} height={4} fill="#31373c" opacity={0.8} />
        ))}
        <rect x={6} y={152} width={5} height={330} fill="#a9b0b6" opacity={0.5} />
        <rect x={0} y={132} width={54} height={24} rx={6} fill="#17191c" />
        <rect x={0} y={478} width={54} height={24} rx={6} fill="#17191c" />
        <path d="M54 176 L84 206 L84 432 L54 462 Z" fill="#1b1e21" />
        <rect x={90} y={196} width={9} height={250} rx={4.5} fill="#2b2f33" />

        {/* belt side: pulleys and belt seen edge-on */}
        <rect x={142} y={282} width={18} height={62} rx={5} fill="#6a7178" />
        <rect x={138} y={388} width={22} height={84} rx={6} fill="#5a6168" />
        <rect x={146} y={300} width={8} height={156} fill="#0c0d0e" />
        <rect x={99} y={306} width={46} height={12} fill="#565d64" />

        {/* block, sump, bell housing */}
        <path d="M566 286 L690 322 L690 452 L566 470 Z" fill="url(#byBlock)" />
        {[596, 628, 660].map((x) => (
          <path key={x} d={`M${x} ${294 + (x - 566) * 0.29} V${466 - (x - 566) * 0.14}`} stroke="#2a2f34" strokeWidth={4} opacity={0.7} />
        ))}
        <rect x={164} y={264} width={404} height={196} rx={8} fill="url(#byBlock)" />
        <path d="M180 460 L556 460 L532 528 L210 528 Z" fill="#1b1e21" />
        <path d="M180 461 L556 461" stroke="#7d848b" strokeWidth={3} opacity={0.6} />
        {[206, 292, 378, 464].map((x) => (
          <g key={x}>
            <path d={`M${x} 290 h66 v150 h-66 z`} fill="none" stroke="#2f353a" strokeWidth={4} opacity={0.8} />
            <circle cx={x + 33} cy={412} r={15} fill="#5d646b" stroke="#2a2f34" strokeWidth={3} />
          </g>
        ))}
        {/* cylinder head and the black cam cover with its filler cap */}
        <rect x={160} y={190} width={412} height={78} rx={5} fill="url(#byHead)" />
        <path d="M160 266 H572" stroke="#1f2327" strokeWidth={3} />
        <path d="M176 190 Q176 142 204 138 H534 Q558 142 558 190 Z" fill="url(#byCover)" />
        <path d="M186 160 Q190 146 208 144 H530" stroke="#8b9299" strokeWidth={3} fill="none" opacity={0.55} />
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d={`M${230 + i * 46} 150 V186`} stroke="#000" strokeWidth={5} opacity={0.4} />
        ))}
        <rect x={476} y={118} width={42} height={24} rx={6} fill="#17191c" />
        <rect x={476} y={118} width={42} height={6} rx={3} fill="#5a6168" opacity={0.8} />
        {[188, 262, 346, 432, 516, 556].map((x) => (
          <circle key={x} cx={x} cy={202} r={5} fill="#d3d8dc" opacity={0.7} />
        ))}

        {/* ---- the exhaust manifold: four runners into one collector, one down pipe ---- */}
        {h > 0.02 && <ellipse cx={400} cy={296} rx={330 * (0.6 + 0.4 * h)} ry={190 * (0.6 + 0.4 * h)} fill="url(#byGlow)" opacity={0.42 * h} style={{ mixBlendMode: "screen" }} />}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M470 372 C 474 420, 500 470, 560 500 S 700 530, 790 532" stroke="#1a1d20" strokeWidth={46} />
          <path d="M470 372 C 474 420, 500 470, 560 500 S 700 530, 790 532" stroke={hot(h * 0.7, "#6f757b")} strokeWidth={38} />
          <path d="M462 372 C 466 418, 494 464, 556 492 S 700 520, 790 522" stroke="#fff" strokeWidth={4} opacity={0.16 + 0.2 * h} />
          {ports.map((x, i) => {
            const d = `M${x} 236 C ${x + 2} ${282 + i * 5}, ${x + (452 - x) * 0.35} ${330 + i * 6}, ${452 + i * 6} ${352 + i * 5}`;
            return (
              <g key={x}>
                <path d={d} stroke="#15181a" strokeWidth={42} />
                <path d={d} stroke={hot(h * (0.86 + 0.14 * Math.sin(i * 1.9 + 1)), i % 2 ? "#7b8288" : "#858c92")} strokeWidth={34} />
                <path d={d} stroke={hot(Math.min(1, h * 1.12), "#c3c9ce")} strokeWidth={12} transform="translate(-7 -3)" opacity={0.75} />
              </g>
            );
          })}
          <path d="M430 350 H 500" stroke={hot(h * 0.9, "#7b8288")} strokeWidth={46} />
          <path d="M430 338 H 498" stroke={hot(Math.min(1, h * 1.1), "#c3c9ce")} strokeWidth={9} opacity={0.7} />
        </g>
        {ports.map((x) => (
          <g key={x}>
            <rect x={x - 31} y={216} width={62} height={30} rx={5} fill={hot(h * 0.62, "#8b9299")} stroke="#1f2327" strokeWidth={2.4} />
            <circle cx={x - 23} cy={231} r={4.6} fill="#2a2f34" />
            <circle cx={x + 23} cy={231} r={4.6} fill="#2a2f34" />
          </g>
        ))}
        {h > 0.3 && <ellipse cx={404} cy={286} rx={170} ry={90} fill="url(#byGlow)" opacity={(h - 0.3) * 0.62} style={{ mixBlendMode: "screen" }} />}

        {/* ---- the rubber hose over the engine: it softens and sags on to the manifold ---- */}
        <g fill="none" strokeLinecap="round">
          <path d={hose} stroke="#000" strokeWidth={42} opacity={0.35} transform="translate(5 9)" />
          <path d={hose} stroke="#0d0e10" strokeWidth={38} />
          <path d={hose} stroke="#23262a" strokeWidth={28} />
          <path d={hose} stroke="#0d0e10" strokeWidth={30} strokeDasharray="5 9" strokeLinecap="butt" opacity={0.7} />
          <path d={hose} stroke="#8b9299" strokeWidth={3.4} opacity={0.5} transform="translate(-2 -11)" />
        </g>
        {/* steel clamps at its two ends */}
        <rect x={104} y={112} width={11} height={42} rx={3} fill="#aab1b7" transform="rotate(-32 110 132)" />
        <rect x={626} y={142} width={11} height={42} rx={3} fill="#aab1b7" transform="rotate(32 632 162)" />
        {/* where it touches: the underside browns, then glows */}
        {sag > 0.6 && (
          <g opacity={(sag - 0.6) / 0.4}>
            <ellipse cx={HEART.x} cy={HEART.y + 14} rx={62} ry={13} fill={REAL.fireOrange} opacity={0.5 + 0.3 * noise1(t * 0.3, 11)} filter="url(#bySoft)" />
            <path d={`M${HEART.x - 48} ${HEART.y + 10} Q ${HEART.x} ${HEART.y + 22} ${HEART.x + 46} ${HEART.y + 8}`} stroke={REAL.fireYellow} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} />
          </g>
        )}
        {char > 0 && <ellipse cx={HEART.x} cy={HEART.y - 4} rx={74} ry={24} fill="#050505" opacity={0.8 * char} filter="url(#bySoft)" />}

        {/* the firewall, with the grommet the Sentinel's hose comes through */}
        <path d="M688 -40 L704 -40 L724 560 L700 560 Z" fill="#454c53" />
        <path d="M688 -40 L700 560" stroke="#9aa1a8" strokeWidth={3} opacity={0.6} />

        {/* night in the bay: the heat and the fire light it */}
        <rect x={-80} y={-60} width={900} height={740} fill="#02040a" opacity={0.34 - 0.26 * lit} />
        {fl > 0 && <ellipse cx={HEART.x} cy={HEART.y - 60} rx={430} ry={300} fill="url(#byGlow)" opacity={0.6 * fl} style={{ mixBlendMode: "screen" }} />}
      </g>

      {/* ---- the Sentinel: one module on the firewall side, looking at the engine ---- */}
      {mod > 0 && (
        <g opacity={mod}>
          <Braid d="M716 206 C 700 206, 690 190, 676 168 S 654 128, 642 112" w={17} />
          <circle cx={710} cy={206} r={16} fill="#17191c" stroke="#6a7178" strokeWidth={3} />
          <path d="M704 52 L704 128 L690 128 L648 118 L648 96 L688 86 L688 52 Z" fill="#59606750" stroke="#8b9299" strokeWidth={3} />
          <path d="M702 56 L702 124 L650 112 L650 100 L688 90 L688 56 Z" fill="#6a7178" />
          <circle cx={695} cy={66} r={4.4} fill="#22272b" />
          <circle cx={695} cy={114} r={4.4} fill="#22272b" />
          <ModuleHead x={MOD.x} y={MOD.y} t={t} state={state} />
          {/* the fire on its steel */}
          {fl > 0 && <ellipse cx={MOD.x - 14} cy={MOD.y + 26} rx={60} ry={70} fill="url(#byGlow)" opacity={0.3 * fl} style={{ mixBlendMode: "screen" }} />}
        </g>
      )}

      {/* smoke, fire */}
      <g clipPath="url(#byClip)">
        <Threads id="byT" t={t} amount={smoke * 1.05} from={{ x: HEART.x + 2, y: HEART.y - 4, w: 92, h: 10 }} rise={300} drift={-46} width={26} n={8} tone="#c9ccd0" sway={0.9} />
        {fl > 0.01 && (
          <>
            <g filter="url(#byLick)">
              <Flame id="byF2" x={HEART.x - 52} y={HEART.y + 20} h={fl * 172} t={t + 17} w={0.26} />
              <Flame id="byF3" x={HEART.x + 50} y={HEART.y + 18} h={fl * 190} t={t + 31} w={0.25} />
              <Flame id="byF1" x={HEART.x - 2} y={HEART.y + 24} h={fl * 262} t={t} w={0.25} />
              <Flame id="byF4" x={HEART.x + 20} y={HEART.y + 22} h={fl * 148} t={t + 53} w={0.32} />
            </g>
            {Array.from({ length: 12 }, (_, i) => {
              const age = (t * 0.022 * (0.7 + rand(i) * 0.6) + rand(i + 9)) % 1;
              return <circle key={i} cx={HEART.x + (rand(i + 2) - 0.5) * 130 + noise1(t * 0.05 + i, 5) * 34 * age} cy={HEART.y - 20 - age * 250} r={2.2 * (1 - age * 0.6)} fill={REAL.fireYellow} opacity={fl * (1 - age) * 0.8} />;
            })}
          </>
        )}
      </g>

      {/* what the module sees: gold hairlines (a UI graphic) */}
      {fov > 0 && mod > 0 && (
        <g opacity={fov * mod}>
          {[-0.62, 0.62].map((a) => {
            const th = Math.atan2(n.dy, n.dx) + a;
            return <path key={a} d={`M${MOD.x - 14} ${MOD.y - 8} l${Math.cos(th) * 400} ${Math.sin(th) * 400}`} stroke={C.gold} strokeWidth={2.6} strokeDasharray="3 9" strokeLinecap="round" fill="none" clipPath="url(#byClip)" />;
          })}
        </g>
      )}
      {mist > 0 && <MistCone id="byM" x={n.x} y={n.y} dx={n.dx} dy={n.dy} len={420} spread={1.35} t={t} amount={mist} clip="url(#byClip)" />}
    </g>
  );
};

export type TaxiProps = Omit<BayProps, "module"> & {
  xf?: number; // the front cut away
  xb?: number; // the rest of the body in x-ray
  lights?: number;
  brake?: number;
  hazard?: number;
  sign?: number; // the TAXI light box
  wheel?: number;
  bob?: number;
  sentinel?: number;
  ghostWheel?: number; // 0..1: the front wheel gives way in the close-up
  inner?: number; // 0 skips the bay (distant shots, reflections)
  beam?: number; // 0 leaves the long beam out (reflections)
  line?: number; // width of the outline that keeps the open car readable (thin it as the camera closes in)
};

export const Taxi: React.FC<TaxiProps> = (p) => {
  // the reflection in the road is a second taxi: each one needs a mask of its own, or the first on the page wins
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t, xf = 0, xb = 0, lights = 0, brake = 0, hazard = 0, sign = 0, wheel = 0, bob = 0, sentinel = 0, ghostWheel = 0, inner = 1, beam = 1, line = 2.2 } = p;
  const by = bob * noise1(t * 0.16, 8) * 1.6;
  const g = (v: number) => {
    const c = Math.round(255 * v);
    return `rgb(${c},${c},${c})`;
  };
  return (
    <g>
      <TaxiDefs />
      <defs>
        <linearGradient id={`txMaskG${uid}`} gradientUnits="userSpaceOnUse" x1={352} y1={0} x2={392} y2={0}>
          <stop offset="0" stopColor={g(1 - xf * 0.97)} />
          <stop offset="1" stopColor={g(1 - xb * 0.9)} />
        </linearGradient>
        <mask id={`txMask${uid}`} maskUnits="userSpaceOnUse" x={100} y={940} width={880} height={400}>
          <rect x={100} y={940} width={880} height={400} fill={`url(#txMaskG${uid})`} />
        </mask>
      </defs>
      <ellipse cx={538} cy={GROUND + 1} rx={376} ry={13} fill="#000" opacity={0.85} filter="url(#txSoft)" />
      <g transform={`translate(0 ${by.toFixed(2)})`}>
        {/* the wheel housings are dark inside: without them the city lights, the railing and the kerb show through the arches */}
        {WHEELS.map((wx) => (
          <path key={wx} d={`M${wx + 71} 1263 A74 74 0 1 0 ${wx - 71} 1263 Z`} fill="#08090b" />
        ))}
        {/* and so is the strip where the open front fades into the closed body */}
        {xf > 0 && (
          <g clipPath="url(#txClip)">
            <rect x={350} y={1080} width={50} height={183} fill="#0a0d10" opacity={Math.min(1, xf * 1.3)} />
          </g>
        )}
        {/* ---------- under the skin ---------- */}
        {xb > 0 && (
          <g opacity={xb}>
            <path d={BODY} fill="#0a0d10" opacity={0.9} />
            {/* seats, wheel, dash */}
            {[470, 634].map((sx) => (
              <g key={sx}>
                <path d={`M${sx + 50} 1088 q13 0 15 14 l12 84 h-28 z`} fill="#343b42" />
                <rect x={sx - 24} y={1180} width={96} height={24} rx={9} fill="#343b42" />
                <rect x={sx + 46} y={1062} width={22} height={27} rx={8} fill="#454d55" />
              </g>
            ))}
            <path d="M372 1104 L420 1108 L426 1140 L378 1168 Z" fill="#272d33" />
            <ellipse cx={440} cy={1124} rx={7} ry={29} fill="none" stroke="#5a636c" strokeWidth={4.6} transform="rotate(-26 440 1124)" />
            <path d="M380 1230 L716 1230" stroke="#39414a" strokeWidth={7} />
          </g>
        )}
        {xf > 0 && inner > 0 && (
          <g opacity={Math.min(1, xf * 1.3)}>
            <Bay {...p} module={sentinel} />
          </g>
        )}
        {/* ---------- the Sentinel in the boot, its hoses, the cabin module ---------- */}
        {sentinel > 0 && xb > 0 && (
          <g opacity={sentinel * xb}>
            <Braid d={`M${BOOT.x0 + 16} 1164 C ${BOOT.x0 + 14} 1200, 700 1222, 660 1222 L 410 1222 C 380 1222, 360 1196, 351 1150`} w={5.4} />
            <Braid d={`M${BOOT.x0 + 28} 1164 C ${BOOT.x0 + 10} 1190, 716 1140, 712 1092 C 706 1052, 650 1030, 590 1030`} w={4.6} />
            <Cylinder />
            <g transform={`translate(${CABIN.x} ${CABIN.y}) rotate(-52) scale(0.25)`}>
              <ModuleHead x={0} y={0} t={t} state={0} tilt={0} />
            </g>
          </g>
        )}

        {/* ---------- the body ---------- */}
        <g mask={`url(#txMask${uid})`}>
          <path d={BODY} fill="url(#txBody)" />
          <g clipPath="url(#txClip)">
            {/* the shoulder catches the light, the flank below turns away from it */}
            <path d="M157 1150 Q300 1112 420 1106 L900 1104 L922 1112 L922 1140 Q640 1130 420 1140 Q260 1148 157 1186 Z" fill="#fff" opacity={0.3} />
            <path d="M157 1196 Q420 1162 922 1168 L922 1270 L150 1270 Z" fill="#000" opacity={0.17} />
            <path d="M380 1216 Q560 1204 704 1212" stroke="#fff" strokeWidth={2} fill="none" opacity={0.35} />
            <path d="M150 1246 L930 1246 L930 1270 L150 1270 Z" fill="#121417" />
            {/* bumper seams, the lower grille */}
            <path d="M157 1196 L232 1190 M921 1190 L842 1186" stroke="#5d646b" strokeWidth={1.4} opacity={0.8} />
            <path d="M152 1206 L186 1204 L190 1232 L156 1236 Z" fill="#0c0d0f" />
            <path d="M156 1162 L170 1160 L171 1176 L156 1178 Z" fill="#0c0d0f" />
          </g>
          {/* glasshouse */}
          <path d="M372 1092 L474 1026 Q520 1016 566 1015 L566 1090 Z" fill="#0a0c0e" />
          <path d="M562 1015 Q620 1012 664 1022 Q716 1036 764 1074 L758 1087 L562 1090 Z" fill="#0a0c0e" />
          <path d="M398 1090 L478 1032 Q520 1022 556 1021 L556 1086 Z" fill="url(#txGlass)" />
          <path d="M572 1021 Q622 1019 660 1028 Q686 1036 704 1048 L712 1084 L572 1086 Z" fill="url(#txGlass)" />
          <path d="M714 1055 Q738 1068 750 1078 L721 1083 Z" fill="url(#txGlass)" />
          {/* the seats behind the glass, and one reflection */}
          <path d="M520 1086 V1056 q0 -9 9 -9 h6 q9 0 9 9 V1086 Z M676 1084 V1058 q0 -8 8 -8 h5 q8 0 8 8 V1084 Z" fill="#000" opacity={0.42} />
          <path d="M414 1086 L490 1028 L512 1025 L440 1086 Z" fill="#fff" opacity={0.09} />
          <path d="M590 1085 L624 1021 L650 1023 L616 1085 Z" fill="#fff" opacity={0.06} />
          <path d="M372 1093 Q560 1088 762 1086" stroke="#dfe3e6" strokeWidth={2.4} fill="none" opacity={0.85} />
          {/* windscreen edge, seams, handles, fuel flap, mirror */}
          <path d="M362 1090 Q420 1042 474 1021" stroke="#0a0c0e" strokeWidth={5} fill="none" />
          <path d="M388 1096 Q380 1150 390 1244 M564 1090 L566 1246 M716 1086 Q726 1120 712 1166 Q704 1180 700 1196" stroke="#6b727a" strokeWidth={1.5} fill="none" opacity={0.75} />
          <path d="M232 1128 Q300 1108 362 1098" stroke="#6b727a" strokeWidth={1.4} fill="none" opacity={0.6} />
          {[514, 662].map((hx) => (
            <g key={hx}>
              <rect x={hx} y={1118} width={38} height={8} rx={4} fill="#e9ecee" />
              <rect x={hx} y={1122} width={38} height={4} rx={2} fill="#5d646b" opacity={0.7} />
            </g>
          ))}
          <rect x={800} y={1112} width={25} height={24} rx={6} fill="none" stroke="#6b727a" strokeWidth={1.3} opacity={0.7} />
          <path d="M398 1094 l-2 -8 h-10 q-17 1 -18 13 q1 11 14 11 h14 q6 -1 6 -8 z" fill="#d8dde1" stroke="#4d545b" strokeWidth={1.2} />
          {/* wheel arches */}
          {WHEELS.map((wx) => (
            <path key={wx} d={`M${wx + 68} 1262 A71 71 0 1 0 ${wx - 68} 1262`} stroke="#2a2e32" strokeWidth={5} fill="none" opacity={0.85} />
          ))}
          {/* head lamp, fog lamp, tail lamp */}
          <path d="M165 1152 Q172 1136 200 1129 L250 1116 Q256 1122 246 1131 Q216 1146 188 1154 Q172 1160 165 1152 Z" fill="#2b3036" stroke="#c3c9ce" strokeWidth={1.4} />
          <circle cx={196} cy={1143} r={8.4} fill="#dfe5ea" opacity={0.35 + 0.65 * lights} />
          <path d="M208 1140 L242 1124" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.25 + 0.75 * lights} />
          <circle cx={178} cy={1220} r={6} fill="#d6dbdf" opacity={0.4 + 0.4 * lights} />
          <path d="M860 1098 Q888 1092 911 1097 Q917 1118 917 1142 L896 1138 Q886 1112 860 1106 Z" fill={interpolateColors(Math.max(lights * 0.6, brake), [0, 1], ["#7d1a13", "#ff3b26"])} stroke="#4a0d08" strokeWidth={1} />
          <path d="M898 1122 L916 1125 L916.6 1134 L899 1131 Z" fill={hazard > 0 ? REAL.beacon : "#c98a3a"} opacity={0.6 + 0.4 * hazard} />
          {/* rim light along the top edges */}
          <path d="M192 1127 C240 1108 300 1098 352 1094" stroke="#fff" strokeWidth={2.6} fill="none" opacity={0.9} />
          <path d="M474 1021 C520 1008 610 1006 668 1016 Q732 1030 802 1082 C830 1086 868 1087 900 1090" stroke="#fff" strokeWidth={2.4} fill="none" opacity={0.75} />
        </g>
        {/* the outline that keeps the car readable once it is open */}
        {Math.max(xf, xb) > 0 && (
          <g fill="none" stroke="#dfe5ea" strokeWidth={line}>
            <path d={BODY} opacity={0.85 * xb} />
            <path d="M237 1262 L176 1262 L166 1250 Q158 1236 157 1210 Q157 1178 163 1160 Q168 1139 192 1127 C240 1108 300 1098 352 1094 L362 1090" opacity={0.9 * xf * (1 - xb)} />
            <path d="M373 1262 A71 71 0 1 0 237 1262" opacity={0.42 * xf * (1 - xb)} />
          </g>
        )}

        {/* the roof sign: its glow is behind it, so the word stays readable */}
        {sign > 0 && <ellipse cx={567} cy={988} rx={150} ry={92} fill="url(#txWarm)" opacity={0.62 * sign} style={{ mixBlendMode: "screen" }} />}
        <rect x={528} y={1002} width={78} height={9} rx={3} fill="#17191c" />
        <path d="M530 1004 L536 975 Q537 971 542 971 L592 971 Q597 971 598 975 L604 1004 Z" fill="url(#txSign)" stroke="#8a6508" strokeWidth={1.2} />
        <path d="M530 1004 L536 975 Q537 971 542 971 L592 971 Q597 971 598 975 L604 1004 Z" fill="#000" opacity={0.42 * (1 - sign)} />
        <text x={567} y={996.4} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={21.5} letterSpacing={1.6} fill="#17130a">
          TAXI
        </text>
      </g>
      {WHEELS.map((wx, i) => (
        <Wheel key={wx} cx={wx} angle={wheel} o={i === 0 ? 1 - 0.94 * ghostWheel : 1} />
      ))}

      {/* light: lamps, beam, sign glow */}
      <g style={{ mixBlendMode: "screen" }}>
        {lights > 0 && (
          <g opacity={lights}>
            {beam > 0 && <polygon points="196,1137 196,1149 -420,1330 -420,1062" fill="url(#txBeam)" filter="url(#txSoft)" />}
            <ellipse cx={194} cy={1143} rx={62} ry={34} fill="#fff1d2" opacity={0.5} filter="url(#txSoft)" />
            <ellipse cx={908} cy={1118} rx={46} ry={38} fill="url(#txRed)" opacity={0.5} />
          </g>
        )}
        {brake > 0 && <ellipse cx={908} cy={1118} rx={86} ry={66} fill="url(#txRed)" opacity={0.85 * brake} />}
        {hazard > 0 && (
          <g opacity={hazard}>
            <ellipse cx={908} cy={1128} rx={64} ry={52} fill="url(#txWarm)" />
            <ellipse cx={214} cy={1142} rx={64} ry={52} fill="url(#txWarm)" />
          </g>
        )}
      </g>
    </g>
  );
};
