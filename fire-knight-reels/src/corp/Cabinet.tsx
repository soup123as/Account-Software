import React from "react";
import { C, REAL, noise1, rand } from "../fk/theme";
import { Flame, Smoke } from "../shop/fx";
import { Wisps } from "./smoke";
import { ComodoUnit, RACK, RackBody, RackLeds } from "../server/Room";

/**
 * The server room and its electrical cabinet (world = frame coordinates, 0.5 px = 1 mm, floor y 1700).
 * Two 42U racks stand on the left; on the right a floor-standing distribution cabinet, 800 x 2000 mm
 * (CAB). The inside of the cabinet is drawn in millimetres: incomer cables R-Y-B-N from the top
 * glands down to a moulded-case breaker, busbars, three rows of breakers, wire ducts, terminals.
 * The centre-phase cable lug on the incomer is the loose connection (LUG): it is what warms, chars,
 * smokes and finally burns. The Comodo is mounted inside, top left (UNIT, drawn after the site render),
 * looking across the compartment at that connection. One drawing serves every zoom, from the room
 * (z 0.86) to the lug (z 7). Give two instances on screen at once different `id`s.
 */
export const CAB = { x0: 560, x1: 960, y0: 700, y1: 1700 };
const mm = (x: number, y: number) => ({ x: CAB.x0 + x / 2, y: CAB.y0 + y / 2 });
const U0 = { x: 215, y: 190 }; // the unit's cylinder, in the cabinet's millimetres
const US = 1.376; // ComodoUnit is drawn 218 px long; here it is a 300 mm unit
export const LUG = mm(480, 360);
export const UNIT = mm(U0.x, U0.y);
export const LENS = mm(U0.x - 4 * US, U0.y + 50 * US);
export const ANT = mm(U0.x - 104.5 * US, U0.y - 90 * US);
export const NOZ = [mm(U0.x - 58 * US, U0.y + 36 * US), mm(U0.x + 58 * US, U0.y + 36 * US)];
export const RACKX = [-86, 232];
const RS = 1000 / (RACK.bottom - RACK.top);
const rackAt = (x: number) => `translate(${x} ${CAB.y1 - RACK.bottom * RS}) scale(${RS})`;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const hex = (cx: number, cy: number, r: number, rot = 0) =>
  Array.from({ length: 6 })
    .map((_, i) => `${(cx + r * Math.cos(rot + (i * Math.PI) / 3)).toFixed(2)},${(cy + r * Math.sin(rot + (i * Math.PI) / 3)).toFixed(2)}`)
    .join(" ");

const PHASE = [
  { x: 435, c: "#C4271D", d: "#7c1711" },
  { x: 480, c: "#E0B41C", d: "#8c6d0a" },
  { x: 525, c: "#2260BF", d: "#123678" },
];
const TILT = "rotate(3.2 480 262)"; // the loose lead has turned on its bolt
const palm = (x: number) => `M${x - 10} 338 L ${x - 16} 347 V 376 Q ${x - 16} 385 ${x - 7} 385 H ${x + 7} Q ${x + 16} 385 ${x + 16} 376 V 347 L ${x + 10} 338 Z`;

/** One incomer cable: insulation, heat-shrink sleeve, crimped lug with its palm on the terminal. */
const Lead: React.FC<{ id: string; x: number; c: string; d: string; loose?: boolean }> = ({ id, x, c, d, loose }) => (
  <g>
    <rect x={x - 4} y={64} width={22} height={300} fill="#000" opacity={0.2} />
    <rect x={x - 11} y={56} width={22} height={214} fill={c} />
    <rect x={x - 8} y={56} width={4} height={214} fill="#fff" opacity={0.3} />
    <rect x={x + 4} y={56} width={7} height={214} fill="#000" opacity={0.3} />
    <g transform={loose ? TILT : undefined}>
      <rect x={x - 13} y={262} width={26} height={46} rx={3} fill={d} />
      <rect x={x - 10} y={262} width={4} height={46} fill="#fff" opacity={0.2} />
      <rect x={x - 13} y={300} width={26} height={2} fill="#000" opacity={0.35} />
      <rect x={x - 10} y={306} width={20} height={34} fill={`url(#${id}Tin)`} />
      <rect x={x - 10} y={313} width={20} height={4} rx={2} fill="#000" opacity={0.28} />
      <rect x={x - 10} y={325} width={20} height={4} rx={2} fill="#000" opacity={0.28} />
      <path d={palm(x)} fill={`url(#${id}Tin)`} />
      <path d={`M${x - 10} 338 L ${x - 16} 347 V 376`} stroke="#fff" strokeOpacity={0.5} strokeWidth={1.2} fill="none" />
    </g>
  </g>
);

