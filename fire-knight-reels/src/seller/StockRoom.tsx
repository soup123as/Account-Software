import React from "react";
import { C, REAL, noise1, rand } from "../fk/theme";
import { COMODO, ComodoUnit } from "../server/Room";
import { Flame, Mist, Smoke } from "../shop/fx";

/**
 * An online seller's stock room after late-night packing, square-on, drawn as a lit box in the dark
 * (450 px = 1 m; the room is 3.2 m wide and 2.7 m high).
 *
 * Left: the door, the packing table (poly mailers, tape gun, label sheets), a whiteboard above it,
 * flattened cartons under it. Middle: packed parcels with shipping labels stacked on the floor in two
 * steps. A roll of bubble wrap lies on the low step; its loose sheet hangs down the front of the two
 * parcels below it and ends on the floor. On the floor at the corner of that sheet: a mosquito coil on
 * its tin stand. Right: a slotted-angle rack of stock, a ventilator above it. On the bare wall above the
 * roll: the Comodo, nozzles down.
 *
 * THERE IS NOTHING ELECTRICAL IN THIS ROOM (no bulb, switch, laptop or label printer): the Comodo is
 * water-based, so its mist must never be shown near anything electrical. The room light is off screen.
 * The fire is an ordinary one, and its cause is on screen: the coil keeps burning along its spiral until
 * the ember reaches the wrap that lies across it; the wrap carries the fire up to the roll.
 */
export const FLOOR = 1500;
export const CEIL = 285;
export const WX0 = -180;
export const WX1 = 1260;
const VP = { x: 540, y: 900 };
const K = 1.2; // the front opening of the box is the back wall scaled about the vanishing point
const px = (x: number) => VP.x + (x - VP.x) * K;
const py = (y: number) => VP.y + (y - VP.y) * K;
export const FRONT = { x0: px(WX0), x1: px(WX1), y0: py(CEIL), y1: py(FLOOR) };

export const UNIT = { x: 455, y: 770, s: 1 };
export const NOZ = COMODO.nozzles.map((n) => UNIT.x + (n - COMODO.x) * UNIT.s);
export const NOZ_Y = UNIT.y + 36 * UNIT.s;
export const SENSOR = { x: UNIT.x - 4 * UNIT.s, y: UNIT.y + 50 * UNIT.s };
export const STACK = { x0: 370, x1: 764, top: 1070, step: 1280, base: 1520 };
export const ROLL = { x0: 384, x1: 520, y: 1238, r: 42 };
export const SHEET = { x0: 396, x1: 506, top: 1266, foot: 1516 };
export const COIL = { x: 352, y: 1556, r: 27 };
export const FIRE = { x: 452, y: 1262 };
export const VENT = { x0: 930, x1: 1150, y0: 340, y1: 450 };
const KEY = { x: 520, y: 1180 };

/* The coil: three turns, lit at its outer end. It burns inwards, so the ember travels along the outer ring. */
const TURNS = 3;
const TH_END = (168 * Math.PI) / 180; // where the lit end is when the story opens (front left)
const TRAVEL = (150 * Math.PI) / 180; // how far it burns before it meets the wrap (front right)
const coilPt = (u: number) => {
  const th = TH_END - (1 - u) * TURNS * Math.PI * 2;
  const rr = 3 + (COIL.r - 3) * u;
  return { x: COIL.x + rr * Math.cos(th), y: COIL.y - 6 + rr * Math.sin(th) * 0.36 };
};
const U_WRAP = 1 - TRAVEL / (TURNS * Math.PI * 2);
/** Where the ember is: 0 = the lit end as the story opens, 1 = under the corner of the wrap. */
export const emberAt = (creep: number) => coilPt(1 - (1 - U_WRAP) * Math.max(0, Math.min(1, creep)));
export const TIP = emberAt(1);

export type StockProps = {
  t: number;
  uid?: string; // id prefix, when the set is drawn twice with different props in one frame
  light?: number; // 1 = the room light is on, 0 = night
  parcel?: number; // the last parcel: 0 = not on the stack yet, 1 = landed
  ember?: number; // the coil's burning tip 0..1
  creep?: number; // the ember's way along the coil to the wrap 0..1
  burn?: number; // the fire's way along the wrap: 0 = not lit, 1 = it has reached the roll
  flame?: number; // the fire on the roll 0..1
  smoke?: number;
  comodo?: number; // the unit on the wall 0..1
  outline?: number; // gold dashed mount outline 0..1
  sense?: number; // sensing arcs from the unit towards the fire 0..1
  mist?: number; // discharge 0..1
  steam?: number;
  char?: number; // what the fire leaves on the step 0..1
  moon?: number; // the moon's way across the ventilator 0..1
  spot?: { x: number; y: number; r: number; o: number }; // extra pool of light for a close-up
  door?: boolean; // the door in the left wall (false where the room is entered through its front wall: src/demo/StoreDoor.tsx)
  board?: boolean; // the seller's whiteboard over the table
  thread?: boolean; // the coil's own thread of smoke (false where the scene draws a finer one for a close-up)
};

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const CARTON = ["#b98d58", "#a97d4a", "#c29865", "#9d7341"];
const PACK = ["#c8a15a", "#2f6f8f", "#b5463c", "#e7e2d6", "#3f7d5c", "#d9a441", "#4b4f58"];

type Bx = { x: number; y: number; w: number; h: number; c: number; label: 0 | 1 | 2 | 3 };
const BOXES: Bx[] = [
  // row 1, on the floor
  { x: 370, y: 1390, w: 140, h: 130, c: 0, label: 3 },
  { x: 512, y: 1390, w: 128, h: 130, c: 1, label: 2 },
  { x: 642, y: 1390, w: 122, h: 130, c: 2, label: 1 },
  // row 2: its left half is the low step the roll lies on
  { x: 372, y: 1280, w: 120, h: 110, c: 2, label: 2 },
  { x: 494, y: 1280, w: 150, h: 110, c: 0, label: 1 },
  { x: 646, y: 1280, w: 118, h: 110, c: 3, label: 1 },
  // row 3
  { x: 534, y: 1160, w: 112, h: 120, c: 3, label: 2 },
  { x: 648, y: 1160, w: 104, h: 120, c: 0, label: 1 },
  // row 4
  { x: 538, y: 1070, w: 104, h: 90, c: 1, label: 0 },
];
const LAST: Bx = { x: 646, y: 1070, w: 100, h: 90, c: 2, label: 1 };

