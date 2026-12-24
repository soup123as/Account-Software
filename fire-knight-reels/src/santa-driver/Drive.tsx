import React from "react";
import { interpolateColors } from "remotion";
import { REAL, noise1, rand } from "../fk/theme";
import { Threads } from "../corp/smoke";

/**
 * The taxi from the driver's seat (frame coordinates, 1080 x 1920): the road through the windscreen, the
 * white bonnet beyond the dashboard, two dials, the wheel with the driver's hands, and a small wrapped gift
 * on the dashboard. After `DriverPOV` of the bus reel, with a road in true perspective: eye 1.2 m up, the
 * car in the left lane (India), the broken centre line on the right.
 *
 * `s` is the distance driven in metres, so a braking car is a curve, not a speed switch. `tod` is the time
 * of day: 0 dawn, 1 day, 2 dusk, 3 night. `drift` slides the car sideways (metres, negative = to the left,
 * on to the shoulder). `children` replaces the road (the home, seen from the parked car).
 */
export const VPY = 880;
const F = 900;
const EYE = 1.2;
const VX = 540;
const yOf = (z: number) => VPY + (EYE * F) / z;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const hexA = (tod: number, c: readonly [string, string, string, string]) => interpolateColors(tod, [0, 1, 2, 3], [...c]);

