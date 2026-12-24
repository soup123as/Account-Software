import React from "react";
import { REAL, noise1, rand } from "../fk/theme";
import { GROUND, Taxi, TaxiProps } from "./Taxi";

/**
 * An Indian market street on a December night, dressed for Christmas (world = frame coordinates, the same
 * 190 px = 1 m as the taxi). The shops behind are out of focus and fall off to black above their boards, a
 * string of warm bulbs with paper star lanterns runs along them, the road is wet. The taxi stands at
 * x 157-921; a loaded mini-truck stands further along at VAN_X.
 *
 * The picture the hook hangs on: the taxi's reflection in the wet road is Santa's sleigh. `sleigh` 1..0
 * turns it back into the taxi's own reflection.
 */
export const VAN_X = 1330;

/* ---------------- light: bulbs and star lanterns ---------------- */
const WIRE = { y: 858, span: 372, sag: 44, x0: -330 };
const wireY = (x: number) => {
  const u = ((((x - WIRE.x0) % WIRE.span) + WIRE.span) % WIRE.span) / WIRE.span;
  return WIRE.y + WIRE.sag * 4 * u * (1 - u);
};

/** A folded paper star lantern lit from inside; it hangs from (x, y) on a cord and sways a little. */
export const StarLantern: React.FC<{ x: number; y: number; r: number; drop?: number; t: number; tone?: "red" | "cream" | "gold"; o?: number; seed?: number }> = ({ x, y, r, drop = 40, t, tone = "cream", o = 1, seed = 1 }) => {
  const pal = {
    red: ["#ff7a4e", "#d63420", "#8f1a10", "#ff5a30"],
    cream: ["#fff3d2", "#f2cf8c", "#b9803a", "#ffd48a"],
    gold: ["#ffe28a", "#f0a92c", "#a8640f", "#ffb93a"],
  }[tone];
  const P = (k: number, rr: number) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    return [rr * Math.cos(a), rr * Math.sin(a)] as const;
  };
  const pts = Array.from({ length: 10 }, (_, k) => P(k, k % 2 ? r * 0.44 : r));
  const cy = drop + r;
  const glow = 0.9 + 0.1 * noise1(t * 0.12, seed);
  return (
    <g transform={`translate(${x} ${y}) rotate(${(noise1(t * 0.022, seed) * 3.4).toFixed(2)})`} opacity={o}>
      <ellipse cx={0} cy={cy} rx={r * 3} ry={r * 3} fill={`url(#stGlow-${tone})`} opacity={0.6 * glow} style={{ mixBlendMode: "screen" }} />
      <path d={`M0 0 V${cy - r + 2}`} stroke="#3a332a" strokeWidth={2} />
      <g transform={`translate(0 ${cy})`}>
        {Array.from({ length: 5 }, (_, k) => {
          const o1 = pts[k * 2];
          const iR = pts[k * 2 + 1];
          const iL = pts[(k * 2 + 9) % 10];
          return (
            <g key={k}>
              <path d={`M0 0 L${o1[0]} ${o1[1]} L${iR[0]} ${iR[1]} Z`} fill={pal[1]} />
              <path d={`M0 0 L${o1[0]} ${o1[1]} L${iL[0]} ${iL[1]} Z`} fill={pal[2]} />
              {/* the pierced pattern: light through the paper */}
              {[0.34, 0.5, 0.66].map((u) => (
                <circle key={u} cx={o1[0] * u} cy={o1[1] * u} r={r * 0.045 * (1.3 - u * 0.6)} fill={pal[0]} />
              ))}
            </g>
          );
        })}
        <circle r={r * 0.62} fill={`url(#stCore-${tone})`} opacity={0.95 * glow} style={{ mixBlendMode: "screen" }} />
        <path d={`M0 ${r * 0.42} L0 ${r * 0.98}`} stroke={pal[1]} strokeWidth={r * 0.05} />
        <path d={`M${-r * 0.07} ${r * 0.98} h${r * 0.14} l${r * 0.06} ${r * 0.42} h${-r * 0.26} z`} fill={pal[1]} opacity={0.9} />
      </g>
    </g>
  );
};

