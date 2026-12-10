import React from "react";
import { C, REAL, noise1, rand } from "../fk/theme";
import { Smoke } from "../shop/fx";
import { ProtectorUnit } from "../shop/Interior";

/**
 * The flat's living room after everyone has left, square-on to its long wall (about 255 px = 1 m; ceiling
 * 860, floor 1560). Left to right: the fridge with its stabiliser, the wall TV over a console (set-top box,
 * Wi-Fi router), the inverter on its battery trolley, a three-seater sofa under a curtained window, a plant
 * and a wall extinguisher. On the ceiling: a smoke alarm and, with `protector`, the Protector (the shop
 * set's unit, scaled to this room).
 *
 * Behind the sofa, propped against the wall, is the extension board nobody has looked at in years. `xray`
 * turns the sofa to a ghost with a gold dashed outline to show it, `boardHeat` warms it (the warmth leaks
 * out under the sofa and over its back), `smoke` rises from behind the back.
 *
 * The room is dark: every lit thing is an LED on something left running. `lit` pushes the night back round
 * one object at a time, which is how the camera "notices" it.
 *
 * Nothing burns in this set and nothing is sprayed: the response is the unit's sensing arcs (`sense`), its
 * status light, siren and emergency light (`act`).
 */
export const CEIL = 860;
export const FRIDGE = { x: -485, y: 1320 };
export const ROUTER = { x: -20, y: 1372 };
export const INV = { x: 170, y: 1430 };
export const SOFA = { x0: 290, x1: 790, top: 1330 };
export const PLUGS = { x: 632, y: 1528 };
export const GLOW = { x: 640, y: 1318 };
export const ALARM = { x: 250, y: CEIL + 10 };
export const EXT = { x: 968, y: 1310 };
export const UNIT = { x: 540, y: CEIL, s: 0.5 };

const FLOOR = 1560;
const X0 = -1400;
const WIDE = 3400;

export type LivingProps = {
  t: number;
  /** 0..1: the sofa turns to a ghost, showing what is behind it. */
  xray?: number;
  /** 0..1: the board behind the sofa warms up. */
  boardHeat?: number;
  /** 0..1: smoke from behind the sofa's back. */
  smoke?: number;
  /** 0..1: the smoke alarm rings. */
  alarm?: number;
  /** 0..1: the Protector on the ceiling. */
  protector?: number;
  awake?: number;
  /** 0..1: gold sensing arcs from the unit. */
  sense?: number;
  /** 0..1: the unit responds (status light, siren, emergency light). */
  act?: number;
  /** How far each thing pushes the night back round itself, 0..1. */
  lit?: { fridge?: number; router?: number; inv?: number; ext?: number; sofa?: number };
  /** 0..1 extra darkness over the whole room. */
  dark?: number;
  /** A suffix for the night mask's id: give one to a second copy of the room drawn with other props in the same frame. */
  uid?: string;
};

const SOFA_PATH = "M290 1544 V1410 Q290 1388 312 1388 H340 V1356 Q340 1330 366 1330 H714 Q740 1330 740 1356 V1388 H768 Q790 1388 790 1410 V1544 Z";