const Road: React.FC<{ s: number; tod: number; drift: number; t: number; lead?: number }> = ({ s, tod, drift, t, lead = 1 }) => {
  const night = Math.max(0, Math.min(1, tod - 2));
  const day = Math.max(0, 1 - Math.abs(tod - 1));
  const X = (x: number, z: number) => VX + ((x - drift) * F) / z;
  const low = hexA(tod, ["#e8935a", "#9dbac8", "#e2712c", "#111824"]);
  const wall = hexA(tod, ["#2b2531", "#5b6a74", "#2a2130", "#0a0d13"]);
  // the sun's arc: up on the left at dawn, down on the right at dusk
  const u = Math.max(0, Math.min(1, tod / 2));
  const sun = { x: 190 + 700 * u, y: 868 - 300 * Math.sin(Math.PI * u) };
  const strip = (x0: number, x1: number, z0: number, z1: number) => `${X(x0, z0).toFixed(1)},${yOf(z0).toFixed(1)} ${X(x1, z0).toFixed(1)},${yOf(z0).toFixed(1)} ${X(x1, z1).toFixed(1)},${yOf(z1).toFixed(1)} ${X(x0, z1).toFixed(1)},${yOf(z1).toFixed(1)}`;
  const near = 3.4;
  const sides = Array.from({ length: 30 }, (_, i) => {
    const left = i % 2 === 0;
    const z = mod(Math.floor(i / 2) * 9.2 + (left ? 0 : 4) - s, 138) + 7;
    const seed = Math.floor(i / 2) + (left ? 0 : 50);
    return { z, left, seed };
  }).sort((a, b) => b.z - a.z);
  const lamps = Array.from({ length: 5 }, (_, i) => mod(i * 30 - s, 150) + 6).sort((a, b) => b - a);
  const cars = Array.from({ length: 4 }, (_, i) => mod(i * 62 + 20 * rand(i) - s * 2.05, 248) + 6).sort((a, b) => b - a);
  const lz = 25 + 2.4 * Math.sin(t * 0.03);
  const k = F / lz;
  return (
    <g>
      <defs>
        <linearGradient id="drSky" gradientUnits="userSpaceOnUse" x1={0} y1={420} x2={0} y2={VPY}>
          <stop offset="0" stopColor={hexA(tod, ["#1b1a2c", "#35596f", "#251d33", "#04060a"])} />
          <stop offset="0.6" stopColor={hexA(tod, ["#6d4a4a", "#6d93a8", "#7a3f35", "#0a0f17"])} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
        <linearGradient id="drRoad" gradientUnits="userSpaceOnUse" x1={0} y1={VPY} x2={0} y2={1200}>
          <stop offset="0" stopColor={hexA(tod, ["#6b4b40", "#76828a", "#5d3a2e", "#12161c"])} />
          <stop offset="0.35" stopColor={hexA(tod, ["#2e2a2c", "#474d52", "#2d2728", "#15171a"])} />
          <stop offset="1" stopColor={hexA(tod, ["#1d1b1d", "#343a3f", "#1e1b1c", "#0d0e10"])} />
        </linearGradient>
        <radialGradient id="drSun">
          <stop offset="0" stopColor="#fff3d0" stopOpacity="1" />
          <stop offset="0.12" stopColor="#ffd48a" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#ff9a4a" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ff7a2a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="drBeam" gradientUnits="userSpaceOnUse" cx={VX} cy={1190} r={520} gradientTransform={`translate(0 595) scale(1 0.5)`}>
          <stop offset="0" stopColor="#fff1d2" stopOpacity="0.42" />
          <stop offset="1" stopColor="#fff1d2" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="drLamp">
          <stop offset="0" stopColor="#fff0cf" stopOpacity="1" />
          <stop offset="0.18" stopColor={REAL.sodium} stopOpacity="0.75" />
          <stop offset="1" stopColor={REAL.sodium} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="drHead">
          <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.2" stopColor="#eaf2ff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#cfe0ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="drTail">
          <stop offset="0" stopColor="#ff8a70" stopOpacity="1" />
          <stop offset="0.3" stopColor="#ff3a24" stopOpacity="0.7" />
          <stop offset="1" stopColor="#c8221a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={VPY + 200} fill="url(#drSky)" />
      {tod < 2.6 && <circle cx={sun.x} cy={sun.y} r={210} fill="url(#drSun)" opacity={(1 - 0.55 * day) * Math.min(1, (2.6 - tod) / 0.6)} style={{ mixBlendMode: "screen" }} />}
      {/* the town on the horizon */}
      {Array.from({ length: 34 }, (_, i) => {
        const w = 26 + 34 * rand(i + 3);
        const h = 14 + 46 * rand(i + 71);
        const x = mod(i * 41 - s * 0.35, 1400) - 160;
        return (
          <g key={i}>
            <rect x={x} y={VPY - h} width={w} height={h + 2} fill={wall} opacity={0.75} />
            {night > 0 && [0, 1, 2].map((q) => <rect key={q} x={x + 5 + q * 9} y={VPY - h + 6 + 11 * rand(i * 3 + q)} width={3.4} height={4.4} fill="#ffcf80" opacity={night * (rand(i * 7 + q) > 0.45 ? 0.75 : 0)} />)}
          </g>
        );
      })}
      {/* ground, road */}
      <rect x={-200} y={VPY} width={1480} height={500} fill={hexA(tod, ["#2a2325", "#5a6058", "#2a2122", "#090b0e"])} />
      <polygon points={`${VX - 2},${VPY} ${VX + 2},${VPY} ${X(5.6, near)},${yOf(near)} ${X(-3.3, near)},${yOf(near)}`} fill="url(#drRoad)" />
      {/* the buildings and trees going by */}
      {sides.map(({ z, left, seed }) => {
        const fk = F / z;
        const w = 6.5 * fk;
        const h = (3.6 + 4.2 * rand(seed)) * fk;
        const yb = yOf(z);
        const x0 = left ? X(-6.2, z) - w : X(8.6, z);
        const fog = Math.max(0, Math.min(1, 1.25 - z / 118));
        const tree = rand(seed + 9) > 0.62;
        return (
          <g key={seed} opacity={fog}>
            {tree ? (
              <>
                <rect x={x0 + w * 0.46} y={yb - h * 0.6} width={w * 0.07} height={h * 0.6} fill={hexA(tod, ["#1d1719", "#3c3a30", "#1c1518", "#06080a"])} />
                <ellipse cx={x0 + w * 0.5} cy={yb - h * 0.82} rx={w * 0.4} ry={h * 0.4} fill={hexA(tod, ["#241f24", "#42594a", "#211a20", "#070b0c"])} />
                <ellipse cx={x0 + w * 0.32} cy={yb - h * 0.66} rx={w * 0.26} ry={h * 0.26} fill={hexA(tod, ["#2a242a", "#4d6654", "#261e24", "#090d0e"])} />
              </>
            ) : (
              <>
                <rect x={x0} y={yb - h} width={w} height={h} fill={wall} />
                <rect x={left ? x0 + w * 0.9 : x0} y={yb - h} width={w * 0.1} height={h} fill={low} opacity={0.18 + 0.2 * day} />
                {[0, 1, 2, 3, 4, 5].map((q) => {
                  const lit = rand(seed * 5 + q) > 0.42;
                  return <rect key={q} x={x0 + w * (0.12 + 0.28 * (q % 3))} y={yb - h * (0.82 - 0.36 * Math.floor(q / 3))} width={w * 0.16} height={h * 0.17} fill={lit && night > 0.3 ? "#ffc877" : "#12161c"} opacity={lit ? 0.35 + 0.45 * night : 0.35} />;
                })}
              </>
            )}
          </g>
        );
      })}
      {/* road marks: left edge line, broken centre line, painted kerb */}
      <polygon points={strip(-2.35, -2.22, near, 120)} fill="#e8e8e4" opacity={0.42} />
      {Array.from({ length: 11 }, (_, i) => {
        const z0 = mod(i * 9 - s, 99) + 1.5;
        const z1 = z0 + 3.2;
        if (z1 < near) return null;
        return <polygon key={i} points={strip(1.62, 1.8, Math.max(near, z0), z1)} fill="#f2f2ee" opacity={Math.min(0.85, 1.25 - z0 / 80)} />;
      })}
      {Array.from({ length: 22 }, (_, i) => {
        const z0 = mod(i * 3 - s, 66) + 2.4;
        if (z0 + 1.5 < near) return null;
        return <polygon key={i} points={strip(-3.5, -3.25, Math.max(near, z0), z0 + 1.5)} fill={hexA(tod, ["#b39038", "#d8b13c", "#a37a2c", "#8a742c"])} opacity={Math.min(0.75, 1.1 - z0 / 60)} />;
      })}
      {/* the auto-rickshaw ahead */}
      {lead > 0 && (
        <g transform={`translate(${X(0.25 + 0.12 * noise1(t * 0.02, 4), lz).toFixed(2)} ${yOf(lz).toFixed(2)}) scale(${(k / 40).toFixed(4)})`} opacity={lead}>
          <ellipse cx={0} cy={2} rx={34} ry={4} fill="#000" opacity={0.6} />
          <rect x={-25} y={-14} width={7} height={15} rx={2} fill="#0b0c0d" />
          <rect x={18} y={-14} width={7} height={15} rx={2} fill="#0b0c0d" />
          <path d="M-28 -10 L-28 -36 L28 -36 L28 -10 Z" fill={hexA(tod, ["#164a2a", "#1f7d42", "#15452a", "#0c2917"])} />
          <path d="M-28 -36 L-27 -62 Q-24 -72 -10 -73 L10 -73 Q24 -72 27 -62 L28 -36 Z" fill={hexA(tod, ["#a8761c", "#efb51f", "#a36c1a", "#4a3710"])} />
          <rect x={-17} y={-61} width={34} height={17} rx={3} fill="#12161a" />
          <rect x={-9} y={-20} width={18} height={6} fill="#e8c34a" opacity={0.8 - 0.5 * night} />
          <circle cx={-22} cy={-26} r={3.4} fill="#ff4a32" />
          <circle cx={22} cy={-26} r={3.4} fill="#ff4a32" />
          <g opacity={0.35 + 0.65 * night} style={{ mixBlendMode: "screen" }}>
            <circle cx={-22} cy={-26} r={20} fill="url(#drTail)" />
            <circle cx={22} cy={-26} r={20} fill="url(#drTail)" />
          </g>
        </g>
      )}
      {night > 0 && (
        <g opacity={night} style={{ mixBlendMode: "screen" }}>
          {/* our own beam, the street lamps, the traffic coming the other way */}
          <ellipse cx={VX - 40} cy={1190} rx={620} ry={250} fill="url(#drBeam)" />
          {lamps.map((z, i) => {
            const fk = F / z;
            const y = VPY - 5.8 * fk;
            return (
              <g key={i} opacity={Math.min(1, 1.3 - z / 130)}>
                <circle cx={X(-3.4, z)} cy={y} r={Math.min(150, 2.4 * fk + 9)} fill="url(#drLamp)" />
                <ellipse cx={X(-2.2, z)} cy={yOf(z)} rx={3.6 * fk} ry={0.5 * fk} fill="url(#drLamp)" opacity={0.3} />
              </g>
            );
          })}
          {cars.map((z, i) => {
            const fk = F / z;
            const y = VPY + 0.5 * fk;
            const r = Math.min(120, 0.55 * fk + 7);
            return (
              <g key={i} opacity={Math.min(1, 1.5 - z / 150)}>
                <circle cx={X(3.0, z)} cy={y} r={r} fill="url(#drHead)" />
                <circle cx={X(4.35, z)} cy={y} r={r} fill="url(#drHead)" />
                <ellipse cx={X(3.7, z)} cy={yOf(z) + 0.3 * fk} rx={1.3 * fk} ry={0.35 * fk} fill="url(#drHead)" opacity={0.25} />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/** The gift on the dashboard: red paper, cream ribbon. Its front face is 124 x 92; (x, y) is its base centre. */
export const Gift: React.FC<{ x: number; y: number; k?: number; light?: number }> = ({ x, y, k = 1, light = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <defs>
      <linearGradient id="gfFace" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d9402f" />
        <stop offset="0.6" stopColor="#a8241a" />
        <stop offset="1" stopColor="#651109" />
      </linearGradient>
      <linearGradient id="gfRib" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff1cf" />
        <stop offset="1" stopColor="#c99a4c" />
      </linearGradient>
    </defs>
    <ellipse cx={6} cy={2} rx={84} ry={11} fill="#000" opacity={0.55} />
    {/* lid seen from a little above, then the front */}
    <path d="M-62 -92 L-42 -112 L78 -112 L62 -92 Z" fill="#e4584a" />
    <path d="M62 -92 L78 -112 L78 -18 L62 0 Z" fill="#5a0f09" />
    <rect x={-62} y={-92} width={124} height={92} fill="url(#gfFace)" />
    <rect x={-66} y={-94} width={132} height={22} fill="#c33426" />
    <rect x={-66} y={-74} width={132} height={3} fill="#000" opacity={0.28} />
    <path d="M-10 -92 L6 -112 L26 -112 L12 -92 Z" fill="url(#gfRib)" />
    <rect x={-11} y={-94} width={22} height={94} fill="url(#gfRib)" />
    <rect x={-66} y={-52} width={132} height={15} fill="url(#gfRib)" opacity={0.95} />
    {/* the bow */}
    <path d="M4 -106 C -14 -146, -62 -142, -52 -116 C -46 -102, -16 -102, 4 -106 Z" fill="url(#gfRib)" />
    <path d="M4 -106 C 22 -146, 70 -142, 60 -116 C 54 -102, 24 -102, 4 -106 Z" fill="url(#gfRib)" />
    <path d="M-40 -118 C -34 -128, -16 -124, -2 -110 M48 -118 C 42 -128, 24 -124, 10 -110" stroke="#8f6428" strokeWidth={3} fill="none" opacity={0.55} />
    <path d="M0 -104 L-22 -80 L-10 -82 L-6 -70 L8 -102 Z M8 -104 L30 -82 L18 -82 L16 -70 L2 -102 Z" fill="#d9b06a" />
    <ellipse cx={4} cy={-107} rx={10} ry={9} fill="#fff1cf" />
    {light > 0 && <path d="M-62 -92 L-42 -112 L78 -112 L62 -92 Z M-62 -92 H62 V0 H-62 Z" fill="#ffd9a0" opacity={0.34 * light} style={{ mixBlendMode: "screen" }} />}
  </g>
);

export const GIFT = { x: 226, y: 1206 };

export type DriveProps = {
  t: number;
  s?: number;
  tod?: number;
  drift?: number;
  hands?: number; // 1 on the wheel, 0 off it
  steer?: number; // degrees
  speedo?: number; // 0..1 of the needle's sweep
  hazard?: number; // 0..1, the blink
  haze?: number; // smoke beyond the bonnet
  leak?: number; // warmth in the bonnet's shut line
  home?: number; // light from the open door of the home on the dashboard
  lead?: number;
  children?: React.ReactNode;
};

export const Drive: React.FC<DriveProps> = ({ t, s = 0, tod = 3, drift = 0, hands = 1, steer = 0, speedo = 0.45, hazard = 0, haze = 0, leak = 0, home = 0, lead = 1, children }) => {
  const day = Math.max(0, 1 - Math.abs(tod - 1));
  const warm = Math.max(0, 1 - Math.abs(tod - 0) * 1.4) + Math.max(0, 1 - Math.abs(tod - 2) * 1.4);
  const night = Math.max(0, Math.min(1, tod - 2));
  const wob = noise1(t * 0.05, 5) * 1.6 + steer;
  const lampPass = night * Math.max(0, 1 - Math.abs(mod(s, 30) - 25) / 5); // a street lamp going over
  return (
    <g>
      <defs>
        <linearGradient id="drDash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={interpolateColors(day, [0, 1], ["#191b1e", "#34383c"])} />
          <stop offset="0.3" stopColor={interpolateColors(day, [0, 1], ["#0e0f11", "#1c1f22"])} />
          <stop offset="1" stopColor="#050506" />
        </linearGradient>
        <linearGradient id="drBon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={hexA(tod, ["#d9a183", "#e6ecef", "#d08a62", "#5c646c"])} />
          <stop offset="1" stopColor={hexA(tod, ["#4d3a3a", "#8b969d", "#40302f", "#14181c"])} />
        </linearGradient>
        <linearGradient id="drRim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={interpolateColors(day, [0, 1], ["#2c2f33", "#43484d"])} />
          <stop offset="1" stopColor="#0c0d0f" />
        </linearGradient>
        <linearGradient id="drSkin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={interpolateColors(day, [0, 1], ["#4a3021", "#8a5c40"])} />
          <stop offset="0.6" stopColor={interpolateColors(day, [0, 1], ["#2c1b11", "#5e3c28"])} />
          <stop offset="1" stopColor={interpolateColors(day, [0, 1], ["#5a3a28", "#7a5038"])} />
        </linearGradient>
        <linearGradient id="drSleeve" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={interpolateColors(day, [0, 1], ["#3a3423", "#6f6647"])} />
          <stop offset="1" stopColor={interpolateColors(day, [0, 1], ["#1b1810", "#3d3827"])} />
        </linearGradient>
        <linearGradient id="drWarm" gradientUnits="userSpaceOnUse" x1={0} y1={1140} x2={0} y2={1400}>
          <stop offset="0" stopColor="#ffb070" stopOpacity="1" />
          <stop offset="0.35" stopColor="#ffb070" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffb070" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="drHaz">
          <stop offset="0" stopColor="#FFA41A" stopOpacity="0.85" />
          <stop offset="0.4" stopColor="#FFA41A" stopOpacity="0.3" />
          <stop offset="1" stopColor="#FFA41A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="drHome">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.75" />
          <stop offset="0.45" stopColor="#ffb560" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ff9a3a" stopOpacity="0" />
        </radialGradient>
        <filter id="drSoft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>
      {children ?? <Road s={s} tod={tod} drift={drift} t={t} lead={lead} />}

      {/* smoke beyond the bonnet, then the bonnet itself */}
      {haze > 0 && <Threads id="drH" t={t} amount={haze} from={{ x: 560, y: 1136, w: 460, h: 16 }} rise={330} drift={70} width={40} n={9} tone="#c4c8cd" sway={1.3} />}
      <path d="M-120 1260 C 40 1150, 270 1106, 540 1104 S 1040 1150, 1200 1260 Z" fill="url(#drBon)" />
      <path d="M-120 1260 C 40 1150, 270 1106, 540 1104 S 1040 1150, 1200 1260" stroke={hexA(tod, ["#ffd9b8", "#ffffff", "#ffc49a", "#aeb8c2"])} strokeWidth={3} fill="none" opacity={0.75} />
      <path d="M250 1186 C 330 1136, 420 1122, 540 1121 S 750 1136, 830 1186" stroke="#000" strokeWidth={3} fill="none" opacity={0.28} />
      {leak > 0 && (
        <g opacity={leak * (0.8 + 0.2 * noise1(t * 0.4, 2))}>
          <path d="M250 1186 C 330 1136, 420 1122, 540 1121 S 750 1136, 830 1186" stroke={REAL.fireOrange} strokeWidth={16} fill="none" opacity={0.55} filter="url(#drSoft)" style={{ mixBlendMode: "screen" }} />
          <path d="M250 1186 C 330 1136, 420 1122, 540 1121 S 750 1136, 830 1186" stroke={REAL.fireYellow} strokeWidth={3.4} fill="none" opacity={0.9} />
        </g>
      )}
      {hazard > 0 && (
        <g opacity={hazard} style={{ mixBlendMode: "screen" }}>
          <ellipse cx={0} cy={1160} rx={460} ry={250} fill="url(#drHaz)" opacity={0.62} />
          <ellipse cx={1080} cy={1160} rx={460} ry={250} fill="url(#drHaz)" opacity={0.62} />
        </g>
      )}

      {/* the windscreen's edge: pillars and roof */}
      <polygon points="-200,-200 34,-200 -30,1320 -200,1320" fill="#050607" />
      <polygon points="1280,-200 1010,-200 1092,1320 1280,1320" fill="#050607" />
      <path d="M1010 -200 L1092 1320" stroke="#3a3f44" strokeWidth={3} opacity={0.5} />

      {/* the dashboard and the hood over the dials */}
      <path d="M-200 1212 C 100 1184, 260 1176, 336 1174 Q 400 1140 540 1138 Q 680 1140 744 1174 C 820 1176, 1000 1186, 1280 1216 L1280 2200 L-200 2200 Z" fill="url(#drDash)" />
      <path d="M-200 1212 C 100 1184, 260 1176, 336 1174 Q 400 1140 540 1138 Q 680 1140 744 1174 C 820 1176, 1000 1186, 1280 1216" stroke={interpolateColors(day, [0, 1], ["#5a6067", "#a9b1b8"])} strokeWidth={3} fill="none" opacity={0.6} />
      {(warm > 0 || lampPass > 0) && <path d="M-200 1212 C 100 1184, 260 1176, 336 1174 Q 400 1140 540 1138 Q 680 1140 744 1174 C 820 1176, 1000 1186, 1280 1216 L1280 1400 L-200 1400 Z" fill="url(#drWarm)" opacity={0.3 * warm + 0.26 * lampPass} style={{ mixBlendMode: "screen" }} />}
      <path d="M360 1204 Q 420 1168 540 1167 Q 660 1168 720 1204 L734 1400 L346 1400 Z" fill="#060708" />
      {home > 0 && <ellipse cx={420} cy={1180} rx={720} ry={150} fill="url(#drHome)" opacity={home} style={{ mixBlendMode: "screen" }} />}

      {/* the dials: a speed needle that follows the car */}
      {[446, 634].map((x, i) => (
        <g key={x} transform={`translate(${x} 1282)`}>
          <circle r={74} fill="#0a0d11" stroke="#323940" strokeWidth={3} />
          <circle r={74} fill="#8fc4ff" opacity={0.05} />
          {Array.from({ length: 11 }, (_, q) => (
            <rect key={q} x={-1.5} y={-67} width={3} height={q % 2 ? 7 : 12} fill="#dfe9f2" opacity={0.75} transform={`rotate(${-125 + q * 25})`} />
          ))}
          <rect x={-2} y={-56} width={4} height={60} rx={2} fill="#ff5a3c" transform={`rotate(${-125 + 250 * (i ? speedo : 0.12 + speedo * 0.4) + noise1(t * 0.1, i) * 1.4})`} />
          <circle r={8} fill="#1d2125" stroke="#4a5058" strokeWidth={1.5} />
        </g>
      ))}
      {[-1, 1].map((d) => (
        <path key={d} d={`M${540 + d * 9} 1236 l${d * 14} -11 v6 h${d * 10} v10 h${-d * 10} v6 z`} fill={hazard > 0 ? "#3BEA6A" : "#20302a"} opacity={hazard > 0 ? 0.35 + 0.65 * hazard : 0.8} />
      ))}

      {/* the gift */}
      <Gift x={GIFT.x} y={GIFT.y} light={Math.min(1, home + 0.5 * warm + 0.45 * day + 0.35 * lampPass)} />

      {/* the wheel, the hands at ten-to-two */}
      <g transform={`translate(540 1560) rotate(${wob.toFixed(2)})`}>
        <ellipse rx={362} ry={318} fill="none" stroke="#000" strokeWidth={66} opacity={0.35} transform="translate(0 10)" />
        <ellipse rx={362} ry={318} fill="none" stroke="url(#drRim)" strokeWidth={52} />
        <ellipse rx={362} ry={318} fill="none" stroke="#7d858d" strokeWidth={3} opacity={0.45} transform="translate(0 -21)" />
        <path d="M-344 34 Q 0 110 344 34 M0 80 L0 320" stroke="#0f1113" strokeWidth={58} fill="none" />
        <ellipse rx={122} ry={94} cy={62} fill="#15171a" />
        <ellipse rx={100} ry={74} cy={56} fill="#1c1f22" />
        {hands > 0 &&
          [-1, 1].map((d) => {
            const skin = interpolateColors(day, [0, 1], ["#33200f", "#74492f"]);
            const edge = interpolateColors(day, [0, 1], ["#a06a48", "#d79d74"]);
            return (
              <g key={d} opacity={hands} transform={`scale(${d} 1)`}>
                {/* forearm in its sleeve, coming up from the corner of the frame */}
                <path d="M262 -100 C 262 40, 316 250, 372 420 L 640 420 C 540 210, 446 20, 398 -132 Z" fill="url(#drSleeve)" />
                <path d="M398 -132 C 446 20, 540 210, 640 420" stroke={edge} strokeWidth={2.4} fill="none" opacity={0.25} />
                <g transform="translate(300 -196) rotate(-34)">
                  {/* fingers over the far side of the rim */}
                  {[0, 1, 2, 3].map((q) => (
                    <path key={q} d={`M${-46 + q * 27} -30 C ${-50 + q * 27} -72, ${-18 + q * 27} -78, ${-17 + q * 27} -30 Z`} fill={skin} stroke="#140b05" strokeWidth={2} />
                  ))}
                  {/* the back of the hand */}
                  <path d="M-50 -26 C -52 -48, 58 -52, 62 -22 C 70 20, 62 66, 44 92 L -30 92 C -48 60, -54 14, -50 -26 Z" fill="url(#drSkin)" />
                  {[0, 1, 2, 3].map((q) => (
                    <path key={`n${q}`} d={`M${-42 + q * 27} -30 q 10 -12 21 0`} stroke={edge} strokeWidth={2.6} fill="none" opacity={0.6} />
                  ))}
                  <path d="M62 -22 C 70 20, 62 66, 44 92" stroke={edge} strokeWidth={2.6} fill="none" opacity={0.5} />
                  {/* the thumb, along the inside of the rim */}
                  <path d="M-22 74 C -58 52, -76 14, -78 -26 C -78 -46, -56 -48, -53 -28 C -50 -2, -36 18, -14 30 Z" fill={skin} stroke="#140b05" strokeWidth={2} />
                  <path d="M-75 -32 C -72 -44, -60 -44, -57 -32" stroke={edge} strokeWidth={2.4} fill="none" opacity={0.7} />
                </g>
                {/* the cuff, over the wrist */}
                <path d="M254 -122 C 298 -98, 366 -112, 404 -152 L 412 -104 C 372 -64, 304 -52, 264 -72 Z" fill="url(#drSleeve)" />
                <path d="M264 -72 C 304 -52, 372 -64, 412 -104" stroke="#000" strokeWidth={3} fill="none" opacity={0.45} />
              </g>
            );
          })}
      </g>
    </g>
  );
};