export const StreetDefs: React.FC = () => (
  <defs>
    {(
      [
        ["red", "#ff7a4e", "#e2361a"],
        ["cream", "#fff0c8", "#ffb54a"],
        ["gold", "#ffe08a", "#ffa41a"],
      ] as const
    ).map(([k, a, b]) => (
      <React.Fragment key={k}>
        <radialGradient id={`stGlow-${k}`}>
          <stop offset="0" stopColor={a} stopOpacity="0.55" />
          <stop offset="0.35" stopColor={b} stopOpacity="0.2" />
          <stop offset="1" stopColor={b} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`stCore-${k}`}>
          <stop offset="0" stopColor="#fffaf0" stopOpacity="1" />
          <stop offset="0.4" stopColor={a} stopOpacity="0.7" />
          <stop offset="1" stopColor={b} stopOpacity="0" />
        </radialGradient>
      </React.Fragment>
    ))}
    <radialGradient id="stBulb">
      <stop offset="0" stopColor="#fff6dc" stopOpacity="1" />
      <stop offset="0.22" stopColor="#ffcf7a" stopOpacity="0.6" />
      <stop offset="1" stopColor="#ff9a2a" stopOpacity="0" />
    </radialGradient>
    {/* it ends in black before the rect does: in the wide arrival shot the road's lower edge is in the frame */}
    <linearGradient id="stRoad" gradientUnits="userSpaceOnUse" x1={0} y1={1278} x2={0} y2={2180}>
      <stop offset="0" stopColor="#1b1d20" />
      <stop offset="0.118" stopColor="#101214" />
      <stop offset="0.534" stopColor="#050506" />
      <stop offset="1" stopColor="#000" />
    </linearGradient>
    <linearGradient id="stFade" gradientUnits="userSpaceOnUse" x1={0} y1={700} x2={0} y2={985}>
      <stop offset="0" stopColor="#000" stopOpacity="1" />
      <stop offset="0.42" stopColor="#000" stopOpacity="0.86" />
      <stop offset="1" stopColor="#000" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="stWarmV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffd08a" stopOpacity="0.95" />
      <stop offset="1" stopColor="#ff9a3a" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="stShut" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#30343a" />
      <stop offset="1" stopColor="#4a5057" />
    </linearGradient>
    <linearGradient id="stWin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffdf9e" />
      <stop offset="1" stopColor="#d98a35" />
    </linearGradient>
    <radialGradient id="stLamp">
      <stop offset="0" stopColor={REAL.sodium} stopOpacity="0.34" />
      <stop offset="1" stopColor={REAL.sodium} stopOpacity="0" />
    </radialGradient>
    <filter id="stFocus" colorInterpolationFilters="sRGB" x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation="3.6" />
    </filter>
    <filter id="stStreak" x="-50%" y="-10%" width="200%" height="120%">
      <feGaussianBlur stdDeviation="13 5" />
    </filter>
  </defs>
);

