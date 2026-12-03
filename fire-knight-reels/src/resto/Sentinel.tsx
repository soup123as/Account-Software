import React from "react";
import { REAL, noise1, rand } from "../fk/theme";

/**
 * The Sentinel fitted in the restaurant kitchen, drawn from the brochure (thefireknight.in, read 3 Dec 2026)
 * at the kitchen's scale (about 2.6 px = 1 cm):
 * - the refillable SS316 cylinder, 880 x 169 mm, held to the wall by two bracket straps, with the shield,
 *   the pressure gauge, the electronics end cap and the hose manifold;
 * - one sensor module (150 mm across, 98 mm deep with its bracket) on the ceiling over the hazard, face
 *   down: the IR flame sensor window and the nozzle are in that face;
 * - a braided stainless hose from the manifold to the module.
 *
 * `x` is the module's centre, `ceil` the ceiling line. The cylinder sits on the wall to the module's left.
 * `light` (0..1) is the room light: the steel is graded with it, so it does not glow in a dark kitchen.
 * The Sentinel has no siren, strobe or camera, so none is drawn: `alarm` only turns the module's small
 * status light red (the same convention as the Sentinel modules in the bus and EV reels).
 */
export const SentinelRig: React.FC<{ id: string; x: number; ceil: number; awake: number; alarm: number; t: number; light?: number }> = ({ id, x, ceil, awake, alarm, t, light = 1 }) => {
  const L = 229; // cylinder length
  const x1 = x - 43; // cylinder, right end
  const x0 = x1 - L;
  const cy0 = ceil + 12; // cylinder, top
  const Hc = 44;
  const ledC = alarm > 0 ? REAL.lampRed : "#3BEA6A";
  const ledO = alarm > 0 ? 0.75 + 0.25 * Math.sin(t * 0.6) : awake * (0.55 + 0.45 * Math.sin(t * 0.1));
  // out of the manifold, one easy bend, up into the module's side port
  const hose = `M${x1 - 20} ${cy0 + Hc + 14} C ${x1 - 20} ${cy0 + Hc + 30}, ${x - 47} ${cy0 + Hc + 26}, ${x - 44} ${ceil + 46} C ${x - 42} ${ceil + 30}, ${x - 42} ${ceil + 17}, ${x - 30} ${ceil + 17}`;
  return (
    <g>
     <g style={{ filter: `brightness(${0.56 + 0.44 * Math.max(0, Math.min(1, light))})` }}>
      <defs>
        <linearGradient id={`${id}Cyl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d949b" />
          <stop offset="0.14" stopColor="#f3f5f7" />
          <stop offset="0.34" stopColor="#c3c9cf" />
          <stop offset="0.62" stopColor="#8a9198" />
          <stop offset="0.88" stopColor="#5d646b" />
          <stop offset="1" stopColor="#868d94" />
        </linearGradient>
        <linearGradient id={`${id}Mod`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6e9ec" />
          <stop offset="0.45" stopColor="#a9b0b7" />
          <stop offset="1" stopColor="#636a71" />
        </linearGradient>
      </defs>

      {/* ---- the cylinder on the wall ---- */}
      <rect x={x0 + 4} y={cy0 + 8} width={L} height={Hc} rx={15} fill="#000" opacity={0.34} />
      {/* wall tabs of the two bracket straps */}
      {[x0 + 78, x0 + 158].map((bx) => (
        <g key={bx}>
          <rect x={bx - 8} y={cy0 - 6} width={16} height={6} rx={1.5} fill="#7b828a" />
          <rect x={bx - 8} y={cy0 + Hc} width={16} height={6} rx={1.5} fill="#5d646b" />
        </g>
      ))}
      <rect x={x0} y={cy0} width={L} height={Hc} rx={15} fill={`url(#${id}Cyl)`} stroke="#4f555c" strokeWidth={1} />
      {/* brushed highlight and the weld seams of the domed ends */}
      <rect x={x0 + 12} y={cy0 + 6} width={L - 24} height={2.6} rx={1.3} fill="#fff" opacity={0.6} />
      <path d={`M${x0 + 20} ${cy0 + 2} V${cy0 + Hc - 2} M${x1 - 20} ${cy0 + 2} V${cy0 + Hc - 2}`} stroke="#5d646b" strokeWidth={1} opacity={0.55} />
      {/* the end cap that houses the electronics (PCB, SIM, antenna, backup battery) */}
      <path d={`M${x0 + 34} ${cy0 + 1} V${cy0 + Hc - 1}`} stroke="#3f454b" strokeWidth={1.6} opacity={0.8} />
      <rect x={x0 + 1} y={cy0 + 1} width={33} height={Hc - 2} rx={14} fill="#2b3036" opacity={0.16} />
      {/* bracket straps */}
      {[x0 + 78, x0 + 158].map((bx) => (
        <g key={bx}>
          <rect x={bx - 4} y={cy0 - 2} width={8} height={Hc + 4} rx={2} fill="#3d434a" />
          <rect x={bx - 4} y={cy0 + 3} width={8} height={3} fill="#9aa1a8" opacity={0.7} />
        </g>
      ))}
      {/* the shield */}
      <g transform={`translate(${x0 + 118} ${cy0 + Hc / 2 - 1})`}>
        <path d="M-8 -9.5 H8 V1 C8 6.5 4 9.5 0 11 C-4 9.5 -8 6.5 -8 1 Z" fill="#17191c" stroke="#8d949b" strokeWidth={0.9} />
        <path d="M0.4 -6.5 C3.6 -3.4 4.6 -0.6 3.4 2.6 C2.6 4.8 0.9 6 -0.4 6.6 C-3 5.4 -4.6 3 -3.8 0.2 C-3.3 -1.4 -2.2 -2.2 -1.8 -3.6 C-0.6 -2.6 -0.2 -1.4 -0.4 0 C0.9 -1.6 1.2 -4 0.4 -6.5 Z" fill="#e9ecef" />
      </g>
      {/* pressure gauge */}
      <circle cx={x0 + 52} cy={cy0 + Hc - 3} r={6.5} fill="#3d434a" />
      <circle cx={x0 + 52} cy={cy0 + Hc - 3} r={4.8} fill="#f1f3f4" />
      <path d={`M${x0 + 52} ${cy0 + Hc - 3} l3 -3.2`} stroke="#c8402c" strokeWidth={1.2} strokeLinecap="round" />
      {/* hose manifold: four outlets, one in use */}
      <rect x={x1 - 62} y={cy0 + Hc - 2} width={52} height={9} rx={2} fill="#6b727a" stroke="#3f454b" strokeWidth={0.8} />
      {[x1 - 54, x1 - 43, x1 - 32].map((sx) => (
        <rect key={sx} x={sx - 2.5} y={cy0 + Hc + 7} width={5} height={5} rx={1} fill="#4a5058" />
      ))}
      <rect x={x1 - 23.5} y={cy0 + Hc + 7} width={7} height={8} rx={1.5} fill="#c3c9cf" stroke="#4f555c" strokeWidth={0.7} />

      {/* ---- the braided hose ---- */}
      <path d={hose} stroke="#000" strokeWidth={6.4} fill="none" opacity={0.28} transform="translate(2 3)" />
      <path d={hose} stroke="#5d646b" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={hose} stroke="#aab1b8" strokeWidth={3.6} fill="none" strokeLinecap="round" />
      <path d={hose} stroke="#737a81" strokeWidth={3.6} fill="none" strokeDasharray="1.3 1.5" opacity={0.75} />
      <path d={hose} stroke="#f1f3f5" strokeWidth={1} fill="none" opacity={0.6} transform="translate(-0.9 -0.9)" />
      {/* ferrules at both ends */}
      <rect x={x1 - 23.5} y={cy0 + Hc + 13} width={7} height={5} rx={1} fill="#8a9198" />

      {/* ---- the sensor module on the ceiling ---- */}
      <rect x={x - 19} y={ceil - 1} width={38} height={5} rx={1.5} fill="#8a9198" />
      <rect x={x - 16} y={ceil + 3} width={5} height={8} fill="#6b727a" />
      <rect x={x + 11} y={ceil + 3} width={5} height={8} fill="#6b727a" />
      <rect x={x - 33} y={ceil + 13} width={10} height={8} rx={2} fill="#c3c9cf" stroke="#4f555c" strokeWidth={0.7} />
      <rect x={x - 24} y={ceil + 9} width={48} height={17} rx={6} fill={`url(#${id}Mod)`} stroke="#4f555c" strokeWidth={0.9} />
      <rect x={x - 19} y={ceil + 11.4} width={38} height={1.8} rx={0.9} fill="#fff" opacity={0.6} />
      {/* its face, looking down: the sensor window and the nozzle */}
      <ellipse cx={x} cy={ceil + 26} rx={24} ry={5.2} fill="#bfc5cb" stroke="#4f555c" strokeWidth={0.8} />
      <ellipse cx={x - 6} cy={ceil + 26.3} rx={8.4} ry={2.6} fill="#0b0b0c" />
      <ellipse cx={x - 8.6} cy={ceil + 25.5} rx={2.4} ry={0.8} fill="#fff" opacity={0.55} />
     </g>
      {/* the module's status light (not dimmed with the steel) */}
      <circle cx={x + 11} cy={ceil + 26} r={2} fill={ledC} opacity={ledO} />
      <circle cx={x + 11} cy={ceil + 26} r={7} fill={ledC} opacity={ledO * 0.32} />
    </g>
  );
};

/**
 * A clean agent discharge from the module's nozzle: a white vapour jet that billows, pools over the
 * hazard and thins out. It is a gas, so nothing falls as drops and nothing gets wet (compare `Mist`).
 * (x, y) is the nozzle, `floor` the surface it reaches, `amount` 0..1 the build-up.
 */
export const AgentCloud: React.FC<{ id: string; x: number; y: number; floor: number; t: number; amount: number }> = ({ id, x, y, floor, t, amount }) => {
  if (amount <= 0) return null;
  const H = floor - y;
  const reach = Math.min(1, amount * 1.7);
  const a1 = Math.min(1, amount * 1.5);
  const puffs: React.ReactNode[] = [];
  // the jet: vapour driven down the cone, widening and thinning as it goes
  for (let i = 0; i < 54; i++) {
    const s = i * 1.71 + 3;
    const sp = 0.7 + rand(s) * 0.7;
    const age = (t * 0.05 * sp + rand(s + 1)) % 1;
    const dir = (rand(s + 2) - 0.5) * 2;
    const py = y + 4 + age * H * reach;
    const px = x + dir * (5 + 62 * age) * (0.35 + 0.65 * rand(s + 3)) + noise1(t * 0.06 + s, 5) * 9 * age;
    const r = 6 + 27 * age * (0.7 + 0.6 * rand(s + 4));
    puffs.push(<ellipse key={`j${i}`} cx={px} cy={py} rx={r} ry={r * 0.86} fill="#F4F8FB" opacity={0.27 * (1 - age * 0.5) * a1} />);
  }
  // where it lands: the cloud rolls out along the shelf, lifts a little and fades
  const pool: React.ReactNode[] = [];
  for (let i = 0; i < 22; i++) {
    const s = i * 2.39 + 71;
    const sp = 0.6 + rand(s) * 0.8;
    const b = (t * 0.022 * sp + rand(s + 1)) % 1;
    const dir = i % 2 ? 1 : -1;
    const px = x + dir * (18 + 118 * b) * (0.5 + 0.5 * rand(s + 2));
    const py = floor - 8 - b * 34 * rand(s + 3) + noise1(t * 0.05 + s, 9) * 5;
    const r = 15 + 26 * b;
    pool.push(<ellipse key={`p${i}`} cx={px} cy={py} rx={r * 1.25} ry={r * 0.72} fill="#F1F6FA" opacity={0.2 * (1 - b) * Math.max(0, Math.min(1, amount * 1.6 - 0.45))} />);
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}Jet`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#F4F8FB" stopOpacity="0.5" />
          <stop offset="1" stopColor="#F4F8FB" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}Fog`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id={`${id}Core`} x="-80%" y="-20%" width="260%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <g filter={`url(#${id}Fog)`}>
        {puffs}
        {pool}
      </g>
      {/* the bright core at the nozzle */}
      <polygon points={`${x - 3},${y} ${x + 3},${y} ${x + 30},${y + H * reach * 0.7} ${x - 30},${y + H * reach * 0.7}`} fill={`url(#${id}Jet)`} filter={`url(#${id}Core)`} opacity={0.85 * a1} />
    </g>
  );
};
