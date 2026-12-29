import React from "react";
import { C, REAL, noise1, rand } from "../fk/theme";
import { Flame, Mist, Smoke } from "../shop/fx";
import { PROTECTOR, ProtectorUnit } from "../shop/Interior";

/**
 * A corner of a living room at night, square-on (about 255 px = 1 m; ceiling 860, floor 1560): an open
 * window with a curtain, a side table with a candle burning on it (a power cut), a low cabinet with the
 * family's framed photos. On the ceiling, with `protector`, the Protector (the shop set's unit, scaled).
 *
 * The cause of the fire is in the picture: the breeze (`blow`) carries the curtain's edge to the candle
 * flame, it catches there (`fire` from 0) and the fire climbs the curtain to the rod. `fire` 0..1 is how
 * far it has got. `mist` 0..1 is the unit's water mist, which falls on the curtain and the table only.
 * Nothing electrical is in this corner: no socket, no lamp, no appliance.
 */
export const CEIL = 860;
export const FLOOR = 1560;
export const CANDLE = { x: 842, y: 1300 };
export const CATCH = { x: 772, y: 1296 };
export const UNIT = { x: 690, y: CEIL, s: 0.5 };
export const FRAMES = { x: 200, y: 1250 };

export type CornerProps = {
  t: number;
  /** 0..1: the curtain is carried towards the candle. */
  blow?: number;
  fire?: number;
  /** 0..1 smoke under the ceiling. */
  smoke?: number;
  candle?: number;
  protector?: number;
  awake?: number;
  sense?: number;
  /** 0..1: the unit responds: status light, siren arcs, emergency light. */
  act?: number;
  mist?: number;
  /** 0..1: steam where the mist meets the fire. */
  steam?: number;
  /** 0..1 extra moonlight, for the calm view. */
  calm?: number;
  uid?: string;
};

const X0 = -900;
const WIDE = 2900;

