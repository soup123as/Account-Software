import React from "react";
import { C, REAL, noise1, rand } from "../fk/theme";
import { Flame, Mist, Smoke } from "../shop/fx";
import { ProtectorUnit } from "../shop/Interior";
import { Chef } from "./people";
import { AgentCloud, SentinelRig } from "./Sentinel";

/**
 * An Indian restaurant kitchen during service, seen square-on (about 2.6 px = 1 cm).
 * LEFT, under a stainless exhaust hood with baffle filters and three lamps: a tandoor (clay oven in a steel
 * drum, seekh rods standing in the mouth), a twin-tank counter fryer, and a two-burner range with a kadhai
 * and a frying pan; a yellow gas line with red lever valves runs along the white-tiled wall, and the KOT
 * ticket rail hangs on the hood's lip.
 * RIGHT: a prep counter over an under-counter fridge with a microwave, a shelf of steel dabbas, then
 * the back corner nobody looks at: a chrome dry-storage rack of paper goods (cartons, napkin packs,
 * takeaway boxes, cup sleeves) and, on the wall beyond it, an overloaded switchboard (`HOT`).
 * THE CAUSE IS SHOWN, NOT ASSUMED: the multi-plug overheats (`hot`), then (`ignite`) melts, smokes and shows a small flame; the cloth beside it carries the fire to
 * the paper goods at the rack's near end (`FIRE0`) and the fire travels along the top shelf (`spread`)
 * to the far end (`FIRE`). The Protector sits on the ceiling over that far end, and its mist lands on
 * the rack only: about 40 cm of bare wall separates it from the switchboard, and no appliance is
 * under it - the client's rule (water must never be shown on or around anything electrical).
 *
 * Props: `lights` (0 closed and dark .. 1 service), `gas` (burners), `fryer`, `tandoor`, `flare` (a tadka
 * flare-up off the kadhai), `steam`, `tickets` (how many slips hang on the rail), `pan` (the frying pan
 * overheating: smoke), `aside` (pan moved off the burner onto the counter), `hot` / `flame` / `smoke`
 * at the power strip, `protector`, `awake`, `sense`, `alarm`, `mist`, `outline` (gold dashed mount
 * outline where a unit would go).
 *
 * `product` picks what `protector` / `mist` / `alarm` draw. "protector" (default): the ceiling unit, its
 * siren arcs and strobe, and water mist. "sentinel": the Sentinel as its brochure shows it (cylinder on
 * the wall, braided hose, one sensor module on the ceiling over the same spot) and a clean agent
 * discharge - a vapour cloud, no water; the Sentinel has no siren or strobe, so none is drawn.
 */
export const CEIL = 880;
export const TOP = 1300;
export const FLOOR = 1520;
export const TANDOOR = { x: 140, y: 1232 };
export const FRYER = { x: 312, y: 1250 };
export const KADHAI = { x: 470, y: 1268 };
export const PAN = { x: 580, y: 1276 };
export const RAIL = { x0: 256, x1: 600, y: 1040 };
/** The overloaded multi-plug on the switchboard, far right. */
export const HOT = { x: 1216, y: 1252 };
/** The dry-storage rack between the prep counter and the switchboard. */
export const RACK = { x0: 914, x1: 1106, top: 1104 };
/** Where the rack first catches (its end nearest the switchboard) and where the fire has travelled to
 *  by the time the unit acts (the far end, under the unit). `spread` 0..1 moves the flame between them. */