/** Hex bolt on a washer. The loose one has backed off: turned, off-centre, a dark gap under it. */
const Bolt: React.FC<{ x: number; y: number; loose?: boolean; r?: number }> = ({ x, y, loose, r = 12 }) => {
  const bx = x + (loose ? -1.4 : 0);
  const by = y + (loose ? -1.8 : 0);
  const k = r / 12;
  return (
    <g>
      {loose && <ellipse cx={x + 2.6} cy={y + 3.2} rx={13.6} ry={13} fill="#000" opacity={0.6} />}
      <circle cx={bx} cy={by} r={r} fill="#8f959b" />
      <circle cx={bx} cy={by} r={r} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={0.8} />
      <polygon points={hex(bx, by, 8.6 * k, loose ? 0.46 : 0.1)} fill="#c9ced3" stroke="#565b61" strokeWidth={0.8} />
      <circle cx={bx} cy={by} r={3.3 * k} fill="#7b8187" />
      <circle cx={bx - 2.6 * k} cy={by - 2.8 * k} r={2.2 * k} fill="#fff" opacity={0.75} />
    </g>
  );
};

/** Slotted wire duct, lying or standing. */
const Duct: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const lying = w > h;
  return (
    <g>
      <rect x={x + 5} y={y + 6} width={w} height={h} fill="#000" opacity={0.25} />
      <rect x={x} y={y} width={w} height={h} fill="#a3a9af" />
      {lying ? <line x1={x + 6} y1={y + h * 0.56} x2={x + w - 6} y2={y + h * 0.56} stroke="#3d4248" strokeWidth={h * 0.5} strokeDasharray="5 9" /> : <line x1={x + w * 0.56} y1={y + 6} x2={x + w * 0.56} y2={y + h - 6} stroke="#3d4248" strokeWidth={w * 0.5} strokeDasharray="5 9" />}
      {lying ? <rect x={x} y={y} width={w} height={h * 0.24} fill="#c3c8cd" /> : <rect x={x} y={y} width={w * 0.24} height={h} fill="#c3c8cd" />}
      <rect x={x} y={y} width={lying ? w : 2} height={lying ? 2 : h} fill="#fff" opacity={0.55} />
    </g>
  );
};

/** The suppressant: a fine white fog from both nozzles that fills the top of the enclosure. No drops. */
const Fog: React.FC<{ id: string; t: number; amount: number }> = ({ id, t, amount }) => {
  if (amount <= 0) return null;
  const jet = Math.min(1, amount * 2.4);
  const fill = cl(amount * 1.5 - 0.2);
  const puffs: React.ReactNode[] = [];
  NOZ.forEach((n, ni) => {
    for (let i = 0; i < 26; i++) {
      const s = ni * 97 + i * 1.71 + 3;
      const sp = 0.7 + rand(s) * 0.7;
      const age = (t * 0.06 * sp + rand(s + 1)) % 1;
      const dir = (rand(s + 2) - 0.5) * 2;
      // each jet leaves downward, then rolls across the compartment toward the incomer
      const px = n.x + dir * (2 + 20 * age) + age * age * 86 * (0.35 + rand(s + 3));
      const py = n.y + 2 + age * 74 * (0.55 + 0.45 * rand(s + 4));
      const r = 3 + 15 * age;
      puffs.push(<ellipse key={`j${ni}-${i}`} cx={px} cy={py} rx={r} ry={r * 0.86} fill="#F4F8FB" opacity={0.3 * (1 - age * 0.55) * jet} />);
    }
  });
  const cloud: React.ReactNode[] = [];
  for (let i = 0; i < 44; i++) {
    const s = i * 2.39 + 71;
    const sp = 0.5 + rand(s) * 0.8;
    const b = (t * 0.012 * sp + rand(s + 1)) % 1;
    const px = 590 + rand(s + 2) * 340 + noise1(t * 0.03 + s, 5) * 16;
    const py = 736 + rand(s + 3) * 250 + noise1(t * 0.025 + s, 9) * 12 - b * 18;
    const r = 24 + 34 * rand(s + 4);
    cloud.push(<ellipse key={`c${i}`} cx={px} cy={py} rx={r * 1.25} ry={r * 0.8} fill="#EEF4F8" opacity={0.17 * Math.sin(Math.PI * b) * fill} />);
  }
  return (
    <g clipPath={`url(#${id}In)`}>
      <g filter={`url(#${id}FogB)`}>
        {cloud}
        {puffs}
      </g>
      {NOZ.map((n, i) => (
        <polygon key={i} points={`${n.x - 1.5},${n.y} ${n.x + 1.5},${n.y} ${n.x + 13},${n.y + 40} ${n.x - 9},${n.y + 40}`} fill={`url(#${id}Jet)`} filter={`url(#${id}JetB)`} opacity={0.85 * jet} />
      ))}
    </g>
  );
};