export const Corner: React.FC<CornerProps> = ({ t, blow = 0, fire = 0, smoke = 0, candle = 1, protector = 0, awake = 1, sense = 0, act = 0, mist = 0, steam = 0, calm = 0, uid = "" }) => {
  const id = (s: string) => `cn${s}${uid}`;
  const flick = 0.82 + 0.12 * noise1(t * 0.42, 5) + 0.06 * noise1(t * 1.1, 2);
  const cl = candle * flick;
  const fr = fire * (0.86 + 0.14 * noise1(t * 0.5, 11));
  // the curtain's free edge: a slow sway, pushed towards the candle by the breeze
  const sway = Math.sin(t * 0.07) * 6 + blow * 54 + blow * Math.sin(t * 0.16) * 8;
  const edge = (y: number) => 760 + sway * Math.pow((y - 985) / 515, 1.4);
  const curtain = `M612 985 L758 985 C ${762 + sway * 0.2} 1150, ${edge(1300) + 6} 1250, ${edge(1300)} 1300 C ${edge(1400) - 4} 1380, ${edge(1500) + 4} 1450, ${edge(1500)} 1500 L 606 1500 C 600 1300, 618 1150, 612 985 Z`;
  // what the fire has eaten: it starts at the catch point and grows up and across
  const burnH = 40 + 520 * Math.pow(fire, 0.8);
  const burnW = 26 + 150 * Math.pow(fire, 1.1);
  const burnCy = CATCH.y - burnH * 0.42 + 30;
  const top = burnCy - burnH * 0.5;
  const tongues = [
    { x: CATCH.x - 6, y: CATCH.y + 20, h: 60 + 150 * fire, on: 0.0 },
    { x: CATCH.x - burnW * 0.5, y: burnCy + burnH * 0.1, h: 80 + 190 * fire, on: 0.12 },
    { x: CATCH.x - burnW * 0.2, y: burnCy - burnH * 0.22, h: 90 + 210 * fire, on: 0.22 },
    { x: CATCH.x - burnW * 0.75, y: burnCy - burnH * 0.3, h: 70 + 170 * fire, on: 0.4 },
    { x: CATCH.x - burnW * 0.45, y: Math.max(1000, top + 30), h: 80 + 200 * fire, on: 0.55 },
    { x: 650, y: 1004, h: 60 + 150 * fire, on: 0.8 },
  ];
  const lifts = [
    { cx: CANDLE.x, cy: CANDLE.y + 30, rx: 380, ry: 340, o: 0.74 * cl },
    { cx: 500, cy: 1200, rx: 300, ry: 300, o: 0.3 + 0.3 * calm },
    { cx: FRAMES.x, cy: FRAMES.y, rx: 260, ry: 300, o: 0.16 + 0.34 * calm + 0.4 * fr },
    { cx: CATCH.x - 60, cy: burnCy, rx: 520 + 380 * fire, ry: 460 + 300 * fire, o: Math.min(1, fr * 2.2) },
    { cx: UNIT.x, cy: CEIL + 40, rx: 300, ry: 150, o: 0.5 * protector * Math.max(awake * 0.5, act) },
    { cx: UNIT.x, cy: 1180, rx: 560, ry: 460, o: 0.5 * act },
  ];
  return (
    <g>
      <defs>
        <linearGradient id={id("Wall")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#535865" />
          <stop offset="1" stopColor="#363b46" />
        </linearGradient>
        <linearGradient id={id("Ceil")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#08090b" />
          <stop offset="0.6" stopColor="#1d2026" />
          <stop offset="1" stopColor="#3d424c" />
        </linearGradient>
        <linearGradient id={id("Floor")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3c44" />
          <stop offset="0.3" stopColor="#1f2026" />
          <stop offset="1" stopColor="#060607" />
        </linearGradient>
        <linearGradient id={id("Sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1730" />
          <stop offset="1" stopColor="#24365c" />
        </linearGradient>
        <linearGradient id={id("Cloth")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a8917b" />
          <stop offset="0.18" stopColor="#d9c6ae" />
          <stop offset="0.36" stopColor="#9c8570" />
          <stop offset="0.55" stopColor="#d2bea6" />
          <stop offset="0.74" stopColor="#947d69" />
          <stop offset="0.9" stopColor="#cdb9a1" />
          <stop offset="1" stopColor="#a08a75" />
        </linearGradient>
        <linearGradient id={id("Wood")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a5334" />
          <stop offset="1" stopColor="#45301f" />
        </linearGradient>
        <linearGradient id={id("Wax")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d8cfbd" />
          <stop offset="0.45" stopColor="#fbf6ea" />
          <stop offset="1" stopColor="#b9ae99" />
        </linearGradient>
        <radialGradient id={id("Hole")}>
          <stop offset="0" stopColor="#000" stopOpacity="1" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0.7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("Warm")}>
          <stop offset="0" stopColor="#ffb45a" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#ff7a22" stopOpacity="0.4" />
          <stop offset="1" stopColor="#e2361a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("White")}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id={id("Soft")} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <filter id={id("Edge")} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <clipPath id={id("Cur")}>
          <path d={curtain} />
        </clipPath>
        <mask id={id("Burn")} maskUnits="userSpaceOnUse" x={500} y={900} width={500} height={700}>
          <rect x={500} y={900} width={500} height={700} fill="#fff" />
          {fire > 0 && (
            <g filter={`url(#${id("Edge")})`}>
              <ellipse cx={CATCH.x - burnW * 0.3} cy={burnCy} rx={burnW} ry={burnH * 0.56} fill="#000" />
              <ellipse cx={CATCH.x + 6} cy={CATCH.y + 60 * fire} rx={30 + 40 * fire} ry={50 + 150 * fire} fill="#000" />
            </g>
          )}
        </mask>
        <mask id={id("Night")} maskUnits="userSpaceOnUse" x={X0} y={300} width={WIDE} height={1700}>
          <rect x={X0} y={300} width={WIDE} height={1700} fill="#fff" />
          {lifts.map((s, i) => (s.o > 0 ? <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={`url(#${id("Hole")})`} opacity={Math.min(1, s.o)} /> : null))}
        </mask>
      </defs>

      {/* shell */}
      <rect x={X0} y={300} width={WIDE} height={CEIL - 300} fill={`url(#${id("Ceil")})`} />
      <rect x={X0} y={CEIL} width={WIDE} height={FLOOR - CEIL} fill={`url(#${id("Wall")})`} />
      <rect x={X0} y={CEIL} width={WIDE} height={5} fill="#23262d" />
      <rect x={X0} y={FLOOR - 28} width={WIDE} height={28} fill="#2a2d35" />
      <rect x={X0} y={FLOOR - 28} width={WIDE} height={2} fill="#6c7180" opacity={0.5} />
      <rect x={X0} y={FLOOR} width={WIDE} height={420} fill={`url(#${id("Floor")})`} />

      {/* the window, its right half slid open to the night */}
      <rect x={318} y={1008} width={404} height={404} fill="#3a2a1c" />
      <rect x={330} y={1020} width={380} height={380} fill={`url(#${id("Sky")})`} />
      {Array.from({ length: 26 }, (_, i) => {
        const bx = 336 + rand(i * 3.1) * 360;
        const by = 1290 + rand(i * 1.7 + 4) * 96;
        return <rect key={i} x={bx} y={by} width={5} height={4} fill={rand(i + 9) > 0.5 ? "#ffd590" : "#bcd6ff"} opacity={0.35 + 0.4 * rand(i + 2)} />;
      })}
      <path d="M330 1400 V1300 h46 v-36 h40 v56 h52 v-70 h36 v44 h58 v-30 h44 v52 h60 v-40 h44 V1400 Z" fill="#0a1020" opacity={0.85} />
      <circle cx={640} cy={1076} r={20} fill="#e9eefb" opacity={0.85} />
      <circle cx={640} cy={1076} r={46} fill="#cfdcff" opacity={0.12} />
      <rect x={330} y={1020} width={186} height={380} fill="#9fc0e6" opacity={0.1} />
      <rect x={512} y={1020} width={10} height={380} fill="#4a3624" />
      <rect x={330} y={1206} width={186} height={6} fill="#4a3624" />
      <path d="M340 1030 L420 1030 L350 1160 L340 1160 Z" fill="#fff" opacity={0.05} />
      <rect x={306} y={1408} width={428} height={16} rx={3} fill="#4d3826" />
      <rect x={306} y={1408} width={428} height={3} fill="#8a6a4b" opacity={0.6} />

      {/* curtain rod, the tied-back curtain on the left */}
      <rect x={258} y={972} width={530} height={9} rx={4.5} fill="#2a211a" />
      <rect x={258} y={972} width={530} height={2.5} rx={1} fill="#8f7860" opacity={0.6} />
      <circle cx={256} cy={976} r={10} fill="#2a211a" />
      <circle cx={790} cy={976} r={10} fill="#2a211a" />
      <path d="M276 985 L366 985 C 372 1120, 350 1180, 322 1236 C 350 1300, 372 1400, 366 1500 L 280 1500 C 270 1320, 282 1150, 276 985 Z" fill={`url(#${id("Cloth")})`} />
      <rect x={300} y={1226} width={46} height={16} rx={8} fill="#6a5340" />

      {/* the low cabinet with the family's photos */}
      <rect x={70} y={1378} width={260} height={182} rx={6} fill={`url(#${id("Wood")})`} />
      <rect x={70} y={1378} width={260} height={7} rx={3} fill="#9a7250" />
      <rect x={198} y={1392} width={3} height={160} fill="#2c1e13" />
      <circle cx={186} cy={1470} r={5} fill="#c9a66a" />
      <circle cx={213} cy={1470} r={5} fill="#c9a66a" />
      <rect x={84} y={1548} width={12} height={12} fill="#22170f" />
      <rect x={304} y={1548} width={12} height={12} fill="#22170f" />
      {/* frames standing on it */}
      <g>
        <rect x={92} y={1272} width={96} height={106} rx={3} fill="#c9a66a" />
        <rect x={100} y={1280} width={80} height={90} fill="#f2ead8" />
        <rect x={106} y={1286} width={68} height={78} fill="#7fa3c7" />
        <circle cx={128} cy={1318} r={9} fill="#3a2b22" />
        <path d="M112 1364 q16 -34 32 0 Z" fill="#b5483f" />
        <circle cx={152} cy={1322} r={8} fill="#3a2b22" />
        <path d="M138 1364 q14 -30 28 0 Z" fill="#2f5d52" />
        <rect x={206} y={1300} width={110} height={78} rx={3} fill="#2b2420" />
        <rect x={212} y={1306} width={98} height={66} fill="#e9dcc3" />
        <path d="M212 1372 L246 1330 L270 1352 L288 1336 L310 1372 Z" fill="#5d8a5a" />
        <circle cx={292} cy={1322} r={7} fill="#f0b34a" />
      </g>
      {/* and hung above it */}
      <rect x={110} y={1080} width={176} height={132} rx={3} fill="#3a2a1c" />
      <rect x={120} y={1090} width={156} height={112} fill="#efe6d2" />
      <rect x={130} y={1100} width={136} height={92} fill="#c9b79a" />
      <circle cx={172} cy={1134} r={11} fill="#3a2b22" />
      <path d="M150 1192 q22 -46 44 0 Z" fill="#7d3b4a" />
      <circle cx={214} cy={1136} r={11} fill="#3a2b22" />
      <path d="M192 1192 q22 -44 44 0 Z" fill="#33526e" />
      <circle cx={194} cy={1160} r={8} fill="#3a2b22" />
      <path d="M180 1192 q14 -28 28 0 Z" fill="#d9a441" />

      {/* the side table and the candle */}
      <rect x={786} y={1392} width={124} height={12} rx={3} fill="#8a6341" />
      <rect x={786} y={1392} width={124} height={3} fill="#c59a72" opacity={0.6} />
      <rect x={794} y={1404} width={108} height={10} fill="#4a321f" />
      <path d="M800 1414 L806 1560 M896 1414 L890 1560" stroke="#4a321f" strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={848} cy={1562} rx={80} ry={8} fill="#000" opacity={0.4} />
      <ellipse cx={CANDLE.x} cy={1392} rx={34} ry={7} fill="#b08a3c" />
      <ellipse cx={CANDLE.x} cy={1390} rx={28} ry={5} fill="#e3c06a" />
      <rect x={CANDLE.x - 15} y={1318} width={30} height={72} rx={3} fill={`url(#${id("Wax")})`} />
      <path d={`M${CANDLE.x - 15} 1322 q7 -8 15 -3 q8 5 15 0 v10 q-4 12 -7 2 q-4 -8 -9 4 q-5 14 -8 -2 q-3 -8 -6 -2 Z`} fill="#fffaf0" />
      <rect x={CANDLE.x - 1} y={1308} width={2} height={12} fill="#222" />

      {/* the curtain on the right: the fire eats it */}
      <g mask={fire > 0 ? `url(#${id("Burn")})` : undefined}>
        <path d={curtain} fill={`url(#${id("Cloth")})`} />
        <g clipPath={`url(#${id("Cur")})`}>
          {[640, 672, 706, 738].map((x, i) => (
            <path key={x} d={`M${x} 985 C ${x + 4 + sway * 0.1 * i} 1150, ${x - 6 + sway * 0.24 * i} 1320, ${x + sway * 0.3 * i} 1500`} stroke="#5f4d3e" strokeWidth={3} fill="none" opacity={0.5} />
          ))}
          <rect x={590} y={1474} width={220} height={7} fill="#7a6552" opacity={0.6} />
        </g>
      </g>
      {/* the burning edge of what is left */}
      {fire > 0 && (
        <g clipPath={`url(#${id("Cur")})`} filter={`url(#${id("Edge")})`} opacity={Math.min(1, fr * 2)}>
          <ellipse cx={CATCH.x - burnW * 0.3} cy={burnCy} rx={burnW + 4} ry={burnH * 0.56 + 4} fill="none" stroke="#ff8a2a" strokeWidth={14} />
          <ellipse cx={CATCH.x - burnW * 0.3} cy={burnCy} rx={burnW + 16} ry={burnH * 0.56 + 16} fill="none" stroke="#2a1208" strokeWidth={16} opacity={0.75} />
        </g>
      )}

      {/* the unit on the ceiling */}
      {protector > 0 && (
        <g opacity={protector}>
          <ellipse cx={UNIT.x} cy={CEIL - 4} rx={230} ry={52} fill="#c3cede" opacity={0.2} filter={`url(#${id("Soft")})`} />
          <g transform={`translate(${UNIT.x} ${CEIL + 2}) scale(${UNIT.s}) translate(${-PROTECTOR.x} ${-PROTECTOR.y})`}>
            <ProtectorUnit awake={awake} alarm={act} t={t} />
          </g>
        </g>
      )}

      {/* the night, and what each light shows */}
      <rect x={X0} y={300} width={WIDE} height={1700} fill="#020203" opacity={0.9} mask={`url(#${id("Night")})`} />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={CANDLE.x} cy={CANDLE.y + 10} rx={300} ry={270} fill={`url(#${id("Warm")})`} opacity={0.34 * cl} />
        {fr > 0 && <ellipse cx={CATCH.x - 60} cy={burnCy} rx={560 + 300 * fire} ry={500 + 240 * fire} fill={`url(#${id("Warm")})`} opacity={Math.min(0.62, fr * 1.3)} />}
        {act > 0 && <ellipse cx={UNIT.x} cy={CEIL + 60} rx={520} ry={420} fill={`url(#${id("White")})`} opacity={act * (0.2 + 0.04 * Math.sin(t * 0.4))} />}
        <ellipse cx={520} cy={1560} rx={240} ry={40} fill="#9db6e6" opacity={0.1 + 0.1 * calm} filter={`url(#${id("Soft")})`} />
      </g>

      {/* flames: the candle's, then the curtain's */}
      {candle > 0 && <Flame id={id("Cf")} x={CANDLE.x} y={1310} h={34 * (0.9 + 0.1 * flick)} t={t} w={0.26} soft={0.6} />}
      {tongues.map((g, i) => {
        const p = Math.max(0, Math.min(1, (fire - g.on) / 0.14));
        return p > 0 ? <Flame key={i} id={id(`F${i}`)} x={g.x} y={g.y} h={g.h * p * (0.9 + 0.2 * noise1(t * 0.3 + i, i))} t={t + i * 17} w={0.36} /> : null;
      })}
      {fire > 0.3 &&
        Array.from({ length: 14 }, (_, i) => {
          const life = 34 + rand(i * 5.1) * 30;
          const age = ((t + rand(i * 2.3) * life) % life) / life;
          const x = CATCH.x - burnW * rand(i + 1) + noise1(t * 0.05 + i, i) * 40;
          const y = burnCy - age * (300 + 200 * rand(i + 4));
          return <circle key={i} cx={x} cy={y} r={2.2 + rand(i) * 1.6} fill={i % 3 ? REAL.fireYellow : REAL.fireOrange} opacity={(1 - age) * 0.9 * Math.min(1, (fire - 0.3) * 3)} />;
        })}
      {(smoke > 0 || fire > 0) && (
        <>
          <Smoke id={id("Sm")} t={t} amount={Math.max(smoke, fire * 0.9)} emit={[{ x: CATCH.x - burnW * 0.4, y: Math.max(1010, top + 40), w: 60 + burnW }]} rise={Math.max(160, top - CEIL + 60)} size={44} tone="#8f8b88" />
          <ellipse cx={UNIT.x - 60} cy={CEIL + 46} rx={520} ry={44} fill="#9a9794" opacity={0.5 * Math.max(smoke, fire * 0.8)} filter={`url(#${id("Soft")})`} />
        </>
      )}

      {/* the unit's sensing, its siren and light, its mist */}
      {sense > 0 &&
        [0, 1, 2, 3].map((i) => {
          const ph = (((t * 0.016 + i / 4) % 1) + 1) % 1;
          const r = 40 + ph * 620;
          return <path key={i} d={`M${UNIT.x - r} ${CEIL + 16} A ${r} ${r * 0.92} 0 0 0 ${UNIT.x + r} ${CEIL + 16}`} stroke={C.gold} strokeWidth={2.4} fill="none" opacity={sense * (1 - ph) * 0.7} />;
        })}
      {act > 0 &&
        [0, 1, 2].map((i) => {
          const ph = (((t * 0.05 + i / 3) % 1) + 1) % 1;
          const r = 116 + ph * 110;
          return (
            <g key={i} opacity={act * (1 - ph) * 0.85} stroke="#fafafa" strokeWidth={3} fill="none" strokeLinecap="round">
              <path d={`M${UNIT.x - r} ${CEIL - 8} A 44 44 0 0 0 ${UNIT.x - r} ${CEIL + 44}`} />
              <path d={`M${UNIT.x + r} ${CEIL - 8} A 44 44 0 0 1 ${UNIT.x + r} ${CEIL + 44}`} />
            </g>
          );
        })}
      {mist > 0 && (
        <>
          <Mist id={id("M1")} x={UNIT.x - 44} y={CEIL + 20} floor={1500} spread={120} t={t} amount={mist} />
          <Mist id={id("M2")} x={UNIT.x + 44} y={CEIL + 20} floor={1500} spread={120} t={t + 40} amount={mist} />
          <ellipse cx={UNIT.x} cy={1250} rx={230} ry={330} fill="#dfeaf2" opacity={0.1 * mist} filter={`url(#${id("Soft")})`} />
        </>
      )}
      {steam > 0 && <Smoke id={id("St")} t={t * 1.3} amount={steam * 0.9} emit={[{ x: CATCH.x - 60, y: 1320, w: 200 }]} rise={420} size={52} tone="#e4e8ea" />}
    </g>
  );
};
