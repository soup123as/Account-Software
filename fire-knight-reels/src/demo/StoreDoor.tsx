import React from "react";
import { Threads, Wisps } from "../corp/smoke";
import { REAL, noise1, rand } from "../fk/theme";

/**
 * The door of a shop's small store room, seen square-on from the shop side at night.
 *
 * It is the fourth wall of the stock room set (src/seller/StockRoom.tsx), drawn in that set's coordinates
 * at its front plane (540 px = 1 m there; the opening is 0.9 m x 2.05 m). Draw the room first and this over
 * it: one camera then carries both, the room shows through the gap while the door stands open, and with
 * `glass` the wall and the door turn to glass over the room behind them.
 *
 * A painted wall with a tile skirting, a hardwood frame, a walnut flush door with a steel kick plate, a
 * "STORE ROOM" plate and a sliding bolt (an aldrop) on the latch side. The door is hinged on the right and
 * opens INTO the room, so ajar it shows a strip of dark at the latch side and its foot lifts off the sill.
 * A few cartons stand against the wall on the right.
 *
 * NOTHING ELECTRICAL IS DRAWN: this is the Comodo's room (water-based, small spaces, an ordinary fire), so
 * no switch, lamp or meter appears on the wall. The light comes from off screen: the scene lays a pool over
 * the set.
 */
export const DOORWAY = { x0: 322, x1: 808, y0: 513, y1: 1620 };
/** The middle of the bolt's bar, drawn back. */
export const BOLT = { x: 430, y: 1066 };
export const PLATE = { x: 565, y: 852, w: 212, h: 60 };
const FR = 34; // the frame's width
const VP = { x: 540, y: 900 }; // the stock room's vanishing point
const ROOM_DEPTH = 2.4; // m: the room behind (its front opening is 1.2 times its back wall)
const W = DOORWAY.x1 - DOORWAY.x0;
const H = DOORWAY.y1 - DOORWAY.y0;
const SLIDE = 50; // how far the bolt travels into its keeper on the frame

/** The leaf, `open` degrees into the room: where its free edge is seen, and how much narrower it looks. */
export const leafAt = (open: number) => {
  const th = (Math.max(0, open) * Math.PI) / 180;
  const d = ((W / 540) * Math.sin(th)) / ROOM_DEPTH; // how far into the room the free edge stands, 0..1 of the room's depth
  const s = 1 / (1 + 0.2 * d); // the set's perspective at that depth
  const xf = VP.x + (DOORWAY.x1 - W * Math.cos(th) - VP.x) * s;
  return { xf, yt: VP.y + (DOORWAY.y0 - VP.y) * s, yb: VP.y + (DOORWAY.y1 - VP.y) * s, k: (DOORWAY.x1 - xf) / W, turn: Math.sin(th) };
};

export type StoreDoorProps = {
  t: number;
  id?: string; // id prefix, when the set is drawn twice with different props in one frame
  open?: number; // degrees the door stands open into the room; 0 = shut
  bolt?: number; // 0 = drawn back, 1 = shot into its keeper
  glass?: number; // 0..1: the wall and the door turn to glass
  gone?: number; // 0..1: the glass itself fades away (the camera has gone through it)
  ghost?: number; // 0..1: a pale outline of the doorway, to hold the place while the wall is glass
  haze?: number; // thin smoke leaving the gap of the open door 0..1
  seep?: number; // a thread of it round the edges of the shut door 0..1
  under?: number; // firelight under the door 0..1
  jolt?: number; // a knock, in px: the door landing in its frame, the bolt landing in its keeper
  boxes?: boolean; // the cartons against the wall (false on the cover, where a lens sits there)
};

