import React from "react";
import { C, REAL, noise1, rand } from "../fk/theme";
import { Flame, Mist, Smoke } from "../shop/fx";
import { ProtectorUnit } from "../shop/Interior";

/**
 * An Indian restaurant kitchen during service, seen square-on (about 2.6 px = 1 cm).
 * LEFT, under a stainless exhaust hood with baffle filters and three lamps: a tandoor (clay oven in a steel
 * drum, seekh rods standing in the mouth), a twin-tank counter fryer, and a two-burner range with a kadhai
 * and a frying pan; a yellow gas line with red lever valves runs along the white-tiled wall, and the KOT
 * ticket rail hangs on the hood's lip.
 * RIGHT: a prep counter over a two-door under-counter fridge, a microwave and a mixer-grinder, a shelf of
 * steel dabbas, and - low on the wall behind them, where nobody looks - a loaded power strip (`HOT`).
 * The Protector sits on the ceiling over that corner (drawn like the site render).
 *
 * Props: `lights` (0 closed and dark .. 1 service), `gas` (burners), `fryer`, `tandoor`, `flare` (a tadka
 * flare-up off the kadhai), `steam`, `tickets` (how many slips hang on the rail), `pan` (the frying pan
 * overheating: smoke), `aside` (pan moved off the burner onto the counter), `hot` / `flame` / `smoke`
 * at the power strip, `protector`, `awake`, `sense`, `alarm`, `mist`, `outline` (gold dashed mount
 * outline where a unit would go).
 */
export const CEIL = 880;
export const TOP = 1300;
export const FLOOR = 1520;
export const TANDOOR = { x: 140, y: 1232 };
export const FRYER = { x: 312, y: 1250 };
export const KADHAI = { x: 470, y: 1268 };
export const PAN = { x: 580, y: 1276 };
export const RAIL = { x0: 256, x1: 600, y: 1040 };
export const HOT = { x: 1002, y: 1246 };
export const UNIT = { x: 900, y: CEIL, s: 0.62 };
export const AC = { x: 752, y: 972 };
export const HOOD = { x: 350, y: 962 };
export const FRIDGE = { x: 860, y: 1396 };
export const LAMPS = { x: 350, y: 1046 };
const NOZ = [UNIT.x - 88 * UNIT.s, UNIT.x + 88 * UNIT.s];

export type KitchenProps = {
  t: number;
  lights?: number;
  gas?: number;
  fryer?: number;
  tandoor?: number;
  flare?: number;
  steam?: number;
  tickets?: number;
  pan?: number;
  aside?: number;
  hot?: number;
  flame?: number;
  smoke?: number;
  protector?: number;
  awake?: number;
  sense?: number;
  alarm?: number;
  mist?: number;
  outline?: number;
  /** 0 = the key light is on the cook line, 1 = on the corner by the power strip */
  corner?: number;
  /** the split AC on the wall: 0 hidden, 1 running */
  ac?: number;
};

const Burner: React.FC<{ x: number; on: number; t: number; k: number }> = ({ x, on, t, k }) => {
  if (on <= 0) return null;
  const out: React.ReactNode[] = [];
  for (let i = -4; i <= 4; i++) {
    const h = (15 + 6 * noise1(t * 0.5 + i * 2.1, k + i)) * on;
    const px = x + i * 8.5;
    out.push(<path key={i} d={`M${px - 4} 1290 Q ${px} ${1290 - h * 1.5} ${px + 4} 1290 Z`} fill="#4aa8ff" opacity={0.9} />);
    out.push(<path key={`c${i}`} d={`M${px - 2} 1290 Q ${px} ${1290 - h * 0.7} ${px + 2} 1290 Z`} fill="#d8f0ff" opacity={0.9} />);
  }
  return <g>{out}</g>;
};