export type ElecRoomProps = {
  t: number;
  id?: string;
  door?: number; // 1 = the cabinet door is shut, 0 = seen through
  heat?: number; // the loose connection: discolours, then glows
  char?: number; // insulation above it browning and blackening
  flame?: number;
  smoke?: number; // inside the cabinet
  leak?: number; // out of the door's vents, into the room
  racks?: [number, number]; // LED health of the two racks, 1 = normal, 0 = dark
  comodo?: number; // the unit is installed
  active?: number; // its status light: 0 green, 1 red
  sense?: number; // gold sensing arcs from its sensor
  flash?: number; // its camera taking the still image
  fog?: number; // its discharge
};

export const ElecRoom: React.FC<ElecRoomProps> = ({ t, id = "er", door = 1, heat = 0, char = 0, flame = 0, smoke = 0, leak = 0, racks = [1, 1], comodo = 0, active = 0, sense = 0, flash = 0, fog = 0 }) => {
  const flick = 0.82 + 0.18 * noise1(t * 0.45, 7);
  const g = cl((heat - 0.1) / 0.9);
  const fireLight = Math.max(heat * 0.22, flame * 0.9) * (0.85 + 0.15 * noise1(t * 0.7, 6));
  const okAvg = (racks[0] + racks[1]) / 2;
  const ventGlow = cl(flame * 1.4) * door * flick;
  const u = (n: string) => `url(#${id}${n})`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}Wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#262c33" />
          <stop offset="1" stopColor="#1c2127" />
        </linearGradient>
        <linearGradient id={`${id}Floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3f45" />
          <stop offset="1" stopColor="#101214" />
        </linearGradient>
        <linearGradient id="rmRack" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a1c1f" />
          <stop offset="0.5" stopColor="#0d0e10" />
          <stop offset="1" stopColor="#060607" />
        </linearGradient>
        <pattern id="rmMesh" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#16181b" />
          <circle cx="3" cy="3" r="1.8" fill="#050506" />
        </pattern>
        <linearGradient id={`${id}Shell`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9bec3" />
          <stop offset="0.5" stopColor="#979da3" />
          <stop offset="1" stopColor="#6f757b" />
        </linearGradient>
        <linearGradient id={`${id}Door`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b3b8bd" />
          <stop offset="1" stopColor="#80868c" />
        </linearGradient>
        <linearGradient id={`${id}Plate`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#565c64" />
          <stop offset="1" stopColor="#363b42" />
        </linearGradient>
        <linearGradient id={`${id}Tin`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f3f2ee" />
          <stop offset="0.5" stopColor="#c1beb6" />
          <stop offset="1" stopColor="#7d7a73" />
        </linearGradient>
        <linearGradient id={`${id}Cu`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6a06a" />
          <stop offset="0.5" stopColor="#b9703c" />
          <stop offset="1" stopColor="#7a4421" />
        </linearGradient>
        <linearGradient id={`${id}CuH`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0b07a" />
          <stop offset="0.35" stopColor="#c27a44" />
          <stop offset="1" stopColor="#7a4421" />
        </linearGradient>
        <linearGradient id={`${id}Case`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3e44" />
          <stop offset="0.5" stopColor="#272a2f" />
          <stop offset="1" stopColor="#15171a" />
        </linearGradient>
        <linearGradient id={`${id}Char`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#0c0806" stopOpacity="0.97" />
          <stop offset="0.55" stopColor="#2b1608" stopOpacity="0.82" />
          <stop offset="1" stopColor="#3a2008" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}Soot`}>
          <stop offset="0" stopColor="#050403" stopOpacity="0.9" />
          <stop offset="1" stopColor="#050403" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Hot`}>
          <stop offset="0" stopColor={REAL.fireCore} stopOpacity="0.95" />
          <stop offset="0.22" stopColor={REAL.fireYellow} stopOpacity="0.8" />
          <stop offset="0.55" stopColor={REAL.fireOrange} stopOpacity="0.42" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Fire`}>
          <stop offset="0" stopColor={REAL.fireOrange} stopOpacity="0.75" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Cool`}>
          <stop offset="0" stopColor="#d8e8ff" stopOpacity="0.24" />
          <stop offset="1" stopColor="#d8e8ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Flash`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.3" stopColor="#eaf2ff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#eaf2ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Dark`} gradientUnits="userSpaceOnUse" cx={740} cy={1060} r={1120}>
          <stop offset="0" stopColor="#020304" stopOpacity="0.18" />
          <stop offset="0.42" stopColor="#020304" stopOpacity={0.6 - 0.12 * okAvg} />
          <stop offset="1" stopColor="#020304" stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id={`${id}Edge`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}EdgeL`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}Refl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9D2FF" stopOpacity="0.4" />
          <stop offset="1" stopColor="#A9D2FF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}Jet`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#F4F8FB" stopOpacity="0.5" />
          <stop offset="1" stopColor="#F4F8FB" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}FogB`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={`${id}JetB`} x="-80%" y="-20%" width="260%" height="140%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <clipPath id={`${id}In`}>
          <rect x={CAB.x0 + 20} y={CAB.y0 + 20} width={360} height={920} />
        </clipPath>
      </defs>

      {/* back wall, raised floor, skirting */}
      <rect x={-400} y={-400} width={1880} height={2100} fill={u("Wall")} />
      <rect x={-400} y={1700} width={1880} height={320} fill={u("Floor")} />
      {[1736, 1790, 1880].map((y) => (
        <line key={y} x1={-400} y1={y} x2={1480} y2={y} stroke="#0a0b0c" strokeWidth={2.4} opacity={0.65} />
      ))}
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={i} x1={-60 + i * 120} y1={1700} x2={-660 + i * 240} y2={2020} stroke="#0a0b0c" strokeWidth={2.4} opacity={0.6} />
      ))}
      <rect x={-400} y={1680} width={1880} height={20} fill="#14171a" />
      <rect x={-400} y={1680} width={1880} height={2.5} fill="#aab2ba" opacity={0.3} />

      {/* ladder tray to the racks, steel trunking down into the cabinet */}
      <rect x={-400} y={600} width={980} height={7} fill="#8a9096" />
      <rect x={-400} y={634} width={980} height={7} fill="#6c7278" />
      {Array.from({ length: 22 }).map((_, i) => (
        <rect key={i} x={-390 + i * 44} y={607} width={6} height={27} fill="#7b8187" />
      ))}
      {["#2F7BE0", "#d9dde1", "#E8C22A", "#2F7BE0", "#39424b"].map((c, i) => (
        <rect key={i} x={-400} y={611 + i * 4.4} width={970} height={3.8} rx={1.9} fill={c} opacity={0.85} />
      ))}
      {RACKX.map((rx, i) =>
        ["#2F7BE0", "#E8C22A", "#d9dde1"].map((c, j) => <path key={`${i}-${j}`} d={`M${rx + 120 + j * 22} 640 C ${rx + 120 + j * 22} 668, ${rx + 132 + j * 20} 684, ${rx + 132 + j * 20} 704`} stroke={c} strokeWidth={5} fill="none" opacity={0.85} />),
      )}
      <rect x={722} y={-400} width={76} height={1104} fill="#8b9197" />
      <rect x={722} y={-400} width={14} height={1104} fill="#fff" opacity={0.25} />
      <rect x={784} y={-400} width={14} height={1104} fill="#000" opacity={0.25} />
      {[470, 640].map((y) => (
        <rect key={y} x={714} y={y} width={92} height={12} rx={3} fill="#5b6065" />
      ))}

      {RACKX.map((rx, i) => (
        <g key={rx} transform={rackAt(rx)}>
          <RackBody x={0} kind={i === 0 ? "server" : "network"} />
        </g>
      ))}
      <polygon points={`${RACKX[0]},1700 ${RACKX[1] + 303},1700 ${RACKX[1] + 380},2020 ${RACKX[0] - 120},2020`} fill={u("Refl")} opacity={0.7 * okAvg} style={{ mixBlendMode: "screen" }} />

      {/* the cabinet, in millimetres */}
      <g transform={`translate(${CAB.x0} ${CAB.y0}) scale(0.5)`}>
        <rect x={16} y={14} width={800} height={2000} rx={8} fill="#000" opacity={0.4} />
        <rect x={0} y={0} width={800} height={2000} rx={8} fill={u("Shell")} />
        <rect x={0} y={0} width={800} height={5} rx={2} fill="#fff" opacity={0.6} />
        <rect x={0} y={1900} width={800} height={100} fill="#23262a" />
        <rect x={0} y={1900} width={800} height={5} fill="#000" opacity={0.5} />
        <rect x={40} y={40} width={720} height={1840} fill="#0e1012" />
        <rect x={56} y={56} width={688} height={1808} fill={u("Plate")} />

        {/* wire ducts */}
        <Duct x={80} y={320} w={60} h={1460} />
        <Duct x={660} y={520} w={60} h={1260} />
        {[776, 946, 1116, 1286].map((y) => (
          <Duct key={y} x={150} y={y} w={500} h={50} />
        ))}

        {/* gland plate and the cable support rail */}
        <rect x={392} y={40} width={250} height={22} fill="#6f757b" />
        <rect x={392} y={60} width={250} height={2} fill="#000" opacity={0.4} />
        {[435, 480, 525, 598].map((x) => (
          <g key={x}>
            <rect x={x - 17} y={50} width={34} height={22} rx={3} fill="#c2992a" />
            <rect x={x - 17} y={50} width={34} height={4} rx={2} fill="#fff" opacity={0.45} />
            <rect x={x - 17} y={66} width={34} height={6} fill="#000" opacity={0.3} />
          </g>
        ))}
        <rect x={398} y={172} width={240} height={14} fill="#9aa0a6" />
        <rect x={398} y={172} width={240} height={3} fill="#fff" opacity={0.5} />

        {/* neutral: cable, link, tail away into the duct */}
        <path d="M598 452 V 510 Q 598 560 660 566" stroke="#17191c" strokeWidth={18} fill="none" />
        <rect x={587} y={56} width={22} height={284} fill="#1a1c20" />
        <rect x={590} y={56} width={4} height={284} fill="#fff" opacity={0.2} />
        <rect x={578} y={334} width={40} height={126} rx={3} fill={u("Cu")} />
        <rect x={578} y={334} width={40} height={2} fill="#fff" opacity={0.5} />
        {[356, 398, 440].map((y) => (
          <Bolt key={y} x={598} y={y} r={9} />
        ))}

        {/* incomer: moulded-case breaker */}
        <rect x={420} y={330} width={140} height={300} rx={5} fill="#000" opacity={0.32} />
        <rect x={410} y={318} width={140} height={300} rx={5} fill={u("Case")} />
        <rect x={410} y={318} width={140} height={3} rx={1.5} fill="#fff" opacity={0.3} />
        <rect x={414} y={322} width={132} height={76} rx={2} fill="#0b0c0e" />
        {PHASE.map((p) => (
          <g key={p.x}>
            <rect x={p.x - 17} y={338} width={34} height={56} rx={2} fill={u("Cu")} />
            <rect x={p.x - 17} y={338} width={34} height={2} fill="#fff" opacity={0.5} />
          </g>
        ))}
        {[412, 457.5, 502.5, 548].map((bx) => (
          <g key={bx}>
            <rect x={bx - 3.5} y={312} width={7} height={90} rx={1.5} fill="#1d2024" />
            <rect x={bx - 3.5} y={312} width={1.6} height={90} fill="#fff" opacity={0.25} />
          </g>
        ))}
        <rect x={410} y={402} width={140} height={152} fill="#2c3035" />
        <rect x={410} y={402} width={140} height={2} fill="#fff" opacity={0.22} />
        <rect x={422} y={412} width={116} height={40} rx={2} fill="#e9e5d8" />
        <text x={428} y={441} fontFamily="FK DM Sans" fontWeight={700} fontSize={24} fill="#1b1d20">
          250A
        </text>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={498} y={420 + i * 9} width={32 - i * 8} height={3} fill="#1b1d20" opacity={0.55} />
        ))}
        <rect x={458} y={462} width={44} height={80} rx={6} fill="#08090a" />
        <rect x={464} y={466} width={32} height={42} rx={4} fill="#1d2024" />
        <rect x={464} y={466} width={32} height={5} rx={2} fill="#fff" opacity={0.3} />
        <text x={434} y={484} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={11} fill="#c9ced3">
          ON
        </text>
        <text x={434} y={534} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={11} fill="#c9ced3" opacity={0.6}>
          OFF
        </text>
        <circle cx={524} cy={520} r={6.5} fill="#b02a20" />
        <circle cx={522.5} cy={518.5} r={2} fill="#fff" opacity={0.5} />
        <rect x={414} y={556} width={132} height={58} rx={2} fill="#0b0c0e" />

        {/* busbars: droppers from the breaker, three bars on epoxy supports */}
        {[185, 400, 615].map((x) => (
          <rect key={x} x={x - 13} y={648} width={26} height={122} rx={3} fill="#8a231c" />
        ))}
        {PHASE.map((p, i) => (
          <g key={p.x}>
            <rect x={150} y={656 + i * 40} width={500} height={26} fill={u("CuH")} />
            <rect x={150} y={656 + i * 40} width={500} height={2} fill="#fff" opacity={0.5} />
            <rect x={150} y={656 + i * 40} width={46} height={26} fill={p.c} />
            <rect x={p.x - 9} y={566} width={18} height={116 + i * 40} fill={u("Cu")} />
            <rect x={p.x - 9} y={566} width={3} height={116 + i * 40} fill="#fff" opacity={0.3} />
            <rect x={p.x - 9} y={596} width={18} height={40} fill={p.d} />
            <Bolt x={p.x} y={582} r={7} />
            <Bolt x={p.x} y={669 + i * 40} r={7} />
          </g>
        ))}

        {/* three rows of breakers on DIN rail */}
        {[840, 1010, 1180].map((y0, r) => (
          <g key={y0}>
            <rect x={146} y={y0 + 30} width={508} height={30} fill="#b9bec3" />
            <rect x={150} y={y0 + 6} width={502} height={90} fill="#000" opacity={0.25} />
            {Array.from({ length: 24 }).map((_, i) => {
              const x = 151 + i * 20.8;
              const off = rand(r * 31 + i) < 0.12;
              return (
                <g key={i}>
                  <rect x={x} y={y0} width={18.6} height={90} rx={2} fill={i % 2 ? "#e9e6df" : "#f1efe9"} />
                  <rect x={x} y={y0} width={18.6} height={2} fill="#fff" opacity={0.8} />
                  <rect x={x + 3} y={y0 + 9} width={12.6} height={6} fill={PHASE[i % 3].c} />
                  <rect x={x + 4.5} y={y0 + 34} width={9.6} height={22} rx={2} fill="#17191c" />
                  <rect x={x + 5.5} y={y0 + (off ? 46 : 36)} width={7.6} height={9} rx={1.5} fill={off ? "#3f8f4a" : "#c0392b"} />
                  <rect x={x + 17.6} y={y0} width={1.2} height={90} fill="#000" opacity={0.35} />
                </g>
              );
            })}
          </g>
        ))}

        {/* terminals, earth bar, outgoing cables to the bottom glands */}
        <rect x={150} y={1400} width={500} height={48} fill="#d3c9aa" />
        <line x1={150} y1={1424} x2={650} y2={1424} stroke="#6a6248" strokeWidth={48} strokeDasharray="1.5 9" opacity={0.6} />
        <line x1={156} y1={1424} x2={650} y2={1424} stroke="#8f959b" strokeWidth={8} strokeDasharray="5 5.5" />
        <rect x={150} y={1400} width={500} height={2} fill="#fff" opacity={0.6} />
        <rect x={150} y={1500} width={500} height={14} fill={u("CuH")} />
        {Array.from({ length: 9 }).map((_, i) => (
          <g key={i}>
            <rect x={176 + i * 54} y={1512} width={8} height={56} fill="#3f9a3a" />
            <rect x={176 + i * 54} y={1512} width={3} height={56} fill="#e6d23a" />
            <circle cx={180 + i * 54} cy={1507} r={5} fill="#c9ced3" />
          </g>
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <g key={i}>
            <rect x={170 + i * 40} y={1560} width={22} height={320} fill={i % 3 ? "#17191c" : "#2c3035"} />
            <rect x={173 + i * 40} y={1560} width={4} height={320} fill="#fff" opacity={0.14} />
          </g>
        ))}
        <rect x={140} y={1836} width={520} height={26} fill="#6f757b" />
        <rect x={140} y={1836} width={520} height={3} fill="#fff" opacity={0.4} />

        {/* the three phases coming in; the centre one is the loose connection */}
        {PHASE.map((p, i) => (
          <Lead key={p.x} id={id} x={p.x} c={p.c} d={p.d} loose={i === 1} />
        ))}
        {PHASE.map((p) => (
          <g key={p.x}>
            <rect x={p.x - 14} y={170} width={28} height={7} rx={2} fill="#0b0c0e" />
            <rect x={p.x - 14} y={170} width={28} height={1.6} fill="#fff" opacity={0.25} />
          </g>
        ))}
        <rect x={584} y={170} width={28} height={7} rx={2} fill="#0b0c0e" />

        {/* what the heat does to it: copper and tin discolour, then glow; the sleeve blisters and chars */}
        {heat > 0 && (
          <g>
            <rect x={463} y={338} width={34} height={56} rx={2} fill="#5a1d10" opacity={cl(heat * 1.8) * 0.55} />
            <rect x={463} y={338} width={34} height={56} rx={2} fill={REAL.fireRed} opacity={cl((heat - 0.25) * 1.5) * 0.55 * flick} />
            <g transform={TILT}>
              <rect x={470} y={306} width={20} height={34} fill="#6b3413" opacity={cl(heat * 2) * 0.62} />
              <path d={palm(480)} fill="#6b3413" opacity={cl(heat * 2) * 0.62} />
              <path d={palm(480)} fill={REAL.fireOrange} opacity={cl((heat - 0.3) * 1.6) * 0.85 * flick} />
              <path d={palm(480)} fill={REAL.fireYellow} opacity={cl((heat - 0.62) * 2.4) * 0.8 * flick} />
              <rect x={470} y={306} width={20} height={34} fill={REAL.fireOrange} opacity={cl((heat - 0.45) * 1.6) * 0.6 * flick} />
            </g>
          </g>
        )}
        {char > 0 && (
          <g>
            <g transform={TILT}>
              <rect x={467} y={262} width={26} height={46} rx={3} fill="#0c0806" opacity={cl(char * 1.6) * 0.92} />
            </g>
            <rect x={469} y={270 - 210 * char} width={22} height={210 * char} fill={u("Char")} opacity={cl(char * 1.5)} />
            {Array.from({ length: 11 }).map((_, i) => (
              <ellipse key={i} cx={471 + rand(i * 5.7) * 18} cy={300 - rand(i * 3.1) * 170 * char} rx={2.2 + rand(i) * 2.6} ry={1.6 + rand(i + 1) * 1.8} fill="#060403" opacity={cl(char * 1.6 - rand(i * 2.2) * 0.7)} />
            ))}
            {/* the sleeve has split: bare strands show */}
            {[474, 478.5, 483, 487].map((x, i) => (
              <rect key={x} x={x} y={292} width={1.8} height={15} fill={heat > 0.6 ? REAL.fireYellow : "#b9703c"} opacity={cl(char * 2 - 1.1) * (0.6 + 0.4 * rand(i))} transform={TILT} />
            ))}
            <ellipse cx={480} cy={404} rx={74} ry={30} fill={u("Soot")} opacity={char * 0.85} />
            <ellipse cx={480} cy={316} rx={58} ry={34} fill={u("Soot")} opacity={char * 0.7} />
          </g>
        )}
        {PHASE.map((p, i) => (
          <Bolt key={p.x} x={p.x} y={360} loose={i === 1} />
        ))}
        {heat > 0.4 && <circle cx={478.6} cy={358.2} r={12} fill={REAL.fireOrange} opacity={cl((heat - 0.4) * 1.6) * 0.55 * flick} />}
        {heat > 0.62 && <circle cx={478.6} cy={358.2} r={12} fill={REAL.fireYellow} opacity={cl((heat - 0.62) * 2.6) * 0.85 * flick} />}
        {heat > 0.8 && <circle cx={478.6} cy={358.2} r={8} fill={REAL.fireCore} opacity={cl((heat - 0.8) * 5) * 0.8 * flick} />}

        {/* the cavity's own shadow */}
        <rect x={40} y={40} width={720} height={130} fill={u("Edge")} />
        <rect x={40} y={40} width={70} height={1840} fill={u("EdgeL")} />
        <rect x={690} y={40} width={70} height={1840} fill={u("EdgeL")} transform="translate(1450 0) scale(-1 1)" />

        {/* the Comodo, on the mounting plate at the top */}
        {comodo > 0 && (
          <g opacity={comodo} transform={`translate(${U0.x} ${U0.y}) scale(${US}) translate(-800 -880)`}>
            <ComodoUnit t={t} active={active} />
          </g>
        )}

        {/* the door: vents, lamps, meter, warning label, handle, louvres, hinges */}
        {door > 0 && (
          <g opacity={door}>
            <rect x={22} y={22} width={756} height={1856} rx={4} fill={u("Door")} />
            <rect x={22} y={22} width={756} height={5} fill="#fff" opacity={0.55} />
            <rect x={22} y={22} width={6} height={1856} fill="#fff" opacity={0.28} />
            <rect x={764} y={22} width={14} height={1856} fill="#000" opacity={0.16} />
            {Array.from({ length: 6 }).map((_, i) => (
              <g key={i}>
                <rect x={250} y={84 + i * 17} width={300} height={9} rx={4.5} fill="#2a2f34" />
                <rect x={250} y={84 + i * 17} width={300} height={9} rx={4.5} fill={REAL.fireOrange} opacity={ventGlow * 0.9} />
                <rect x={250} y={84 + i * 17} width={300} height={2} rx={1} fill={ventGlow > 0.05 ? REAL.fireYellow : "#fff"} opacity={ventGlow > 0.05 ? ventGlow : 0.3} />
              </g>
            ))}
            {["#E3281C", "#F2C230", "#2F7BE0"].map((c, i) => (
              <g key={c}>
                <circle cx={330 + i * 70} cy={290} r={20} fill="#2b2e31" />
                <circle cx={330 + i * 70} cy={290} r={14} fill={c} opacity={0.92} />
                <circle cx={325 + i * 70} cy={285} r={4.5} fill="#fff" opacity={0.6} />
              </g>
            ))}
            <rect x={290} y={356} width={220} height={134} rx={6} fill="#15171a" />
            <rect x={302} y={368} width={196} height={72} rx={3} fill="#0a0f0a" />
            <text x={400} y={422} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={48} fill="#FF9A2A" opacity={0.92}>
              415 V
            </text>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={312 + i * 46} y={452} width={32} height={22} rx={4} fill="#2a2d31" />
            ))}
            <g transform="translate(400 700)">
              <rect x={-92} y={-92} width={184} height={212} rx={8} fill="#f4f2ea" />
              <polygon points="0,-72 64,38 -64,38" fill="#F2C230" stroke="#1a1a1a" strokeWidth={7} strokeLinejoin="round" />
              <polygon points="7,-40 -17,6 0,6 -8,31 20,-11 3,-11" fill="#1a1a1a" />
              <text x={0} y={84} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={30} letterSpacing={2} fill="#C61F1A">
                DANGER
              </text>
              <text x={0} y={108} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={18} letterSpacing={1.4} fill="#1a1a1a">
                415 VOLTS
              </text>
            </g>
            <rect x={696} y={900} width={40} height={210} rx={8} fill="#1b1d20" />
            <rect x={706} y={920} width={20} height={116} rx={6} fill="#3a3e44" />
            <rect x={706} y={920} width={5} height={116} rx={2} fill="#fff" opacity={0.3} />
            <circle cx={716} cy={1074} r={10} fill="#b9bec3" />
            {Array.from({ length: 9 }).map((_, i) => (
              <g key={i}>
                <rect x={200} y={1580 + i * 22} width={400} height={11} rx={5} fill="#2a2f34" />
                <rect x={200} y={1580 + i * 22} width={400} height={2.4} fill="#fff" opacity={0.3} />
              </g>
            ))}
            {[150, 960, 1740].map((y) => (
              <g key={y}>
                <rect x={8} y={y} width={24} height={76} rx={5} fill="#7d8388" />
                <rect x={8} y={y} width={6} height={76} rx={3} fill="#fff" opacity={0.35} />
              </g>
            ))}
          </g>
        )}
      </g>

      {/* the room is lit from above the cabinet; everything else falls away */}
      <rect x={-400} y={-400} width={1880} height={2420} fill={u("Dark")} />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={760} cy={880} rx={420} ry={640} fill={u("Cool")} />
        <ellipse cx={LUG.x} cy={LUG.y} rx={150 + 560 * flame} ry={150 + 520 * flame} fill={u("Fire")} opacity={fireLight} />
        <ellipse cx={LUG.x} cy={LUG.y - 1} rx={13 + 78 * g} ry={15 + 88 * g} fill={u("Hot")} opacity={g * flick * (1 - door * 0.96)} />
      </g>
      {RACKX.map((rx, i) => (
        <g key={rx} transform={rackAt(rx)}>
          <RackLeds x={0} kind={i === 0 ? "server" : "network"} t={t} ok={racks[i]} r={i} />
        </g>
      ))}

      {door < 0.5 && <Flame id={`${id}Fl`} x={LUG.x - 0.6} y={LUG.y + 3} h={flame * 84} t={t} w={0.3} />}
      <g clipPath={u("In")} opacity={1 - door * 0.9}>
        <Smoke id={`${id}Sm`} t={t} amount={smoke} emit={[{ x: LUG.x, y: LUG.y - 8, w: 5 + 26 * smoke }]} rise={150} size={7 + 24 * smoke} tone="#a4a6ab" />
        <Smoke id={`${id}Sp`} t={t + 31} amount={cl((smoke - 0.35) * 1.6)} emit={[{ x: 770, y: 790, w: 300 }]} rise={56} size={44} tone="#7d7f84" />
      </g>
      {/* out of the door's top vents, up its face, then along under the cable tray into the room */}
      <Wisps id={`${id}Lk`} t={t} amount={leak * 1.5} from={{ x: 760, y: 766, w: 150, h: 44 }} rise={110} drift={-340} size={44} n={36} warm={ventGlow} />
      <Wisps id={`${id}Lu`} t={t + 31} amount={leak} from={{ x: 760, y: 706, w: 380 }} rise={150} drift={-90} size={50} n={22} tone="#8f9298" />

      <Fog id={id} t={t} amount={fog} />

      {/* sensing: gold arcs from the sensor module across the compartment */}
      {sense > 0 &&
        [0, 1, 2, 3].map((i) => {
          const ph = (t * 0.026 + i / 4) % 1;
          const r = 22 + ph * 168;
          const a0 = (-20 * Math.PI) / 180;
          const a1 = (62 * Math.PI) / 180;
          return <path key={i} d={`M${LENS.x + r * Math.cos(a0)} ${LENS.y + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${LENS.x + r * Math.cos(a1)} ${LENS.y + r * Math.sin(a1)}`} stroke={C.gold} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={sense * Math.min(1, ph * 6) * (1 - ph)} />;
        })}
      {flash > 0 && (
        <g style={{ mixBlendMode: "screen" }}>
          <rect x={CAB.x0 + 20} y={CAB.y0 + 20} width={360} height={920} fill="#fff" opacity={0.2 * flash} />
          <ellipse cx={LENS.x} cy={LENS.y} rx={24 + 70 * flash} ry={24 + 70 * flash} fill={u("Flash")} opacity={flash} />
        </g>
      )}
    </g>
  );
};