export const FIRE0 = { x: 1082, y: 1128 };
export const FIRE = { x: 986, y: 1122 };
export const UNIT = { x: 988, y: CEIL, s: 0.5 };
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
  /** which product `protector`, `mist` and `alarm` draw */
  product?: "protector" | "sentinel";
  awake?: number;
  sense?: number;
  alarm?: number;
  mist?: number;
  outline?: number;
  /** 0 = the key light is on the cook line, 1 = on the corner by the power strip */
  corner?: number;
  /** the split AC on the wall: 0 hidden, 1 running */
  ac?: number;
  /** a chef working the range, in profile: 0 none, 1 there */
  chef?: number;
  /** how the fire starts, 0..1: the overloaded plug melts and smokes, a small flame shows at the
   *  socket, the kitchen cloth hanging beside it catches and carries the fire up to the rack */
  ignite?: number;
  /** how far the fire has travelled along the rack: 0 = where it first caught, 1 = under the unit */
  spread?: number;
  /** the pass in the foreground: plates waiting under the heat lamps (0..1) */
  pass?: number;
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
  product = "protector",
  awake = 1,
  sense = 0,
  alarm = 0,
  mist = 0,
  outline = 0,
  corner = 0,
  ac = 0,
  chef = 0,
  ignite = 0,
  spread = 1,
  pass = 0,
}) => {
  const L = lights;
  const sentinel = product === "sentinel";
  const st = sentinel ? 0 : alarm * (Math.sin(t * 0.5) > 0 ? 1 : 0.25);
  const stColor = Math.sin(t * 0.25) > 0 ? REAL.lampRed : REAL.beacon;
  const fh = flame * (52 + 12 * noise1(t * 0.3, 2));
  const fx = FIRE0.x + (FIRE.x - FIRE0.x) * spread;
  const fy = FIRE0.y + (FIRE.y - FIRE0.y) * spread;
  const ig = Math.max(0, Math.min(1, ignite));
  const seg = (a: number, b: number) => Math.max(0, Math.min(1, (ig - a) / (b - a)));
  const melt = seg(0, 0.3); // plastic sags and chars
  const wisp = seg(0.05, 0.3) * (1 - seg(0.85, 1)); // first smoke
  const sock = seg(0.28, 0.5) * (1 - seg(0.75, 1) * 0.8); // the flame at the socket, burning itself out
  const cloth = seg(0.42, 0.85); // the cloth catching, bottom to top
  // one or two short flickers inside the socket just before the flame: the fault itself
  const flick = ig > 0.22 && ig < 0.34 ? (Math.sin(t * 3.1) > 0.2 ? 1 : 0.15) : 0;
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
        <pattern id="kcTileV" width="288" height="192" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="48" height="24" fill="#000" opacity="0.07" />
          <rect x="144" y="24" width="48" height="24" fill="#fff" opacity="0.07" />
          <rect x="96" y="72" width="48" height="24" fill="#000" opacity="0.06" />
          <rect x="240" y="96" width="48" height="24" fill="#fff" opacity="0.06" />
          <rect x="48" y="120" width="48" height="24" fill="#000" opacity="0.08" />
          <rect x="192" y="168" width="48" height="24" fill="#fff" opacity="0.05" />
        </pattern>
        <pattern id="kcBrush" width="200" height="6" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="200" height="1" fill="#fff" opacity="0.07" />
          <rect x="0" y="3" width="200" height="1" fill="#000" opacity="0.08" />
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
        <linearGradient id="kcBounce" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a4a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ff9a4a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="kcArc">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#bfe0ff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#6aa8ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kcGoods" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.2" />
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
        <radialGradient id="kcNight" gradientUnits="userSpaceOnUse" cx={400 + corner * 640} cy={1170} r={1020}>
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
      <rect x={-500} y={CEIL} width={2080} height={FLOOR - CEIL} fill="url(#kcTileV)" />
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

      {/* a shelf of masala dabbas on the wall behind the range */}
      <rect x={424} y={1150} width={214} height={6} rx={2} fill="#aab1b8" />
      {[436, 478, 520, 562, 604].map((x, i) => (
        <g key={x}>
          <rect x={x} y={1118} width={30} height={32} rx={4} fill="url(#kcSSH)" />
          <rect x={x - 1} y={1113} width={32} height={8} rx={3} fill={["#c9301f", "#E2B21C", "#7a9a3a", "#c9301f", "#8a5a2a"][i]} />
        </g>
      ))}
      {/* brushed-steel highlights and the shadow the hood throws on the wall */}
      <rect x={222} y={TOP} width={428} height={FLOOR - TOP - 14} fill="url(#kcBrush)" />
      <rect x={660} y={TOP} width={194} height={FLOOR - TOP - 14} fill="url(#kcBrush)" />
      <rect x={66} y={1240} width={148} height={FLOOR - 1240 - 14} fill="url(#kcBrush)" />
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
      {/* a stack of steel bowls and a cutting board (nothing electrical at this end of the counter) */}
      <rect x={784} y={1288} width={62} height={8} rx={3} fill="#b08a5e" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${790 + i * 2} ${1286 - i * 9} Q ${815} ${1300 - i * 9} ${840 - i * 2} ${1286 - i * 9} Z`} fill="url(#kcSSH)" stroke="#5a6068" strokeWidth={1.2} />
      ))}

      {/* cables from the switchboard run along the wall behind the rack to the appliances */}
      <path d="M1186 1232 H1150 Q 1140 1232 1140 1244 V1318 H850 M1190 1268 Q 1160 1268 1156 1284 V1332 H850 M1206 1284 Q 1204 1346 1170 1346 H850 M1232 1284 Q 1236 1362 1196 1360 H850" stroke="#191b1e" strokeWidth={4} fill="none" strokeLinecap="round" />
      {[900, 1128].map((x) => (
        <rect key={x} x={x - 5} y={1312} width={10} height={56} rx={3} fill="#3a3f46" />
      ))}

      {/* dry-storage rack: chrome wire shelving, paper goods */}
      <rect x={RACK.x0 + 6} y={1508} width={RACK.x1 - RACK.x0 - 12} height={8} rx={4} fill="#000" opacity={0.4} />
      {[RACK.x0, RACK.x1 - 6].map((x) => (
        <g key={x}>
          <rect x={x} y={RACK.top} width={6} height={1506 - RACK.top} fill="#aab1b8" />
          <rect x={x + 1} y={RACK.top} width={1.6} height={1506 - RACK.top} fill="#f1f3f5" opacity={0.8} />
          <rect x={x - 2} y={1498} width={10} height={10} rx={3} fill="#3a3f46" />
        </g>
      ))}
      {/* goods, bottom shelf up */}
      {[
        // bottom
        { x: 922, y: 1404, w: 84, h: 84, c: "#a98658", k: "box" },
        { x: 1010, y: 1414, w: 88, h: 74, c: "#b59263", k: "box" },
        // third
        { x: 922, y: 1300, w: 96, h: 82, c: "#b08d5e", k: "box" },
        { x: 1024, y: 1314, w: 74, h: 68, c: "#f1efe8", k: "rolls" },
        // second
        { x: 922, y: 1196, w: 78, h: 80, c: "#a68355", k: "box" },
        { x: 1004, y: 1190, w: 44, h: 86, c: "#f4f2ec", k: "cups" },
        { x: 1052, y: 1212, w: 46, h: 64, c: "#c9a877", k: "trays" },
        // top
        { x: 922, y: 1114, w: 76, h: 56, c: "#b08d5e", k: "box" },
        { x: 1002, y: 1120, w: 50, h: 50, c: "#f6f4ee", k: "napkins" },
        { x: 1056, y: 1126, w: 44, h: 44, c: "#c9a877", k: "trays" },
      ].map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.k === "box" ? 1 : 3} fill={b.c} />
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.k === "box" ? 1 : 3} fill="url(#kcGoods)" />
          {b.k === "box" && (
            <>
              <rect x={b.x + b.w / 2 - 7} y={b.y} width={14} height={b.h} fill="#d9c7a3" opacity={0.5} />
              <rect x={b.x} y={b.y} width={b.w} height={5} fill="#e3d3b3" opacity={0.5} />
              <path d={`M${b.x + 12} ${b.y + b.h - 14} v-16 l-5 6 m5 -6 l5 6`} stroke="#5a4428" strokeWidth={2} fill="none" />
              <rect x={b.x + b.w - 34} y={b.y + b.h - 26} width={24} height={14} fill="#f1ede3" opacity={0.7} />
            </>
          )}
          {b.k === "napkins" && [0, 1, 2, 3].map((r) => <rect key={r} x={b.x} y={b.y + r * 12.5} width={b.w} height={2} fill="#bdb9ad" />)}
          {b.k === "trays" && Array.from({ length: Math.floor(b.h / 7) }).map((_, r) => <rect key={r} x={b.x} y={b.y + r * 7} width={b.w} height={1.6} fill="#8d6f47" />)}
          {b.k === "cups" && [0, 1].map((c) => (
            <g key={c}>
              <rect x={b.x + 3 + c * 21} y={b.y + 2} width={17} height={b.h - 2} rx={7} fill="#ffffff" opacity={0.9} />
              {Array.from({ length: 9 }).map((_, r) => (
                <rect key={r} x={b.x + 3 + c * 21} y={b.y + 8 + r * 9} width={17} height={1.4} fill="#c9c6bb" />
              ))}
            </g>
          ))}
          {b.k === "rolls" && [0, 1, 2].map((c) => [0, 1].map((r) => <circle key={`${c}${r}`} cx={b.x + 14 + c * 23} cy={b.y + 18 + r * 33} r={11} fill="#ffffff" stroke="#c9c6bb" strokeWidth={1.4} />))}
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.k === "box" ? 1 : 3} fill="none" stroke="#3a2c1a" strokeOpacity={0.45} strokeWidth={1.2} />
        </g>
      ))}
      {/* the wire shelves */}
      {[1170, 1276, 1382, 1488].map((y) => (
        <g key={y}>
          <rect x={RACK.x0} y={y} width={RACK.x1 - RACK.x0} height={5} rx={2} fill="#c9ced4" />
          <rect x={RACK.x0} y={y + 5} width={RACK.x1 - RACK.x0} height={3} fill="#5a6068" />
          <rect x={RACK.x0} y={y} width={RACK.x1 - RACK.x0} height={1.4} fill="#ffffff" opacity={0.8} />
        </g>
      ))}
      {/* burnt: the top shelf chars from where it first caught to where the fire is now */}
      <rect x={Math.min(fx, FIRE0.x) - 26} y={1108} width={Math.abs(FIRE0.x - fx) + 50} height={62} fill="#120a05" opacity={Math.min(1, flame * 2.2) * 0.62} />

      {/* the electrical point: a switchboard on the wall beyond the rack, overloaded */}
      <rect x={1180} y={1168} width={74} height={126} rx={8} fill="#000" opacity={0.35} transform="translate(4 5)" />
      <rect x={1180} y={1168} width={74} height={126} rx={8} fill="#e6e6e0" />
      <rect x={1180} y={1168} width={74} height={8} rx={4} fill="#ffffff" />
      <rect x={1180} y={1168} width={74} height={126} rx={8} fill="none" stroke="#9a9a94" strokeWidth={1.4} />
      {[1190, 1210, 1230].map((x, i) => (
        <g key={x}>
          <rect x={x} y={1182} width={15} height={22} rx={3} fill="#f8f8f4" stroke="#b9b9b2" strokeWidth={1} />
          <rect x={x + 4.5} y={1185} width={6} height={4} rx={1} fill={REAL.lampRed} opacity={i < 2 ? 1 : 0.35} />
        </g>
      ))}
      {/* socket 1: one heavy plug; socket 2: a multi-plug adapter carrying three more */}
      <rect x={1194} y={1212} width={46} height={26} rx={5} fill="#191b1e" />
      <rect x={1198} y={1216} width={38} height={5} rx={2} fill="#3a3f46" />
      <rect x={1186} y={1244} width={62} height={34} rx={6} fill="#f1f0ea" stroke="#b9b9b2" strokeWidth={1} />
      {[1192, 1211, 1230].map((x) => (
        <rect key={x} x={x} y={1250} width={13} height={22} rx={3} fill="#191b1e" />
      ))}
      {/* a kitchen cloth on a hook at the end of the rack, beside the board */}
      <path d={`M${RACK.x1} 1192 h16 q6 0 6 6`} stroke="#aab1b8" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* it burns away from the bottom corner up, leaving a charred stub on the hook */}
      <defs>
        <clipPath id="kcClothClip">
          <rect x={1100} y={1190} width={70} height={110 - cloth * 78} />
        </clipPath>
      </defs>
      <g clipPath="url(#kcClothClip)">
        <path d="M1114 1198 C 1118 1196 1150 1196 1154 1198 L 1158 1288 C 1146 1296 1124 1294 1112 1288 Z" fill="#f1ede3" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${1122 + i * 10} 1198 L ${1121 + i * 11} 1292`} stroke="#c9301f" strokeWidth={3} opacity={0.75} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M1114 ${1212 + i * 18} H1157`} stroke="#c9301f" strokeWidth={3} opacity={0.5} />
        ))}
        <path d="M1114 1198 C 1118 1196 1150 1196 1154 1198 L 1158 1288 C 1146 1296 1124 1294 1112 1288 Z" fill="url(#kcGoods)" />
        {/* the burning edge: a charred band along the bottom of what is left */}
        {cloth > 0 && <rect x={1100} y={1300 - cloth * 78 - 26} width={70} height={26} fill="#120a05" opacity={0.92} />}
        {cloth > 0 && cloth < 1 && <rect x={1100} y={1300 - cloth * 78 - 5} width={70} height={5} fill="#FF6A1A" opacity={0.9} />}
      </g>
      {/* the plastic browning as it overheats */}
      <rect x={1186} y={1244} width={62} height={34} rx={6} fill="#5a3410" opacity={Math.min(1, hot) * 0.55} />
      {/* melting: the adapter sags, drips and blackens */}
      {melt > 0 && (
        <g>
          <path d={`M1186 1272 Q 1200 ${1280 + melt * 16} 1216 ${1278 + melt * 6} T 1248 1272 V1278 H1186 Z`} fill="#3a2410" opacity={melt} />
          <path d={`M1204 1278 q3 ${10 + melt * 18} -1 ${14 + melt * 22} q-5 -6 -3 ${-14 - melt * 22} Z`} fill="#2a1a0c" opacity={melt} />
          <rect x={1186} y={1244} width={62} height={34} rx={6} fill="#0f0905" opacity={melt * 0.55 + seg(0.3, 1) * 0.4} />
          <rect x={1180} y={1168} width={74} height={126} rx={8} fill="#1a0f08" opacity={seg(0.3, 1) * 0.45} />
        </g>
      )}
      <ellipse cx={HOT.x} cy={HOT.y + 8} rx={46} ry={34} fill="#1a0c04" opacity={Math.min(1, hot * 1.1) * 0.35} filter="url(#kcSoftS)" />
      {/* heat shimmer rising off it */}
      {hot > 0.2 &&
        [0, 1, 2].map((i) => {
          const ph = ((t * 0.022 + i / 3) % 1 + 1) % 1;
          return <path key={i} d={`M${1196 + i * 20} ${1238 - ph * 70} q7 -8 0 -16 q-7 -8 0 -16`} stroke="#ffd9a0" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={(1 - ph) * 0.5 * Math.min(1, hot)} />;
        })}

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
        {hot > 0 && <ellipse cx={HOT.x} cy={HOT.y + 8} rx={34 + 64 * hot} ry={30 + 56 * hot} fill="url(#kcHot)" opacity={Math.min(1, hot) * 0.7 * (0.82 + 0.18 * noise1(t * 0.4, 7))} />}
        {flick > 0 && <ellipse cx={HOT.x} cy={HOT.y + 8} rx={46} ry={40} fill="url(#kcArc)" opacity={flick * 0.8} />}
        {sock > 0 && <ellipse cx={HOT.x - 6} cy={HOT.y - 20} rx={60 + 80 * sock} ry={60 + 80 * sock} fill="url(#kcHot)" opacity={sock * 0.8} />}
        {cloth > 0 && cloth < 1 && <ellipse cx={1140} cy={1250 - cloth * 50} rx={90} ry={90} fill="url(#kcHot)" opacity={0.7 * Math.sin(cloth * Math.PI)} />}
        {flame > 0 && <ellipse cx={fx} cy={fy - 30} rx={90 + 220 * flame} ry={80 + 180 * flame} fill="url(#kcHot)" opacity={Math.min(1, flame * 1.1) * (0.82 + 0.18 * noise1(t * 0.7, 6))} />}
        {st > 0 && <ellipse cx={UNIT.x} cy={CEIL + 60} rx={860} ry={720} fill="url(#kcStrobe)" opacity={0.4 * st} />}
        {flare > 0 && <rect x={400} y={1306} width={250} height={190} fill="url(#kcBounce)" opacity={flare * 0.7} />}
        {/* light pooling on the floor: tandoor, burners, hood lamps */}
        <ellipse cx={TANDOOR.x} cy={FLOOR + 36} rx={150} ry={26} fill="url(#kcTand)" opacity={0.3 * tg} />
        <ellipse cx={(KADHAI.x + PAN.x) / 2} cy={FLOOR + 40} rx={190} ry={26} fill="url(#kcBlue)" opacity={0.3 * gas} />
        <ellipse cx={350} cy={FLOOR + 70} rx={380} ry={44} fill="url(#kcLampF)" opacity={0.45 * L} />
      </g>

      {/* steam, the tadka flare, the smoking pan */}
      <Smoke id="kcSteam" t={t} amount={steam * 0.6} emit={[{ x: KADHAI.x, y: 1250, w: 60 }]} rise={230} size={30} tone="#d5d9de" />
      <Smoke id="kcFry" t={t + 40} amount={fryer * steam * 0.35} emit={[{ x: FRYER.x, y: 1220, w: 110 }]} rise={170} size={26} tone="#d5d9de" />
      <Flame id="kcFlare" x={KADHAI.x} y={1264} h={flare * (96 + 22 * noise1(t * 0.4, 8))} t={t} w={0.42} />
      {/* the chef at the range, in profile (in front of the flare; graded with the room light) */}
      {chef > 0 && (
        <g style={{ filter: `brightness(${0.42 + 0.5 * L})` }}>
          <g opacity={chef}>
            <Chef x={598} floor={1548} dir={-1} t={t} hand={{ x: 76, y: -284 }} />
          </g>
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

      {/* the pass, in the foreground and out of focus: plates waiting, a bell */}
      {pass > 0 && (
        <g opacity={pass} filter="url(#kcSoftS)">
          <rect x={-500} y={1640} width={2080} height={400} fill="#15171a" />
          <rect x={-500} y={1634} width={2080} height={10} fill="#8d949a" />
          <rect x={-500} y={1634} width={2080} height={2.4} fill="#e9ecef" opacity={0.8} />
          {[120, 400, 700].map((x, i) => (
            <g key={x}>
              <ellipse cx={x} cy={1630} rx={96} ry={16} fill="#f1ede3" />
              <ellipse cx={x} cy={1624} rx={58} ry={11} fill={["#c2632a", "#d9a441", "#7a9a3a"][i]} />
              <ellipse cx={x - 14} cy={1620} rx={18} ry={5} fill="#fff" opacity={0.25} />
            </g>
          ))}
          <path d="M930 1634 a34 30 0 0 1 68 0 Z" fill="#c9a23a" />
          <circle cx={964} cy={1600} r={6} fill="#e9c75a" />
        </g>
      )}
      {/* the corner */}
      <Smoke id="kcSmoke" t={t} amount={smoke} emit={[{ x: fx, y: fy - 16, w: 60 }]} rise={260} size={32} />
      <Flame id="kcFlame" x={fx} y={fy + 2} h={fh} t={t} />
      {/* a second, smaller tongue trailing behind the front as it travels */}
      <Flame id="kcFlame2" x={fx + (FIRE0.x - fx) * 0.5 + 14} y={fy + 6} h={fh * 0.5 * Math.min(1, spread * 2) * (1 - Math.max(0, mist))} t={t + 30} />
      {/* how it starts: smoke from the melting plug, then a flame at the socket, then the cloth */}
      <Smoke id="kcWisp" t={t + 20} amount={wisp * 0.7 + sock * 0.4} emit={[{ x: HOT.x, y: HOT.y - 10, w: 30 }]} rise={230} size={20} tone="#8a8a8c" />
      <Flame id="kcSock" x={HOT.x - 2} y={HOT.y + 6} h={sock * (40 + 8 * noise1(t * 0.4, 12))} t={t + 11} w={0.42} />
      {cloth > 0 && cloth < 1 && <Flame id="kcCloth" x={1146 - cloth * 20} y={1292 - cloth * 92} h={(34 + 8 * noise1(t * 0.35, 14)) * Math.sin(cloth * Math.PI) ** 0.5} t={t + 23} w={0.5} />}

      {/* where a unit would go */}
      {outline > 0 && (
        <g opacity={outline}>
          <ellipse cx={UNIT.x} cy={CEIL + 4} rx={104} ry={13} fill="rgba(240,178,66,0.08)" stroke={C.gold} strokeWidth={3} strokeDasharray="12 9" strokeDashoffset={-t * 0.5} />
        </g>
      )}
      {/* the Protector on the ceiling */}
      {protector > 0 && !sentinel && (
        <g opacity={protector}>
          <ellipse cx={UNIT.x} cy={CEIL - 4} rx={200} ry={50} fill="#c3cede" opacity={0.22} filter="url(#kcSoft)" />
          <g transform={`translate(${UNIT.x} ${UNIT.y + 2}) scale(${UNIT.s}) translate(-540 -612)`}>
            <ProtectorUnit awake={awake} alarm={alarm} t={t} />
          </g>
        </g>
      )}
      {/* or the Sentinel: cylinder on the wall, hose, a sensor module on the ceiling over the same spot */}
      {protector > 0 && sentinel && (
        <g opacity={protector}>
          <ellipse cx={UNIT.x - 110} cy={CEIL + 30} rx={250} ry={70} fill="#c3cede" opacity={0.16} filter="url(#kcSoft)" />
          <SentinelRig id="kcSent" x={UNIT.x} ceil={CEIL} awake={awake} alarm={alarm} t={t} light={L} />
        </g>
      )}
      {sense > 0 &&
        [0, 1, 2, 3].map((i) => {
          const ph = ((t * 0.016 + i / 4) % 1 + 1) % 1;
          const r = 50 + ph * 440;
          const y0 = CEIL + (sentinel ? 30 : 22);
          return <path key={i} d={`M${UNIT.x - r} ${y0} A ${r} ${r * 0.92} 0 0 0 ${UNIT.x + r} ${y0}`} stroke={C.gold} strokeWidth={2.4} fill="none" opacity={sense * (1 - ph) * 0.75} />;
        })}
      {alarm > 0 &&
        !sentinel &&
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
      {!sentinel && NOZ.map((nx, i) => <Mist key={i} id={`kcMist${i}`} x={nx} y={CEIL + 18} floor={i === 0 ? 1114 : 1122} spread={42} t={t + i * 40} amount={mist} />)}
      {sentinel && <AgentCloud id="kcAgent" x={UNIT.x - 6} y={CEIL + 29} floor={1118} t={t} amount={mist} />}
    </g>
  );
};