export const Living: React.FC<LivingProps> = ({ t, xray = 0, boardHeat = 0, smoke = 0, alarm = 0, protector = 0, awake = 1, sense = 0, act = 0, lit = {}, dark = 0, uid = "" }) => {
  const g = boardHeat * (0.84 + 0.16 * noise1(t * 0.45, 8));
  const blink = (rate: number, seed: number) => 0.35 + 0.65 * (noise1(t * rate, seed) > -0.1 ? 1 : 0);
  const slow = Math.pow(Math.max(0, Math.sin(t * 0.07)), 14);
  const ring = alarm * (Math.sin(t * 0.9) > 0 ? 1 : 0.2);
  const lifts = [
    { cx: FRIDGE.x, cy: 1300, rx: 210, ry: 330, o: 0.26 + 0.62 * (lit.fridge ?? 0) },
    { cx: ROUTER.x - 60, cy: 1360, rx: 250, ry: 190, o: 0.2 + 0.66 * (lit.router ?? 0) },
    { cx: INV.x, cy: 1400, rx: 170, ry: 230, o: 0.22 + 0.66 * (lit.inv ?? 0) },
    { cx: EXT.x, cy: 1300, rx: 110, ry: 190, o: 0.2 + 0.68 * (lit.ext ?? 0) },
    { cx: 540, cy: 1430, rx: 330, ry: 190, o: Math.max(0.16 + 0.6 * (lit.sofa ?? 0), 0.8 * xray) },
    { cx: 540, cy: 1180, rx: 70, ry: 250, o: 0.3 },
    { cx: PLUGS.x, cy: 1470, rx: 240, ry: 200, o: 0.7 * Math.min(1, boardHeat * 1.4) },
    { cx: ALARM.x, cy: CEIL + 30, rx: 150, ry: 110, o: 0.6 * alarm },
    { cx: UNIT.x, cy: 1180, rx: 520, ry: 430, o: 0.5 * act },
  ];
  return (
    <g>
      <defs>
        <linearGradient id="lvWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a505c" />
          <stop offset="1" stopColor="#30353f" />
        </linearGradient>
        <linearGradient id="lvCeil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#08090b" />
          <stop offset="0.6" stopColor="#1d2026" />
          <stop offset="1" stopColor="#3d424c" />
        </linearGradient>
        <linearGradient id="lvFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#34363d" />
          <stop offset="0.25" stopColor="#1d1e23" />
          <stop offset="1" stopColor="#08090a" />
        </linearGradient>
        <linearGradient id="lvFridge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#737a83" />
          <stop offset="0.16" stopColor="#c9cfd5" />
          <stop offset="0.5" stopColor="#9da4ac" />
          <stop offset="1" stopColor="#575e66" />
        </linearGradient>
        <linearGradient id="lvCream" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3f0e7" />
          <stop offset="1" stopColor="#bdb8ab" />
        </linearGradient>
        <linearGradient id="lvWood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a6443" />
          <stop offset="1" stopColor="#452e1e" />
        </linearGradient>
        <linearGradient id="lvSofaBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#55777f" />
          <stop offset="1" stopColor="#2f484f" />
        </linearGradient>
        <linearGradient id="lvSofaSeat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#648892" />
          <stop offset="1" stopColor="#3a565e" />
        </linearGradient>
        <linearGradient id="lvSofaArm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b7e87" />
          <stop offset="1" stopColor="#273c42" />
        </linearGradient>
        <linearGradient id="lvExt" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={REAL.extRedLo} />
          <stop offset="0.3" stopColor={REAL.extRedHi} />
          <stop offset="0.62" stopColor={REAL.extRed} />
          <stop offset="1" stopColor={REAL.extRedLo} />
        </linearGradient>
        <linearGradient id="lvPot" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d8a84" />
          <stop offset="0.35" stopColor="#e2dfd7" />
          <stop offset="1" stopColor="#7b7872" />
        </linearGradient>
        <linearGradient id="lvNightV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#03050a" stopOpacity="0.86" />
          <stop offset="0.3" stopColor="#03050a" stopOpacity="0.6" />
          <stop offset="0.72" stopColor="#03050a" stopOpacity="0.56" />
          <stop offset="1" stopColor="#03050a" stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id="lvHot">
          <stop offset="0" stopColor={REAL.fireYellow} stopOpacity="0.85" />
          <stop offset="0.35" stopColor={REAL.fireOrange} stopOpacity="0.5" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lvBlue">
          <stop offset="0" stopColor="#bfe0ff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#bfe0ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lvGreen">
          <stop offset="0" stopColor="#6df29a" stopOpacity="0.8" />
          <stop offset="1" stopColor="#6df29a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lvRed">
          <stop offset="0" stopColor="#ff5a48" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ff5a48" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lvWhite">
          <stop offset="0" stopColor="#fff6e6" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff6e6" stopOpacity="0" />
        </radialGradient>
        <filter id="lvSoft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="lvSoftS" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="lvSoftL" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="46" />
        </filter>
        <mask id={`lvLift${uid}`} maskUnits="userSpaceOnUse" x={X0} y={200} width={WIDE} height={2100}>
          <rect x={X0} y={200} width={WIDE} height={2100} fill="#fff" />
          <g filter="url(#lvSoftL)">
            {lifts.map((l, i) => (l.o > 0 ? <ellipse key={i} cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} fill="#000" opacity={Math.min(0.92, l.o)} /> : null))}
          </g>
        </mask>
        <clipPath id="lvOverBack">
          <rect x={X0} y={600} width={WIDE} height={SOFA.top + 3 - 600} />
        </clipPath>
      </defs>

      {/* ceiling, wall, skirting, floor */}
      <rect x={X0} y={CEIL - 560} width={WIDE} height={560} fill="url(#lvCeil)" />
      <rect x={X0} y={CEIL} width={WIDE} height={FLOOR - CEIL} fill="url(#lvWall)" />
      <rect x={X0} y={CEIL} width={WIDE} height={6} fill="#69707c" />
      <rect x={X0} y={CEIL + 6} width={WIDE} height={30} fill="#000" opacity={0.22} />
      <rect x={X0} y={FLOOR - 22} width={WIDE} height={22} fill="#59606c" />
      <rect x={X0} y={FLOOR - 22} width={WIDE} height={2} fill="#8d95a3" opacity={0.6} />
      <rect x={X0} y={FLOOR} width={WIDE} height={700} fill="url(#lvFloor)" />
      <rect x={X0} y={FLOOR} width={WIDE} height={2} fill="#7b828e" opacity={0.5} />
      {[1596, 1650, 1730, 1850].map((y, i) => (
        <rect key={y} x={X0} y={y} width={WIDE} height={2} fill="#000" opacity={0.3 - i * 0.04} />
      ))}

      {/* the curtained window behind the sofa, drawn shut. A bright slit between the two halves sat right
          under the ceiling unit and read as a jet of water coming down from it. */}
      <rect x={300} y={920} width={480} height={10} rx={5} fill="#1d1f24" />
      <circle cx={298} cy={925} r={9} fill="#2a2d33" />
      <circle cx={782} cy={925} r={9} fill="#2a2d33" />
      {Array.from({ length: 11 }).map((_, i) => {
        const x = 320 + i * 40;
        const left = i < 5.5;
        return (
          <g key={i}>
            <path d={`M${x} 930 H${x + 40} V1496 q-20 ${i % 2 ? 9 : 5} -40 0 Z`} fill={i % 2 ? "#6f675f" : "#5b544d"} />
            <rect x={left ? x + 34 : x} y={930} width={6} height={566} fill="#000" opacity={0.22} />
            <rect x={left ? x + 4 : x + 30} y={930} width={3} height={566} fill="#d9cfc2" opacity={0.2} />
          </g>
        );
      })}

      {/* wall sockets (fridge, inverter) */}
      {[
        { x: -372, y: 1250 },
        { x: 170, y: 1236 },
      ].map((s) => (
        <g key={s.x}>
          <rect x={s.x - 32} y={s.y - 24} width={64} height={48} rx={6} fill="#dedbd2" stroke="#8d897f" strokeWidth={1} />
          <rect x={s.x - 26} y={s.y - 18} width={30} height={36} rx={4} fill="#1a1a1b" />
          <rect x={s.x - 23} y={s.y - 15} width={24} height={5} rx={2} fill="#fff" opacity={0.2} />
          <rect x={s.x + 10} y={s.y - 16} width={16} height={32} rx={3} fill="#f3f0e8" stroke="#a9a498" strokeWidth={1} />
          <rect x={s.x + 13} y={s.y - 12} width={10} height={5} rx={2} fill="#e3281c" />
        </g>
      ))}

      {/* TV on the wall, the console under it */}
      <rect x={-306} y={1084} width={312} height={184} rx={8} fill="#000" opacity={0.4} filter="url(#lvSoftS)" transform="translate(6 10)" />
      <rect x={-306} y={1084} width={312} height={184} rx={8} fill="#0c0d0f" />
      <rect x={-298} y={1092} width={296} height={160} rx={3} fill="#15171b" />
      <polygon points="-298,1092 -160,1092 -250,1252 -298,1252" fill="#fff" opacity={0.035} />
      <rect x={-306} y={1084} width={312} height={2} rx={1} fill="#8d95a3" opacity={0.5} />
      <circle cx={-22} cy={1260} r={2.6} fill="#ff3b2b" />
      <rect x={-352} y={1420} width={404} height={12} rx={4} fill="#a67b56" />
      <rect x={-352} y={1420} width={404} height={2.5} rx={1} fill="#e0bd97" opacity={0.6} />
      <rect x={-342} y={1432} width={384} height={104} fill="url(#lvWood)" />
      <rect x={-330} y={1444} width={176} height={80} rx={4} fill="none" stroke="#2f1f14" strokeWidth={2.4} />
      <rect x={-146} y={1444} width={176} height={80} rx={4} fill="none" stroke="#2f1f14" strokeWidth={2.4} />
      <rect x={-252} y={1480} width={20} height={5} rx={2.5} fill="#c9a985" />
      <rect x={-68} y={1480} width={20} height={5} rx={2.5} fill="#c9a985" />
      <polygon points="-326,1536 -306,1536 -310,1560 -322,1560" fill="#2f1f14" />
      <polygon points="6,1536 26,1536 22,1560 10,1560" fill="#2f1f14" />
      <ellipse cx={-150} cy={1563} rx={220} ry={8} fill="#000" opacity={0.5} filter="url(#lvSoftS)" />
      {/* set-top box */}
      <rect x={-262} y={1400} width={104} height={20} rx={4} fill="#1b1c20" />
      <rect x={-262} y={1400} width={104} height={2.4} rx={1} fill="#fff" opacity={0.18} />
      <rect x={-250} y={1407} width={34} height={7} rx={2} fill="#0a0a0b" />
      <circle cx={-172} cy={1410} r={2.6} fill="#3BEA6A" />
      {/* the router: two aerials, a row of lights that never stop */}
      <g>
        {[-54, 14].map((x, i) => (
          <g key={x} transform={`rotate(${i ? 9 : -9} ${x} 1396)`}>
            <rect x={x - 5} y={1302} width={10} height={96} rx={5} fill="#17181b" />
            <rect x={x - 3.4} y={1306} width={2.4} height={86} rx={1.2} fill="#fff" opacity={0.2} />
            <rect x={x - 7} y={1386} width={14} height={12} rx={3} fill="#0d0d0e" />
          </g>
        ))}
        <rect x={-80} y={1392} width={120} height={28} rx={9} fill="#f1f1ee" />
        <rect x={-80} y={1392} width={120} height={8} rx={4} fill="#fff" />
        <rect x={-80} y={1410} width={120} height={10} rx={5} fill="#000" opacity={0.12} />
        <rect x={-66} y={1402} width={92} height={9} rx={4.5} fill="#22252a" />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={-56 + i * 18} cy={1406.5} r={2.6} fill="#3BEA6A" opacity={i === 0 ? 1 : blink(0.5 + i * 0.37, 20 + i)} />
        ))}
        <path d="M40 1410 C 58 1412, 62 1440, 56 1470" stroke="#e2c341" strokeWidth={3.4} fill="none" strokeLinecap="round" />
        <path d="M40 1404 C 66 1404, 72 1450, 62 1500" stroke="#141414" strokeWidth={3.4} fill="none" strokeLinecap="round" />
      </g>
      {/* the cables everything shares, along the skirting to somewhere behind the sofa */}
      <path d="M42 1500 C 60 1540, 80 1546, 110 1546 H300" stroke="#141414" strokeWidth={4} fill="none" />
      <path d="M42 1512 C 56 1548, 80 1553, 110 1553 H300" stroke="#e6e3dc" strokeWidth={4} fill="none" />

      {/* the fridge, its stabiliser on top */}
      <g>
        <rect x={-566} y={1126} width={170} height={430} rx={10} fill="#000" opacity={0.4} filter="url(#lvSoft)" transform="translate(16 8)" />
        <path d="M-446 1108 C -410 1108, -372 1150, -372 1232" stroke="#141414" strokeWidth={4} fill="none" />
        <rect x={-536} y={1084} width={92} height={46} rx={5} fill="url(#lvCream)" />
        <rect x={-536} y={1084} width={92} height={3} rx={1.5} fill="#fff" opacity={0.7} />
        <rect x={-524} y={1094} width={48} height={24} rx={3} fill="#190606" />
        <text x={-500} y={1113} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={18} fill="#ff4a3a">
          230
        </text>
        <circle cx={-460} cy={1100} r={3} fill="#3BEA6A" />
        <circle cx={-460} cy={1112} r={3} fill="#5a1a14" />
        <rect x={-560} y={1130} width={150} height={418} rx={10} fill="url(#lvFridge)" />
        <rect x={-560} y={1130} width={150} height={418} rx={10} fill="none" stroke="#3d434a" strokeWidth={1.4} />
        <rect x={-560} y={1262} width={150} height={6} fill="#22262b" />
        <rect x={-556} y={1134} width={142} height={2.4} rx={1} fill="#fff" opacity={0.5} />
        <rect x={-556} y={1270} width={142} height={2} rx={1} fill="#fff" opacity={0.35} />
        <rect x={-430} y={1176} width={9} height={76} rx={4.5} fill="#2f343a" />
        <rect x={-428} y={1180} width={2.4} height={68} rx={1.2} fill="#fff" opacity={0.35} />
        <rect x={-430} y={1286} width={9} height={120} rx={4.5} fill="#2f343a" />
        <rect x={-428} y={1290} width={2.4} height={112} rx={1.2} fill="#fff" opacity={0.35} />
        {/* the door display */}
        <rect x={-544} y={1288} width={62} height={30} rx={5} fill="#07111c" stroke="#3d434a" strokeWidth={1} />
        <text x={-524} y={1310} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={19} fill="#9fd4ff">
          4°
        </text>
        <circle cx={-496} cy={1303} r={3} fill="#9fd4ff" opacity={0.5 + 0.5 * slow} />
        {/* the life on its door */}
        <circle cx={-522} cy={1372} r={7} fill="#c9302c" />
        <circle cx={-470} cy={1404} r={7} fill="#e2a91f" />
        <g transform="rotate(4 -490 1462)">
          <rect x={-512} y={1436} width={44} height={52} fill="#efe9d6" />
          <rect x={-506} y={1446} width={30} height={2.4} fill="#8d887d" />
          <rect x={-506} y={1456} width={24} height={2.4} fill="#8d887d" />
          <rect x={-506} y={1466} width={28} height={2.4} fill="#8d887d" />
          <circle cx={-490} cy={1438} r={5} fill="#2f5aa8" />
        </g>
        <rect x={-548} y={1548} width={18} height={12} fill="#16181b" />
        <rect x={-440} y={1548} width={18} height={12} fill="#16181b" />
        <ellipse cx={-485} cy={1563} rx={100} ry={7} fill="#000" opacity={0.6} filter="url(#lvSoftS)" />
      </g>

      {/* the inverter on its battery trolley */}
      <g>
        <path d="M170 1260 C 170 1280, 150 1290, 150 1308" stroke="#141414" strokeWidth={5} fill="none" />
        <rect x={104} y={1300} width={140} height={250} rx={8} fill="#000" opacity={0.4} filter="url(#lvSoft)" transform="translate(12 6)" />
        <rect x={108} y={1402} width={124} height={138} rx={8} fill="#25282d" />
        <rect x={108} y={1402} width={124} height={4} rx={2} fill="#6b7078" opacity={0.7} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={124} y={1422 + i * 13} width={92} height={5} rx={2.5} fill="#0b0c0e" />
        ))}
        <rect x={134} y={1496} width={72} height={30} rx={3} fill="#d9d4c6" />
        <rect x={140} y={1503} width={44} height={3} fill="#1f7a3f" />
        <rect x={140} y={1511} width={58} height={2.4} fill="#8d887d" />
        <rect x={140} y={1517} width={36} height={2.4} fill="#8d887d" />
        <circle cx={128} cy={1550} r={10} fill="#0c0c0d" />
        <circle cx={128} cy={1550} r={3.4} fill="#55595f" />
        <circle cx={212} cy={1550} r={10} fill="#0c0c0d" />
        <circle cx={212} cy={1550} r={3.4} fill="#55595f" />
        <path d="M226 1392 C 244 1394, 246 1412, 230 1416" stroke="#141414" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M226 1384 C 252 1384, 254 1424, 230 1428" stroke="#a8261f" strokeWidth={4.4} fill="none" strokeLinecap="round" />
        <rect x={112} y={1306} width={116} height={98} rx={8} fill="url(#lvCream)" />
        <rect x={112} y={1306} width={116} height={3} rx={1.5} fill="#fff" opacity={0.8} />
        <rect x={112} y={1394} width={116} height={10} rx={5} fill="#000" opacity={0.14} />
        <rect x={124} y={1320} width={64} height={36} rx={4} fill="#0e1410" />
        <rect x={128} y={1324} width={56} height={28} rx={2} fill="#3BEA6A" opacity={0.3} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={134 + i * 11} y={1332} width={7} height={13} rx={1} fill="#b6ffca" opacity={0.9} />
        ))}
        <rect x={178} y={1335} width={3} height={7} fill="#b6ffca" opacity={0.9} />
        <circle cx={204} cy={1326} r={3.6} fill="#3BEA6A" opacity={0.55 + 0.45 * slow} />
        <circle cx={204} cy={1340} r={3.6} fill="#e2a91f" opacity={0.75} />
        <circle cx={204} cy={1354} r={3.6} fill="#5a1a14" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={126} y={1370 + i * 8} width={60} height={3} rx={1.5} fill="#77736a" opacity={0.7} />
        ))}
        <rect x={196} y={1370} width={22} height={18} rx={3} fill="#17181b" />
        <rect x={199} y={1373} width={16} height={6} rx={2} fill="#e3281c" />
        <ellipse cx={170} cy={1563} rx={84} ry={7} fill="#000" opacity={0.6} filter="url(#lvSoftS)" />
      </g>

      {/* the extinguisher on the wall, its sign over it */}
      <g>
        <rect x={EXT.x - 26} y={1150} width={52} height={52} rx={5} fill="#b3221b" />
        <rect x={EXT.x - 26} y={1150} width={52} height={52} rx={5} fill="none" stroke="#f3f0e8" strokeWidth={2} />
        <rect x={EXT.x - 8} y={1170} width={16} height={24} rx={5} fill="#f3f0e8" />
        <rect x={EXT.x - 4} y={1162} width={8} height={8} fill="#f3f0e8" />
        <path d={`M${EXT.x + 4} 1165 h10 v8`} stroke="#f3f0e8" strokeWidth={3} fill="none" />
        <rect x={EXT.x - 30} y={1262} width={60} height={144} rx={20} fill="#000" opacity={0.45} filter="url(#lvSoftS)" transform="translate(10 6)" />
        <rect x={EXT.x - 30} y={1290} width={60} height={8} rx={2} fill="#1b1c1f" />
        <rect x={EXT.x - 30} y={1366} width={60} height={8} rx={2} fill="#1b1c1f" />
        <rect x={EXT.x - 25} y={1262} width={50} height={140} rx={20} fill="url(#lvExt)" />
        <rect x={EXT.x - 25} y={1312} width={50} height={40} fill="#f3f0e8" />
        <rect x={EXT.x - 18} y={1320} width={30} height={3} fill="#b3221b" />
        <rect x={EXT.x - 18} y={1328} width={36} height={2.4} fill="#77736a" />
        <rect x={EXT.x - 18} y={1335} width={24} height={2.4} fill="#77736a" />
        <rect x={EXT.x - 25} y={1290} width={50} height={5} fill="#1b1c1f" opacity={0.85} />
        <rect x={EXT.x - 25} y={1366} width={50} height={5} fill="#1b1c1f" opacity={0.85} />
        <rect x={EXT.x - 14} y={1272} width={5} height={120} rx={2.5} fill="#fff" opacity={0.3} />
        <rect x={EXT.x - 9} y={1246} width={18} height={20} rx={3} fill="#2b2b2d" />
        <rect x={EXT.x - 16} y={1234} width={32} height={14} rx={4} fill="#b9942f" />
        <path d={`M${EXT.x - 18} 1232 h30 l10 -10`} stroke="#141414" strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M${EXT.x - 16} 1240 h-10`} stroke="#e2c341" strokeWidth={3} fill="none" strokeLinecap="round" />
        <circle cx={EXT.x - 28} cy={1240} r={5} fill="none" stroke="#e2c341" strokeWidth={2.4} />
        <circle cx={EXT.x + 20} cy={1244} r={8} fill="#f3f0e8" stroke="#55595f" strokeWidth={1.4} />
        <path d={`M${EXT.x + 20} 1244 l4 -5`} stroke={REAL.gaugeGreen} strokeWidth={2.4} strokeLinecap="round" />
        <path d={`M${EXT.x + 14} 1250 C ${EXT.x + 44} 1262, ${EXT.x + 42} 1330, ${EXT.x + 34} 1362`} stroke="#141414" strokeWidth={7} fill="none" strokeLinecap="round" />
        <polygon points={`${EXT.x + 28},1358 ${EXT.x + 40},1358 ${EXT.x + 44},1384 ${EXT.x + 24},1384`} fill="#141414" />
      </g>

      {/* a plant by the sofa */}
      <g>
        {[
          [-58, 150, 1.0],
          [-34, 190, 1.1],
          [-12, 214, 1.15],
          [10, 206, 1.1],
          [32, 176, 1.0],
          [56, 132, 0.9],
          [-80, 96, 0.8],
          [78, 90, 0.8],
        ].map(([a, len, s], i) => (
          <g key={i} transform={`translate(880 1492) rotate(${a})`}>
            <path d={`M0 0 Q ${4 * s} ${-len * 0.5} 0 ${-len}`} stroke="#27492f" strokeWidth={3} fill="none" />
            <ellipse cx={0} cy={-len} rx={17 * s} ry={44 * s} fill={i % 2 ? "#33663f" : "#2a5435"} />
            <path d={`M0 ${-len + 40 * s} V ${-len - 40 * s}`} stroke="#5e9a6c" strokeWidth={1.4} opacity={0.6} />
          </g>
        ))}
        <polygon points="846,1488 914,1488 906,1560 854,1560" fill="url(#lvPot)" />
        <rect x={842} y={1482} width={76} height={10} rx={4} fill="#e2dfd7" />
        <ellipse cx={880} cy={1563} rx={52} ry={6} fill="#000" opacity={0.55} filter="url(#lvSoftS)" />
      </g>

      {/* behind the sofa: the board, propped against the wall */}
      <g>
        <rect x={712} y={1452} width={52} height={40} rx={5} fill="#dedbd2" stroke="#8d897f" strokeWidth={1} />
        <rect x={718} y={1458} width={26} height={28} rx={4} fill="#efede6" stroke="#a9a498" strokeWidth={1} />
        <rect x={748} y={1460} width={11} height={24} rx={2} fill="#f3f0e8" stroke="#a9a498" strokeWidth={1} />
        <rect x={750} y={1463} width={7} height={4} rx={1.5} fill="#e3281c" />
        <path d="M731 1486 C 731 1520, 716 1524, 702 1526" stroke="#e6e3dc" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* cords arriving from everything */}
        <g fill="none" strokeLinecap="round">
          <path d="M300 1546 C 380 1546, 470 1556, 560 1540 S 590 1516 588 1512" stroke="#141414" strokeWidth={4} />
          <path d="M300 1553 C 400 1556, 500 1552, 618 1548 S 622 1524 620 1514" stroke="#e6e3dc" strokeWidth={4} />
          <path d="M840 1552 C 790 1556, 720 1556, 690 1546 S 678 1522 680 1514" stroke="#141414" strokeWidth={4} />
          <path d="M652 1508 C 640 1470, 600 1450, 560 1452 S 470 1500 440 1548" stroke="#8d2f2a" strokeWidth={3.4} />
          <path d="M654 1492 C 690 1440, 640 1410, 600 1420" stroke="#e6e3dc" strokeWidth={3} />
        </g>
        <g transform={`rotate(-2.5 ${PLUGS.x} ${PLUGS.y})`}>
          <rect x={560} y={1500} width={146} height={56} rx={8} fill="#000" opacity={0.35} transform="translate(5 4)" />
          <rect x={560} y={1500} width={146} height={56} rx={8} fill="#efede6" />
          <rect x={560} y={1500} width={146} height={56} rx={8} fill="none" stroke="#9d998e" strokeWidth={1.2} />
          <rect x={560} y={1546} width={146} height={10} rx={5} fill="#000" opacity={0.14} />
          <rect x={566} y={1518} width={12} height={22} rx={3} fill="#c9302c" />
          <rect x={568} y={1520} width={8} height={7} rx={2} fill="#ff8a7a" opacity={0.9} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={584 + i * 30} y={1508} width={26} height={40} rx={4} fill="#e2dfd6" stroke="#b9b4a8" strokeWidth={1} />
          ))}
          {/* plug tops, seen end-on */}
          <rect x={586} y={1512} width={22} height={30} rx={6} fill="#17181b" />
          <rect x={589} y={1514} width={16} height={4} rx={2} fill="#fff" opacity={0.22} />
          <rect x={616} y={1512} width={22} height={30} rx={6} fill="#ebe8e1" stroke="#a9a498" strokeWidth={1} />
          {/* the multi-plug adapter, two more on it */}
          <rect x={641} y={1503} width={34} height={46} rx={6} fill="#f6f4ee" stroke="#a9a498" strokeWidth={1} />
          <rect x={644} y={1506} width={13} height={18} rx={3} fill="#17181b" />
          <rect x={659} y={1506} width={13} height={18} rx={3} fill="#8d2f2a" />
          <rect x={646} y={1528} width={24} height={16} rx={3} fill="#17181b" />
          <rect x={678} y={1512} width={22} height={30} rx={6} fill="#17181b" />
          <rect x={681} y={1514} width={16} height={4} rx={2} fill="#fff" opacity={0.22} />
          {/* years of it: a yellowed edge, a film of dust along the top */}
          <rect x={560} y={1500} width={146} height={7} rx={3.5} fill="#b9a36a" opacity={0.35} />
          <rect x={564} y={1498} width={138} height={4} rx={2} fill="#9a9a9e" opacity={0.6} filter="url(#lvSoftS)" />
          {/* what the load has done to it */}
          <ellipse cx={658} cy={1524} rx={30} ry={24} fill="#2a1206" opacity={Math.min(1, boardHeat * 1.3) * 0.7} />
        </g>
        {/* a joint somebody taped, a web in the corner */}
        <rect x={520} y={1446} width={30} height={11} rx={4} fill="#101011" transform="rotate(-6 535 1451)" />
        <g stroke="#c9ccd1" strokeWidth={0.8} fill="none" opacity={0.4}>
          <path d="M764 1492 L700 1556 M764 1492 L740 1558 M764 1492 L720 1508" />
          <path d="M750 1506 Q 738 1516 736 1528 M738 1518 Q 722 1530 718 1544 M748 1522 Q 742 1538 744 1548" />
        </g>
        {/* dust, and a ball that rolled here long ago */}
        {Array.from({ length: 9 }).map((_, i) => (
          <ellipse key={i} cx={330 + rand(i * 3.1) * 420} cy={1552 + rand(i * 5.7) * 5} rx={8 + rand(i * 7.3) * 14} ry={3 + rand(i * 2.9) * 3} fill="#9a9a9e" opacity={0.3} filter="url(#lvSoftS)" />
        ))}
        <circle cx={474} cy={1544} r={15} fill="#b9c23a" />
        <path d="M462 1536 q12 8 6 22" stroke="#eef0d0" strokeWidth={2} fill="none" opacity={0.7} />
        <g style={{ mixBlendMode: "screen" }}>
          <circle cx={572} cy={1528} r={16} fill="url(#lvRed)" opacity={0.7} />
          {g > 0 && <ellipse cx={656} cy={1522} rx={50 + 120 * g} ry={36 + 80 * g} fill="url(#lvHot)" opacity={Math.min(1, g * 1.15)} />}
          {g > 0 && <ellipse cx={656} cy={1522} rx={9 + 7 * g} ry={6 + 5 * g} fill={REAL.fireCore} opacity={0.7 * g} filter="url(#lvSoftS)" />}
        </g>
      </g>

      {/* the sofa */}
      <g opacity={1 - 0.86 * xray}>
        <ellipse cx={540} cy={1562} rx={280} ry={9} fill="#000" opacity={0.65} filter="url(#lvSoftS)" />
        {[304, 530, 756].map((x) => (
          <polygon key={x} points={`${x},1544 ${x + 20},1544 ${x + 16},1560 ${x + 4},1560`} fill="#2f1f14" />
        ))}
        <rect x={340} y={1330} width={400} height={130} rx={26} fill="#243a40" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={353 + i * 125} y={1334} width={124} height={114} rx={24} fill="url(#lvSofaBack)" />
            <path d={`M${371 + i * 125} 1337 H${459 + i * 125}`} stroke="#a9c6cd" strokeWidth={2} opacity={0.5} strokeLinecap="round" />
            <path d={`M${376 + i * 125} 1390 q40 12 78 0`} stroke="#1d3035" strokeWidth={2} fill="none" opacity={0.5} />
          </g>
        ))}
        <rect x={300} y={1484} width={480} height={60} rx={8} fill="#22363c" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={353 + i * 125} y={1438} width={124} height={58} rx={14} fill="url(#lvSofaSeat)" />
            <path d={`M${365 + i * 125} 1441 H${465 + i * 125}`} stroke="#b9d3d9" strokeWidth={2} opacity={0.5} strokeLinecap="round" />
          </g>
        ))}
        <rect x={300} y={1496} width={480} height={3} fill="#000" opacity={0.3} />
        <rect x={290} y={1388} width={64} height={156} rx={22} fill="url(#lvSofaArm)" />
        <rect x={726} y={1388} width={64} height={156} rx={22} fill="url(#lvSofaArm)" />
        <path d="M306 1391 H338 M742 1391 H774" stroke="#a9c6cd" strokeWidth={2} opacity={0.5} strokeLinecap="round" />
        {/* two cushions */}
        <rect x={368} y={1368} width={78} height={78} rx={14} fill="#b0573a" transform="rotate(-8 407 1407)" />
        <path d="M380 1384 q28 12 56 -4" stroke="#7d3a25" strokeWidth={2} fill="none" opacity={0.6} transform="rotate(-8 407 1407)" />
        <rect x={634} y={1372} width={74} height={74} rx={14} fill="#d8d0bd" transform="rotate(7 671 1409)" />
        <path d="M646 1392 q26 10 50 -2" stroke="#9d9582" strokeWidth={2} fill="none" opacity={0.6} transform="rotate(7 671 1409)" />
      </g>

      {/* smoke alarm on the ceiling */}
      <g transform={`translate(${alarm > 0 ? Math.sin(t * 1.9) * 1.2 * alarm : 0} 0)`}>
        <ellipse cx={ALARM.x} cy={CEIL + 3} rx={40} ry={6} fill="#c9ccd1" />
        <path d={`M${ALARM.x - 34} ${CEIL + 4} Q ${ALARM.x - 30} ${CEIL + 20} ${ALARM.x} ${CEIL + 21} Q ${ALARM.x + 30} ${CEIL + 20} ${ALARM.x + 34} ${CEIL + 4} Z`} fill="#eef0f2" />
        <path d={`M${ALARM.x - 22} ${CEIL + 12} H${ALARM.x + 22} M${ALARM.x - 16} ${CEIL + 16} H${ALARM.x + 16}`} stroke="#9aa0a8" strokeWidth={1.6} />
        <circle cx={ALARM.x + 24} cy={CEIL + 10} r={2.6} fill="#ff3b2b" opacity={alarm > 0 ? ring : 0.25 + 0.75 * slow} />
      </g>

      {/* night: the room is dark, and each thing left on keeps a little of it away */}
      <rect x={X0} y={CEIL - 560} width={WIDE} height={2000} fill="url(#lvNightV)" mask={`url(#lvLift${uid})`} />
      {dark > 0 && <rect x={X0} y={CEIL - 560} width={WIDE} height={2000} fill="#020306" opacity={dark} />}

      {/* light: LEDs, the street light soaking through the shut curtains, warmth */}
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={540} cy={1200} rx={250} ry={300} fill="url(#lvBlue)" opacity={0.1} />
        <ellipse cx={-512} cy={1303} rx={110} ry={86} fill="url(#lvBlue)" opacity={0.34 + 0.3 * (lit.fridge ?? 0)} />
        <ellipse cx={-512} cy={1600} rx={70} ry={30} fill="url(#lvBlue)" opacity={0.14 + 0.14 * (lit.fridge ?? 0)} />
        <ellipse cx={-500} cy={1106} rx={56} ry={38} fill="url(#lvRed)" opacity={0.4 + 0.2 * (lit.fridge ?? 0)} />
        <ellipse cx={-20} cy={1406} rx={120} ry={66} fill="url(#lvGreen)" opacity={(0.22 + 0.3 * (lit.router ?? 0)) * (0.8 + 0.2 * blink(0.9, 3))} />
        <circle cx={-172} cy={1410} r={16} fill="url(#lvGreen)" opacity={0.5} />
        <circle cx={-22} cy={1260} r={15} fill="url(#lvRed)" opacity={0.6} />
        <ellipse cx={156} cy={1338} rx={96} ry={66} fill="url(#lvGreen)" opacity={0.28 + 0.3 * (lit.inv ?? 0)} />
        <ellipse cx={170} cy={1600} rx={60} ry={26} fill="url(#lvGreen)" opacity={0.1 + 0.12 * (lit.inv ?? 0)} />
        <circle cx={-362} cy={1240} r={12} fill="url(#lvRed)" opacity={0.5} />
        <circle cx={188} cy={1226} r={12} fill="url(#lvRed)" opacity={0.5} />
        <circle cx={ALARM.x + 24} cy={CEIL + 10} r={alarm > 0 ? 34 : 14} fill="url(#lvRed)" opacity={alarm > 0 ? ring : 0.5 * slow} />
        {/* the board's warmth, out under the sofa and over its back */}
        {g > 0 && (
          <>
            <ellipse cx={650} cy={1556} rx={130 + 130 * g} ry={8 + 7 * g} fill="#ff8a3a" opacity={0.75 * g} filter="url(#lvSoftS)" />
            <ellipse cx={650} cy={1592} rx={150 + 150 * g} ry={30 + 16 * g} fill="url(#lvHot)" opacity={0.42 * g} />
            <g clipPath="url(#lvOverBack)">
              <ellipse cx={GLOW.x} cy={SOFA.top + 26} rx={130 + 90 * g} ry={90 + 70 * g} fill="url(#lvHot)" opacity={0.78 * g} />
            </g>
          </>
        )}
        {/* the unit's emergency light on the room */}
        {act > 0 && <ellipse cx={UNIT.x} cy={CEIL + 60} rx={520} ry={420} fill="url(#lvWhite)" opacity={act * (0.2 + 0.04 * Math.sin(t * 0.4))} />}
      </g>
      {/* smoke: up from behind the sofa's back, gathering under the ceiling */}
      {smoke > 0 && (
        <>
          <g clipPath="url(#lvOverBack)">
            <Smoke id={`lvSmoke${uid}`} t={t} amount={smoke * 1.5} emit={[{ x: 640, y: 1400, w: 150 }]} rise={520} size={40} tone="#a09c98" />
          </g>
          <ellipse cx={600} cy={CEIL + 44} rx={600} ry={46} fill="#9a9794" opacity={0.42 * smoke} filter="url(#lvSoft)" />
        </>
      )}

      {/* the Protector on the ceiling */}
      {protector > 0 && (
        <g opacity={protector}>
          <ellipse cx={UNIT.x} cy={CEIL - 4} rx={230} ry={52} fill="#c3cede" opacity={0.2} filter="url(#lvSoft)" />
          <g transform={`translate(${UNIT.x} ${CEIL + 2}) scale(${UNIT.s}) translate(-540 -612)`}>
            <ProtectorUnit awake={awake} alarm={act} t={t} />
          </g>
          {/* the nozzles catch the light */}
          {act > 0 &&
            [-44, 44].map((dx, i) => {
              const tw = 0.5 + 0.5 * Math.sin(t * 0.3 + i * 2.1);
              return (
                <g key={dx} transform={`translate(${UNIT.x + dx} ${CEIL + 17})`} opacity={act * (0.5 + 0.5 * tw)} style={{ mixBlendMode: "screen" }}>
                  <path d="M-9 0 H9 M0 -9 V9" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" />
                  <circle r={3} fill="#fff" />
                </g>
              );
            })}
        </g>
      )}
      {sense > 0 &&
        [0, 1, 2, 3].map((i) => {
          const ph = (((t * 0.016 + i / 4) % 1) + 1) % 1;
          const r = 40 + ph * 640;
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
      {alarm > 0 &&
        [0, 1, 2].map((i) => {
          const ph = (((t * 0.06 + i / 3) % 1) + 1) % 1;
          const r = 56 + ph * 80;
          return (
            <g key={i} opacity={alarm * (1 - ph) * 0.85} stroke="#fafafa" strokeWidth={2.6} fill="none" strokeLinecap="round">
              <path d={`M${ALARM.x - r} ${CEIL - 6} A 34 34 0 0 0 ${ALARM.x - r} ${CEIL + 36}`} />
              <path d={`M${ALARM.x + r} ${CEIL - 6} A 34 34 0 0 1 ${ALARM.x + r} ${CEIL + 36}`} />
            </g>
          );
        })}
      {/* what the x-ray is looking through */}
      {xray > 0 && <path d={SOFA_PATH} fill="none" stroke={C.gold} strokeWidth={2.4} strokeDasharray="12 9" opacity={xray * 0.9} />}
    </g>
  );
};
