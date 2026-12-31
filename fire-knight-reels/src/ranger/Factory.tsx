import React from "react";
import { FONT, noise1, rand } from "../fk/theme";
import { AgentCloud } from "../resto/Sentinel";
import { Flame, Smoke } from "../shop/fx";

/**
 * A large production hall, seen down its main aisle (one-point perspective, vanishing point `VP`; the
 * foreground plane is at 1.9 px = 1 cm with its floor at y 1500, the back wall about 4x further away).
 *
 * Roof trusses, rows of high-bay lamps with their light cones and floor reflections, an overhead gantry
 * crane, clerestory glazing, a row of machining centres down each side, pallet racking, a roller door in
 * the back wall. Hung in the foreground: an LED production board (date and the day's output).
 * Foreground left: a diesel generator set in a green acoustic canopy with its service door open, standing
 * under a mezzanine deck (steel beam, railing, columns, strip lights on its underside).
 * Foreground right: a machining centre.
 *
 * The fault is in the generator's engine bay: the exhaust side overheats (`heat`), the loom beside it
 * catches (`fire`), and it crosses the aisle to the machine (`spread`). `burnt` is the morning after.
 *
 * `ranger` installs The Ranger as its brochure draws the clean agent system: a steel cylinder hung
 * from the deck above the set (ceiling-mounted, as the client asked on 30 Dec 2026), one braided hose to two directional nozzles in the engine bay, a linear heat
 * detection cable round the bay, and a control panel with status LEDs, a sounder and an emergency
 * light. `agent` is the discharge: a vapour, nothing wet (a generator is electrical).
 */
export const FLOOR = 1500;
const GX = -70;
const CX = 170;
export const VP = { x: 560, y: 1120 };
export const HOT = { x: 322 + GX, y: 1316 };
export const GEN = { x: 300 + GX, y: 1360 };
export const CNC = { x: 670 + CX, y: 1350 };
export const BOARD = { x: 760, y: 942 };
export const CAL = { x: 470, y: 942 };
const PANEL0 = { x: 468, y: 1165 };
export const PANEL = { x: 468 + GX, y: 1165 };
const CYL = { x: 335, y: 1165 };

export type FactoryProps = {
  t: number;
  /** 0..1 the high-bay lamps (mains power). */
  lights?: number;
  /** 0..1 the machine is working. */
  run?: number;
  /** 0..1 the generator is running. */
  gen?: number;
  /** 0 = the calendar shows 31 Dec, 1 = 1 Jan. */
  jan?: number;
  /** The number on the output counter. */
  count?: number;
  heat?: number;
  fire?: number;
  spread?: number;
  burnt?: number;
  smoke?: number;
  /** 0..1 cold morning light. */
  dawn?: number;
  ranger?: number;
  /** 0..1 the heat detection cable shows what it has sensed. */
  sense?: number;
  alarm?: number;
  agent?: number;
  /** 0..1 the hanging LED board (hidden in close-ups, where it would sit in the caption field). */
  board?: number;
  /** The board hangs in front of the lamps (the cover: nothing crosses the digits). */
  boardFront?: boolean;
  uid?: string;
};