/** A printed shipping label: routing box, address lines, barcode. Generic, no carrier shown. */
const ShipLabel: React.FC<{ x: number; y: number; w: number; h: number; seed: number }> = ({ x, y, w, h, seed }) => (
  <g>
    <rect x={x + 1} y={y + 1.5} width={w} height={h} fill="#000" opacity={0.25} />
    <rect x={x} y={y} width={w} height={h} rx={1.2} fill="#f3f1ea" />
    <rect x={x + 3} y={y + 3} width={w * 0.26} height={h * 0.36} fill="#1b1b1b" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={x + w * 0.36} y={y + 4 + i * (h * 0.12)} width={w * (0.55 - i * 0.1)} height={h * 0.055} fill="#2c2c2c" opacity={0.78} />
    ))}
    <rect x={x + 3} y={y + h * 0.47} width={w - 6} height={0.8} fill="#2c2c2c" opacity={0.6} />
    {Array.from({ length: 17 }).map((_, j) => (
      <rect key={j} x={x + 4 + (j * (w - 8)) / 17} y={y + h * 0.56} width={0.7 + rand(seed + j) * 1.7} height={h * 0.34} fill="#151515" />
    ))}
  </g>
);

const Carton: React.FC<{ b: Bx; uid: string; seed: number }> = ({ b, uid, seed }) => {
  const tw = 24;
  return (
    <g>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={CARTON[b.c % CARTON.length]} />
      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={`url(#${uid}BoxH)`} />
      <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={`url(#${uid}BoxV)`} />
      {/* the fluted edge of the board at the top, and the shadow line of the box below */}
      <rect x={b.x} y={b.y} width={b.w} height={2.2} fill="#fff" opacity={0.26} />
      <rect x={b.x} y={b.y + b.h - 4} width={b.w} height={4} fill="#000" opacity={0.2} />
      <rect x={b.x + 0.5} y={b.y + 0.5} width={b.w - 1} height={b.h - 1} fill="none" stroke="#4d3519" strokeWidth={1} opacity={0.55} />
      {/* clear tape over the top seam, coming down the front */}
      <rect x={b.x + b.w / 2 - tw / 2} y={b.y} width={tw} height={Math.min(30, b.h * 0.3)} fill="#e6cf9f" opacity={0.5} />
      <rect x={b.x + b.w / 2 - tw / 2} y={b.y} width={2} height={Math.min(30, b.h * 0.3)} fill="#fff" opacity={0.35} />
      <rect x={b.x + b.w / 2 - tw / 2} y={b.y + b.h - Math.min(22, b.h * 0.22)} width={tw} height={Math.min(22, b.h * 0.22)} fill="#e6cf9f" opacity={0.42} />
      {b.label === 1 && <ShipLabel x={b.x + b.w - 70} y={b.y + b.h - 62} w={58} h={44} seed={seed} />}
      {b.label === 2 && (
        <>
          <ShipLabel x={b.x + 12} y={b.y + b.h - 58} w={52} h={40} seed={seed + 3} />
          {/* a red handling sticker */}
          <rect x={b.x + b.w - 44} y={b.y + 16} width={30} height={20} rx={1.5} fill="#c9382e" />
          <rect x={b.x + b.w - 40} y={b.y + 22} width={22} height={2.4} fill="#fff" opacity={0.9} />
          <rect x={b.x + b.w - 40} y={b.y + 28} width={14} height={2.4} fill="#fff" opacity={0.9} />
        </>
      )}
      {b.label === 0 && <ShipLabel x={b.x + b.w - 62} y={b.y + b.h - 50} w={50} h={36} seed={seed + 7} />}
      {b.label === 3 && <ShipLabel x={b.x + 30} y={b.y + 14} w={58} h={42} seed={seed + 5} />}
    </g>
  );
};

/** A poly mailer lying flat: a soft grey bag with a sealed flap. */
const Mailer: React.FC<{ x: number; y: number; w: number; h: number; tone: string; label?: boolean }> = ({ x, y, w, h, tone, label }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={h * 0.45} fill={tone} />
    <rect x={x + 4} y={y + 1} width={w - 8} height={h * 0.3} rx={h * 0.15} fill="#fff" opacity={0.3} />
    <rect x={x} y={y + h * 0.72} width={w} height={h * 0.28} rx={h * 0.14} fill="#000" opacity={0.2} />
    <rect x={x + w * 0.78} y={y + 1} width={1.4} height={h - 2} fill="#000" opacity={0.25} />
    {label && <rect x={x + w * 0.28} y={y + h * 0.22} width={w * 0.3} height={h * 0.5} rx={1} fill="#f3f1ea" />}
  </g>
);

