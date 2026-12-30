import React from "react";
import { FONT, noise1 } from "../fk/theme";
import { AgentCloud } from "../resto/Sentinel";
import { Flame, Smoke } from "../shop/fx";

/**
 * A small factory floor at night, square-on (about 1.9 px = 1 cm; the floor is at y 1500).
 *
 * Left: a diesel generator set in an acoustic canopy with its service door open (radiator end, engine with
 * the exhaust manifold and turbo, alternator end with the set's own control panel), a silencer on top.
 * Middle: a CNC machining centre with its control pendant and stack light. Right: a pallet of packed
 * cartons. On the wall: a tear-off calendar and the day's output counter. Three high-bay lamps.
 *
 * The fault is in the engine bay: the exhaust side overheats (`heat`), the loom beside it catches
 * (`fire`), and it reaches the machine and the cartons (`spread`). `burnt` is the morning after.
 *
 * `ranger` installs The Ranger as its brochure draws the clean agent system: a steel cylinder on wall
 * brackets, one braided hose to two directional nozzles in the engine bay, a linear heat detection cable
 * round the bay, and a control panel with status LEDs, a sounder and an emergency light. `agent` is the
 * discharge: a vapour, nothing wet (a generator is electrical, so no water is shown here).
 */
export const FLOOR = 1500;
export const HOT = { x: 322, y: 1316 };
export const GEN = { x: 300, y: 1360 };
export const CNC = { x: 670, y: 1350 };
export const BOARD = { x: 790, y: 940 };
export const CAL = { x: 560, y: 955 };
export const PANEL = { x: 468, y: 1165 };
export const CYL = { x: 335, y: 1165 };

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
  uid?: string;
};

const Lamp: React.FC<{ x: number; on: number; id: string }> = ({ x, on, id }) => (
  <g>
    <line x1={x} y1={700} x2={x} y2={790} stroke="#2a2d31" strokeWidth={4} />
    <path d={`M${x - 46} 822 L${x - 22} 790 L${x + 22} 790 L${x + 46} 822 Z`} fill="#3a3e44" stroke="#5a5f66" strokeWidth={1.5} />
    <ellipse cx={x} cy={823} rx={44} ry={6} fill={on > 0.05 ? "#fff3d6" : "#2b2d30"} opacity={0.25 + 0.75 * on} />
    {on > 0.02 && <path d={`M${x - 44} 824 L${x - 230} ${FLOOR + 40} L${x + 230} ${FLOOR + 40} L${x + 44} 824 Z`} fill={`url(#${id}Cone)`} opacity={0.5 * on} />}
  </g>
);