const sc = (d: number) => 1 / (1 + 3.2 * d);
/** A point of the foreground plane pushed back to depth d (0 = foreground, 1 = back wall). */
const P = (x: number, y: number, d: number): [number, number] => [VP.x + (x - VP.x) * sc(d), VP.y + (y - VP.y) * sc(d)];
const pts = (a: [number, number][]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
const WL = -200;
const WR = 1320;
const CEIL = 640;
const cl = (x: number) => Math.max(0, Math.min(1, x));

/** A machining centre of the rows, drawn at foreground size around (0, 0) = its floor centre. */
const Mini: React.FC<{ on: number; hue: string; t: number; k: number; burnt: number }> = ({ on, hue, t, k, burnt }) => (
  <g>
    <rect x={-131} y={-286} width={262} height={286} rx={10} fill="#dfe4e8" />
    <rect x={-131} y={-286} width={262} height={14} rx={7} fill="#fff" opacity={0.8} />
    <rect x={-131} y={-100} width={262} height={100} fill={hue} />
    <rect x={-131} y={-104} width={262} height={6} fill="#f2c21a" />
    <rect x={-106} y={-250} width={150} height={132} rx={8} fill="#0b1117" stroke="#59616a" strokeWidth={4} />
    {on > 0.05 && <rect x={-98} y={-242} width={134} height={116} rx={4} fill="#7fd0ff" opacity={on * (0.3 + 0.12 * noise1(t * 0.5, k))} />}
    <rect x={58} y={-256} width={62} height={128} rx={6} fill="#262b31" />
    <rect x={65} y={-248} width={48} height={40} rx={3} fill={on > 0.05 ? "#2f8fe6" : "#0c1116"} />
    <rect x={100} y={-340} width={14} height={54} rx={3} fill="#33383e" />
    <rect x={100} y={-304} width={14} height={15} fill={on > 0.3 ? "#3ddc6a" : "#145224"} />
    {burnt > 0 && <rect x={-131} y={-340} width={262} height={340} fill="#06080a" opacity={0.55 * burnt} />}
  </g>
);

export const Factory: React.FC<FactoryProps> = ({ t, lights = 1, run = 0, gen = 1, jan = 0, count = 0, heat = 0, fire = 0, spread = 0, burnt = 0, smoke = 0, dawn = 0, ranger = 0, sense = 0, alarm = 0, agent = 0, board = 1, boardFront = false, uid = "fc" }) => {
  const id = (s: string) => `${uid}${s}`;
  const fl = fire * (0.84 + 0.16 * noise1(t * 0.45, 3));
  const hum = gen * (1 - burnt) * noise1(t * 1.7, 2) * 0.9;
  const dark = Math.max(0, 0.7 - 0.66 * lights - 0.42 * dawn);
  const flash = alarm > 0 ? (Math.sin(t * 0.5) > 0 ? 1 : 0.25) * alarm : 0;
  const digits = String(Math.max(0, Math.round(count))).padStart(4, "0");
  const spin = run * (1 - burnt);
  const live = (1 - burnt) * (1 - 0.8 * spread);
  const power = cl(lights * 4) * (1 - burnt);
  const LD = [0.1, 0.24, 0.4, 0.58, 0.8];
  const LX = [180, 560, 940];
  const lampOn = (d: number) => cl((lights - (0.2 + 0.7 * (1 - d))) / 0.1) * (1 - burnt);
  const TR = [0.04, 0.18, 0.36, 0.58, 0.84];
  const rowR = [0.22, 0.45, 0.7, 0.98];
  const rowL = [0.24, 0.48, 0.74, 0.98];
  const hues = ["#1e6fb8", "#12808a", "#2a4f9c", "#16867a"];
  const moon = (1 - cl(lights * 1.6)) * (1 - dawn);
  return (
    <g>
      <defs>
        <linearGradient id={id("Floor")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b4a57" />
          <stop offset="0.35" stopColor="#2b3742" />
          <stop offset="1" stopColor="#10161c" />
        </linearGradient>
        <linearGradient id={id("WallL")} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#31475a" />
          <stop offset="1" stopColor="#16222d" />
        </linearGradient>
        <linearGradient id={id("WallR")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#31475a" />
          <stop offset="1" stopColor="#16222d" />
        </linearGradient>
        <linearGradient id={id("Ceil")} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#22303d" />
          <stop offset="1" stopColor="#0a1016" />
        </linearGradient>
        <linearGradient id={id("Cone")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eaf6ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#bfe2ff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id("Pool")}>
          <stop offset="0" stopColor="#dff1ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#9fd0ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("Moon")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fb2ff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#7fb2ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("Can")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#35a877" />
          <stop offset="0.5" stopColor="#1f7d57" />
          <stop offset="1" stopColor="#0f4a33" />
        </linearGradient>
        <linearGradient id={id("Steel")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f4f6" />
          <stop offset="0.35" stopColor="#aeb4bb" />
          <stop offset="0.7" stopColor="#6c737b" />
          <stop offset="1" stopColor="#3b4046" />
        </linearGradient>
        <linearGradient id={id("Cnc")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f6f8" />
          <stop offset="1" stopColor="#a9b1b9" />
        </linearGradient>
        <linearGradient id={id("Crane")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd23a" />
          <stop offset="1" stopColor="#c98f0a" />
        </linearGradient>
        <linearGradient id={id("Soot")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#050505" stopOpacity="0.95" />
          <stop offset="1" stopColor="#050505" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id={id("Heat")}>
          <stop offset="0" stopColor="#FFB33A" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#FF6A1A" stopOpacity="0.55" />
          <stop offset="1" stopColor="#E2361A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("Red")}>
          <stop offset="0" stopColor="#ff5a4a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#E3281C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("Dawn")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc98a" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ff9a5a" stopOpacity="0" />
        </linearGradient>
        <clipPath id={id("Bay")}>
          <rect x={204} y={1272} width={170} height={186} rx={6} />
        </clipPath>
      </defs>

      {/* ---------- the hall ---------- */}
      <rect x={-1700} y={1100} width={4500} height={1200} fill={`url(#${id("Floor")})`} />
      <polygon points={pts([P(WL, CEIL, -0.2), P(WR, CEIL, -0.2), P(WR, CEIL, 1), P(WL, CEIL, 1)])} fill={`url(#${id("Ceil")})`} />
      <polygon points={pts([P(WL, CEIL, -0.2), P(WL, CEIL, 1), P(WL, 1500, 1), P(WL, 1500, -0.2)])} fill={`url(#${id("WallL")})`} />
      <polygon points={pts([P(WR, CEIL, -0.2), P(WR, CEIL, 1), P(WR, 1500, 1), P(WR, 1500, -0.2)])} fill={`url(#${id("WallR")})`} />
      {/* cladding seams, a safety band, clerestory glazing */}
      {[WL, WR].map((wx) => (
        <g key={wx}>
          {[820, 940, 1060, 1180, 1300].map((y) => (
            <line key={y} x1={P(wx, y, 0)[0]} y1={P(wx, y, 0)[1]} x2={P(wx, y, 1)[0]} y2={P(wx, y, 1)[1]} stroke="#0d1620" strokeWidth={1.5} opacity={0.6} />
          ))}
          <polygon points={pts([P(wx, 1420, 0), P(wx, 1420, 1), P(wx, 1500, 1), P(wx, 1500, 0)])} fill="#1b2a36" />
          <polygon points={pts([P(wx, 1410, 0), P(wx, 1410, 1), P(wx, 1422, 1), P(wx, 1422, 0)])} fill="#f2c21a" opacity={0.8} />
          {Array.from({ length: 9 }, (_, i) => {
            const d0 = 0.06 + i * 0.105;
            const d1 = d0 + 0.085;
            return <polygon key={i} points={pts([P(wx, 690, d0), P(wx, 690, d1), P(wx, 790, d1), P(wx, 790, d0)])} fill={dawn > 0.3 ? "#ffd9a8" : "#3a6bb5"} opacity={0.5 + 0.4 * Math.max(dawn, moon)} />;
          })}
        </g>
      ))}
      {/* back wall: roller door, mezzanine, exit sign */}
      <polygon points={pts([P(WL, CEIL, 1), P(WR, CEIL, 1), P(WR, 1500, 1), P(WL, 1500, 1)])} fill="#243747" />
      <polygon points={pts([P(300, 900, 1), P(820, 900, 1), P(820, 1500, 1), P(300, 1500, 1)])} fill="#182630" stroke="#3d5568" strokeWidth={1.5} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={P(300, 0, 1)[0]} x2={P(820, 0, 1)[0]} y1={P(0, 930 + i * 46, 1)[1]} y2={P(0, 930 + i * 46, 1)[1]} stroke="#0c151c" strokeWidth={1} />
      ))}
      {dawn > 0 && <polygon points={pts([P(300, 1180, 1), P(820, 1180, 1), P(820, 1500, 1), P(300, 1500, 1)])} fill="#ffd9a8" opacity={0.95 * dawn} />}
      <polygon points={pts([P(WL, 1010, 1), P(250, 1010, 1), P(250, 1030, 1), P(WL, 1030, 1)])} fill="#f08a1c" />
      <polygon points={pts([P(870, 1010, 1), P(WR, 1010, 1), P(WR, 1030, 1), P(870, 1030, 1)])} fill="#f08a1c" />
      <rect x={P(900, 0, 1)[0]} y={P(0, 1250, 1)[1]} width={30} height={12} rx={2} fill="#1fd06a" />
      {/* floor: lanes, gloss */}
      {[330, 790].map((x) => (
        <polygon key={x} points={pts([P(x - 9, 1500, -0.2), P(x + 9, 1500, -0.2), P(x + 9, 1500, 1), P(x - 9, 1500, 1)])} fill="#f2c21a" opacity={0.85} />
      ))}
      {Array.from({ length: 9 }, (_, i) => {
        const d0 = -0.12 + i * 0.13;
        return <polygon key={i} points={pts([P(548, 1500, d0), P(572, 1500, d0), P(572, 1500, d0 + 0.06), P(548, 1500, d0 + 0.06)])} fill="#e9eef2" opacity={0.5} />;
      })}
      {/* pallet racking against the left wall, far end */}
      {[0.62, 0.8].map((d, i) => (
        <g key={d} transform={`translate(${P(-60, 1500, d)[0]} ${P(-60, 1500, d)[1]}) scale(${sc(d)})`}>
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={-150} y={-120 - r * 130} width={300} height={10} fill="#f08a1c" />
              {[0, 1, 2].map((c) => (
                <rect key={c} x={-138 + c * 96} y={-212 - r * 130} width={84} height={92} fill={["#b88a55", "#9a7242", "#c79a63"][(c + r + i) % 3]} />
              ))}
            </g>
          ))}
          {[-150, 142].map((x) => (
            <rect key={x} x={x} y={-420} width={8} height={420} fill="#2c63b0" />
          ))}
        </g>
      ))}
      {/* machine rows, far to near */}
      {[...rowR].reverse().map((d, i) => (
        <g key={`r${d}`} transform={`translate(${P(840, 1500, d)[0]} ${P(840, 1500, d)[1]}) scale(${sc(d)})`}>
          <Mini on={spin * (1 - 0.6 * spread)} hue={hues[i % 4]} t={t} k={i} burnt={burnt * (d < 0.5 ? 1 : 0.4)} />
        </g>
      ))}
      {[...rowL].reverse().map((d, i) => (
        <g key={`l${d}`} transform={`translate(${P(240, 1500, d)[0]} ${P(240, 1500, d)[1]}) scale(${sc(d)})`}>
          <Mini on={spin * (1 - 0.6 * spread)} hue={hues[(i + 2) % 4]} t={t} k={i + 5} burnt={burnt * (d < 0.5 ? 1 : 0.4)} />
        </g>
      ))}
      {/* a forklift parked in the aisle, mid-hall */}
      <g transform={`translate(${P(650, 1500, 0.42)[0]} ${P(650, 1500, 0.42)[1]}) scale(${sc(0.42)})`}>
        <rect x={-150} y={-250} width={10} height={250} fill="#2b2f35" />
        <rect x={-136} y={-250} width={8} height={250} fill="#2b2f35" />
        <rect x={-230} y={-22} width={96} height={8} fill="#8e959c" />
        <rect x={-126} y={-120} width={190} height={92} rx={12} fill="#f5b414" />
        <rect x={-126} y={-120} width={190} height={10} rx={5} fill="#ffe08a" />
        <path d="M-110 -120 V-236 H30 L52 -120" fill="none" stroke="#1d2126" strokeWidth={9} />
        <rect x={20} y={-96} width={52} height={66} rx={8} fill="#1d2126" />
        <circle cx={-84} cy={-24} r={30} fill="#0c0e11" />
        <circle cx={-84} cy={-24} r={12} fill="#f5b414" />
        <circle cx={40} cy={-22} r={26} fill="#0c0e11" />
        <circle cx={40} cy={-22} r={10} fill="#f5b414" />
        {burnt > 0 && <rect x={-240} y={-260} width={320} height={260} fill="#06080a" opacity={0.4 * burnt} />}
      </g>
      {/* ventilation duct and process pipes along the right side */}
      <polygon points={pts([P(1010, 742, -0.1), P(1010, 742, 1), P(1010, 806, 1), P(1010, 806, -0.1)])} fill="#aebbc7" />
      <polygon points={pts([P(1010, 742, -0.1), P(1010, 742, 1), P(1010, 756, 1), P(1010, 756, -0.1)])} fill="#e6edf3" opacity={0.8} />
      {[0.08, 0.3, 0.55, 0.85].map((d) => (
        <line key={d} x1={P(1010, 742, d)[0]} y1={P(1010, 742, d)[1]} x2={P(1010, 806, d)[0]} y2={P(1010, 806, d)[1]} stroke="#5d6a76" strokeWidth={3 * sc(d)} />
      ))}
      {[
        ["#d3322a", 880],
        ["#1e8fe0", 902],
        ["#f2c21a", 924],
      ].map(([c, y]) => (
        <polygon key={c as string} points={pts([P(WR, y as number, 0), P(WR, y as number, 1), P(WR, (y as number) + 12, 1), P(WR, (y as number) + 12, 0)])} fill={c as string} />
      ))}
      {/* roof trusses */}
      {TR.map((d) => {
        const s = sc(d);
        const [x0, y0] = P(WL, CEIL + 16, d);
        const [x1] = P(WR, CEIL + 16, d);
        const h = 78 * s;
        const n = 14;
        const zig = Array.from({ length: n + 1 }, (_, k) => `${(x0 + ((x1 - x0) * k) / n).toFixed(1)},${(y0 + (k % 2 ? h : 0)).toFixed(1)}`).join(" ");
        return (
          <g key={d} stroke="#52677a" fill="none" opacity={0.55 + 0.45 * s}>
            <line x1={x0} y1={y0} x2={x1} y2={y0} strokeWidth={9 * s} />
            <line x1={x0} y1={y0 + h} x2={x1} y2={y0 + h} strokeWidth={9 * s} />
            <polyline points={zig} strokeWidth={5 * s} />
          </g>
        );
      })}
      {/* gantry crane */}
      {(() => {
        const d = 0.3;
        const s = sc(d);
        const [x0, y0] = P(WL, 800, d);
        const [x1] = P(WR, 800, d);
        const hx = VP.x + (700 - VP.x) * s;
        return (
          <g>
            <rect x={x0} y={y0} width={x1 - x0} height={50 * s} fill={`url(#${id("Crane")})`} />
            <rect x={x0} y={y0} width={x1 - x0} height={5 * s} fill="#fff1b0" opacity={0.7} />
            <rect x={hx - 34 * s} y={y0 - 12 * s} width={68 * s} height={74 * s} rx={5 * s} fill="#23282e" />
            <line x1={hx} y1={y0 + 62 * s} x2={hx} y2={y0 + 190 * s} stroke="#8b949d" strokeWidth={3 * s} />
            <path d={`M${hx} ${y0 + 190 * s} q ${-16 * s} ${26 * s} 0 ${34 * s} q ${14 * s} ${-4 * s} ${12 * s} ${-16 * s}`} fill="none" stroke="#f2c21a" strokeWidth={6 * s} />
          </g>
        );
      })()}

      {burnt > 0 && (
        <g opacity={0.8 * burnt} style={{ filter: "blur(16px)" }}>
          <path d="M40 1240 C 0 1060, 110 880, 190 700 C 260 880, 380 1060, 400 1240 Z" fill="#030303" />
          <path d="M720 1210 C 720 1080, 800 1000, 830 880 C 880 1000, 960 1090, 960 1210 Z" fill="#030303" opacity={0.85} />
        </g>
      )}

      {/* ---------- foreground: machining centre ---------- */}
      <g transform={`translate(${CX} 0)`}>
        <path d="M540 1214 L522 1202 H774 L802 1214 Z" fill="#fbfcfd" />
        <rect x={540} y={1214} width={262} height={FLOOR - 1214} rx={10} fill={`url(#${id("Cnc")})`} />
        <rect x={540} y={1400} width={262} height={FLOOR - 1400} fill="#17212b" />
        <rect x={540} y={1394} width={262} height={8} fill="#12a3b4" />
        <rect x={540} y={1214} width={262} height={16} rx={8} fill="#ffffff" opacity={0.8} />
        <rect x={566} y={1252} width={150} height={132} rx={8} fill="#0b1117" stroke="#59616a" strokeWidth={4} />
        <rect x={576} y={1262} width={130} height={112} rx={4} fill={spin * live > 0.05 ? "#7fd0ff" : "#0e161d"} opacity={0.14 + 0.36 * spin * live} />
        {spin * live > 0.05 && (
          <g opacity={spin * live}>
            <rect x={632} y={1262} width={18} height={46 + 6 * noise1(t * 0.9, 7)} fill="#aab2ba" />
            <rect x={600} y={1344} width={82} height={16} fill="#7d858d" />
            <circle cx={641} cy={1318 + 6 * noise1(t * 0.9, 7)} r={5} fill="#fff7d8" />
            {[0, 1, 2, 3].map((k) => (
              <circle key={k} cx={641 + 26 * noise1(t * 1.3 + k, k)} cy={1326 + 14 * rand(k + Math.floor(t / 2))} r={1.6} fill="#ffd27a" />
            ))}
          </g>
        )}
        <path d="M580 1266 L640 1266 L600 1370 L580 1370 Z" fill="#fff" opacity={0.07} />
        <rect x={698} y={1300} width={10} height={40} rx={4} fill="#22272c" />
        <rect x={728} y={1246} width={62} height={128} rx={6} fill="#262b31" stroke="#4c535a" strokeWidth={2} />
        <rect x={735} y={1254} width={48} height={40} rx={3} fill={live * power > 0.1 ? "#2f8fe6" : "#0c1116"} opacity={0.35 + 0.65 * live} />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={737 + c * 16} y={1304 + r * 14} width={11} height={9} rx={2} fill="#5c636a" />))}
        <circle cx={759} cy={1358} r={8} fill="#c62a22" />
        <rect x={772} y={1160} width={14} height={54} rx={3} fill="#33383e" />
        <rect x={772} y={1162} width={14} height={15} fill="#7a1512" />
        <rect x={772} y={1179} width={14} height={15} fill="#7a5a0c" />
        <rect x={772} y={1196} width={14} height={15} fill={spin * live > 0.3 ? "#3ddc6a" : "#145224"} />
        <rect x={552} y={FLOOR - 8} width={238} height={8} fill="#0c1014" />
        {(spread > 0 || burnt > 0) && <rect x={536} y={1150} width={270} height={FLOOR - 1150} fill={`url(#${id("Soot")})`} opacity={Math.max(0.75 * spread, 0.95 * burnt)} />}
        {burnt > 0 && <rect x={566} y={1252} width={150} height={132} rx={8} fill="#040404" opacity={0.85 * burnt} />}
      </g>

      {/* ---------- the mezzanine deck over the generator bay ---------- */}
      <g>
        <polygon points={pts([P(450, 1100, 0), P(450, 1100, 0.55), P(450, 1136, 0.55), P(450, 1136, 0)])} fill="#22303c" />
        <polygon points={pts([P(450, 1040, 0), P(450, 1040, 0.55), P(450, 1046, 0.55), P(450, 1046, 0)])} fill="#f08a1c" />
        <polygon points={pts([P(450, 1068, 0), P(450, 1068, 0.55), P(450, 1072, 0.55), P(450, 1072, 0)])} fill="#f08a1c" />
        {[0.27, 0.55].map((d) => (
          <rect key={d} x={P(450, 0, d)[0] - 7 * sc(d)} y={P(0, 1136, d)[1]} width={14 * sc(d)} height={P(0, 1500, d)[1] - P(0, 1136, d)[1]} fill="#2c63b0" />
        ))}
        <rect x={434} y={1136} width={16} height={FLOOR - 1136} fill="#2c63b0" />
        <rect x={436} y={1136} width={4} height={FLOOR - 1136} fill="#6fa0e6" opacity={0.6} />
        <rect x={430} y={FLOOR - 70} width={24} height={70} fill="#f2c21a" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M430 ${FLOOR - 52 + k * 24} l24 -18 v12 l-24 18 Z`} fill="#141414" />
        ))}
        <rect x={-700} y={1100} width={1150} height={36} fill="#34475a" />
        <rect x={-700} y={1100} width={1150} height={5} fill="#7f97ad" />
        <rect x={-700} y={1130} width={1150} height={6} fill="#1a2632" />
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={-60 + i * 44} cy={1118} r={3} fill="#1a2632" />
        ))}
        <rect x={-700} y={1040} width={1150} height={6} fill="#f08a1c" />
        <rect x={-700} y={1068} width={1150} height={4} fill="#f08a1c" />
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={-110 + i * 43} y={1040} width={5} height={60} fill="#f08a1c" />
        ))}
        {[90, 300].map((x) => (
          <rect key={x} x={x} y={1136} width={110} height={7} rx={3} fill={power > 0.3 ? "#f4fbff" : "#3a444e"} />
        ))}
      </g>
      {/* ---------- foreground: generator set and The Ranger ---------- */}
      <g transform={`translate(${GX} 0)`}>
        {/* generator set */}
        <g transform={`translate(${hum} 0)`}>
          {/* exhaust and silencer */}
          <rect x={166} y={1150} width={14} height={76} fill="#4d4b47" />
          <rect x={160} y={1140} width={26} height={12} rx={4} fill="#3a3835" />
          <rect x={176} y={1212} width={170} height={40} rx={20} fill="#5d5a55" stroke="#2f2d2a" strokeWidth={2} />
          <rect x={190} y={1218} width={140} height={6} rx={3} fill="#8b877f" opacity={0.6} />
          {/* base skid */}
          <rect x={112} y={1466} width={376} height={34} rx={4} fill="#1c1e21" />
          {Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={`M${118 + i * 29} 1500 l14 -14 h12 l-14 14 Z`} fill="#f2c21a" opacity={0.85} />
          ))}
          <rect x={130} y={1474} width={120} height={18} rx={3} fill="#2d3035" />
          {/* top face, lifting lugs */}
          <path d="M120 1250 L181 1232 H498 L480 1250 Z" fill="#3fae7f" />
          {[150, 450].map((x) => (
            <rect key={x} x={x} y={1238} width={16} height={12} rx={2} fill="#14171a" />
          ))}
          {/* canopy */}
          <rect x={120} y={1250} width={360} height={218} rx={10} fill={`url(#${id("Can")})`} />
          <rect x={120} y={1250} width={360} height={10} rx={5} fill="#9be0bd" opacity={0.55} />
          <rect x={120} y={1440} width={360} height={28} fill="#0f4530" />
          <rect x={120} y={1436} width={360} height={4} fill="#e9eef0" opacity={0.5} />
          <path d="M418 1420 l14 -24 l14 24 Z" fill="#f2c21a" stroke="#141414" strokeWidth={2} />
          {/* radiator louvres */}
          {Array.from({ length: 11 }, (_, i) => (
            <rect key={i} x={132} y={1276 + i * 16} width={56} height={8} rx={2} fill="#0d2a1e" />
          ))}
          {/* engine bay, door open */}
          <rect x={200} y={1268} width={178} height={194} rx={8} fill="#0c0d0e" stroke="#0c3b29" strokeWidth={3} />
          <g clipPath={`url(#${id("Bay")})`}>
            <rect x={214} y={1336} width={150} height={112} rx={6} fill="#4c5a52" />
            <rect x={214} y={1336} width={150} height={10} fill="#6d7d74" />
            <rect x={222} y={1318} width={128} height={22} rx={6} fill="#39443e" />
            {[236, 262, 288, 314].map((x) => (
              <circle key={x} cx={x} cy={1329} r={4} fill="#8c948f" />
            ))}
            {/* exhaust manifold and turbo */}
            <rect x={226} y={1298} width={104} height={13} rx={6} fill="#6b4a3a" />
            <circle cx={334} cy={1308} r={19} fill="#5a524c" stroke="#2c2826" strokeWidth={3} />
            <circle cx={334} cy={1308} r={7} fill="#2c2826" />
            <rect x={349} y={1296} width={24} height={12} rx={5} fill="#4a4541" />
            {/* wiring loom and a fuel line beside the hot side */}
            <path d="M214 1372 C 250 1364, 300 1380, 364 1366" fill="none" stroke="#15171a" strokeWidth={7} strokeLinecap="round" />
            <path d="M214 1392 C 262 1400, 310 1386, 364 1398" fill="none" stroke="#7a2a22" strokeWidth={4} strokeLinecap="round" />
            <rect x={232} y={1408} width={34} height={38} rx={5} fill="#c9a23a" />
            <rect x={282} y={1412} width={70} height={30} rx={4} fill="#2b3035" />
            {heat > 0 && (
              <g style={{ mixBlendMode: "screen" }}>
                <rect x={226} y={1298} width={104} height={13} rx={6} fill="#ff7a2a" opacity={0.9 * heat} />
                <circle cx={334} cy={1308} r={19} fill="#ff8a3a" opacity={0.85 * heat} />
                <circle cx={HOT.x} cy={HOT.y} r={30 + 70 * heat} fill={`url(#${id("Heat")})`} opacity={heat * (0.8 + 0.2 * noise1(t * 0.4, 9))} />
              </g>
            )}
            {burnt > 0 && <rect x={200} y={1268} width={180} height={196} fill="#030303" opacity={0.8 * burnt} />}
            {/* The Ranger inside the bay: the heat detection cable and the two nozzles */}
            {ranger > 0 && (
              <g opacity={ranger}>
                <path id={id("Lhd")} d="M210 1286 H368 V1452 H210 V1290" fill="none" stroke="#b3261e" strokeWidth={4} />
                {sense > 0 && <path d="M210 1286 H368 V1452 H210 V1290" fill="none" stroke="#F0B242" strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sense} style={{ filter: "drop-shadow(0 0 6px #F0B242)" }} />}
                {[250, 318].map((x) => (
                  <g key={x}>
                    <rect x={x - 5} y={1272} width={10} height={12} fill="#c9ced3" />
                    <path d={`M${x - 9} 1284 H${x + 9} L${x + 5} 1294 H${x - 5} Z`} fill="#8e959c" />
                  </g>
                ))}
              </g>
            )}
          </g>
          {/* the open door, seen edge-on */}
          <rect x={378} y={1268} width={9} height={194} fill="#17694a" />
          {/* alternator end with the set's control panel */}
          <rect x={398} y={1282} width={68} height={76} rx={5} fill="#22262a" stroke="#565b61" strokeWidth={2} />
          <rect x={405} y={1289} width={34} height={24} rx={2} fill={gen * (1 - burnt) > 0.2 ? "#1f6fb5" : "#0b0f13"} />
          <circle cx={452} cy={1301} r={9} fill="#101214" stroke="#7b8087" strokeWidth={2} />
          <line x1={452} y1={1301} x2={452 + 7 * Math.cos(Math.PI * (1.15 + 0.7 * Math.min(1, heat * 1.2)))} y2={1301 + 7 * Math.sin(Math.PI * (1.15 + 0.7 * Math.min(1, heat * 1.2)))} stroke={heat > 0.5 ? "#ff3b2e" : "#e8e8e8"} strokeWidth={2} />
          <circle cx={412} cy={1328} r={4} fill={gen * (1 - burnt) > 0.2 ? "#3ddc6a" : "#17401f"} />
          <circle cx={426} cy={1328} r={4} fill={heat > 0.5 && burnt < 0.5 ? "#ff3b2e" : "#4a1512"} style={heat > 0.5 && burnt < 0.5 ? { filter: "drop-shadow(0 0 6px #ff3b2e)" } : undefined} />
          <circle cx={452} cy={1340} r={8} fill="#c62a22" stroke="#e0b21c" strokeWidth={2} />
          {Array.from({ length: 5 }, (_, i) => (
            <rect key={i} x={402} y={1380 + i * 14} width={60} height={6} rx={2} fill="#0d2a1e" />
          ))}
          {burnt > 0 && <rect x={116} y={1136} width={372} height={334} rx={10} fill="#050505" opacity={0.7 * burnt} />}
        </g>
        {/* The Ranger on the wall: cylinder, hose, control panel */}
        {ranger > 0 && (
          <g opacity={ranger}>
            {/* hung from the deck above the set: two drop rods and saddle straps */}
            {[CYL.x - 58, CYL.x + 50].map((x) => (
              <g key={x}>
                <rect x={x + 1} y={1136} width={5} height={CYL.y - 24 - 1136} fill="#8e959c" />
                <rect x={x - 6} y={1134} width={19} height={6} fill="#3a3f45" />
              </g>
            ))}
            {/* the panel on the deck's column */}
            <rect x={PANEL0.x + 30} y={PANEL0.y - 6} width={12} height={8} fill="#3a3f45" />
            <rect x={CYL.x - 92} y={CYL.y - 24} width={184} height={48} rx={24} fill={`url(#${id("Steel")})`} stroke="#2a2d31" strokeWidth={1.5} />
            <rect x={CYL.x - 74} y={CYL.y - 18} width={148} height={6} rx={3} fill="#fff" opacity={0.8} />
            <rect x={CYL.x - 70} y={CYL.y + 12} width={140} height={4} rx={2} fill="#0d1116" opacity={0.35} />
            <rect x={CYL.x - 110} y={CYL.y - 9} width={20} height={18} rx={3} fill="#c9ced3" stroke="#2a2d31" strokeWidth={1.5} />
            <rect x={CYL.x - 58} y={CYL.y - 24} width={7} height={48} fill="#3a3e43" />
            <rect x={CYL.x + 50} y={CYL.y - 24} width={7} height={48} fill="#3a3e43" />
            <rect x={CYL.x - 22} y={CYL.y - 12} width={44} height={24} rx={3} fill="#111" />
            <path d={`M${CYL.x} ${CYL.y - 8} c -8 8 -6 14 0 16 c 6 -2 8 -8 0 -16`} fill="#d7dbe0" />
            <circle cx={CYL.x + 106} cy={CYL.y} r={11} fill="#f4f4f2" stroke="#2a2d31" strokeWidth={3} />
            <line x1={CYL.x + 106} y1={CYL.y} x2={CYL.x + 112} y2={CYL.y - 6} stroke="#2FA84F" strokeWidth={2.5} />
            <rect x={CYL.x + 90} y={CYL.y - 5} width={8} height={10} fill="#8e959c" />
            {/* braided hose down into the bay */}
            <path d={`M${CYL.x - 92} ${CYL.y + 4} H228 V1262 M228 1262 H318 M250 1262 V1274 M318 1262 V1274`} fill="none" stroke="#c9ced3" strokeWidth={7} strokeLinejoin="round" />
            <path d={`M${CYL.x - 92} ${CYL.y + 4} H228 V1262 M228 1262 H318`} fill="none" stroke="#5c6269" strokeWidth={7} strokeDasharray="3 5" opacity={0.6} />
            {/* heat detection cable up to the panel */}
            <path d={`M368 1290 V1246 H${PANEL0.x - 20} V${PANEL0.y + 36}`} fill="none" stroke="#b3261e" strokeWidth={4} />
            {/* control panel */}
            <rect x={PANEL0.x - 36} y={PANEL0.y - 36} width={72} height={72} rx={6} fill="#2b2f34" stroke="#6a7078" strokeWidth={2} />
            {["#3ddc6a", "#3ddc6a", alarm > 0 ? "#ff3b2e" : "#4a1512", "#5a4a12", "#5a4a12"].map((c, i) => (
              <circle key={i} cx={PANEL0.x - 24 + i * 12} cy={PANEL0.y - 18} r={4} fill={c} style={c === "#3ddc6a" || c === "#ff3b2e" ? { filter: `drop-shadow(0 0 5px ${c})` } : undefined} />
            ))}
            <rect x={PANEL0.x - 24} y={PANEL0.y - 4} width={48} height={12} rx={2} fill="#14171a" />
            <circle cx={PANEL0.x} cy={PANEL0.y + 22} r={8} fill="#c62a22" stroke="#e8e8e8" strokeWidth={1.5} />
            {/* sounder and emergency light */}
            <rect x={PANEL0.x - 14} y={PANEL0.y - 62} width={28} height={26} rx={8} fill={flash > 0.5 ? "#ff4a3a" : "#7a1512"} stroke="#3a0f0d" strokeWidth={2} />
            {flash > 0 && <circle cx={PANEL0.x} cy={PANEL0.y - 50} r={150} fill={`url(#${id("Red")})`} opacity={0.55 * flash} style={{ mixBlendMode: "screen" }} />}
            {alarm > 0 &&
              [0, 1, 2].map((k) => {
                const p = (t * 0.045 + k / 3) % 1;
                return <path key={k} d={`M${PANEL0.x + 26 + p * 34} ${PANEL0.y - 72 + p * -6} q ${12 + p * 8} 22 0 44`} fill="none" stroke="#ff6a5a" strokeWidth={3} opacity={(1 - p) * 0.8 * alarm} strokeLinecap="round" />;
              })}
          </g>
        )}
      </g>
      {/* reflections on the floor */}
      <g opacity={0.22} transform={`translate(0 ${2 * FLOOR}) scale(1 -1)`} style={{ filter: "blur(5px)" }}>
        <rect x={120 + GX} y={1300} width={360} height={168} fill="#1f7d57" />
        <rect x={540 + CX} y={1300} width={262} height={200} fill="#c9d0d6" />
      </g>

      <g opacity={board}>
      {/* ---------- the hanging LED board ---------- */}
      {[CAL.x - 60, BOARD.x + 150].map((x) => (
        <rect key={x} x={x} y={640} width={5} height={240} fill="#39424b" />
      ))}
      <rect x={CAL.x - 118} y={876} width={BOARD.x + 200 - (CAL.x - 118)} height={132} rx={10} fill="#0a0c0f" stroke="#48525c" strokeWidth={3} />
      <rect x={CAL.x - 104} y={890} width={208} height={104} rx={6} fill="#120d04" />
      <rect x={BOARD.x - 170} y={890} width={356} height={104} rx={6} fill="#150605" />

      </g>
      {/* ---------- night, then everything that makes light ---------- */}
      {dark > 0 && <rect x={-1700} y={300} width={4500} height={2000} fill="#020a1f" opacity={dark} />}
      {moon > 0 &&
        Array.from({ length: 5 }, (_, i) => {
          const d = 0.12 + i * 0.19;
          const [x, y] = P(WR, 740, d);
          const [fx, fy] = P(700 - i * 30, 1500, d);
          return <polygon key={i} points={`${x},${y} ${x + 40 * sc(d)},${y} ${fx + 130 * sc(d)},${fy} ${fx - 130 * sc(d)},${fy}`} fill={`url(#${id("Moon")})`} opacity={0.55 * moon} style={{ mixBlendMode: "screen" }} />;
        })}
      {dawn > 0 && (
        <g style={{ mixBlendMode: "screen" }} opacity={dawn}>
          <polygon points={pts([P(300, 1180, 1), P(820, 1180, 1), P(1500, 1500, -0.15), P(-380, 1500, -0.15)])} fill={`url(#${id("Dawn")})`} opacity={0.34} />
          {Array.from({ length: 5 }, (_, i) => {
            const d = 0.1 + i * 0.2;
            const [x, y] = P(WL, 740, d);
            const [fx, fy] = P(420 + i * 30, 1500, d);
            return <polygon key={i} points={`${x},${y} ${x - 40 * sc(d)},${y} ${fx - 150 * sc(d)},${fy} ${fx + 150 * sc(d)},${fy}`} fill={`url(#${id("Dawn")})`} opacity={0.2} />;
          })}
        </g>
      )}
      {/* high-bay lamps: body, cone, pool on the floor */}
      {[...LD].reverse().map((d) =>
        LX.map((lx) => {
          if (lx < 300 && d < 0.5) return null;
          const on = lampOn(d);
          const s = sc(d);
          const [x, y] = P(lx, 716, d);
          const [, fy] = P(lx, 1500, d);
          return (
            <g key={`${d}${lx}`}>
              <line x1={x} y1={y - 60 * s} x2={x} y2={y} stroke="#39424b" strokeWidth={3 * s} />
              <path d={`M${x - 40 * s} ${y + 26 * s} L${x - 18 * s} ${y} H${x + 18 * s} L${x + 40 * s} ${y + 26 * s} Z`} fill="#4a5661" />
              <ellipse cx={x} cy={y + 27 * s} rx={38 * s} ry={6 * s} fill={on > 0.05 ? "#f4fbff" : "#20272e"} opacity={0.3 + 0.7 * on} style={on > 0.3 ? { filter: `drop-shadow(0 0 ${14 * s}px #cfeaff)` } : undefined} />
              {on > 0.02 && (
                <g style={{ mixBlendMode: "screen" }} opacity={on}>
                  <path d={`M${x - 38 * s} ${y + 28 * s} L${x - 250 * s} ${fy} H${x + 250 * s} L${x + 38 * s} ${y + 28 * s} Z`} fill={`url(#${id("Cone")})`} opacity={0.42} />
                  <ellipse cx={x} cy={fy} rx={270 * s} ry={50 * s} fill={`url(#${id("Pool")})`} />
                  <ellipse cx={x} cy={fy + 60 * s} rx={22 * s} ry={150 * s} fill={`url(#${id("Pool")})`} opacity={0.5} />
                </g>
              )}
            </g>
          );
        }),
      )}
      <g opacity={board}>
      {boardFront && (
        <>
          <rect x={CAL.x - 118} y={876} width={BOARD.x + 200 - (CAL.x - 118)} height={132} rx={10} fill="#0a0c0f" stroke="#48525c" strokeWidth={3} />
          <rect x={BOARD.x - 170} y={890} width={356} height={104} rx={6} fill="#150605" />
        </>
      )}
      {power > 0.3 &&
        [90, 300].map((x) => (
          <g key={x} style={{ mixBlendMode: "screen" }} opacity={0.5 + 0.5 * cl(lights * 2)}>
            <rect x={x} y={1136} width={110} height={7} rx={3} fill="#f4fbff" style={{ filter: "drop-shadow(0 0 10px #cfeaff)" }} />
            <path d={`M${x} 1143 L${x - 70} 1500 H${x + 180} L${x + 110} 1143 Z`} fill={`url(#${id("Cone")})`} opacity={0.3} />
          </g>
        ))}
      {/* the LED board's digits */}
      <text x={CAL.x} y={938} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={20} letterSpacing={4} fill="#ffb84a" opacity={0.85}>
        {jan > 0.5 ? "JANUARY 2027" : "DECEMBER 2026"}
      </text>
      <text x={CAL.x} y={986} textAnchor="middle" fontFamily={FONT.display} fontSize={50} fill="#ffb02e" opacity={Math.abs(1 - 2 * jan)} style={{ filter: "drop-shadow(0 0 8px rgba(255,170,40,0.9))" }}>
        {jan > 0.5 ? "01 JAN" : "31 DEC"}
      </text>
      <text x={BOARD.x + 8} y={916} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={17} letterSpacing={4} fill="#c9ced3" opacity={0.85}>
        TODAY'S OUTPUT
      </text>
      {digits.split("").map((d, i) => (
        <text key={i} x={BOARD.x - 112 + i * 80} y={986} textAnchor="middle" fontFamily={FONT.display} fontSize={66} fill={count > 0 ? "#3dff8a" : "#ff4a3c"} style={{ filter: `drop-shadow(0 0 9px ${count > 0 ? "rgba(60,255,140,0.9)" : "rgba(255,60,46,0.95)"})` }}>
          {d}
        </text>
      ))}
      </g>
      {/* status lights and screens that stay lit */}
      <rect x={P(900, 0, 1)[0]} y={P(0, 1250, 1)[1]} width={30} height={12} rx={2} fill="#2bff86" style={{ filter: "drop-shadow(0 0 8px #2bff86)" }} />
      {live > 0.1 && spin > 0.3 && <rect x={772 + CX} y={1196} width={14} height={15} fill="#3ddc6a" opacity={0.9} style={{ filter: "drop-shadow(0 0 10px #3ddc6a)" }} />}
      {gen * (1 - burnt) > 0.2 && (
        <g transform={`translate(${GX} 0)`}>
          <rect x={405} y={1289} width={34} height={24} rx={2} fill="#3aa0ff" opacity={0.9} style={{ filter: "drop-shadow(0 0 8px #3aa0ff)" }} />
          <circle cx={412} cy={1328} r={4} fill="#3ddc6a" style={{ filter: "drop-shadow(0 0 6px #3ddc6a)" }} />
        </g>
      )}
      {ranger > 0 && (
        <g opacity={ranger} transform={`translate(${GX} 0)`}>
          {["#3ddc6a", "#3ddc6a", alarm > 0 ? "#ff3b2e" : null].map((c, i) => (c ? <circle key={i} cx={PANEL0.x - 24 + i * 12} cy={PANEL0.y - 18} r={4} fill={c} style={{ filter: `drop-shadow(0 0 7px ${c})` }} /> : null))}
          {flash > 0 && <rect x={PANEL0.x - 14} y={PANEL0.y - 62} width={28} height={26} rx={8} fill="#ff4a3a" opacity={flash} />}
          {flash > 0 && <circle cx={PANEL0.x} cy={PANEL0.y - 50} r={150} fill={`url(#${id("Red")})`} opacity={0.5 * flash} style={{ mixBlendMode: "screen" }} />}
        </g>
      )}

      {/* ---------- fire ---------- */}
      {fl > 0 && (
        <g>
          <ellipse cx={GEN.x + 200 * spread} cy={1330} rx={320 + 520 * spread} ry={320 + 260 * spread} fill={`url(#${id("Heat")})`} opacity={0.62 * fl} style={{ mixBlendMode: "screen" }} />
          <ellipse cx={GEN.x + 200 * spread} cy={FLOOR + 90} rx={300 + 420 * spread} ry={90} fill={`url(#${id("Heat")})`} opacity={0.5 * fl} style={{ mixBlendMode: "screen" }} />
          <Flame id={id("F1")} x={322 + GX} y={1404} h={150 * fl} t={t} w={0.34} />
          <Flame id={id("F2")} x={262 + GX} y={1430} h={120 * fl * Math.min(1, fire * 1.6)} t={t + 13} w={0.36} />
          <Flame id={id("F3")} x={350 + GX} y={1446} h={130 * fl * Math.min(1, fire * 1.3)} t={t + 31} w={0.34} />
          {fire > 0.6 && <Flame id={id("F4")} x={290 + GX} y={1252} h={170 * fl * (fire - 0.6) * 2.5} t={t + 7} w={0.5} />}
          {spread > 0 && <Flame id={id("F5")} x={440} y={FLOOR} h={130 * fl * Math.min(1, spread * 2)} t={t + 44} w={0.4} />}
          {spread > 0.2 && <Flame id={id("F9")} x={580} y={FLOOR + 6} h={110 * fl * Math.min(1, (spread - 0.2) * 2)} t={t + 71} w={0.42} />}
          {spread > 0.35 && <Flame id={id("F6")} x={590 + CX} y={1400} h={200 * fl * Math.min(1, (spread - 0.35) * 2)} t={t + 21} w={0.36} />}
          {spread > 0.55 && <Flame id={id("F7")} x={690 + CX} y={1216} h={170 * fl * Math.min(1, (spread - 0.55) * 2.4)} t={t + 3} w={0.5} />}
          {spread > 0.7 && <Flame id={id("F8")} x={P(840, 1500, 0.22)[0]} y={P(840, 1214, 0.22)[1]} h={110 * fl * Math.min(1, (spread - 0.7) * 3.3)} t={t + 57} w={0.42} />}
        </g>
      )}
      {smoke > 0 && <Smoke id={id("Sm")} t={t} amount={smoke} emit={[{ x: 300 + GX, y: 1260, w: 220 }, ...(spread > 0.4 || burnt > 0 ? [{ x: 660 + CX, y: 1220, w: 240 }] : [])]} rise={460} size={84} tone={burnt > 0.5 ? "#8a8f95" : "#8a8683"} />}
      {agent > 0 && (
        <g transform={`translate(${GX} 0)`}>
          <AgentCloud id={id("A1")} x={250} y={1294} floor={1448} t={t} amount={agent} />
          <AgentCloud id={id("A2")} x={318} y={1294} floor={1448} t={t + 40} amount={agent} />
          <rect x={200} y={1268} width={178} height={194} rx={8} fill="none" stroke="#0c3b29" strokeWidth={3} opacity={0.9} />
        </g>
      )}
    </g>
  );
};