/* ---------------- the shops behind, out of focus ---------------- */
const Shop: React.FC<{ x: number; w: number; kind: "shutter" | "window" | "bakery"; hue?: string }> = ({ x, w, kind, hue = "#3b2f2a" }) => (
  <g>
    <rect x={x} y={700} width={w} height={540} fill={hue} />
    <rect x={x + 10} y={806} width={w - 20} height={78} rx={4} fill="#16181b" />
    <rect x={x + 10} y={806} width={w - 20} height={4} fill="#4a4f55" opacity={0.6} />
    {kind === "shutter" ? (
      <>
        <rect x={x + 26} y={900} width={w - 52} height={340} fill="url(#stShut)" />
        {Array.from({ length: 21 }, (_, i) => (
          <rect key={i} x={x + 26} y={904 + i * 16} width={w - 52} height={5} fill="#14161a" opacity={0.6} />
        ))}
        <rect x={x + w / 2 - 34} y={1206} width={68} height={12} rx={3} fill="#0d0f11" />
      </>
    ) : (
      <>
        <rect x={x + 26} y={900} width={w - 52} height={340} fill="#1a1410" />
        <rect x={x + 36} y={912} width={w - 72} height={236} fill="url(#stWin)" />
        {/* shelves with goods as dark shapes against the light */}
        {[992, 1068].map((sy, r) => (
          <g key={sy}>
            <rect x={x + 36} y={sy} width={w - 72} height={6} fill="#5c3413" />
            {Array.from({ length: Math.floor((w - 90) / 34) }, (_, i) => (
              <rect key={i} x={x + 46 + i * 34} y={sy - 18 - 26 * rand(i + r * 9 + x)} width={24} height={18 + 26 * rand(i + r * 9 + x)} rx={kind === "bakery" ? 10 : 2} fill={["#a83a24", "#3f6f43", "#c98a2c", "#7a3a1c"][(i + r) % 4]} opacity={0.85} />
            ))}
          </g>
        ))}
        {kind === "window" && (
          <g>
            <path d={`M${x + w - 108} 1148 l52 -196 l52 196 z`} fill="#24532f" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <circle key={i} cx={x + w - 56 + (i % 2 ? 1 : -1) * (6 + i * 5)} cy={992 + i * 27} r={5.5} fill={i % 3 === 0 ? "#ffde8a" : i % 3 === 1 ? "#e2402c" : "#fff3d2"} />
            ))}
          </g>
        )}
        <rect x={x + 26} y={1148} width={w - 52} height={92} fill="#241a14" />
        <path d={`M${x + 36} 912 V1148 M${x + w / 2} 912 V1148 M${x + w - 36} 912 V1148`} stroke="#1a1410" strokeWidth={8} />
      </>
    )}
  </g>
);

const SHOPS: { x: number; w: number; kind: "shutter" | "window" | "bakery"; hue: string }[] = [
  { x: -420, w: 330, kind: "window", hue: "#2f2a2c" },
  { x: -90, w: 372, kind: "shutter", hue: "#33302c" },
  { x: 282, w: 396, kind: "shutter", hue: "#2b2c30" },
  { x: 678, w: 420, kind: "window", hue: "#352b26" },
  { x: 1098, w: 360, kind: "shutter", hue: "#2c2e31" },
  { x: 1458, w: 372, kind: "shutter", hue: "#332e2a" },
  { x: 1830, w: 400, kind: "bakery", hue: "#2e2a2c" },
  { x: 2230, w: 380, kind: "shutter", hue: "#2f302f" },
];
const LIT = [
  { x: -390, w: 270 },
  { x: 714, w: 348 },
  { x: 1866, w: 328 },
];
const STARS: { x: number; r: number; drop: number; tone: "red" | "cream" | "gold"; seed: number }[] = [
  { x: 62, r: 38, drop: 22, tone: "red", seed: 3 },
  { x: 318, r: 50, drop: 10, tone: "cream", seed: 5 },
  { x: 842, r: 56, drop: 6, tone: "gold", seed: 8 },
  { x: 1086, r: 40, drop: 26, tone: "red", seed: 12 },
  { x: 1262, r: 44, drop: 8, tone: "cream", seed: 15 },
  { x: 2098, r: 48, drop: 14, tone: "red", seed: 19 },
  { x: 2330, r: 44, drop: 10, tone: "gold", seed: 23 },
];

