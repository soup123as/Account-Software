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
 * RIGHT: a prep counter over an under-counter fridge with a microwave and a mixer-grinder, a shelf of
 * steel dabbas, then the back corner nobody looks at: a stack of packaging cartons and, on the wall
 * beside it, a loaded switchboard (`HOT`). The Protector sits on the ceiling over the cartons (drawn
 * like the site render). Its mist lands on the cartons only (`FIRE`): never on an appliance or the
 * switchboard - the client's rule.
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
export const HOT = { x: 1052, y: 1228 };
/** Where the fire shows: the top of the packaging stack next to the electrical point. */
export const FIRE = { x: 978, y: 1212 };
export const UNIT = { x: 932, y: CEIL, s: 0.5 };
export const AC = { x: 752, y: 972 };
export const HOOD = { x: 350, y: 962 };
export const FRIDGE = { x: 756, y: 1396 };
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
  /** a chef working the range (back view, no face): 0 none, 1 there */
  chef?: number;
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

/** A chef at the range seen from behind (about 172 cm): toque, white jacket, apron ties, one arm on the kadhai. */
const Chef: React.FC<{ t: number; o: number }> = ({ t, o }) => {
  const cx = 584;
  const bob = Math.sin(t * 0.32) * 2.2;
  const toss = Math.sin(t * 0.32) * 5;
  const SKIN = "#b98562";
  return (
    <g opacity={o} transform={`translate(0 ${bob})`}>
      <ellipse cx={cx} cy={1546} rx={100} ry={12} fill="#000" opacity={0.45} />
      {/* legs, shoes */}
      <rect x={cx - 40} y={1340} width={34} height={196} rx={8} fill="#1b1d21" />
      <rect x={cx + 6} y={1340} width={34} height={196} rx={8} fill="#1b1d21" />
      <rect x={cx - 46} y={1528} width={42} height={14} rx={6} fill="#0c0d0f" />
      <rect x={cx + 4} y={1528} width={42} height={14} rx={6} fill="#0c0d0f" />
      {/* the arm on the kadhai handle */}
      <path d={`M${cx - 62} 1178 Q ${cx - 104} 1226 ${cx - 70} ${1262 + toss}`} stroke="#e9ebee" strokeWidth={34} fill="none" strokeLinecap="round" />
      <circle cx={cx - 62} cy={1264 + toss} r={13} fill={SKIN} />
      {/* jacket */}
      <path d={`M${cx - 76} 1178 Q ${cx - 78} 1146 ${cx - 40} 1142 H${cx + 40} Q ${cx + 78} 1146 ${cx + 76} 1178 L${cx + 60} 1352 H${cx - 60} Z`} fill="#e2e5e9" />
      <path d={`M${cx - 76} 1178 Q ${cx - 78} 1146 ${cx - 40} 1142 H${cx + 40} Q ${cx + 78} 1146 ${cx + 76} 1178 L${cx + 60} 1352 H${cx - 60} Z`} fill="url(#kcChefSh)" />
      <path d={`M${cx} 1150 V1348`} stroke="#c9ccd1" strokeWidth={1.6} opacity={0.7} />
      {/* apron ties */}
      <path d={`M${cx - 64} 1296 H${cx + 64}`} stroke="#c9ccd1" strokeWidth={5} />
      <path d={`M${cx} 1296 q-18 10 -22 30 M${cx} 1296 q16 12 18 34 M${cx - 4} 1296 q-14 -12 -26 -4 q10 10 26 4 M${cx + 4} 1296 q14 -12 26 -4 q-10 10 -26 4`} stroke="#d6d9dd" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* the other arm, bent at the side */}
      <path d={`M${cx + 64} 1180 Q ${cx + 98} 1230 ${cx + 76} 1280`} stroke="#e3e5e9" strokeWidth={34} fill="none" strokeLinecap="round" />
      {/* neck, head (back of it), toque */}
      <rect x={cx - 15} y={1122} width={30} height={28} fill={SKIN} />
      <ellipse cx={cx} cy={1098} rx={33} ry={38} fill={SKIN} />
      <path d={`M${cx - 33} 1100 Q ${cx - 34} 1066 ${cx} 1064 Q ${cx + 34} 1066 ${cx + 33} 1100 Q ${cx + 30} 1124 ${cx} 1128 Q ${cx - 30} 1124 ${cx - 33} 1100 Z`} fill="#1f1611" />
      <rect x={cx - 36} y={1052} width={72} height={24} rx={4} fill="#f4f5f7" />
      <path d={`M${cx - 38} 1056 Q ${cx - 58} 1012 ${cx - 26} 996 Q ${cx - 14} 972 ${cx + 6} 986 Q ${cx + 34} 974 ${cx + 40} 1004 Q ${cx + 56} 1026 ${cx + 38} 1056 Z`} fill="#f4f5f7" />
      <path d={`M${cx - 16} 1054 q-4 -30 4 -52 M${cx + 12} 1054 q6 -28 -2 -54`} stroke="#c9ccd1" strokeWidth={2} fill="none" />
    </g>
  );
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
  chef = 0,
}) => {
  const L = lights;
  const st = alarm * (Math.sin(t * 0.5) > 0 ? 1 : 0.25);
  const stColor = Math.sin(t * 0.25) > 0 ? REAL.lampRed : REAL.beacon;
  const fh = flame * (46 + 10 * noise1(t * 0.3, 2));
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
        <linearGradient id="kcChefSh" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffb066" stopOpacity="0.28" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#1c2430" stopOpacity="0.35" />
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
        <radialGradient id="kcLampF">
          <stop offset="0" stopColor="#ffe9c4" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffe9c4" stopOpacity="0" />
        </radialGradient>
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

      {/* brushed-steel highlights and the shadow the hood throws on the wall */}
      <g opacity={0.5}>
        {[262, 300, 706, 744].map((x) => (
          <rect key={x} x={x} y={1318} width={14} height={176} fill="#ffffff" opacity={0.12} />
        ))}
        <rect x={222} y={1304} width={428} height={10} fill="#000" opacity={0.35} />
        <rect x={660} y={1304} width={194} height={10} fill="#000" opacity={0.35} />
      </g>
      <rect x={50} y={1041} width={600} height={34} fill="#000" opacity={0.22} filter="url(#kcSoftS)" />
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
      <rect x={660} y={TOP} width={194} height={FLOOR - TOP - 14} fill="url(#kcSS)" />
      <rect x={656} y={TOP - 8} width={202} height={12} rx={3} fill="url(#kcSSH)" />
      <rect x={672} y={1322} width={170} height={140} rx={5} fill="none" stroke="#4a5058" strokeWidth={2.4} />
      <rect x={822} y={1352} width={8} height={70} rx={4} fill="#d6dbe0" />
      <rect x={672} y={1470} width={170} height={26} fill="#2b2f35" />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={680 + i * 16.4} y={1475} width={9} height={16} rx={2} fill="#101214" />
      ))}
      <rect x={684} y={1330} width={62} height={24} rx={4} fill="#0b1118" />
      <text x={715} y={1348} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={17} fill="#7fd0ff">
        3°C
      </text>
      <circle cx={756} cy={1342} r={3} fill="#3BEA6A" />
      {/* shelf of steel dabbas */}
      <rect x={684} y={1126} width={170} height={7} rx={2} fill="#9aa0a7" />
      <path d="M700 1133 l-12 24 M838 1133 l12 24" stroke="#7b828a" strokeWidth={4} />
      {[694, 746, 798].map((x, i) => (
        <g key={x}>
          <rect x={x} y={1126 - 60 + i * 8} width={44} height={60 - i * 8} rx={5} fill="url(#kcSSH)" />
          <rect x={x - 2} y={1126 - 66 + i * 8} width={48} height={9} rx={3} fill="#d6dbe0" />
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
      {/* microwave */}
      <rect x={668} y={1220} width={106} height={74} rx={6} fill="url(#kcSSH)" />
      <rect x={668} y={1220} width={106} height={74} rx={6} fill="none" stroke="#4a5058" strokeWidth={2} />
      <rect x={676} y={1229} width={66} height={56} rx={4} fill="#0f1114" />
      <rect x={748} y={1231} width={20} height={11} rx={2} fill="#0b1118" />
      <rect x={751} y={1234} width={14} height={5} rx={1} fill="#3BEA6A" opacity={0.7} />
      {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={749 + c * 10} y={1248 + r * 11} width={8} height={8} rx={2} fill="#30353b" />))}
      {/* mixer-grinder */}
      <rect x={786} y={1262} width={52} height={34} rx={6} fill="#c9301f" />
      <rect x={794} y={1210} width={36} height={54} rx={7} fill="#b8bec5" opacity={0.9} />
      <rect x={792} y={1202} width={40} height={11} rx={4} fill="#16181b" />
      <circle cx={812} cy={1280} r={7} fill="#16181b" />

      {/* the cables from the switchboard run along the wall, behind the cartons */}
      <path d="M1032 1226 H1000 Q 992 1226 992 1236 V1262 H850 M1036 1262 Q 1010 1262 1004 1276 H850 M1052 1268 Q 1050 1292 1020 1292 H850 M1068 1268 Q 1070 1304 1040 1306 H850" stroke="#191b1e" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* the back corner: packaging cartons on a low steel rack */}
      <rect x={858} y={1494} width={156} height={10} rx={3} fill="#8d949a" />
      <rect x={866} y={1504} width={8} height={12} fill="#5a6068" />
      <rect x={998} y={1504} width={8} height={12} fill="#5a6068" />
      {[
        { x: 862, y: 1386, w: 72, h: 108, c: "#b08d5e" },
        { x: 936, y: 1386, w: 74, h: 108, c: "#a68355" },
        { x: 866, y: 1280, w: 78, h: 106, c: "#a98658" },
        { x: 946, y: 1280, w: 62, h: 106, c: "#b59263" },
        { x: 872, y: 1180, w: 74, h: 100, c: "#b08d5e" },
        { x: 948, y: 1214, w: 58, h: 66, c: "#a37f52" },
      ].map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={b.c} />
          <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke="#6b5233" strokeWidth={1.6} />
          <rect x={b.x + b.w / 2 - 7} y={b.y} width={14} height={b.h} fill="#d9c7a3" opacity={0.55} />
          <rect x={b.x} y={b.y} width={b.w} height={5} fill="#e3d3b3" opacity={0.5} />
          <path d={`M${b.x + 12} ${b.y + b.h - 16} v-16 l-5 6 m5 -6 l5 6`} stroke="#5a4428" strokeWidth={2} fill="none" />
        </g>
      ))}
      {/* the electrical point: a loaded switchboard on the wall beside the cartons */}
      <rect x={1016} y={1172} width={70} height={112} rx={7} fill="#e6e6e0" />
      <rect x={1016} y={1172} width={70} height={7} rx={3} fill="#fff" />
      <rect x={1016} y={1172} width={70} height={112} rx={7} fill="none" stroke="#9a9a94" strokeWidth={1.4} />
      {[1026, 1044, 1062].map((x, i) => (
        <g key={x}>
          <rect x={x} y={1184} width={14} height={20} rx={3} fill="#f8f8f4" stroke="#b9b9b2" strokeWidth={1} />
          <rect x={x + 4} y={1187} width={6} height={4} rx={1} fill={i < 2 ? REAL.lampRed : "#b9b9b2"} />
        </g>
      ))}
      {/* socket 1: one black plug; socket 2: a multi-plug adapter carrying three */}
      <rect x={1030} y={1212} width={42} height={26} rx={5} fill="#191b1e" />
      <rect x={1024} y={1244} width={54} height={30} rx={5} fill="#f1f0ea" stroke="#b9b9b2" strokeWidth={1} />
      {[1030, 1046, 1062].map((x) => (
        <rect key={x} x={x} y={1250} width={11} height={18} rx={3} fill="#191b1e" />
      ))}
      {/* scorch at the loaded socket */}
      <ellipse cx={HOT.x} cy={HOT.y + 30} rx={30} ry={22} fill="#1a0c04" opacity={Math.min(1, hot * 1.2) * 0.5} />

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
        {hot > 0 && <ellipse cx={HOT.x} cy={HOT.y + 26} rx={36 + 70 * hot} ry={36 + 70 * hot} fill="url(#kcHot)" opacity={Math.min(1, hot) * 0.72 * (0.82 + 0.18 * noise1(t * 0.4, 7))} />}
        {flame > 0 && <ellipse cx={FIRE.x} cy={FIRE.y - 30} rx={90 + 220 * flame} ry={80 + 180 * flame} fill="url(#kcHot)" opacity={Math.min(1, flame * 1.1) * (0.82 + 0.18 * noise1(t * 0.7, 6))} />}
        {st > 0 && <ellipse cx={UNIT.x} cy={CEIL + 60} rx={860} ry={720} fill="url(#kcStrobe)" opacity={0.4 * st} />}
        {/* light pooling on the floor: tandoor, burners, hood lamps */}
        <ellipse cx={TANDOOR.x} cy={FLOOR + 36} rx={150} ry={26} fill="url(#kcTand)" opacity={0.3 * tg} />
        <ellipse cx={(KADHAI.x + PAN.x) / 2} cy={FLOOR + 40} rx={190} ry={26} fill="url(#kcBlue)" opacity={0.3 * gas} />
        <ellipse cx={350} cy={FLOOR + 70} rx={380} ry={44} fill="url(#kcLampF)" opacity={0.45 * L} />
      </g>

      {/* steam, the tadka flare, the smoking pan */}
      <Smoke id="kcSteam" t={t} amount={steam * 0.6} emit={[{ x: KADHAI.x, y: 1250, w: 60 }]} rise={230} size={30} tone="#d5d9de" />
      <Smoke id="kcFry" t={t + 40} amount={fryer * steam * 0.35} emit={[{ x: FRYER.x, y: 1220, w: 110 }]} rise={170} size={26} tone="#d5d9de" />
      <Flame id="kcFlare" x={KADHAI.x} y={1264} h={flare * (96 + 22 * noise1(t * 0.4, 8))} t={t} w={0.42} />
      {/* the chef at the range: back view, no face (in front of the flare; graded with the room light) */}
      {chef > 0 && (
        <g style={{ filter: `brightness(${0.42 + 0.5 * L})` }}>
          <Chef t={t} o={chef} />
        </g>
      )}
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
      <Smoke id="kcSmoke" t={t} amount={smoke} emit={[{ x: FIRE.x, y: FIRE.y - 16, w: 50 }]} rise={300} size={32} />
      <Flame id="kcFlame" x={FIRE.x} y={FIRE.y + 2} h={fh} t={t} />

      {/* where a unit would go */}
      {outline > 0 && (
        <g opacity={outline}>
          <ellipse cx={UNIT.x} cy={CEIL + 4} rx={104} ry={13} fill="rgba(240,178,66,0.08)" stroke={C.gold} strokeWidth={3} strokeDasharray="12 9" strokeDashoffset={-t * 0.5} />
        </g>
      )}
      {/* the Protector on the ceiling */}
      {protector > 0 && (
        <g opacity={protector}>
          <ellipse cx={UNIT.x} cy={CEIL - 4} rx={200} ry={50} fill="#c3cede" opacity={0.22} filter="url(#kcSoft)" />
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
        <Mist key={i} id={`kcMist${i}`} x={nx} y={CEIL + 18} floor={i === 0 ? 1182 : 1216} spread={28} t={t + i * 40} amount={mist} />
      ))}
    </g>
  );
};