/** The slotted-angle rack and what is on it. */
const Rack: React.FC<{ uid: string }> = ({ uid }) => {
  const x0 = 830;
  const x1 = 1230;
  const shelves = [690, 905, 1120, 1335];
  const items: React.ReactNode[] = [];
  shelves.forEach((sy, si) => {
    let x = x0 + 24;
    let k = 0;
    const room = (si === shelves.length - 1 ? 1500 : shelves[si + 1]) - sy - 14;
    while (x < x1 - 70) {
      const s = si * 17 + k * 5.3;
      const w = 54 + rand(s) * 46;
      if (x + w > x1 - 20) break;
      const h = Math.min(room - 14, 80 + rand(s + 1) * (room - 96));
      const col = PACK[Math.floor(rand(s + 2) * PACK.length)];
      const base = sy;
      const two = rand(s + 3) > 0.62 && h > 120;
      const hh = two ? h * 0.5 : h;
      for (let j = 0; j < (two ? 2 : 1); j++) {
        const by = base - hh * (j + 1);
        const c2 = two && j === 1 ? PACK[Math.floor(rand(s + 4) * PACK.length)] : col;
        items.push(
          <g key={`${si}-${k}-${j}`}>
            <rect x={x} y={by} width={w} height={hh} fill={c2} />
            <rect x={x} y={by} width={w} height={hh} fill={`url(#${uid}BoxH)`} />
            <rect x={x} y={by} width={w} height={2} fill="#fff" opacity={0.25} />
            <rect x={x} y={by + hh - 3} width={w} height={3} fill="#000" opacity={0.25} />
            <rect x={x + w * 0.14} y={by + hh * 0.3} width={w * 0.72} height={hh * 0.22} fill="#fff" opacity={c2 === "#e7e2d6" ? 0 : 0.82} />
            <rect x={x + w * 0.2} y={by + hh * 0.36} width={w * 0.44} height={2.4} fill="#222" opacity={c2 === "#e7e2d6" ? 0.5 : 0.7} />
            <rect x={x + w * 0.2} y={by + hh * 0.43} width={w * 0.3} height={2} fill="#222" opacity={0.45} />
          </g>,
        );
      }
      x += w + 5 + rand(s + 5) * 8;
      k++;
    }
  });
  return (
    <g>
      {/* the rack's shadow on the wall */}
      <rect x={x0 + 14} y={700} width={x1 - x0} height={800} fill="#000" opacity={0.16} />
      {items}
      {shelves.map((sy) => (
        <g key={sy}>
          <rect x={x0} y={sy} width={x1 - x0} height={14} fill={`url(#${uid}Steel)`} />
          <rect x={x0} y={sy} width={x1 - x0} height={1.6} fill="#fff" opacity={0.45} />
          <rect x={x0} y={sy + 14} width={x1 - x0} height={9} fill="#000" opacity={0.22} />
        </g>
      ))}
      {[x0, x1 - 16].map((ux) => (
        <g key={ux}>
          <rect x={ux} y={676} width={16} height={844} fill={`url(#${uid}Steel)`} />
          <rect x={ux} y={676} width={16} height={844} fill={`url(#${uid}Slots)`} />
          <rect x={ux} y={676} width={2} height={844} fill="#fff" opacity={0.35} />
        </g>
      ))}
    </g>
  );
};

/** The packing table, what is on it, and the flattened cartons under it. */
const Table: React.FC<{ uid: string }> = ({ uid }) => {
  const top = 1162;
  const R = 268; // right edge of the top
  return (
    <g>
      {/* flattened cartons leaning on the wall under the table */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <polygon points={`${-96 + i * 16},1500 ${-70 + i * 16},${1252 + i * 6} ${40 + i * 16},${1252 + i * 6} ${14 + i * 16},1500`} fill={CARTON[(i + 1) % 4]} />
          <polygon points={`${-96 + i * 16},1500 ${-70 + i * 16},${1252 + i * 6} ${-66 + i * 16},${1252 + i * 6} ${-92 + i * 16},1500`} fill="#000" opacity={0.25} />
        </g>
      ))}
      {/* an open carton of packing offcuts */}
      <rect x={72} y={1404} width={140} height={116} fill={CARTON[2]} />
      <rect x={72} y={1404} width={140} height={116} fill={`url(#${uid}BoxH)`} />
      <polygon points="72,1404 56,1380 90,1386" fill={CARTON[3]} />
      <polygon points="212,1404 232,1378 196,1386" fill={CARTON[1]} />
      <ellipse cx={126} cy={1398} rx={38} ry={20} fill="#dfe9f0" opacity={0.5} />
      <ellipse cx={126} cy={1398} rx={38} ry={20} fill={`url(#${uid}Bub)`} />
      <ellipse cx={172} cy={1392} rx={28} ry={24} fill="#dfe9f0" opacity={0.42} />
      <ellipse cx={172} cy={1392} rx={28} ry={24} fill={`url(#${uid}Bub)`} />
      {/* legs and stretcher */}
      {[-128, R - 38].map((lx) => (
        <g key={lx}>
          <rect x={lx} y={top + 34} width={20} height={1520 - top - 34} fill="#30333a" />
          <rect x={lx} y={top + 34} width={3} height={1520 - top - 34} fill="#fff" opacity={0.22} />
        </g>
      ))}
      <rect x={-108} y={1424} width={R - 38 + 108} height={12} fill="#2a2d33" />
      {/* top and apron */}
      <rect x={-140} y={top + 16} width={R - 6 + 140} height={20} fill="#6d4c2c" />
      <rect x={-146} y={top} width={R + 146} height={18} rx={3} fill="#b0855a" />
      <rect x={-146} y={top} width={R + 146} height={3} rx={1.5} fill="#fff" opacity={0.4} />
      <rect x={-140} y={top + 36} width={R - 6 + 140} height={12} fill="#000" opacity={0.22} />
      {/* poly mailers, stacked */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Mailer key={i} x={-112 + (i % 2) * 5} y={top - 12 - i * 10} w={150 - (i % 3) * 6} h={11} tone={["#8e949b", "#a7adb4", "#7c8289"][i % 3]} label={i === 6} />
      ))}
      {/* tape gun: the roll, the red body, the handle */}
      <circle cx={92} cy={top - 30} r={27} fill="#c9a36a" />
      <circle cx={92} cy={top - 30} r={27} fill="none" stroke="#8a6a3c" strokeWidth={1.5} />
      <circle cx={92} cy={top - 30} r={13} fill="#3a2f22" />
      <circle cx={92} cy={top - 30} r={8} fill="#c7362d" />
      <path d={`M88 ${top - 22} L164 ${top - 30} L172 ${top - 14} L138 ${top - 6} L130 ${top} L100 ${top} Z`} fill="#c7362d" />
      <path d={`M88 ${top - 22} L164 ${top - 30} L165 ${top - 27} L90 ${top - 19} Z`} fill="#fff" opacity={0.35} />
      <rect x={164} y={top - 34} width={14} height={22} rx={2} fill="#9aa0a6" />
      {/* a pad of printed labels */}
      <rect x={190} y={top - 10} width={66} height={10} fill="#e9e6dc" />
      <rect x={188} y={top - 13} width={66} height={4} fill="#f6f4ee" />
      <rect x={196} y={top - 12} width={26} height={1.6} fill="#333" opacity={0.6} />
    </g>
  );
};