/* ---------------- Santa's sleigh and one reindeer, facing left, standing on GROUND ---------------- */
export const Sleigh: React.FC = () => {
  const leg = (d: string, w = 12) => <path d={d} stroke="#6a432a" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <g>
      <defs>
        <linearGradient id="slRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5a3c" />
          <stop offset="0.5" stopColor="#d02a1c" />
          <stop offset="1" stopColor="#8f140e" />
        </linearGradient>
        <linearGradient id="slGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe6a0" />
          <stop offset="1" stopColor="#c98a24" />
        </linearGradient>
        <linearGradient id="slSack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3e2c0" />
          <stop offset="0.6" stopColor="#d2b27e" />
          <stop offset="1" stopColor="#9a7848" />
        </linearGradient>
        <linearGradient id="slFur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c08a5a" />
          <stop offset="1" stopColor="#7a4d2e" />
        </linearGradient>
      </defs>
      {/* the sack of presents, behind the seat */}
      <path d="M632 1156 C 598 1112, 616 1056, 668 1044 C 690 1040, 706 1034, 716 1018 L 700 990 C 716 998, 726 982, 742 990 C 754 980, 768 996, 782 986 L 768 1016 C 780 1034, 800 1036, 816 1050 C 850 1078, 856 1120, 834 1160 Z" fill="url(#slSack)" />
      <path d="M690 1056 C 676 1084, 670 1112, 676 1150 M744 1044 C 742 1080, 746 1116, 742 1152 M790 1056 C 804 1084, 808 1114, 800 1150" stroke="#8a6a3c" strokeWidth={4} fill="none" opacity={0.6} />
      <path d="M712 1022 Q 742 1034 772 1018" stroke="#d63420" strokeWidth={11} fill="none" strokeLinecap="round" />
      <rect x={574} y={1086} width={66} height={62} fill="#2f8a4e" transform="rotate(-6 607 1117)" />
      <path d="M607 1082 L610 1148 M574 1120 L641 1112" stroke="#ffe08a" strokeWidth={8} />
      {/* the sleigh: a high curled back, a dipped side, a scrolled front */}
      <path d="M412 1128 C 392 1104, 404 1074, 434 1078 C 460 1082, 458 1112, 474 1132 C 492 1152, 540 1158, 600 1156 L 760 1154 C 818 1150, 846 1122, 854 1072 C 858 1036, 878 1020, 900 1030 C 926 1042, 924 1090, 916 1136 C 908 1192, 880 1226, 826 1230 L 520 1230 C 464 1228, 432 1190, 412 1128 Z" fill="url(#slRed)" />
      <path d="M412 1128 C 392 1104, 404 1074, 434 1078 C 460 1082, 458 1112, 474 1132 C 492 1152, 540 1158, 600 1156 L 760 1154 C 818 1150, 846 1122, 854 1072 C 858 1036, 878 1020, 900 1030" stroke="url(#slGold)" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M470 1190 C 560 1216, 760 1214, 868 1182" stroke="url(#slGold)" strokeWidth={5} fill="none" opacity={0.9} />
      {/* struts and the long runner with its curl */}
      <path d="M520 1228 L506 1282 M664 1230 L664 1284 M806 1230 L820 1282" stroke="url(#slGold)" strokeWidth={9} strokeLinecap="round" />
      <path d="M918 1290 L430 1290 C 372 1290, 344 1262, 350 1222 C 354 1196, 384 1192, 390 1212 C 394 1226, 380 1234, 372 1226" stroke="url(#slGold)" strokeWidth={12} fill="none" strokeLinecap="round" />
      {/* the rein */}
      <path d="M414 1118 C 370 1120, 330 1118, 300 1108 M414 1130 C 360 1150, 300 1146, 246 1118" stroke="#ffe08a" strokeWidth={4} fill="none" />
      {/* the reindeer, trotting */}
      {leg("M298 1158 L326 1202 L304 1244 L320 1290")}
      {leg("M238 1164 L250 1212 L238 1250 L244 1292")}
      <path d="M214 1120 C 222 1100, 262 1094, 300 1100 C 326 1104, 338 1118, 336 1138 C 334 1162, 316 1174, 292 1172 C 266 1176, 240 1174, 224 1162 C 206 1150, 206 1134, 214 1120 Z" fill="url(#slFur)" />
      <path d="M210 1152 C 196 1130, 190 1108, 182 1088 L 208 1070 C 216 1088, 232 1100, 252 1104 Z" fill="url(#slFur)" />
      <path d="M212 1070 C 206 1054, 188 1050, 176 1058 C 162 1066, 148 1080, 141 1088 C 136 1095, 143 1103, 152 1101 C 166 1100, 178 1098, 188 1094 C 202 1090, 214 1084, 212 1070 Z" fill="#b07c4e" />
      <circle cx={142} cy={1093} r={6} fill="#d63420" />
      <path d="M208 1060 q18 -10 26 2 q-10 10 -24 6 z" fill="#8a5a36" />
      {leg("M290 1162 L284 1212 L300 1250 L288 1292")}
      {leg("M230 1160 L206 1200 L182 1206 L174 1238")}
      <path d="M334 1116 q14 -8 16 -20 q8 14 -8 30 z" fill="#f1e2cc" />
      <path d="M196 1054 C 200 1032, 220 1022, 224 994 M203 1034 C 194 1026, 188 1016, 190 1004 M219 1012 C 210 1004, 206 994, 208 984 M206 1056 C 216 1040, 238 1034, 246 1010 M226 1040 C 238 1042, 248 1036, 254 1028" stroke="#e8d2ac" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M220 1096 C 214 1118, 214 1140, 226 1162" stroke="#d63420" strokeWidth={9} fill="none" />
      <circle cx={217} cy={1130} r={6} fill="#ffe08a" />
    </g>
  );
};