export const Factory: React.FC<FactoryProps> = ({ t, lights = 1, run = 0, gen = 1, jan = 0, count = 0, heat = 0, fire = 0, spread = 0, burnt = 0, smoke = 0, dawn = 0, ranger = 0, sense = 0, alarm = 0, agent = 0, uid = "fc" }) => {
  const id = (s: string) => `${uid}${s}`;
  const fl = fire * (0.84 + 0.16 * noise1(t * 0.45, 3));
  const hum = gen * (1 - burnt) * noise1(t * 1.7, 2) * 0.9;
  const dark = Math.max(0, 0.74 - 0.62 * lights - 0.3 * dawn);
  const flash = alarm > 0 ? (Math.sin(t * 0.5) > 0 ? 1 : 0.25) * alarm : 0;
  const digits = String(Math.max(0, Math.round(count))).padStart(4, "0");
  const spin = run * (1 - burnt);
  const live = (1 - burnt) * (1 - 0.8 * spread);
  return (
    <g>
      <defs>
        <linearGradient id={id("Wall")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a22" />
          <stop offset="1" stopColor="#1d252e" />
        </linearGradient>
        <linearGradient id={id("Floor")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2f35" />
          <stop offset="1" stopColor="#0c0e10" />
        </linearGradient>
        <linearGradient id={id("Cone")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9bd" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffe9bd" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("Can")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9d5c8" />
          <stop offset="0.5" stopColor="#b9b4a5" />
          <stop offset="1" stopColor="#7d796d" />
        </linearGradient>
        <linearGradient id={id("Steel")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f4f6" />
          <stop offset="0.35" stopColor="#aeb4bb" />
          <stop offset="0.7" stopColor="#6c737b" />
          <stop offset="1" stopColor="#3b4046" />
        </linearGradient>
        <linearGradient id={id("Cnc")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6e9ec" />
          <stop offset="1" stopColor="#9aa1a8" />
        </linearGradient>
        <linearGradient id={id("Soot")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#050505" stopOpacity="0.95" />
          <stop offset="1" stopColor="#050505" stopOpacity="0" />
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
        <linearGradient id={id("Dawn")} x1="1" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#b9cfe6" stopOpacity="0.4" />
          <stop offset="1" stopColor="#b9cfe6" stopOpacity="0" />
        </linearGradient>
        <clipPath id={id("Bay")}>
          <rect x={204} y={1272} width={170} height={186} rx={6} />
        </clipPath>
      </defs>

      {/* room */}
      <rect x={-600} y={500} width={2300} height={FLOOR - 500} fill={`url(#${id("Wall")})`} />
      {Array.from({ length: 30 }, (_, i) => (
        <line key={i} x1={-560 + i * 74} y1={500} x2={-560 + i * 74} y2={1210} stroke="#0d1116" strokeWidth={2} opacity={0.55} />
      ))}
      <rect x={-600} y={1210} width={2300} height={FLOOR - 1210} fill="#232c2a" />
      <rect x={-600} y={1204} width={2300} height={8} fill="#39443f" />
      <rect x={-600} y={FLOOR} width={2300} height={520} fill={`url(#${id("Floor")})`} />
      <rect x={-600} y={FLOOR + 56} width={2300} height={9} fill="#c79a1e" opacity={0.55} />
      <rect x={-600} y={FLOOR} width={2300} height={3} fill="#4a5158" />

      {burnt > 0 && (
        <g opacity={0.85 * burnt} style={{ filter: "blur(14px)" }}>
          <path d="M150 1250 C 120 1080, 200 900, 250 720 C 300 900, 430 1080, 460 1250 Z" fill="#040404" />
          <path d="M560 1214 C 560 1080, 640 1010, 660 900 C 700 1010, 790 1090, 790 1214 Z" fill="#040404" opacity={0.8} />
        </g>
      )}
      {/* calendar */}
      <g transform={`translate(${CAL.x} ${CAL.y})`}>
        <rect x={-46} y={-62} width={92} height={124} rx={4} fill="#f3f1ea" />
        <rect x={-46} y={-62} width={92} height={32} rx={4} fill="#c62a22" />
        <text x={0} y={-39} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={19} letterSpacing={2} fill="#fff">
          {jan > 0.5 ? "JAN" : "DEC"}
        </text>
        <text x={0} y={36} textAnchor="middle" fontFamily={FONT.display} fontSize={66} fill="#1b1b1b" transform={`scale(1 ${Math.abs(1 - 2 * jan) * 0.9 + 0.1})`}>
          {jan > 0.5 ? "1" : "31"}
        </text>
        <circle cx={-26} cy={-62} r={4} fill="#55585c" />
        <circle cx={26} cy={-62} r={4} fill="#55585c" />
      </g>

      {/* output counter */}
      <g transform={`translate(${BOARD.x} ${BOARD.y})`}>
        <rect x={-150} y={-62} width={300} height={124} rx={8} fill="#0b0c0d" stroke="#3c4046" strokeWidth={3} />
        <text x={0} y={-33} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={17} letterSpacing={3} fill="#9aa0a6">
          TODAY'S OUTPUT
        </text>
        {digits.split("").map((d, i) => (
          <g key={i}>
            <rect x={-128 + i * 66} y={-18} width={58} height={68} rx={5} fill="#1a0706" />
            <text x={-99 + i * 66} y={38} textAnchor="middle" fontFamily={FONT.display} fontSize={62} fill="#ff3b2e" style={{ filter: "drop-shadow(0 0 6px rgba(255,60,46,0.8))" }}>
              {d}
            </text>
          </g>
        ))}
      </g>

      {/* lamps */}
      {[220, 540, 860].map((x, i) => (
        <Lamp key={x} x={x} on={Math.max(0, Math.min(1, lights * 3 - (2 - i) * 0.9)) * (1 - burnt)} id={id("")} />
      ))}

      {/* pallet of cartons */}
      <g>
        <rect x={838} y={FLOOR - 18} width={176} height={18} fill="#6b4a25" />
        {[850, 912, 974].map((x) => (
          <rect key={x} x={x} y={FLOOR - 12} width={28} height={12} fill="#2a1c0c" />
        ))}
        {[
          [842, FLOOR - 100, 84, 82],
          [928, FLOOR - 100, 84, 82],
          [884, FLOOR - 178, 86, 78],
        ].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill="#b88a55" stroke="#7a5830" strokeWidth={2} />
            <rect x={x + w / 2 - 7} y={y} width={14} height={h} fill="#d9c39a" opacity={0.7} />
            <rect x={x + 10} y={y + h - 26} width={30} height={16} fill="#efe9da" opacity={0.8} />
          </g>
        ))}
        {burnt > 0 && <rect x={836} y={FLOOR - 182} width={182} height={184} fill="#060606" opacity={0.82 * burnt} />}
      </g>

      {/* CNC machining centre */}
      <g>
        <rect x={540} y={1214} width={262} height={FLOOR - 1214} rx={10} fill={`url(#${id("Cnc")})`} />
        <rect x={540} y={1400} width={262} height={FLOOR - 1400} fill="#24405c" />
        <rect x={540} y={1214} width={262} height={16} rx={8} fill="#f7f8f9" opacity={0.7} />
        <rect x={566} y={1252} width={150} height={132} rx={8} fill="#0d1318" stroke="#5d646b" strokeWidth={4} />
        <rect x={576} y={1262} width={130} height={112} rx={4} fill={spin * live > 0.05 ? "#bfe3ff" : "#101820"} opacity={0.12 + 0.3 * spin * live} />
        {spin * live > 0.05 && (
          <g opacity={spin * live}>
            <rect x={632} y={1262} width={18} height={46 + 6 * noise1(t * 0.9, 7)} fill="#8d949b" />
            <rect x={600} y={1344} width={82} height={16} fill="#6f767d" />
            <circle cx={641} cy={1318 + 6 * noise1(t * 0.9, 7)} r={5} fill="#fff7d8" />
          </g>
        )}
        <rect x={698} y={1300} width={10} height={40} rx={4} fill="#22272c" />
        <rect x={728} y={1246} width={62} height={128} rx={6} fill="#2a2f35" stroke="#4c535a" strokeWidth={2} />
        <rect x={735} y={1254} width={48} height={40} rx={3} fill={live > 0.1 ? "#2f7fd1" : "#0c1116"} opacity={0.35 + 0.65 * live} />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={737 + c * 16} y={1304 + r * 14} width={11} height={9} rx={2} fill="#5c636a" />))}
        <circle cx={759} cy={1358} r={8} fill="#c62a22" />
        <rect x={772} y={1160} width={14} height={54} rx={3} fill="#33383e" />
        <rect x={772} y={1162} width={14} height={15} fill={"#7a1512"} />
        <rect x={772} y={1179} width={14} height={15} fill={"#7a5a0c"} />
        <rect x={772} y={1196} width={14} height={15} fill={spin * live > 0.3 ? "#3ddc6a" : "#145224"} style={spin * live > 0.3 ? { filter: "drop-shadow(0 0 8px #3ddc6a)" } : undefined} />
        <rect x={552} y={FLOOR - 8} width={238} height={8} fill="#14181c" />
        {(spread > 0 || burnt > 0) && <rect x={536} y={1150} width={270} height={FLOOR - 1150} fill={`url(#${id("Soot")})`} opacity={Math.max(0.75 * spread, 0.95 * burnt)} />}
        {burnt > 0 && <rect x={566} y={1252} width={150} height={132} rx={8} fill="#040404" opacity={0.85 * burnt} />}
      </g>

      {/* generator set */}
      <g transform={`translate(${hum} 0)`}>
        {/* exhaust and silencer */}
        <rect x={166} y={1150} width={14} height={76} fill="#4d4b47" />
        <rect x={160} y={1140} width={26} height={12} rx={4} fill="#3a3835" />
        <rect x={176} y={1212} width={170} height={40} rx={20} fill="#5d5a55" stroke="#2f2d2a" strokeWidth={2} />
        <rect x={190} y={1218} width={140} height={6} rx={3} fill="#8b877f" opacity={0.6} />
        {/* base skid */}
        <rect x={112} y={1466} width={376} height={34} rx={4} fill="#1c1e21" />
        <rect x={130} y={1474} width={120} height={18} rx={3} fill="#2d3035" />
        {/* canopy */}
        <rect x={120} y={1250} width={360} height={218} rx={10} fill={`url(#${id("Can")})`} />
        <rect x={120} y={1250} width={360} height={10} rx={5} fill="#f4f1e6" opacity={0.75} />
        {/* radiator louvres */}
        {Array.from({ length: 11 }, (_, i) => (
          <rect key={i} x={132} y={1276 + i * 16} width={56} height={8} rx={2} fill="#3b3a36" />
        ))}
        {/* engine bay, door open */}
        <rect x={200} y={1268} width={178} height={194} rx={8} fill="#0c0d0e" stroke="#6f6b60" strokeWidth={3} />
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
        <rect x={378} y={1268} width={9} height={194} fill="#8f8a7c" />
        {/* alternator end with the set's control panel */}
        <rect x={398} y={1282} width={68} height={76} rx={5} fill="#22262a" stroke="#565b61" strokeWidth={2} />
        <rect x={405} y={1289} width={34} height={24} rx={2} fill={gen * (1 - burnt) > 0.2 ? "#1f6fb5" : "#0b0f13"} />
        <circle cx={452} cy={1301} r={9} fill="#101214" stroke="#7b8087" strokeWidth={2} />
        <line x1={452} y1={1301} x2={452 + 7 * Math.cos(Math.PI * (1.15 + 0.7 * Math.min(1, heat * 1.2)))} y2={1301 + 7 * Math.sin(Math.PI * (1.15 + 0.7 * Math.min(1, heat * 1.2)))} stroke={heat > 0.5 ? "#ff3b2e" : "#e8e8e8"} strokeWidth={2} />
        <circle cx={412} cy={1328} r={4} fill={gen * (1 - burnt) > 0.2 ? "#3ddc6a" : "#17401f"} />
        <circle cx={426} cy={1328} r={4} fill={heat > 0.5 && burnt < 0.5 ? "#ff3b2e" : "#4a1512"} style={heat > 0.5 && burnt < 0.5 ? { filter: "drop-shadow(0 0 6px #ff3b2e)" } : undefined} />
        <circle cx={452} cy={1340} r={8} fill="#c62a22" stroke="#e0b21c" strokeWidth={2} />
        {Array.from({ length: 5 }, (_, i) => (
          <rect key={i} x={402} y={1380 + i * 14} width={60} height={6} rx={2} fill="#4a483f" />
        ))}
        {burnt > 0 && <rect x={116} y={1136} width={372} height={334} rx={10} fill="#050505" opacity={0.7 * burnt} />}
      </g>

      {/* The Ranger on the wall: cylinder, hose, control panel */}
      {ranger > 0 && (
        <g opacity={ranger}>
          <rect x={CYL.x - 70} y={CYL.y - 30} width={8} height={62} fill="#2b2e32" />
          <rect x={CYL.x + 62} y={CYL.y - 30} width={8} height={62} fill="#2b2e32" />
          <rect x={CYL.x - 92} y={CYL.y - 24} width={184} height={48} rx={24} fill={`url(#${id("Steel")})`} stroke="#2a2d31" strokeWidth={1.5} />
          <rect x={CYL.x - 70} y={CYL.y - 17} width={140} height={5} rx={2} fill="#fff" opacity={0.55} />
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
          <path d={`M368 1290 V1246 H${PANEL.x - 20} V${PANEL.y + 36}`} fill="none" stroke="#b3261e" strokeWidth={4} />
          {/* control panel */}
          <rect x={PANEL.x - 36} y={PANEL.y - 36} width={72} height={72} rx={6} fill="#2b2f34" stroke="#6a7078" strokeWidth={2} />
          {["#3ddc6a", "#3ddc6a", alarm > 0 ? "#ff3b2e" : "#4a1512", "#5a4a12", "#5a4a12"].map((c, i) => (
            <circle key={i} cx={PANEL.x - 24 + i * 12} cy={PANEL.y - 18} r={4} fill={c} style={c === "#3ddc6a" || c === "#ff3b2e" ? { filter: `drop-shadow(0 0 5px ${c})` } : undefined} />
          ))}
          <rect x={PANEL.x - 24} y={PANEL.y - 4} width={48} height={12} rx={2} fill="#14171a" />
          <circle cx={PANEL.x} cy={PANEL.y + 22} r={8} fill="#c62a22" stroke="#e8e8e8" strokeWidth={1.5} />
          {/* sounder and emergency light */}
          <rect x={PANEL.x - 14} y={PANEL.y - 62} width={28} height={26} rx={8} fill={flash > 0.5 ? "#ff4a3a" : "#7a1512"} stroke="#3a0f0d" strokeWidth={2} />
          {flash > 0 && <circle cx={PANEL.x} cy={PANEL.y - 50} r={150} fill={`url(#${id("Red")})`} opacity={0.55 * flash} style={{ mixBlendMode: "screen" }} />}
          {alarm > 0 &&
            [0, 1, 2].map((k) => {
              const p = (t * 0.045 + k / 3) % 1;
              return <path key={k} d={`M${PANEL.x + 26 + p * 34} ${PANEL.y - 72 + p * -6} q ${12 + p * 8} 22 0 44`} fill="none" stroke="#ff6a5a" strokeWidth={3} opacity={(1 - p) * 0.8 * alarm} strokeLinecap="round" />;
            })}
        </g>
      )}

      {/* night */}
      {dark > 0 && <rect x={-600} y={400} width={2300} height={1700} fill="#020305" opacity={dark} />}
      {dawn > 0 && <rect x={-600} y={400} width={2300} height={1700} fill={`url(#${id("Dawn")})`} opacity={dawn} style={{ mixBlendMode: "screen" }} />}

      {/* things that make their own light, after the night */}
      {ranger > 0 && (
        <g opacity={ranger}>
          {["#3ddc6a", "#3ddc6a", alarm > 0 ? "#ff3b2e" : null].map((c, i) => (c ? <circle key={i} cx={PANEL.x - 24 + i * 12} cy={PANEL.y - 18} r={4} fill={c} style={{ filter: `drop-shadow(0 0 7px ${c})` }} /> : null))}
          {flash > 0 && <rect x={PANEL.x - 14} y={PANEL.y - 62} width={28} height={26} rx={8} fill="#ff4a3a" opacity={flash} />}
          {flash > 0 && <circle cx={PANEL.x} cy={PANEL.y - 50} r={150} fill={`url(#${id("Red")})`} opacity={0.5 * flash} style={{ mixBlendMode: "screen" }} />}
        </g>
      )}
      {live > 0.1 && spin > 0.3 && <rect x={772} y={1196} width={14} height={15} fill="#3ddc6a" opacity={0.9} style={{ filter: "drop-shadow(0 0 10px #3ddc6a)" }} />}
      <g transform={`translate(${BOARD.x} ${BOARD.y})`} opacity={0.9}>
        {digits.split("").map((d, i) => (
          <text key={i} x={-99 + i * 66} y={38} textAnchor="middle" fontFamily={FONT.display} fontSize={62} fill="#ff4a3c" style={{ filter: "drop-shadow(0 0 8px rgba(255,60,46,0.9))" }}>
            {d}
          </text>
        ))}
      </g>

      {/* fire */}
      {fl > 0 && (
        <g>
          <ellipse cx={GEN.x + 120 * spread} cy={1330} rx={300 + 420 * spread} ry={300 + 240 * spread} fill={`url(#${id("Heat")})`} opacity={0.6 * fl} style={{ mixBlendMode: "screen" }} />
          <Flame id={id("F1")} x={322} y={1404} h={150 * fl} t={t} w={0.34} />
          <Flame id={id("F2")} x={262} y={1430} h={120 * fl * Math.min(1, fire * 1.6)} t={t + 13} w={0.36} />
          <Flame id={id("F3")} x={350} y={1446} h={130 * fl * Math.min(1, fire * 1.3)} t={t + 31} w={0.34} />
          {fire > 0.6 && <Flame id={id("F4")} x={290} y={1252} h={150 * fl * (fire - 0.6) * 2.5} t={t + 7} w={0.5} />}
          {spread > 0 && <Flame id={id("F5")} x={470} y={FLOOR} h={130 * fl * Math.min(1, spread * 2)} t={t + 44} w={0.4} />}
          {spread > 0.3 && <Flame id={id("F6")} x={590} y={1400} h={190 * fl * Math.min(1, (spread - 0.3) * 2)} t={t + 21} w={0.36} />}
          {spread > 0.55 && <Flame id={id("F7")} x={690} y={1216} h={150 * fl * Math.min(1, (spread - 0.55) * 2.4)} t={t + 3} w={0.5} />}
          {spread > 0.7 && <Flame id={id("F8")} x={900} y={FLOOR - 100} h={150 * fl * Math.min(1, (spread - 0.7) * 3.3)} t={t + 57} w={0.42} />}
        </g>
      )}
      {smoke > 0 && <Smoke id={id("Sm")} t={t} amount={smoke} emit={[{ x: 300, y: 1260, w: 200 }, ...(spread > 0.4 || burnt > 0 ? [{ x: 660, y: 1220, w: 240 }] : [])]} rise={420} size={78} tone={burnt > 0.5 ? "#77797c" : "#8a8683"} />}
      {agent > 0 && (
        <g>
          <AgentCloud id={id("A1")} x={250} y={1294} floor={1448} t={t} amount={agent} />
          <AgentCloud id={id("A2")} x={318} y={1294} floor={1448} t={t + 40} amount={agent} />
        </g>
      )}
      {/* the bay's frame over the vapour and flames at its edges */}
      <rect x={200} y={1268} width={178} height={194} rx={8} fill="none" stroke="#6f6b60" strokeWidth={3} opacity={agent > 0 ? 0.9 : 0} />
    </g>
  );
};