/** The whiteboard over the table: tonight's count, written by hand. */
const Board: React.FC = () => (
  <g>
    <rect x={-104} y={596} width={310} height={200} fill="#000" opacity={0.2} />
    <rect x={-110} y={590} width={310} height={200} rx={4} fill="#b9bec4" />
    <rect x={-104} y={596} width={298} height={188} fill="#f2f2ee" />
    <text x={-88} y={640} fontFamily="FK DM Sans" fontWeight={700} fontSize={25} fill="#1d3f8f" letterSpacing={2}>
      TODAY
    </text>
    <text x={-88} y={702} fontFamily="FK DM Sans" fontWeight={700} fontSize={47} fill="#1b1b1b">
      37 ORDERS
    </text>
    <path d="M150 684 l12 13 l22 -30" fill="none" stroke="#1f8a4c" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    <text x={-88} y={752} fontFamily="FK DM Sans" fontWeight={600} fontSize={25} fill="#b3261e" letterSpacing={1}>
      PICKUP 10 AM
    </text>
    <rect x={-104} y={780} width={298} height={8} fill="#9aa0a6" />
    <rect x={-60} y={774} width={46} height={7} rx={3} fill="#1d3f8f" />
    <rect x={0} y={774} width={46} height={7} rx={3} fill="#b3261e" />
  </g>
);

/** The door in the left wall, shut. */
const Door: React.FC = () => {
  const at = (d: number, hgt: number) => {
    const x = lerp(WX0, FRONT.x0, d);
    const fy = lerp(FLOOR, FRONT.y1, d);
    const cy = lerp(CEIL, FRONT.y0, d);
    return `${x.toFixed(1)},${(fy - (fy - cy) * hgt).toFixed(1)}`;
  };
  const d0 = 0.26;
  const d1 = 0.8;
  const top = 2.05 / 2.7;
  return (
    <g>
      <polygon points={`${at(d0 - 0.03, 0)} ${at(d0 - 0.03, top + 0.02)} ${at(d1 + 0.03, top + 0.02)} ${at(d1 + 0.03, 0)}`} fill="#57422c" />
      <polygon points={`${at(d0, 0)} ${at(d0, top)} ${at(d1, top)} ${at(d1, 0)}`} fill="#7a5a3a" />
      <polygon points={`${at(d0 + 0.07, 0.08)} ${at(d0 + 0.07, top - 0.07)} ${at(d1 - 0.07, top - 0.07)} ${at(d1 - 0.07, 0.08)}`} fill="none" stroke="#5c4229" strokeWidth={2} />
      <polygon points={`${at(d1 - 0.12, 0.36)} ${at(d1 - 0.12, 0.4)} ${at(d1 - 0.06, 0.4)} ${at(d1 - 0.06, 0.36)}`} fill="#c9ced3" />
    </g>
  );
};