/* ---------------- the wet road ---------------- */
/** What stands on the road, mirrored in it: rippled, and gone after a couple of metres. */
export const Mirror: React.FC<{ id: string; t: number; x0: number; x1: number; ripple?: number; o?: number; depth?: number; children: React.ReactNode }> = ({ id, t, x0, x1, ripple = 1, o = 0.7, depth = 270, children }) => (
  <g>
    <defs>
      <linearGradient id={`${id}G`} gradientUnits="userSpaceOnUse" x1={0} y1={GROUND} x2={0} y2={GROUND + depth}>
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.55" stopColor="#bbb" />
        <stop offset="1" stopColor="#000" />
      </linearGradient>
      <mask id={`${id}M`} maskUnits="userSpaceOnUse" x={x0} y={GROUND - 4} width={x1 - x0} height={depth + 8}>
        <rect x={x0} y={GROUND - 4} width={x1 - x0} height={depth + 8} fill={`url(#${id}G)`} />
      </mask>
      <filter id={`${id}R`} filterUnits="userSpaceOnUse" x={x0} y={GROUND - 10} width={x1 - x0} height={depth + 170}>
        <feTurbulence type="fractalNoise" baseFrequency="0.0055 0.062" numOctaves="2" seed="7" result="n" />
        <feOffset in="n" dx={0} dy={-(t * 0.42) % 150} result="m" />
        <feDisplacementMap in="SourceGraphic" in2="m" scale={15 * ripple} xChannelSelector="R" yChannelSelector="G" />
        <feGaussianBlur stdDeviation={`${1.2 + 1.2 * ripple} ${2 + 1.6 * ripple}`} />
      </filter>
    </defs>
    <g mask={`url(#${id}M)`} opacity={o}>
      <g filter={`url(#${id}R)`}>
        <g transform={`matrix(1 0 0 -1 0 ${GROUND * 2 + 4})`}>{children}</g>
      </g>
      {/* Chromium leaves the last pixel row of a masked group unmasked: without this empty rect that row was the
          rope on top of the parcels, a bright dash far down the road */}
      <rect x={x0} y={GROUND - 4} width={x1 - x0} height={depth + 260} fill="#000" fillOpacity={0.003} />
    </g>
  </g>
);