export const Kitchen: React.FC<KitchenProps> = ({
  t,
  lights = 1,
  gas = 1,
  fryer = 1,
  tandoor = 1,
  flare = 0,
  steam = 0.4,
  tickets = 0,
  pan = 0,
  aside = 0,
  hot = 0,
  flame = 0,
  smoke = 0,
  protector = 0,
  awake = 1,
  sense = 0,
  alarm = 0,
  mist = 0,
  outline = 0,
  corner = 0,
  ac = 0,
}) => {
  const L = lights;
  const st = alarm * (Math.sin(t * 0.5) > 0 ? 1 : 0.25);
  const stColor = Math.sin(t * 0.25) > 0 ? REAL.lampRed : REAL.beacon;
  const fh = flame * (46 + 10 * noise1(t * 0.3, 2));
  const fire = Math.max(hot * 0.5, flame) * (0.82 + 0.18 * noise1(t * 0.7, 6));
  const tg = tandoor * (0.85 + 0.15 * noise1(t * 0.2, 3));
  // the pan: on the burner, or lifted across to the counter
  const px = PAN.x + aside * 128;
  const py = PAN.y - Math.sin(aside * Math.PI) * 46 + aside * 10;
  const nT = Math.max(0, tickets);
  return (
    <g>
      <defs>
        <linearGradient id="kcSS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9ced4" />
          <stop offset="0.5" stopColor="#8e959d" />
          <stop offset="1" stopColor="#5a6068" />
        </linearGradient>
        <linearGradient id="kcSSH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7f868e" />
          <stop offset="0.3" stopColor="#c4c9cf" />
          <stop offset="0.6" stopColor="#8a9199" />
          <stop offset="1" stopColor="#6a7078" />
        </linearGradient>
        <linearGradient id="kcHood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6d747c" />
          <stop offset="1" stopColor="#b3b9c0" />
        </linearGradient>
        <linearGradient id="kcWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9bcb8" />
          <stop offset="1" stopColor="#8f9390" />
        </linearGradient>
        <pattern id="kcTile" width="96" height="48" patternUnits="userSpaceOnUse">
          <rect width="96" height="48" fill="none" />
          <path d="M0 0 H96 M0 24 H96 M0 0 V24 M48 24 V48" stroke="#7f8481" strokeWidth="1.6" />
          <path d="M2 2 H94 M2 26 H94" stroke="#ffffff" strokeWidth="1" opacity="0.35" />
        </pattern>
        <pattern id="kcFloorP" width="120" height="60" patternUnits="userSpaceOnUse">
          <rect width="120" height="60" fill="#5a2f24" />
          <path d="M0 0 H120 M0 0 V60 M60 0 V60" stroke="#2a1510" strokeWidth="2.4" />
        </pattern>
        <linearGradient id="kcFloorG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.25" />
          <stop offset="1" stopColor="#000" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="kcCeil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1d21" />
          <stop offset="1" stopColor="#4b5058" />
        </linearGradient>
        <radialGradient id="kcTand">
          <stop offset="0" stopColor={REAL.fireCore} stopOpacity="0.95" />
          <stop offset="0.35" stopColor={REAL.fireYellow} stopOpacity="0.7" />
          <stop offset="1" stopColor={REAL.fireOrange} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kcHot">
          <stop offset="0" stopColor={REAL.fireCore} stopOpacity="0.95" />
          <stop offset="0.3" stopColor={REAL.fireYellow} stopOpacity="0.7" />
          <stop offset="0.65" stopColor={REAL.fireOrange} stopOpacity="0.35" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kcLamp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9c4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe9c4" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="kcStrobe">
          <stop offset="0" stopColor={stColor} stopOpacity="0.8" />
          <stop offset="1" stopColor={stColor} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kcBlue">
          <stop offset="0" stopColor="#7fc4ff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#7fc4ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="kcNight" gradientUnits="userSpaceOnUse" cx={400 + corner * 500} cy={1170} r={980}>
          <stop offset="0" stopColor="#03050a" stopOpacity={0.16 + (1 - L) * 0.5} />
          <stop offset="0.4" stopColor="#03050a" stopOpacity={0.54 + (1 - L) * 0.3} />
          <stop offset="1" stopColor="#03050a" stopOpacity={0.93 + (1 - L) * 0.04} />
        </radialGradient>
        <filter id="kcSoft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id="kcSoftS" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {/* ceiling, tiled wall, floor */}
      <rect x={-500} y={CEIL - 400} width={2080} height={400} fill="url(#kcCeil)" />
      <rect x={-500} y={CEIL} width={2080} height={FLOOR - CEIL} fill="url(#kcWall)" />
      <rect x={-500} y={CEIL} width={2080} height={FLOOR - CEIL} fill="url(#kcTile)" />
      <rect x={-500} y={CEIL} width={2080} height={6} fill="#6a6f6c" />
      <rect x={-500} y={FLOOR} width={2080} height={500} fill="url(#kcFloorP)" />
      <rect x={-500} y={FLOOR} width={2080} height={500} fill="url(#kcFloorG)" />
      <rect x={-500} y={FLOOR - 14} width={2080} height={14} fill="#3c3f42" />

      {/* gas line with lever valves */}
      <rect x={-100} y={1178} width={560} height={11} rx={5} fill="#E2B21C" />
      <rect x={-100} y={1178} width={560} height={3} rx={1.5} fill="#fff3b0" opacity={0.6} />
      {[196, 438].map((x, i) => (
        <g key={i}>
          <rect x={x - 5} y={1184} width={10} height={i ? 110 : 46} fill="#C99A12" />
          <rect x={x - 11} y={1198} width={22} height={18} rx={3} fill="#8d949a" />
          <g transform={`rotate(${90 - 90 * Math.min(1, gas * 1.4)} ${x} 1207)`}>
            <rect x={x - 4} y={1180} width={8} height={30} rx={3} fill={REAL.lampRed} />
          </g>
        </g>
      ))}
      {/* ladles on a rail */}
      <rect x={84} y={1100} width={130} height={5} rx={2} fill="#9aa0a7" />
      {[100, 140, 180].map((x, i) => (
        <g key={i} stroke="#b9bfc6" strokeWidth={4} fill="none" strokeLinecap="round">
          <path d={`M${x} 1104 V${1150 + i * 8}`} />
          <ellipse cx={x} cy={1160 + i * 8} rx={11} ry={8} fill="#8e959d" stroke="#c9ced4" strokeWidth={2} />
        </g>
      ))}

      {/* exhaust hood */}
      <rect x={300} y={CEIL} width={100} height={30} fill="#7b828a" />
      <polygon points="50,1010 650,1010 606,906 94,906" fill="url(#kcHood)" />
      <polygon points="50,1010 650,1010 606,906 94,906" fill="none" stroke="#d6dbe0" strokeWidth={1.6} opacity={0.6} />
      <path d="M200 906 L176 1010 M350 906 V1010 M500 906 L524 1010" stroke="#5d646c" strokeWidth={2} />
      <rect x={50} y={1010} width={600} height={28} fill="#4f555c" />
      {Array.from({ length: 28 }).map((_, i) => (
        <rect key={i} x={62 + i * 21} y={1014} width={11} height={20} rx={2} fill="#23272c" />
      ))}
      <rect x={50} y={1036} width={600} height={5} fill="#c4c9cf" />
      {[170, 350, 530].map((x) => (
        <g key={x}>
          <rect x={x - 26} y={1040} width={52} height={8} rx={3} fill="#ffe9c4" opacity={0.25 + 0.75 * L} />
        </g>
      ))}

      {/* hot line: steel counter and cabinets */}
      <rect x={222} y={TOP} width={428} height={FLOOR - TOP - 14} fill="url(#kcSS)" />
      <rect x={222} y={TOP - 8} width={428} height={12} rx={3} fill="url(#kcSSH)" />
      <rect x={236} y={1324} width={150} height={166} rx={4} fill="none" stroke="#4a5058" strokeWidth={2.4} />
      <rect x={370} y={1380} width={7} height={50} rx={3} fill="#d6dbe0" />
      {/* range front: knobs and oven */}
      <rect x={408} y={1312} width={236} height={40} fill="#3a3f46" />
      {[436, 496, 556, 616].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={1332} r={12} fill="#16181b" stroke="#8d949a" strokeWidth={1.6} />
          <rect x={x - 1.5} y={1322} width={3} height={10} fill="#e9ecef" transform={`rotate(${i < 2 ? 40 + 60 * gas : 20} ${x} 1332)`} />
        </g>
      ))}
      <rect x={420} y={1368} width={214} height={126} rx={6} fill="#30353b" stroke="#6a7078" strokeWidth={2} />
      <rect x={440} y={1392} width={174} height={66} rx={5} fill="#0f1114" />
      <rect x={436} y={1374} width={182} height={8} rx={4} fill="#c9ced4" />
      {/* grates */}
      <rect x={412} y={1290} width={228} height={8} fill="#141618" />
      {[430, 470, 510, 540, 580, 620].map((x) => (
        <rect key={x} x={x - 3} y={1284} width={6} height={8} fill="#1b1d20" />
      ))}
      <Burner x={KADHAI.x} on={gas} t={t} k={1} />
      <Burner x={PAN.x} on={gas * (1 - aside * 0.4)} t={t} k={5} />

      {/* tandoor */}
      <rect x={66} y={1240} width={148} height={FLOOR - 1240 - 14} fill="url(#kcSSH)" />
      <rect x={66} y={1240} width={148} height={FLOOR - 1240 - 14} fill="none" stroke="#4a5058" strokeWidth={2} />
      {[1262, 1400, 1486].map((y) => (
        <g key={y}>
          <line x1={66} y1={y} x2={214} y2={y} stroke="#565c64" strokeWidth={2} />
          {[78, 108, 140, 172, 202].map((x) => (
            <circle key={x} cx={x} cy={y} r={2.2} fill="#d6dbe0" />
          ))}
        </g>
      ))}
      <ellipse cx={TANDOOR.x} cy={1238} rx={76} ry={12} fill="#9aa0a7" />
      <ellipse cx={TANDOOR.x} cy={1236} rx={50} ry={8} fill="#1a0d06" />
      <ellipse cx={TANDOOR.x} cy={1237} rx={44} ry={6} fill={REAL.fireOrange} opacity={0.35 + 0.65 * tg} />
      <ellipse cx={TANDOOR.x} cy={1237} rx={26} ry={3.4} fill={REAL.fireCore} opacity={tg} />
      {[-22, 0, 22].map((dx, i) => (
        <g key={dx} stroke="#c9ced4" strokeWidth={2.6} strokeLinecap="round" opacity={0.3 + 0.7 * tandoor}>
          <line x1={TANDOOR.x + dx * 0.5} y1={1236} x2={TANDOOR.x + dx * 2.2} y2={1118 - i * 6} />
          <circle cx={TANDOOR.x + dx * 2.2} cy={1112 - i * 6} r={6} fill="none" />
        </g>
      ))}
      <circle cx={104} cy={1330} r={15} fill="#16181b" stroke="#c9ced4" strokeWidth={2} />
      <line x1={104} y1={1330} x2={104 + 10 * Math.cos(-2.4 + 1.9 * tandoor)} y2={1330 + 10 * Math.sin(-2.4 + 1.9 * tandoor)} stroke={REAL.lampRed} strokeWidth={2.4} />
      <circle cx={176} cy={1330} r={11} fill="#16181b" stroke="#8d949a" strokeWidth={1.6} />

      {/* twin-tank fryer */}
      <rect x={236} y={1224} width={152} height={72} rx={5} fill="url(#kcSSH)" />
      <rect x={236} y={1224} width={152} height={72} rx={5} fill="none" stroke="#4a5058" strokeWidth={2} />
      {[274, 350].map((x, i) => (
        <g key={x}>
          <ellipse cx={x} cy={1228} rx={31} ry={5.5} fill="#3a2a10" />
          <ellipse cx={x} cy={1228} rx={28} ry={4} fill="#D9A21E" opacity={0.75 + 0.25 * fryer} />
          {fryer > 0.3 &&
            [0, 1, 2, 3].map((b) => {
              const ph = (t * 0.07 + rand(b * 3 + i) * 3) % 1;
              return <circle key={b} cx={x - 20 + rand(b * 7 + i + Math.floor(t * 0.07 + rand(b * 3 + i) * 3)) * 40} cy={1228} r={1.4 + ph * 2.2} fill="#fff3c4" opacity={(1 - ph) * fryer} />;
            })}
          <path d={`M${x - 14} 1226 V1188 q0 -8 8 -8 h30`} stroke="#16181b" strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={x - 8} cy={1264} r={10} fill="#16181b" stroke="#8d949a" strokeWidth={1.6} />
          <circle cx={x + 18} cy={1264} r={4} fill={REAL.lampRed} opacity={0.25 + 0.75 * fryer} />
          <circle cx={x + 18} cy={1264} r={10} fill={REAL.lampRed} opacity={0.3 * fryer} />
        </g>
      ))}

      {/* kadhai */}
      <path d={`M${KADHAI.x - 50} 1262 Q ${KADHAI.x} 1312 ${KADHAI.x + 50} 1262 Z`} fill="#17191c" />
      <path d={`M${KADHAI.x - 50} 1262 H${KADHAI.x + 50}`} stroke="#6a7078" strokeWidth={3} />
      <ellipse cx={KADHAI.x} cy={1262} rx={44} ry={5} fill="#b5521c" />
      <path d={`M${KADHAI.x - 50} 1262 q-14 -6 -14 6 M${KADHAI.x + 50} 1262 q14 -6 14 6`} stroke="#3a3f46" strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* frying pan */}
      <g transform={`translate(${px - PAN.x} ${py - PAN.y})`}>
        <path d={`M${PAN.x - 42} 1268 L${PAN.x - 34} 1288 H${PAN.x + 34} L${PAN.x + 42} 1268 Z`} fill="#1b1d20" />
        <path d={`M${PAN.x - 42} 1268 H${PAN.x + 42}`} stroke="#6a7078" strokeWidth={3} />
        <rect x={PAN.x + 40} y={1266} width={64} height={7} rx={3.5} fill="#16181b" />
        <ellipse cx={PAN.x} cy={1270} rx={34} ry={3.6} fill={pan > 0.3 ? "#2a1206" : "#8a4a1c"} />
        <path d={`M${PAN.x - 34} 1288 H${PAN.x + 34}`} stroke={REAL.fireOrange} strokeWidth={4} opacity={pan * 0.8} filter="url(#kcSoftS)" />
      </g>

      {/* prep side: counter over the under-counter fridge */}
      <rect x={660} y={TOP} width={420} height={FLOOR - TOP - 14} fill="url(#kcSS)" />
      <rect x={656} y={TOP - 8} width={430} height={12} rx={3} fill="url(#kcSSH)" />
      {[672, 866].map((x) => (
        <g key={x}>
          <rect x={x} y={1322} width={186} height={140} rx={5} fill="none" stroke="#4a5058" strokeWidth={2.4} />
          <rect x={x + 164} y={1352} width={8} height={70} rx={4} fill="#d6dbe0" />
        </g>
      ))}
      <rect x={672} y={1470} width={380} height={26} fill="#2b2f35" />
      {Array.from({ length: 22 }).map((_, i) => (
        <rect key={i} x={682 + i * 17} y={1475} width={9} height={16} rx={2} fill="#101214" />
      ))}
      <rect x={956} y={1330} width={66} height={24} rx={4} fill="#0b1118" />
      <text x={989} y={1348} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={17} fill="#7fd0ff">
        3°C
      </text>
      <circle cx={946} cy={1342} r={3} fill="#3BEA6A" />
      {/* shelf of steel dabbas */}
      <rect x={690} y={1126} width={360} height={7} rx={2} fill="#9aa0a7" />
      <path d="M720 1133 l-14 26 M1020 1133 l14 26" stroke="#7b828a" strokeWidth={4} />
      {[712, 774, 836].map((x, i) => (
        <g key={x}>
          <rect x={x} y={1126 - 62 + i * 8} width={50} height={62 - i * 8} rx={5} fill="url(#kcSSH)" />
          <rect x={x - 2} y={1126 - 68 + i * 8} width={54} height={9} rx={3} fill="#d6dbe0" />
        </g>
      ))}
      {/* split AC on the wall */}
      {ac > 0 && (
        <g opacity={Math.min(1, ac * 2)}>
          <rect x={AC.x - 80} y={AC.y - 28} width={160} height={54} rx={12} fill="#dfe2de" />
          <rect x={AC.x - 80} y={AC.y - 28} width={160} height={13} rx={6} fill="#f6f7f5" />
          <rect x={AC.x - 68} y={AC.y + 10} width={136} height={8} rx={4} fill="#8a908d" />
          <circle cx={AC.x + 64} cy={AC.y - 4} r={3} fill="#3BEA6A" />
          {[0, 1, 2].map((i) => {
            const ph = ((t * 0.03 + i / 3) % 1 + 1) % 1;
            return <path key={i} d={`M${AC.x - 50 + i * 50} ${AC.y + 30 + ph * 46} q10 8 0 16 q-10 8 0 16`} stroke="#cfe6ff" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={(1 - ph) * 0.5 * ac} />;
          })}
        </g>
      )}
      {/* the power strip low on the wall, loaded */}
      <rect x={908} y={1236} width={140} height={22} rx={5} fill="#ecece6" />
      <rect x={908} y={1236} width={140} height={5} rx={2.5} fill="#fff" />
      {[928, 962, 996, 1030].map((x, i) => (
        <g key={x}>
          <rect x={x - 11} y={1222 - (i === 2 ? 16 : 0)} width={22} height={22 + (i === 2 ? 16 : 0)} rx={4} fill={i === 2 ? "#e8e6df" : "#191b1e"} />
          {i === 2 && <rect x={x - 15} y={1196} width={30} height={16} rx={4} fill="#191b1e" />}
        </g>
      ))}
      <circle cx={916} cy={1247} r={3} fill={REAL.lampRed} />
      <path d="M928 1244 C 928 1280, 860 1270, 850 1296 M962 1244 C 962 1276, 944 1280, 944 1296 M1030 1244 C 1034 1282, 1060 1284, 1066 1296 M996 1206 C 1010 1180, 1050 1190, 1070 1160" stroke="#191b1e" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* scorch at the loaded socket */}
      <ellipse cx={HOT.x} cy={HOT.y - 8} rx={30} ry={22} fill="#1a0c04" opacity={Math.min(1, hot * 1.2) * 0.7} />
      {/* microwave */}
      <rect x={770} y={1214} width={134} height={80} rx={6} fill="url(#kcSSH)" />
      <rect x={770} y={1214} width={134} height={80} rx={6} fill="none" stroke="#4a5058" strokeWidth={2} />
      <rect x={780} y={1224} width={86} height={60} rx={4} fill="#0f1114" />
      <rect x={874} y={1226} width={22} height={12} rx={2} fill="#0b1118" />
      <rect x={877} y={1229} width={16} height={6} rx={1} fill="#3BEA6A" opacity={0.7} />
      {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={875 + c * 11} y={1244 + r * 12} width={9} height={9} rx={2} fill="#30353b" />))}
      {/* mixer-grinder */}
      <rect x={924} y={1262} width={54} height={34} rx={6} fill="#c9301f" />
      <rect x={932} y={1210} width={38} height={54} rx={7} fill="#b8bec5" opacity={0.9} />
      <rect x={930} y={1202} width={42} height={11} rx={4} fill="#16181b" />
      <circle cx={951} cy={1280} r={7} fill="#16181b" />

      {/* light and dark */}
      <g style={{ mixBlendMode: "screen" }} opacity={L}>
        {[170, 350, 530].map((x) => (
          <polygon key={x} points={`${x - 26},1046 ${x + 26},1046 ${x + 130},1300 ${x - 130},1300`} fill="url(#kcLamp)" opacity={0.9} />
        ))}
      </g>
      <rect x={-500} y={CEIL - 400} width={2080} height={1600} fill="url(#kcNight)" />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={TANDOOR.x} cy={1200} rx={170} ry={150} fill="url(#kcTand)" opacity={0.75 * tg} />
        {gas > 0 && <ellipse cx={(KADHAI.x + PAN.x) / 2} cy={1290} rx={200} ry={70} fill="url(#kcBlue)" opacity={0.6 * gas} />}
        {flare > 0 && <ellipse cx={KADHAI.x} cy={1200} rx={260} ry={220} fill="url(#kcHot)" opacity={flare * 0.8} />}
        {fire > 0 && <ellipse cx={HOT.x} cy={HOT.y - 20} rx={70 + 220 * fire} ry={60 + 180 * fire} fill="url(#kcHot)" opacity={Math.min(1, fire * 1.1)} />}
        {st > 0 && <ellipse cx={UNIT.x} cy={CEIL + 60} rx={860} ry={720} fill="url(#kcStrobe)" opacity={0.4 * st} />}
      </g>

      {/* steam, the tadka flare, the smoking pan */}
      <Smoke id="kcSteam" t={t} amount={steam * 0.6} emit={[{ x: KADHAI.x, y: 1250, w: 60 }]} rise={230} size={30} tone="#d5d9de" />
      <Smoke id="kcFry" t={t + 40} amount={fryer * steam * 0.35} emit={[{ x: FRYER.x, y: 1220, w: 110 }]} rise={170} size={26} tone="#d5d9de" />
      <Flame id="kcFlare" x={KADHAI.x} y={1264} h={flare * (96 + 22 * noise1(t * 0.4, 8))} t={t} w={0.42} />
      <Smoke id="kcPan" t={t + 90} amount={pan * 0.95} emit={[{ x: px, y: py - 14, w: 50 }]} rise={300} size={34} tone="#6f7175" />

      {/* KOT slips on the rail (in front of the hood lip) */}
      <rect x={RAIL.x0 - 10} y={RAIL.y - 5} width={RAIL.x1 - RAIL.x0 + 20} height={9} rx={3} fill="#d6dbe0" opacity={0.2 + 0.8 * L} />
      {Array.from({ length: 8 }).map((_, i) => {
        const p = Math.max(0, Math.min(1, nT - i));
        if (p <= 0) return null;
        const x = RAIL.x0 + 8 + i * 43;
        const sway = Math.sin(t * 0.09 + i * 1.3) * 2.2;
        return (
          <g key={i} transform={`translate(${x} ${RAIL.y}) rotate(${sway + (1 - p) * -14})`} opacity={Math.min(1, p * 2)}>
            <rect x={-16} y={0} width={32} height={62 * (0.4 + 0.6 * p)} fill="#f4f2ea" />
            <rect x={-16} y={0} width={32} height={8} fill="#dedbd0" />
            {[0, 1, 2, 3].map((r) => (
              <rect key={r} x={-11} y={14 + r * 10} width={r % 2 ? 15 : 22} height={3.4} rx={1.7} fill="#6f6c62" opacity={p} />
            ))}
          </g>
        );
      })}

      {/* the corner */}
      <Smoke id="kcSmoke" t={t} amount={smoke} emit={[{ x: HOT.x, y: HOT.y - 20, w: 40 }]} rise={330} size={34} />
      <Flame id="kcFlame" x={HOT.x - 4} y={HOT.y - 8} h={fh} t={t} />

      {/* where a unit would go */}
      {outline > 0 && (
        <g opacity={outline}>
          <ellipse cx={UNIT.x} cy={CEIL + 4} rx={128} ry={15} fill="rgba(240,178,66,0.08)" stroke={C.gold} strokeWidth={3} strokeDasharray="12 9" strokeDashoffset={-t * 0.5} />
        </g>
      )}
      {/* the Protector on the ceiling */}
      {protector > 0 && (
        <g opacity={protector}>
          <ellipse cx={UNIT.x} cy={CEIL - 4} rx={240} ry={56} fill="#c3cede" opacity={0.2} filter="url(#kcSoft)" />
          <g transform={`translate(${UNIT.x} ${UNIT.y + 2}) scale(${UNIT.s}) translate(-540 -612)`}>
            <ProtectorUnit awake={awake} alarm={alarm} t={t} />
          </g>
        </g>
      )}
      {sense > 0 &&
        [0, 1, 2, 3].map((i) => {
          const ph = ((t * 0.016 + i / 4) % 1 + 1) % 1;
          const r = 50 + ph * 440;
          return <path key={i} d={`M${UNIT.x - r} ${CEIL + 22} A ${r} ${r * 0.92} 0 0 0 ${UNIT.x + r} ${CEIL + 22}`} stroke={C.gold} strokeWidth={2.4} fill="none" opacity={sense * (1 - ph) * 0.75} />;
        })}
      {alarm > 0 &&
        [0, 1, 2].map((i) => {
          const ph = ((t * 0.05 + i / 3) % 1 + 1) % 1;
          const r = 120 + ph * 130;
          return (
            <g key={i} opacity={alarm * (1 - ph) * 0.85} stroke="#fafafa" strokeWidth={3.4} fill="none" strokeLinecap="round">
              <path d={`M${UNIT.x - r} ${CEIL - 6} A 60 60 0 0 0 ${UNIT.x - r} ${CEIL + 60}`} />
              <path d={`M${UNIT.x + r} ${CEIL - 6} A 60 60 0 0 1 ${UNIT.x + r} ${CEIL + 60}`} />
            </g>
          );
        })}
      {NOZ.map((nx, i) => (
        <Mist key={i} id={`kcMist${i}`} x={nx} y={CEIL + 20} floor={TOP - 6} spread={i === 0 ? 120 : 170} t={t + i * 40} amount={mist} />
      ))}
    </g>
  );
};