/** The mosquito coil on its tin stand, seen from a little above: the green spiral, the ash of what has burnt, the glowing tip. */
const Coil: React.FC<{ t: number; ember: number; creep: number }> = ({ t, ember, creep }) => {
  const { x, y, r } = COIL;
  const N = 170;
  const uE = 1 - (1 - U_WRAP) * clamp(creep);
  const e = coilPt(uE);
  const green: string[] = [];
  const ash: string[] = [`${e.x.toFixed(2)},${e.y.toFixed(2)}`];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const p = coilPt(u);
    const s = `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
    if (u < uE) green.push(s);
    else ash.push(s);
  }
  green.push(`${e.x.toFixed(2)},${e.y.toFixed(2)}`);
  // older ash, already fallen on the floor: where the spiral used to go on
  const fallen = Array.from({ length: 18 }).map((_, i) => {
    const th = TH_END + 0.12 + (i / 18) * 1.5;
    const rr = r + 0.8 + i * 0.1;
    return { x: x + rr * Math.cos(th), y: y - 4.4 + rr * Math.sin(th) * 0.36 + rand(i) * 1.2, s: 0.7 + rand(i + 9) * 0.9 };
  });
  const fl = 0.8 + 0.2 * noise1(t * 0.3, 5);
  return (
    <g>
      <ellipse cx={x + 3} cy={y + 4} rx={r + 5} ry={9} fill="#000" opacity={0.4} />
      {fallen.map((a, i) => (
        <circle key={i} cx={a.x} cy={a.y} r={a.s} fill="#b9b4aa" opacity={0.75} />
      ))}
      {/* tin stand */}
      <ellipse cx={x} cy={y + 4} rx={11} ry={3.6} fill="#8d939a" />
      <ellipse cx={x} cy={y + 3.2} rx={11} ry={3.6} fill="#c3c8ce" />
      <rect x={x - 1.2} y={y - 6} width={2.4} height={9} fill="#aeb4ba" />
      <polyline points={green.join(" ")} fill="none" stroke="#28553a" strokeWidth={3.3} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={green.join(" ")} fill="none" stroke="#5c9a6a" strokeWidth={0.9} strokeLinecap="round" opacity={0.55} transform="translate(0 -0.8)" />
      {/* what has just burnt keeps the spiral's shape for a while, as grey ash */}
      {ash.length > 1 && <polyline points={ash.join(" ")} fill="none" stroke="#a9a49a" strokeWidth={2.7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="5.5 1.6" />}
      {ember > 0 && (
        <>
          <circle cx={e.x} cy={e.y} r={2.6} fill={REAL.fireRed} opacity={ember} />
          <circle cx={e.x} cy={e.y} r={1.7 * fl} fill={REAL.fireOrange} opacity={ember} />
          <circle cx={e.x} cy={e.y} r={0.8} fill={REAL.fireCore} opacity={ember * fl} />
        </>
      )}
    </g>
  );
};

/** The thin line of smoke a coil gives off. */
const CoilSmoke: React.FC<{ t: number; o: number; x: number; y: number }> = ({ t, o, x, y }) => {
  if (o <= 0) return null;
  const seg: React.ReactNode[] = [];
  const n = 14;
  const pt = (i: number) => {
    const u = i / n;
    return { x: x + Math.sin(u * 5 + t * 0.07) * (2 + u * 9) + u * 6, y: y - 2 - u * 150 };
  };
  for (let i = 0; i < n; i++) {
    const a = pt(i);
    const b = pt(i + 1);
    seg.push(<line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#e4e6ea" strokeWidth={1.2 + (i / n) * 2.6} strokeLinecap="round" opacity={o * 0.5 * (1 - i / n)} />);
  }
  return <g>{seg}</g>;
};

export const StockRoom: React.FC<StockProps> = ({
  t,
  uid = "sr",
  light = 1,
  parcel = 1,
  ember = 1,
  creep = 0,
  burn = 0,
  flame = 0,
  smoke = 0,
  comodo = 0,
  outline = 0,
  sense = 0,
  mist = 0,
  steam = 0,
  char = 0,
  moon = 0.3,
  spot,
  door = true,
  board = true,
  thread = true,
}) => {
  const dark = 1 - light;
  const em = emberAt(creep);
  // the fire's way: along the sheet on the floor (0..0.25), then up the hanging sheet to the roll
  const climbing = burn > 0 && burn < 1;
  const onFloor = clamp(burn / 0.25);
  const up = clamp((burn - 0.25) / 0.75);
  const xB = lerp(TIP.x + 4, (SHEET.x0 + SHEET.x1) / 2, onFloor);
  const yB = burn < 0.25 ? lerp(TIP.y, SHEET.foot + 6, onFloor) : lerp(SHEET.foot, SHEET.top - 10, up);
  const hB = burn <= 0 ? 0 : lerp(16, 128, clamp(burn * 1.7)) * (burn > 0.9 ? lerp(1, 0.3, (burn - 0.9) / 0.1) : 1);
  const fireS = Math.max(flame, climbing ? Math.min(1, 0.16 + burn * 0.85) : 0);
  const fireX = flame > 0 ? FIRE.x : xB;
  const fireY = flame > 0 ? FIRE.y - 70 : yB - 20;
  const hang = `M${SHEET.x0} ${SHEET.top} L${SHEET.x1} ${SHEET.top}
    C ${SHEET.x1 + 5} 1340, ${SHEET.x1 - 5} 1430, ${SHEET.x1 + 1} ${SHEET.foot}
    L ${SHEET.x0 - 1} ${SHEET.foot}
    C ${SHEET.x0 + 4} 1430, ${SHEET.x0 - 5} 1340, ${SHEET.x0} ${SHEET.top} Z`;
  const apron = `M${SHEET.x0 - 1} ${SHEET.foot} L${SHEET.x1 + 1} ${SHEET.foot} L${SHEET.x1 + 10} ${SHEET.foot + 27}
    Q 474 ${SHEET.foot + 41}, 434 ${SHEET.foot + 35} Q 404 ${SHEET.foot + 42}, ${TIP.x - 3} ${TIP.y + 2.5}
    Q ${SHEET.x0 - 13} ${SHEET.foot + 15}, ${SHEET.x0 - 1} ${SHEET.foot} Z`;
  const apronO = 1 - clamp((burn - 0.03) / 0.2);
  const drop = 1 - Math.min(1, parcel);
  const dropY = -300 * drop * drop;
  const mp = { x: lerp(VENT.x0 + 34, VENT.x1 - 34, moon), y: 392 - Math.sin(moon * Math.PI) * 22 };
  const R = { x: -560, y: 60, w: 2200, h: 1700 };
  const gone = Math.max(char, clamp(flame * 1.4 - 0.5)); // the roll, as the fire takes it

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}Wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9d1c0" />
          <stop offset="1" stopColor="#c0b7a4" />
        </linearGradient>
        <linearGradient id={`${uid}SideL`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#b3ab9a" />
          <stop offset="1" stopColor="#8d8676" />
        </linearGradient>
        <linearGradient id={`${uid}SideR`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#aaa291" />
          <stop offset="1" stopColor="#857e6f" />
        </linearGradient>
        <linearGradient id={`${uid}Ceil`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#cfc8b8" />
          <stop offset="1" stopColor="#a8a192" />
        </linearGradient>
        <linearGradient id={`${uid}Floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d8473" />
          <stop offset="1" stopColor="#a39a88" />
        </linearGradient>
        <linearGradient id={`${uid}BoxH`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id={`${uid}BoxV`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.07" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id={`${uid}Steel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d8894" />
          <stop offset="1" stopColor="#4a545f" />
        </linearGradient>
        <pattern id={`${uid}Slots`} width="16" height="22" patternUnits="userSpaceOnUse">
          <rect x="5.5" y="5" width="5" height="11" rx="2.5" fill="#1b2026" opacity="0.8" />
        </pattern>
        <pattern id={`${uid}Bub`} width="10" height="17.32" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="4.33" r="3.9" fill="#fff" fillOpacity="0.13" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.6" />
          <circle cx="1.4" cy="3.1" r="1" fill="#fff" fillOpacity="0.7" />
          <circle cx="7.5" cy="12.99" r="3.9" fill="#fff" fillOpacity="0.13" stroke="#fff" strokeOpacity="0.5" strokeWidth="0.6" />
          <circle cx="6.4" cy="11.8" r="1" fill="#fff" fillOpacity="0.7" />
        </pattern>
        <linearGradient id={`${uid}Roll`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f7fa" />
          <stop offset="0.4" stopColor="#cfd9e1" />
          <stop offset="1" stopColor="#8b98a4" />
        </linearGradient>
        <linearGradient id={`${uid}Sheet`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.2" stopColor="#dfeaf2" stopOpacity="0.26" />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="1" stopColor="#c8d6e0" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={`${uid}Sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1424" />
          <stop offset="1" stopColor="#1b2f52" />
        </linearGradient>
        <radialGradient id={`${uid}Hole`}>
          <stop offset="0" stopColor="#000" stopOpacity="1" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0.62" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}Warm`}>
          <stop offset="0" stopColor={REAL.fireOrange} stopOpacity="0.55" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}Cool`}>
          <stop offset="0" stopColor="#86a9ec" stopOpacity="0.5" />
          <stop offset="1" stopColor="#86a9ec" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}Vent`}>
          <rect x={VENT.x0} y={VENT.y0} width={VENT.x1 - VENT.x0} height={VENT.y1 - VENT.y0} />
        </clipPath>
        <clipPath id={`${uid}Burn`}>
          <rect x={200} y={1100} width={500} height={Math.max(0, (burn < 0.25 ? SHEET.foot + 2 : yB) - 1100)} />
        </clipPath>
        <filter id={`${uid}Soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id={`${uid}Soft4`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        {/* where the light is: holes in the darkness, so several lights add up */}
        <mask id={`${uid}Lights`} maskUnits="userSpaceOnUse" x={R.x} y={R.y} width={R.w} height={R.h}>
          <rect x={R.x} y={R.y} width={R.w} height={R.h} fill="#fff" />
          {light > 0 && <circle cx={KEY.x} cy={KEY.y} r={1120} fill={`url(#${uid}Hole)`} opacity={light} />}
          {dark > 0 && (
            <>
              {/* the night sky in the ventilator, and the moonlight that falls from it across the wall */}
              <ellipse cx={(VENT.x0 + VENT.x1) / 2} cy={(VENT.y0 + VENT.y1) / 2} rx={190} ry={110} fill={`url(#${uid}Hole)`} opacity={dark} />
              <ellipse cx={lerp(820, 700, moon)} cy={760} rx={700} ry={620} fill={`url(#${uid}Hole)`} opacity={dark * 0.42} />
            </>
          )}
          {ember > 0 && <circle cx={em.x} cy={em.y} r={60} fill={`url(#${uid}Hole)`} opacity={ember * dark * 0.9} />}
          {fireS > 0 && <circle cx={fireX} cy={fireY} r={90 + 730 * Math.pow(fireS, 1.5)} fill={`url(#${uid}Hole)`} opacity={Math.min(1, 0.45 + fireS)} />}
          {spot && spot.o > 0 && <circle cx={spot.x} cy={spot.y} r={spot.r} fill={`url(#${uid}Hole)`} opacity={spot.o} />}
        </mask>
      </defs>

      {/* the box: ceiling, back wall, side walls, floor */}
      <polygon points={`${WX0},${CEIL} ${WX1},${CEIL} ${FRONT.x1},${FRONT.y0} ${FRONT.x0},${FRONT.y0}`} fill={`url(#${uid}Ceil)`} />
      <rect x={WX0} y={CEIL} width={WX1 - WX0} height={FLOOR - CEIL} fill={`url(#${uid}Wall)`} />
      <polygon points={`${WX0},${CEIL} ${WX0},${FLOOR} ${FRONT.x0},${FRONT.y1} ${FRONT.x0},${FRONT.y0}`} fill={`url(#${uid}SideL)`} />
      <polygon points={`${WX1},${CEIL} ${WX1},${FLOOR} ${FRONT.x1},${FRONT.y1} ${FRONT.x1},${FRONT.y0}`} fill={`url(#${uid}SideR)`} />
      <polygon points={`${WX0},${FLOOR} ${WX1},${FLOOR} ${FRONT.x1},${FRONT.y1} ${FRONT.x0},${FRONT.y1}`} fill={`url(#${uid}Floor)`} />
      {door && <Door />}
      {/* floor tile joints */}
      {Array.from({ length: 9 }).map((_, i) => {
        const x = WX0 + i * 180;
        return <line key={i} x1={x} y1={FLOOR} x2={px(x)} y2={FRONT.y1} stroke="#5d5649" strokeWidth={1.3} opacity={0.5} />;
      })}
      {[0.42].map((d) => (
        <line key={d} x1={lerp(WX0, FRONT.x0, d)} y1={lerp(FLOOR, FRONT.y1, d)} x2={lerp(WX1, FRONT.x1, d)} y2={lerp(FLOOR, FRONT.y1, d)} stroke="#5d5649" strokeWidth={1.3} opacity={0.5} />
      ))}
      {/* skirting, and the shade in the corners */}
      <rect x={WX0} y={FLOOR - 38} width={WX1 - WX0} height={38} fill="#8a8170" />
      <rect x={WX0} y={FLOOR - 38} width={WX1 - WX0} height={2} fill="#fff" opacity={0.3} />
      <rect x={WX0} y={FLOOR - 6} width={WX1 - WX0} height={6} fill="#000" opacity={0.25} />
      <rect x={WX0} y={CEIL} width={46} height={FLOOR - CEIL} fill="#000" opacity={0.1} />
      <rect x={WX1 - 46} y={CEIL} width={46} height={FLOOR - CEIL} fill="#000" opacity={0.12} />
      <rect x={WX0} y={CEIL} width={WX1 - WX0} height={30} fill="#000" opacity={0.1} />

      {/* ventilator: the night outside, glass louvres */}
      <rect x={VENT.x0 - 8} y={VENT.y0 - 8} width={VENT.x1 - VENT.x0 + 16} height={VENT.y1 - VENT.y0 + 16} rx={3} fill="#5f594e" />
      <rect x={VENT.x0} y={VENT.y0} width={VENT.x1 - VENT.x0} height={VENT.y1 - VENT.y0} fill={`url(#${uid}Sky)`} />
      <g clipPath={`url(#${uid}Vent)`}>
        <circle cx={mp.x} cy={mp.y} r={46} fill="#c9d8f5" opacity={0.2} />
        <circle cx={mp.x} cy={mp.y} r={21} fill="#f3eedd" />
        <circle cx={mp.x - 6} cy={mp.y - 4} r={4} fill="#d8d2bf" opacity={0.7} />
        <circle cx={mp.x + 7} cy={mp.y + 6} r={3} fill="#d8d2bf" opacity={0.6} />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={VENT.x0} y={VENT.y0 + 20 + i * 24} width={VENT.x1 - VENT.x0} height={3} fill="#dfe8f2" opacity={0.42} />
          <rect x={VENT.x0} y={VENT.y0 + 23 + i * 24} width={VENT.x1 - VENT.x0} height={7} fill="#9fb4cf" opacity={0.1} />
        </g>
      ))}
      <rect x={(VENT.x0 + VENT.x1) / 2 - 3} y={VENT.y0} width={6} height={VENT.y1 - VENT.y0} fill="#5f594e" />
      <rect x={VENT.x0 - 8} y={VENT.y1 + 8} width={VENT.x1 - VENT.x0 + 16} height={5} fill="#000" opacity={0.18} />

      {board && <Board />}
      <Rack uid={uid} />
      <Table uid={uid} />

      {/* the parcels: a low step on the left, four rows on the right */}
      <ellipse cx={(STACK.x0 + STACK.x1) / 2} cy={STACK.base + 6} rx={230} ry={16} fill="#000" opacity={0.3} />
      {/* the stack's shade on the wall; the last parcel's part arrives with the parcel */}
      <polygon points={`384,1290 548,1290 548,1084 656,1084 656,1174 766,1174 766,1294 778,1294 778,1510 384,1510`} fill="#000" opacity={0.14} />
      <rect x={656} y={1084} width={104} height={90} fill="#000" opacity={0.14 * clamp((parcel - 0.7) / 0.3)} />
      {BOXES.map((b, i) => (
        <Carton key={i} b={b} uid={uid} seed={i * 13 + 2} />
      ))}
      <g transform={`translate(0 ${dropY}) rotate(${drop * 5} ${LAST.x + LAST.w / 2} ${LAST.y + LAST.h})`} opacity={Math.min(1, parcel * 5)}>
        <Carton b={LAST} uid={uid} seed={91} />
      </g>
      {/* poly mailers on the tall side */}
      {[0, 1, 2].map((i) => (
        <Mailer key={i} x={546 + (i % 2) * 6} y={1057 - i * 12} w={88 - i * 6} h={13} tone={["#8e949b", "#a7adb4", "#7c8289"][i]} label={i === 2} />
      ))}

      {/* soot on the parcels, where the fire has gone up their front and where it sits */}
      {burn > 0.25 && <rect x={SHEET.x0 - 8} y={yB - 6} width={SHEET.x1 - SHEET.x0 + 16} height={Math.max(0, STACK.base - yB + 6)} rx={10} fill="#140d07" opacity={0.62 * clamp((burn - 0.25) * 6)} filter={`url(#${uid}Soft)`} />}
      {(flame > 0 || char > 0) && (
        <g opacity={Math.max(char, clamp(flame * 1.5))}>
          <rect x={372} y={1272} width={170} height={40} fill="#120c07" opacity={0.7} filter={`url(#${uid}Soft)`} />
          <rect x={524} y={1110} width={46} height={176} fill="#120c07" opacity={0.6} filter={`url(#${uid}Soft)`} />
        </g>
      )}

      {/* the roll of bubble wrap, lying on the low step */}
      <g opacity={1 - gone}>
        <ellipse cx={(ROLL.x0 + ROLL.x1) / 2 + 4} cy={ROLL.y + ROLL.r + 1} rx={76} ry={6} fill="#000" opacity={0.34} />
        <rect x={ROLL.x0} y={ROLL.y - ROLL.r} width={ROLL.x1 - ROLL.x0} height={ROLL.r * 2} rx={10} fill={`url(#${uid}Roll)`} />
        <rect x={ROLL.x0} y={ROLL.y - ROLL.r} width={ROLL.x1 - ROLL.x0} height={ROLL.r * 2} rx={10} fill={`url(#${uid}Bub)`} />
        <rect x={ROLL.x0 + 14} y={ROLL.y - ROLL.r + 6} width={ROLL.x1 - ROLL.x0 - 22} height={6} rx={3} fill="#fff" opacity={0.55} />
        <rect x={ROLL.x0 + 6} y={ROLL.y + ROLL.r - 16} width={ROLL.x1 - ROLL.x0 - 10} height={14} rx={7} fill="#3d4954" opacity={0.3} />
        {/* the end of the roll: the layers, the cardboard core */}
        <ellipse cx={ROLL.x0 + 3} cy={ROLL.y} rx={11} ry={ROLL.r} fill="#c9d4dd" />
        {[0.82, 0.62, 0.44].map((k) => (
          <ellipse key={k} cx={ROLL.x0 + 3} cy={ROLL.y} rx={11 * k} ry={ROLL.r * k} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={0.9} />
        ))}
        <ellipse cx={ROLL.x0 + 3} cy={ROLL.y} rx={3.8} ry={13} fill="#9a784c" />
        <ellipse cx={ROLL.x0 + 3} cy={ROLL.y} rx={2} ry={8} fill="#3b2c1a" />
      </g>
      {/* what is left of it */}
      {gone > 0 && (
        <g opacity={gone}>
          <path d={`M${ROLL.x0 + 2} ${STACK.step} q 8 -28 38 -25 q 22 -15 46 -3 q 30 -1 44 28 z`} fill="#17120e" />
          <path d={`M${ROLL.x0 + 22} ${STACK.step - 5} q 12 -13 30 -11 q 16 -8 34 1`} fill="none" stroke="#5a5048" strokeWidth={2} opacity={0.7} />
        </g>
      )}

      {/* its loose sheet: down the front of the two parcels below, then out across the floor to the coil */}
      {burn < 1 && (
        <g>
          {apronO > 0 && (
            <g opacity={apronO}>
              <path d={apron} fill="#000" opacity={0.22} transform="translate(3 3)" filter={`url(#${uid}Soft4)`} />
              <path d={apron} fill="#e6eff5" opacity={0.34} />
              <path d={apron} fill={`url(#${uid}Bub)`} />
              <path d={apron} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={0.9} />
            </g>
          )}
          <g clipPath={`url(#${uid}Burn)`}>
            <path d={hang} fill="#000" opacity={0.2} transform="translate(5 0)" filter={`url(#${uid}Soft4)`} />
            <path d={hang} fill={`url(#${uid}Sheet)`} />
            <path d={hang} fill={`url(#${uid}Bub)`} />
            {/* the perforation where the next sheet tears off, and the crease where it meets the floor */}
            <line x1={SHEET.x0 + 1} y1={1392} x2={SHEET.x1} y2={1392} stroke="#fff" strokeOpacity={0.5} strokeWidth={1} strokeDasharray="3 3" />
            <rect x={SHEET.x0} y={SHEET.foot - 7} width={SHEET.x1 - SHEET.x0} height={7} fill="#3d4954" opacity={0.22} />
            <path d={hang} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={1} />
          </g>
        </g>
      )}
      {climbing && burn >= 0.25 && <rect x={SHEET.x0 - 10} y={yB - 5} width={SHEET.x1 - SHEET.x0 + 20} height={7} rx={3.5} fill={REAL.fireOrange} opacity={0.85} filter={`url(#${uid}Soft4)`} />}

      <Coil t={t} ember={ember} creep={creep} />

      {/* the Comodo on its wall bracket above the roll */}
      {outline > 0 && (
        <rect x={UNIT.x - 126 * UNIT.s} y={UNIT.y - 100 * UNIT.s} width={248 * UNIT.s} height={176 * UNIT.s} rx={10} fill="rgba(240,178,66,0.07)" stroke={C.gold} strokeWidth={3} strokeDasharray="12 9" strokeDashoffset={-t * 0.6} opacity={outline} />
      )}
      {comodo > 0 && (
        <g transform={`translate(${UNIT.x - COMODO.x * UNIT.s} ${UNIT.y - COMODO.y * UNIT.s}) scale(${UNIT.s})`} opacity={comodo}>
          <ComodoUnit t={0} active={0} />
        </g>
      )}

      {/* night: everything the lights do not reach falls off to dark */}
      <rect x={R.x} y={R.y} width={R.w} height={R.h} fill="#03060d" opacity={lerp(0.9, 0.7, light)} mask={`url(#${uid}Lights)`} />

      {/* light that adds: moonlight, the coil's tip, the fire */}
      {dark > 0 && <ellipse cx={lerp(800, 680, moon)} cy={640} rx={520} ry={400} fill={`url(#${uid}Cool)`} opacity={dark * 0.34} style={{ mixBlendMode: "screen" }} />}
      {ember > 0 && dark > 0 && <circle cx={em.x} cy={em.y} r={26} fill={`url(#${uid}Warm)`} opacity={ember * dark * (0.8 + 0.2 * noise1(t * 0.3, 5))} style={{ mixBlendMode: "screen" }} />}
      {fireS > 0 && <circle cx={fireX} cy={fireY} r={40 + 540 * Math.pow(fireS, 1.5)} fill={`url(#${uid}Warm)`} opacity={0.5 * (0.9 + 0.1 * noise1(t * 0.4, 2))} style={{ mixBlendMode: "screen" }} />}
      {thread && <CoilSmoke t={t} x={em.x} y={em.y} o={ember * (burn > 0 ? Math.max(0, 1 - burn * 8) : 1)} />}

      {/* on the floor the fire is seen in close-up, so its edge is kept crisp */}
      {hB > 1 && climbing && <Flame id={`${uid}F1`} x={xB} y={yB + 3} h={hB} t={t} w={0.42} soft={burn < 0.25 ? 0.35 : 1} />}
      {hB > 1 && climbing && burn > 0.3 && <Flame id={`${uid}F1b`} x={xB + 40} y={yB + 12} h={hB * 0.6} t={t + 31} w={0.5} />}
      {flame > 0 && (
        <>
          <Flame id={`${uid}F3`} x={FIRE.x + 58} y={FIRE.y + 12} h={132 * flame} t={t + 17} w={0.5} />
          <Flame id={`${uid}F2`} x={FIRE.x} y={FIRE.y + 6} h={220 * flame} t={t} w={0.44} />
          <Flame id={`${uid}F4`} x={FIRE.x - 50} y={FIRE.y + 14} h={96 * flame} t={t + 43} w={0.5} />
        </>
      )}
      <Smoke id={`${uid}Sm`} t={t} amount={smoke} emit={[{ x: FIRE.x + 10, y: FIRE.y - 190, w: 90 }]} rise={460} size={62} />

      {/* sensing: a UI graphic, so it is gold */}
      {sense > 0 &&
        [0, 1, 2].map((i) => {
          const ph = (t * 0.022 + i / 3) % 1;
          const r = 40 + ph * 300;
          const dir = Math.atan2(FIRE.y - 90 - SENSOR.y, FIRE.x - SENSOR.x);
          const a0 = dir - 0.4;
          const a1 = dir + 0.4;
          return (
            <path
              key={i}
              d={`M${SENSOR.x + r * Math.cos(a0)} ${SENSOR.y + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${SENSOR.x + r * Math.cos(a1)} ${SENSOR.y + r * Math.sin(a1)}`}
              stroke={C.gold}
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
              opacity={sense * Math.sin(Math.PI * ph) * 0.9}
            />
          );
        })}

      {NOZ.map((nx, i) => (
        <Mist key={i} id={`${uid}M${i}`} x={nx} y={NOZ_Y} floor={STACK.step - 62} spread={46} t={t + i * 9} amount={mist} />
      ))}
      <Smoke id={`${uid}St`} t={t} amount={steam} tone="#dfe6ea" emit={[{ x: FIRE.x, y: FIRE.y - 30, w: 170 }]} rise={300} size={44} />
    </g>
  );
};