/* ---------------- the mini-truck with the parcels ---------------- */
const Carton: React.FC<{ x: number; y: number; w: number; h: number; wrap?: "red" | "green" }> = ({ x, y, w, h, wrap }) => {
  const face = wrap === "red" ? "#b3271c" : wrap === "green" ? "#1f6a42" : "#b78a58";
  const tape = wrap ? "#ffd98a" : "#d9b98a";
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={face} />
      <rect x={x} y={y - h} width={w} height={h} fill="url(#vnShade)" />
      <rect x={x + w * 0.44} y={y - h} width={w * (wrap ? 0.12 : 0.13)} height={wrap ? h : h * 0.34} fill={tape} opacity={wrap ? 1 : 0.75} />
      {wrap && <rect x={x} y={y - h * 0.58} width={w} height={h * 0.14} fill={tape} />}
      {wrap && <path d={`M${x + w * 0.5} ${y - h} c -8 -22, -34 -20, -26 -4 c 4 6, 16 6, 26 4 c 8 -22, 34 -20, 26 -4 c -4 6, -16 6, -26 4 z`} fill={tape} />}
      <rect x={x} y={y - h} width={w} height={h} fill="none" stroke="#000" strokeWidth={1.6} opacity={0.35} />
      {!wrap && <path d={`M${x + w - 34} ${y - 14} h20 M${x + w - 34} ${y - 20} h14`} stroke="#5c3f22" strokeWidth={2.6} opacity={0.8} />}
    </g>
  );
};