const GRAIN = Array.from({ length: 48 }).map((_, i) => {
  const x = DOORWAY.x0 + 6 + rand(i * 3.1 + 1) * (W - 12);
  const dx = (rand(i * 9.3 + 2) - 0.5) * 16;
  return {
    d: `M${x.toFixed(1)} ${DOORWAY.y0 + 2} C ${(x + dx).toFixed(1)} 880, ${(x - dx).toFixed(1)} 1260, ${(x + dx * 0.5).toFixed(1)} ${DOORWAY.y1 - 136}`,
    w: 0.5 + rand(i * 5.7 + 3) * 1.7,
    o: 0.05 + rand(i * 2.3 + 4) * 0.13,
    dark: rand(i * 7.7 + 5) > 0.4,
  };
});

const CARTON = ["#b98d58", "#a97d4a", "#c29865"];
const BOXES = [
  { x: 902, y: 1446, w: 196, h: 174, c: 1 },
  { x: 916, y: 1296, w: 168, h: 150, c: 0 },
  { x: 934, y: 1182, w: 128, h: 114, c: 2 },
];

export const StoreDoor: React.FC<StoreDoorProps> = ({ t, id = "sd", open = 0, bolt = 0, glass = 0, gone = 0, ghost = 0, haze = 0, seep = 0, under = 0, jolt = 0, boxes = true }) => {
  const { x0, x1, y0, y1 } = DOORWAY;
  const L = leafAt(open);
  const shut = open < 0.05;
  const solid = (1 - 0.93 * glass) * (1 - gone);
  const fl = 0.72 + 0.28 * noise1(t * 0.31, 3) + 0.1 * noise1(t * 0.9, 8);
  const wall = `M-1700 -900 H2800 V${y1} H-1700 Z M${x0} ${y0} V${y1} H${x1} V${y0} Z`;
  const frame = `M${x0 - FR} ${y0 - FR} H${x1 + FR} V${y1} H${x0 - FR} Z M${x0} ${y0} V${y1} H${x1} V${y0} Z`;
  const leaf = `${x1},${y0} ${x1},${y1} ${L.xf.toFixed(1)},${L.yb.toFixed(1)} ${L.xf.toFixed(1)},${L.yt.toFixed(1)}`;
  const bx = -SLIDE * bolt;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}Wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f8776" />
          <stop offset="1" stopColor="#6d665a" />
        </linearGradient>
        <linearGradient id={`${id}Floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b554c" />
          <stop offset="0.5" stopColor="#3a362f" />
          <stop offset="1" stopColor="#141210" />
        </linearGradient>
        <linearGradient id={`${id}Frame`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a2e18" />
          <stop offset="0.5" stopColor="#5f3c20" />
          <stop offset="1" stopColor="#3a2312" />
        </linearGradient>
        <linearGradient id={`${id}Leaf`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7c5030" />
          <stop offset="0.38" stopColor="#8d5d38" />
          <stop offset="1" stopColor="#5e3b21" />
        </linearGradient>
        <linearGradient id={`${id}Fall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.22" />
          <stop offset="0.25" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.26" />
        </linearGradient>
        <linearGradient id={`${id}Sheen`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0.1" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.09" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}Kick`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9aa2aa" />
          <stop offset="0.3" stopColor="#c9d0d6" />
          <stop offset="0.62" stopColor="#868e97" />
          <stop offset="1" stopColor="#6c747d" />
        </linearGradient>
        <linearGradient id={`${id}Steel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3e8ec" />
          <stop offset="0.45" stopColor="#a7afb7" />
          <stop offset="1" stopColor="#5d656e" />
        </linearGradient>
        <linearGradient id={`${id}SteelH`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d5dbe0" />
          <stop offset="0.5" stopColor="#9aa2aa" />
          <stop offset="1" stopColor="#636b74" />
        </linearGradient>
        <linearGradient id={`${id}Refl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d5d38" stopOpacity="0.2" />
          <stop offset="1" stopColor="#8d5d38" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}BoxH`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={`${id}Warm`}>
          <stop offset="0" stopColor={REAL.fireYellow} stopOpacity="0.7" />
          <stop offset="0.4" stopColor={REAL.fireOrange} stopOpacity="0.4" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}Soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id={`${id}Soft3`} x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <clipPath id={`${id}LeafClip`}>
          <polygon points={leaf} />
        </clipPath>
      </defs>

      {solid > 0 && (
        <g opacity={solid}>
          {/* the wall, with the doorway cut out of it, and the shop's floor */}
          <path d={wall} fillRule="evenodd" fill={`url(#${id}Wall)`} />
          <rect x={-1700} y={y1 - 56} width={x0 - FR + 1700} height={56} fill="#4c473e" />
          <rect x={x1 + FR} y={y1 - 56} width={2800 - x1 - FR} height={56} fill="#4c473e" />
          <rect x={-1700} y={y1 - 56} width={x0 - FR + 1700} height={2} fill="#fff" opacity={0.22} />
          <rect x={x1 + FR} y={y1 - 56} width={2800 - x1 - FR} height={2} fill="#fff" opacity={0.22} />
          <rect x={-1700} y={y1} width={4500} height={1300} fill={`url(#${id}Floor)`} />
          {/* tile joints, running out towards the camera */}
          {Array.from({ length: 15 }).map((_, i) => {
            const x = -720 + i * 180;
            return <line key={i} x1={x} y1={y1} x2={540 + (x - 540) * 2.1} y2={y1 + 620} stroke="#15130f" strokeWidth={1.6} opacity={0.5} />;
          })}
          {[70, 176, 330].map((dy) => (
            <line key={dy} x1={-1700} y1={y1 + dy} x2={2800} y2={y1 + dy} stroke="#15130f" strokeWidth={1.6} opacity={0.45} />
          ))}
          <rect x={-1700} y={y1} width={4500} height={7} fill="#000" opacity={0.35} />
          {/* the door, a little, in the polished floor */}
          <rect x={x0} y={y1 + 4} width={W} height={330} fill={`url(#${id}Refl)`} />

          {/* cartons against the wall */}
          {boxes && <rect x={BOXES[0].x + 16} y={BOXES[2].y + 10} width={BOXES[0].w + 16} height={y1 - BOXES[2].y - 10} fill="#000" opacity={0.22} filter={`url(#${id}Soft)`} />}
          {(boxes ? BOXES : []).map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={CARTON[b.c]} />
              <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={`url(#${id}BoxH)`} />
              <rect x={b.x} y={b.y} width={b.w} height={2.4} fill="#fff" opacity={0.26} />
              <rect x={b.x} y={b.y + b.h - 4} width={b.w} height={4} fill="#000" opacity={0.22} />
              <rect x={b.x + b.w / 2 - 13} y={b.y} width={26} height={Math.min(34, b.h * 0.3)} fill="#e6cf9f" opacity={0.5} />
              <rect x={b.x + 0.5} y={b.y + 0.5} width={b.w - 1} height={b.h - 1} fill="none" stroke="#4d3519" strokeWidth={1} opacity={0.55} />
            </g>
          ))}

          {/* the frame, and its shade on the wall */}
          <rect x={x0 - FR + 10} y={y0 - FR + 12} width={W + 2 * FR} height={H + FR - 12} fill="#000" opacity={0.3} filter={`url(#${id}Soft)`} />
          <path d={frame} fillRule="evenodd" fill={`url(#${id}Frame)`} />
          <rect x={x0 - FR} y={y0 - FR} width={W + 2 * FR} height={2.5} fill="#c79a6a" opacity={0.4} />
          <rect x={x0 - FR} y={y0 - FR} width={2.5} height={H + FR} fill="#c79a6a" opacity={0.3} />
          <rect x={x0 - 5} y={y0 - 5} width={W + 10} height={5} fill="#000" opacity={0.3} />
          <rect x={x0 - 5} y={y0} width={5} height={H} fill="#000" opacity={0.3} />
          <rect x={x1} y={y0} width={5} height={H} fill="#000" opacity={0.3} />

          {/* the leaf: drawn as if shut, then narrowed about its hinge and cut to the shape it has when it stands open */}
          <g clipPath={shut ? undefined : `url(#${id}LeafClip)`} transform={`translate(${jolt.toFixed(2)} 0)`}>
            <g transform={shut ? undefined : `matrix(${L.k.toFixed(4)} 0 0 1 ${(x1 * (1 - L.k)).toFixed(2)} 0)`}>
              <rect x={x0} y={y0} width={W} height={H} fill={`url(#${id}Leaf)`} />
              {GRAIN.map((g, i) => (
                <path key={i} d={g.d} fill="none" stroke={g.dark ? "#2b1708" : "#c89a66"} strokeWidth={g.w} opacity={g.o} />
              ))}
              <rect x={x0} y={y0} width={W} height={H} fill={`url(#${id}Sheen)`} />
              <rect x={x0} y={y0} width={W} height={H} fill={`url(#${id}Fall)`} />
              {/* the lipping on the latch edge catches the light */}
              <rect x={x0} y={y0} width={3} height={H} fill="#e3bd8e" opacity={0.4} />
              <rect x={x1 - 4} y={y0} width={4} height={H} fill="#000" opacity={0.28} />

              {/* kick plate */}
              <rect x={x0 + 12} y={y1 - 146} width={W - 24} height={112} rx={3} fill={`url(#${id}Kick)`} />
              <rect x={x0 + 12} y={y1 - 146} width={W - 24} height={2.2} fill="#fff" opacity={0.6} />
              <rect x={x0 + 12} y={y1 - 38} width={W - 24} height={4} fill="#000" opacity={0.3} />
              {[x0 + 26, x1 - 26].flatMap((sx) => [y1 - 132, y1 - 48].map((sy) => <circle key={`${sx}-${sy}`} cx={sx} cy={sy} r={3.4} fill="#4a5058" />))}

              {/* the name plate */}
              <rect x={PLATE.x - PLATE.w / 2 + 3} y={PLATE.y - PLATE.h / 2 + 4} width={PLATE.w} height={PLATE.h} rx={5} fill="#000" opacity={0.35} />
              <rect x={PLATE.x - PLATE.w / 2} y={PLATE.y - PLATE.h / 2} width={PLATE.w} height={PLATE.h} rx={5} fill="#ebe8e0" />
              <rect x={PLATE.x - PLATE.w / 2} y={PLATE.y - PLATE.h / 2} width={PLATE.w} height={3} rx={1.5} fill="#fff" opacity={0.8} />
              <text x={PLATE.x} y={PLATE.y + 10.5} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={29} letterSpacing={3.4} fill="#1a1a1a">
                STORE ROOM
              </text>
              <circle cx={PLATE.x - PLATE.w / 2 + 11} cy={PLATE.y} r={2.6} fill="#8f959b" />
              <circle cx={PLATE.x + PLATE.w / 2 - 11} cy={PLATE.y} r={2.6} fill="#8f959b" />

              {/* the bolt: a bar in two guides, its flat handle hanging between them */}
              <rect x={346} y={BOLT.y + 8} width={170} height={8} rx={4} fill="#000" opacity={0.3} />
              <g transform={`translate(${bx.toFixed(2)} 0)`}>
                <rect x={340} y={BOLT.y - 6.5} width={182} height={13} rx={6.5} fill={`url(#${id}Steel)`} />
                <rect x={345} y={BOLT.y - 4.6} width={172} height={2.3} rx={1.1} fill="#fff" opacity={0.75} />
                <rect x={444} y={BOLT.y - 2} width={19} height={80} rx={5.5} fill="#000" opacity={0.3} transform="translate(4 3)" />
                <rect x={444} y={BOLT.y - 2} width={19} height={80} rx={5.5} fill={`url(#${id}SteelH)`} />
                <rect x={445.5} y={BOLT.y} width={3} height={74} rx={1.5} fill="#fff" opacity={0.55} />
                <rect x={449.5} y={BOLT.y + 52} width={8} height={17} rx={4} fill="#15171a" />
              </g>
              {[366, 488].map((gx) => (
                <g key={gx}>
                  <rect x={gx - 12} y={BOLT.y - 25} width={24} height={50} rx={5} fill={`url(#${id}SteelH)`} />
                  <rect x={gx - 12} y={BOLT.y - 25} width={24} height={2.2} rx={1} fill="#fff" opacity={0.6} />
                  <rect x={gx - 12} y={BOLT.y - 8} width={24} height={16} fill="#000" opacity={0.14} />
                  <circle cx={gx} cy={BOLT.y - 17} r={2.8} fill="#3a3f45" />
                  <circle cx={gx} cy={BOLT.y + 17} r={2.8} fill="#3a3f45" />
                </g>
              ))}
              {/* turned away from the light, the leaf darkens */}
              {!shut && <rect x={x0} y={y0} width={W} height={H} fill="#000" opacity={0.42 * L.turn} />}
            </g>
          </g>
          {/* the gap under the shut door, and the keeper on the frame that the bolt slides into */}
          {shut && <rect x={x0} y={y1 - 7} width={W} height={7} fill="#050403" opacity={0.92} />}
          <rect x={x0 - 28} y={BOLT.y - 20} width={24} height={40} rx={5} fill={`url(#${id}SteelH)`} />
          <rect x={x0 - 28} y={BOLT.y - 20} width={24} height={2.2} rx={1} fill="#fff" opacity={0.6} />
          <rect x={x0 - 28} y={BOLT.y - 7} width={24} height={14} fill="#000" opacity={bolt > 0.5 ? 0.12 : 0.55} />
          <circle cx={x0 - 16} cy={BOLT.y - 14} r={2.4} fill="#3a3f45" />
          <circle cx={x0 - 16} cy={BOLT.y + 14} r={2.4} fill="#3a3f45" />
        </g>
      )}

      {/* a pale outline holds the doorway's place while the wall is glass */}
      {ghost > 0 && <rect x={x0} y={y0} width={W} height={H} fill="none" stroke="#f1ede1" strokeWidth={1.8} opacity={ghost} />}

      {/* firelight under the door: on the sill, and in the floor in front of it */}
      {under > 0 && (
        <g style={{ mixBlendMode: "screen" }} opacity={Math.min(1, under * fl)}>
          <ellipse cx={(x0 + x1) / 2 - 40} cy={y1 + 34} rx={W * 0.6} ry={58} fill={`url(#${id}Warm)`} />
          <rect x={x0 + 3} y={y1 - 8} width={W - 6} height={8} fill={REAL.fireOrange} filter={`url(#${id}Soft3)`} />
          <rect x={x0 + 30} y={y1 - 6} width={W * 0.5} height={4} fill={REAL.fireYellow} opacity={0.8} filter={`url(#${id}Soft3)`} />
        </g>
      )}

      {/* what the nose finds first: thin smoke out of the gap, in threads that climb across the door, and a
          veil of it hanging round the gap */}
      <Wisps id={`${id}Hv`} t={t} amount={haze * 0.42} from={{ x: (x0 + L.xf) / 2 + 10, y: 1010, w: Math.max(12, L.xf - x0) + 20, h: 700 }} rise={210} drift={64} size={44} n={64} tone="#cfd2d7" />
      <Threads id={`${id}Hz`} t={t} amount={haze} from={{ x: (x0 + L.xf) / 2 + 2, y: 1130, w: Math.max(10, L.xf - x0 - 14), h: 640 }} rise={330} drift={96} width={20} n={9} />
      {/* the same, round the edges of the shut door: up its latch edge, and out from under it */}
      <Threads id={`${id}S1`} t={t + 40} amount={seep} from={{ x: x0 + 3, y: 1190, w: 6, h: 640 }} rise={250} drift={44} width={13} n={7} />
      <Threads id={`${id}S2`} t={t + 90} amount={seep * 0.85} from={{ x: (x0 + x1) / 2 - 70, y: y1 - 5, w: W * 0.72, h: 3 }} rise={210} drift={16} width={12} n={6} />
    </g>
  );
};