/** A loaded Indian mini-truck in side view, nose left, 3.8 m long and 1.85 m to the cab roof. x0 = its nose. */
export const MiniTruck: React.FC<{ x0: number; t: number; lights?: number; wheel?: number; beam?: number }> = ({ x0, t, lights = 1, wheel = 0, beam = 1 }) => {
  const CAB = "M12 1262 L2 1242 L1 1186 Q3 1150 20 1124 L52 1102 L112 966 Q118 950 134 949 L230 948 Q246 950 247 966 L248 1262 L163 1262 A66 66 0 1 0 39 1262 Z";
  return (
    <g transform={`translate(${x0} 0)`}>
      <defs>
        <linearGradient id="vnBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f5f6" />
          <stop offset="0.45" stopColor="#c9ced3" />
          <stop offset="1" stopColor="#596068" />
        </linearGradient>
        <linearGradient id="vnShade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      <ellipse cx={366} cy={GROUND + 1} rx={356} ry={12} fill="#000" opacity={0.85} filter="url(#txSoft)" />
      {/* chassis */}
      <rect x={240} y={1206} width={468} height={20} fill="#1b1e21" />
      <rect x={300} y={1226} width={92} height={30} rx={4} fill="#22262a" />
      {/* parcels, roped down */}
      <Carton x={270} y={1188} w={132} h={104} />
      <Carton x={404} y={1188} w={150} h={122} />
      <Carton x={556} y={1188} w={148} h={96} />
      <Carton x={286} y={1084} w={112} h={84} wrap="red" />
      <Carton x={404} y={1066} w={124} h={96} />
      <Carton x={534} y={1092} w={124} h={92} wrap="green" />
      <Carton x={430} y={970} w={86} h={50} />
      <path d="M316 1120 L424 966 L434 918 H512 L522 966 L620 1120" stroke="#e2d3ae" strokeWidth={4} fill="none" strokeLinejoin="round" opacity={0.85} />
      <path d="M474 918 V1120" stroke="#e2d3ae" strokeWidth={3.4} opacity={0.7} />
      {/* the drop-side load bed */}
      <rect x={256} y={1040} width={9} height={152} fill="#aab1b7" />
      <rect x={258} y={1118} width={456} height={76} rx={3} fill="url(#vnBody)" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={284 + i * 49} y={1122} width={6} height={68} fill="#6b727a" opacity={0.55} />
      ))}
      <rect x={258} y={1118} width={456} height={6} fill="#fff" opacity={0.7} />
      <rect x={258} y={1190} width={456} height={18} fill="#33383d" />
      <rect x={700} y={1150} width={14} height={34} rx={3} fill={REAL.tailRed} opacity={0.6 + 0.4 * lights} />
      {/* the cab, its wheel housing first (dark, or the street shows through the arch) */}
      <path d="M166 1263 A69 69 0 1 0 36 1263 Z" fill="#08090b" />
      <path d={CAB} fill="url(#vnBody)" />
      <path d="M20 1124 L52 1102 L112 966 Q118 950 134 949 L230 948" stroke="#fff" strokeWidth={2.8} fill="none" opacity={0.85} />
      <path d="M66 1100 L122 972 L226 968 L226 1096 Z" fill="#0a0c0e" />
      <path d="M78 1094 L128 980 L220 976 L220 1090 Z" fill="url(#txGlass)" />
      <path d="M100 1092 L146 980 L170 979 L126 1091 Z" fill="#fff" opacity={0.08} />
      <path d="M62 1106 L64 1180 M232 966 L234 1240 M64 1100 H240" stroke="#6b727a" strokeWidth={1.6} fill="none" opacity={0.8} />
      <rect x={186} y={1118} width={34} height={8} rx={4} fill="#22262a" />
      <path d="M54 1080 l-16 -4 q-6 0 -6 8 v26 q0 6 7 6 l14 -4 z" fill="#17191c" />
      <path d="M4 1150 Q8 1136 24 1130 L44 1130 L40 1164 L4 1170 Z" fill="#e8edf1" stroke="#6b727a" strokeWidth={1.4} opacity={0.45 + 0.55 * lights} />
      <path d="M0 1206 L60 1200 L52 1240 L4 1244 Z" fill="#17191c" />
      <circle cx={24} cy={1222} r={6} fill="#dfe5ea" opacity={0.7} />
      {[101, 556].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={1246} r={54} fill="url(#txTyre)" />
          <circle cx={cx} cy={1246} r={33} fill="#c9ced3" />
          <circle cx={cx} cy={1246} r={33} fill="none" stroke="#5d646b" strokeWidth={3} />
          <g transform={`rotate(${wheel} ${cx} 1246)`}>
            {Array.from({ length: 6 }, (_, i) => (
              <ellipse key={i} cx={cx} cy={1224} rx={5} ry={6.5} fill="#22262a" transform={`rotate(${i * 60} ${cx} 1246)`} />
            ))}
          </g>
          <circle cx={cx} cy={1246} r={9} fill="#6b727a" />
        </g>
      ))}
      <g style={{ mixBlendMode: "screen" }} opacity={lights}>
        {beam > 0 && <polygon points="16,1144 16,1160 -500,1330 -500,1080" fill="url(#txBeam)" filter="url(#txSoft)" />}
        <ellipse cx={20} cy={1150} rx={58} ry={36} fill="#fff1d2" opacity={0.5} filter="url(#txSoft)" />
        <ellipse cx={707} cy={1166} rx={44} ry={40} fill="url(#txRed)" opacity={0.5 + 0.06 * Math.sin(t * 0.2)} />
      </g>
    </g>
  );
};

/* ---------------- the whole street ---------------- */
export const Street: React.FC<{ t: number; taxi: Omit<TaxiProps, "t">; sleigh?: number; ripple?: number; glow?: number; van?: boolean }> = ({ t, taxi, sleigh = 0, ripple = 1, glow = 1, van = true }) => (
  <g>
    <StreetDefs />
    <g filter="url(#stFocus)">
      {SHOPS.map((s) => (
        <Shop key={s.x} {...s} />
      ))}
      {/* the footpath and its painted kerb */}
      <rect x={-600} y={1240} width={3400} height={26} fill="#3a3834" />
      <rect x={-600} y={1240} width={3400} height={3} fill="#6a655c" opacity={0.6} />
      {Array.from({ length: 32 }, (_, i) => (
        <rect key={i} x={-600 + i * 108} y={1266} width={54} height={14} fill="#8f7a2c" opacity={0.75} />
      ))}
      <rect x={-600} y={1266} width={3400} height={14} fill="#0c0d0e" opacity={0.45} />
    </g>
    {/* night: only the bottom of the row is lit */}
    <rect x={-700} y={500} width={3600} height={786} fill="#03050a" opacity={0.52} />
    {LIT.map((l) => (
      <rect key={l.x} x={l.x - 30} y={890} width={l.w + 60} height={350} fill="url(#stLamp)" opacity={0.9} style={{ mixBlendMode: "screen" }} />
    ))}
    <rect x={-700} y={500} width={3600} height={490} fill="url(#stFade)" />
    {/* the string of bulbs and the star lanterns */}
    <path
      d={Array.from({ length: 9 }, (_, i) => {
        const x = WIRE.x0 + i * WIRE.span;
        return `M${x} ${WIRE.y} Q ${x + WIRE.span / 2} ${WIRE.y + WIRE.sag * 2} ${x + WIRE.span} ${WIRE.y}`;
      }).join(" ")}
      stroke="#2a251f"
      strokeWidth={2.4}
      fill="none"
    />
    {Array.from({ length: 82 }, (_, i) => {
      const x = WIRE.x0 + 16 + i * 36.4;
      const y = wireY(x) + 7;
      const k = glow * (0.8 + 0.2 * noise1(t * 0.09 + i, 21));
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={19} fill="url(#stBulb)" opacity={0.7 * k} style={{ mixBlendMode: "screen" }} />
          <circle cx={x} cy={y} r={4} fill="#fff0cc" opacity={0.55 + 0.45 * k} />
        </g>
      );
    })}
    {STARS.map((s) => (
      <StarLantern key={s.x} x={s.x} y={wireY(s.x)} r={s.r} drop={s.drop} t={t} tone={s.tone} seed={s.seed} o={0.4 + 0.6 * glow} />
    ))}

    {/* the wet road with the lights in it */}
    <rect x={-700} y={1280} width={3600} height={1000} fill="url(#stRoad)" />
    <g filter="url(#stStreak)" style={{ mixBlendMode: "screen" }} opacity={glow}>
      {LIT.map((l) => (
        <rect key={l.x} x={l.x + 20} y={1284} width={l.w - 40} height={220} fill="url(#stWarmV)" opacity={0.3} />
      ))}
      {STARS.map((s) => (
        <rect key={s.x} x={s.x - s.r * 0.4} y={1296} width={s.r * 0.8} height={250} fill="url(#stWarmV)" opacity={s.tone === "red" ? 0.16 : 0.3} />
      ))}
    </g>
    {sleigh < 1 && (
      <Mirror id="mrT" t={t} x0={40} x1={1040} ripple={ripple} o={0.5 * (1 - sleigh)}>
        <Taxi t={t} {...taxi} inner={0} beam={0} />
      </Mirror>
    )}
    {sleigh > 0 && (
      <Mirror id="mrS" t={t} x0={40} x1={1040} ripple={ripple * 0.8} o={0.92 * sleigh} depth={330}>
        <Sleigh />
      </Mirror>
    )}
    {van && (
      <Mirror id="mrV" t={t} x0={VAN_X - 60} x1={VAN_X + 790} ripple={1} o={0.42}>
        <MiniTruck x0={VAN_X} t={t} beam={0} />
      </Mirror>
    )}
    {van && <MiniTruck x0={VAN_X} t={t} />}
    <Taxi t={t} {...taxi} />
  </g>
);
