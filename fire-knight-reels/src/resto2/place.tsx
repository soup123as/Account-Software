import React from "react";
import { REAL, noise1, rand } from "../fk/theme";

/**
 * The restaurant from the street at night. `open` 1 = Friday service: warm windows, guests and pendant
 * lamps seen through the glass, the sign lit, a neon OPEN in the window. `open` 0 = the morning after:
 * dark glass, chairs up on the tables, and the CLOSED sign swinging on the door.
 * People are silhouettes through glass only. World = frame coordinates.
 */
export const DOOR = { x: 540, y: 1200 };
export const Front: React.FC<{ t: number; open?: number }> = ({ t, open = 1 }) => {
  const o = open;
  const swing = Math.sin(t * 0.06) * 3.2 * (0.6 + 0.4 * noise1(t * 0.02, 2));
  const flick = 0.92 + 0.08 * noise1(t * 0.2, 3);
  // what you see through one pane: warm room, lamps, heads at tables
  const inside = (x: number, w: number, y: number, h: number, k: number) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#0c1014" />
      <g opacity={o}>
        <rect x={x} y={y} width={w} height={h} fill="url(#ftWarm)" />
        {[0.28, 0.72].map((fx, i) => (
          <g key={i}>
            <line x1={x + w * fx} y1={y} x2={x + w * fx} y2={y + h * 0.2} stroke="#3a2a1c" strokeWidth={3} />
            <path d={`M${x + w * fx - 24} ${y + h * 0.26} Q ${x + w * fx} ${y + h * 0.16} ${x + w * fx + 24} ${y + h * 0.26} Z`} fill="#f6d9a4" />
            <ellipse cx={x + w * fx} cy={y + h * 0.3} rx={70} ry={54} fill="#ffe2b0" opacity={0.3 * flick} />
          </g>
        ))}
        {/* tables and the people at them, as shapes against the light */}
        {[0.3, 0.74].map((fx, i) => {
          const cx = x + w * fx;
          const by = y + h * 0.78;
          const sway = Math.sin(t * 0.05 + i * 2 + k) * 1.6;
          return (
            <g key={i} fill="#2a1a10">
              <rect x={cx - 46} y={by - 6} width={92} height={8} rx={3} />
              <rect x={cx - 4} y={by} width={8} height={h * 0.22} />
              {[-1, 1].map((d) => (
                <g key={d} transform={`translate(${sway * d} 0)`}>
                  <ellipse cx={cx + d * 58} cy={by - 86} rx={17} ry={20} />
                  <path d={`M${cx + d * 58 - 28} ${by + h * 0.22} Q ${cx + d * 58 - 30} ${by - 60} ${cx + d * 58} ${by - 62} Q ${cx + d * 58 + 30} ${by - 60} ${cx + d * 58 + 28} ${by + h * 0.22} Z`} />
                </g>
              ))}
            </g>
          );
        })}
      </g>
      {/* closed: chairs up on the tables */}
      <g opacity={(1 - o) * 0.8}>
        {[0.3, 0.74].map((fx, i) => {
          const cx = x + w * fx;
          const by = y + h * 0.78;
          return (
            <g key={i}>
              <rect x={cx - 46} y={by - 6} width={92} height={8} rx={3} fill="#3d3027" />
              <rect x={cx - 4} y={by} width={8} height={h * 0.22} fill="#2a211b" />
              {[-24, 24].map((d) => (
                <g key={d} stroke="#4a4038" strokeWidth={6} strokeLinecap="round" fill="none">
                  <path d={`M${cx + d - 15} ${by - 6} V${by - 60} M${cx + d + 15} ${by - 6} V${by - 60}`} />
                  <rect x={cx + d - 18} y={by - 16} width={36} height={8} rx={3} fill="#4a4038" stroke="none" />
                </g>
              ))}
            </g>
          );
        })}
      </g>
      <rect x={x} y={y} width={w} height={h} fill="url(#ftSheen)" />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id="ftWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b2824" />
          <stop offset="1" stopColor="#1b1916" />
        </linearGradient>
        <linearGradient id="ftWarm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a2a" />
          <stop offset="0.5" stopColor="#c98a42" />
          <stop offset="1" stopColor="#6a4220" />
        </linearGradient>
        <linearGradient id="ftSheen" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#cfe6ff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#cfe6ff" stopOpacity="0.1" />
          <stop offset="0.55" stopColor="#cfe6ff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#cfe6ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ftAwn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f4a3e" />
          <stop offset="1" stopColor="#1a2b24" />
        </linearGradient>
        <radialGradient id="ftNight" gradientUnits="userSpaceOnUse" cx={540} cy={1120} r={980}>
          <stop offset="0" stopColor="#03050a" stopOpacity={0.05 + 0.1 * (1 - o)} />
          <stop offset="0.5" stopColor="#03050a" stopOpacity={0.42 + 0.14 * (1 - o)} />
          <stop offset="1" stopColor="#03050a" stopOpacity="0.94" />
        </radialGradient>
        <radialGradient id="ftSpill">
          <stop offset="0" stopColor="#ffd59a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ftLamp">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <filter id="ftGlow" x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <pattern id="ftBrick" width="84" height="44" patternUnits="userSpaceOnUse">
          <rect width="84" height="44" fill="#3a2a24" />
          <rect x="2" y="2" width="80" height="18" fill="#4a332b" />
          <rect x="-40" y="24" width="80" height="18" fill="#44302a" />
          <rect x="44" y="24" width="80" height="18" fill="#523a30" />
          <rect x="2" y="2" width="80" height="3" fill="#6a4a3e" opacity="0.6" />
          <rect x="44" y="24" width="80" height="3" fill="#6a4a3e" opacity="0.6" />
        </pattern>
        <linearGradient id="ftWet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ftCone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </linearGradient>
        <filter id="ftBlurW" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="9 3" />
        </filter>
      </defs>
      {/* facade, pavement */}
      <rect x={-300} y={400} width={1680} height={1200} fill="url(#ftWall)" />
      <rect x={-300} y={400} width={1680} height={1160} fill="url(#ftBrick)" opacity={0.75} />
      <rect x={-300} y={1500} width={1680} height={60} fill="#1f1c19" />
      <rect x={-300} y={1560} width={1680} height={500} fill="#141312" />
      <rect x={-300} y={1556} width={1680} height={8} fill="#3a352f" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line key={i} x1={-200 + i * 210} y1={1564} x2={-320 + i * 250} y2={1920} stroke="#0a0a09" strokeWidth={2} />
      ))}
      {/* the sign band */}
      <rect x={110} y={742} width={860} height={92} rx={8} fill="#141312" />
      <text x={540} y={812} textAnchor="middle" fontFamily="FK Anton" fontSize={70} letterSpacing="0.2em" fill="#5a5448">
        RESTAURANT
      </text>
      <g opacity={o * flick}>
        <text x={540} y={812} textAnchor="middle" fontFamily="FK Anton" fontSize={70} letterSpacing="0.2em" fill="#ffe2b0" filter="url(#ftGlow)">
          RESTAURANT
        </text>
        <text x={540} y={812} textAnchor="middle" fontFamily="FK Anton" fontSize={70} letterSpacing="0.2em" fill="#fff4dc">
          RESTAURANT
        </text>
      </g>
      {/* string lights */}
      <path d="M-40 880 Q 250 950 540 876 Q 830 950 1120 880" stroke="#1a1714" strokeWidth={3} fill="none" />
      {Array.from({ length: 13 }).map((_, i) => {
        const u = i / 12;
        const x = -40 + u * 1160;
        const y = 880 + Math.sin(u * Math.PI * 2 - Math.PI / 2) * 0 + (u < 0.5 ? Math.sin(u * 2 * Math.PI) : Math.sin((u - 0.5) * 2 * Math.PI)) * 36;
        const tw = 0.8 + 0.2 * Math.sin(t * 0.15 + i * 1.9);
        return (
          <g key={i} opacity={0.25 + 0.75 * o}>
            <circle cx={x} cy={y + 8} r={7} fill="#ffe2b0" opacity={tw} />
            <circle cx={x} cy={y + 8} r={18} fill="#ffcf8a" opacity={0.25 * tw * o} />
          </g>
        );
      })}
      {/* awning over the door */}
      <polygon points="286,862 794,862 834,930 246,930" fill="url(#ftAwn)" />
      {Array.from({ length: 9 }).map((_, i) => (
        <polygon key={i} points={`${286 + i * 56.4},862 ${286 + i * 56.4 + 28},862 ${246 + i * 65.3 + 32},930 ${246 + i * 65.3},930`} fill="#e8e2d2" opacity={0.16} />
      ))}
      <path d="M246 930 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.6 0 q16 16 32.8 0" fill="#1a2b24" />
      {/* windows */}
      {[
        { x: 24, w: 256 },
        { x: 800, w: 256 },
      ].map((wd, i) => (
        <g key={i}>
          {inside(wd.x, wd.w, 960, 470, i)}
          <rect x={wd.x} y={960} width={wd.w} height={470} fill="none" stroke="#3d3a36" strokeWidth={10} />
          <line x1={wd.x + wd.w / 2} y1={960} x2={wd.x + wd.w / 2} y2={1430} stroke="#3d3a36" strokeWidth={6} />
        </g>
      ))}
      {/* neon OPEN in the left window */}
      <g transform="translate(86 1010)">
        <rect x={-10} y={-34} width={150} height={56} rx={10} fill="#0c0d0f" opacity={0.6 * o} />
        <g opacity={o * (0.9 + 0.1 * Math.sin(t * 0.9))}>
          <text x={65} y={8} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={42} letterSpacing="0.08em" fill="#ff5a4e" filter="url(#ftGlow)">
            OPEN
          </text>
          <text x={65} y={8} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={42} letterSpacing="0.08em" fill="#ffd0c8">
            OPEN
          </text>
        </g>
      </g>
      {/* the double door */}
      <rect x={316} y={930} width={448} height={630} fill="#23201c" />
      {inside(336, 408, 950, 610, 3)}
      <rect x={336} y={950} width={408} height={610} fill="none" stroke="#5a544c" strokeWidth={8} />
      <line x1={540} y1={950} x2={540} y2={1560} stroke="#5a544c" strokeWidth={8} />
      <rect x={510} y={1200} width={10} height={120} rx={5} fill="#c9c4b8" />
      <rect x={560} y={1200} width={10} height={120} rx={5} fill="#c9c4b8" />
      {/* wall lamps either side of the door */}
      {[296, 784].map((x) => (
        <g key={x}>
          <rect x={x - 5} y={1040} width={10} height={26} fill="#1a1714" />
          <path d={`M${x - 20} 1066 H${x + 20} L${x + 13} 1100 H${x - 13} Z`} fill="#2a2622" stroke="#6a6258" strokeWidth={1.6} />
          <rect x={x - 11} y={1070} width={22} height={26} rx={3} fill="#ffe2b0" opacity={0.2 + 0.8 * o} />
          <polygon points={`${x - 13},1100 ${x + 13},1100 ${x + 110},1500 ${x - 110},1500`} fill="url(#ftCone)" opacity={0.5 * o} style={{ mixBlendMode: "screen" }} />
        </g>
      ))}
      {/* the menu, framed by the door */}
      <rect x={196} y={1150} width={84} height={120} rx={4} fill="#1a1714" stroke="#8a7a5a" strokeWidth={3} />
      <rect x={206} y={1160} width={64} height={100} fill="#efe9d9" opacity={0.3 + 0.6 * o} />
      {[0, 1, 2, 3, 4, 5].map((r) => (
        <rect key={r} x={212} y={1172 + r * 14} width={r % 2 ? 36 : 50} height={4} rx={2} fill="#5a4a3a" opacity={0.7} />
      ))}
      {/* planters */}
      {[262, 818].map((x) => (
        <g key={x}>
          <rect x={x - 34} y={1470} width={68} height={90} rx={6} fill="#2a2622" stroke="#4a443c" strokeWidth={2} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <ellipse key={i} cx={x - 30 + rand(i + x) * 60} cy={1440 - rand(i * 3 + x) * 70} rx={24} ry={20} fill={i % 2 ? "#2f4a33" : "#3b5a3d"} />
          ))}
        </g>
      ))}
      {/* the CLOSED sign (the morning after) */}
      {o < 0.98 && (
        <g transform={`rotate(${swing} 540 990)`} opacity={1 - o}>
          <path d="M540 990 L450 1086 M540 990 L630 1086" stroke="#c9c4b8" strokeWidth={3} />
          <circle cx={540} cy={990} r={7} fill="#d9d4c8" />
          <rect x={404} y={1086} width={272} height={124} rx={12} fill="#f4f2ea" />
          <rect x={414} y={1096} width={252} height={104} rx={8} fill="none" stroke={REAL.lampRed} strokeWidth={4} />
          <text x={540} y={1176} textAnchor="middle" fontFamily="FK Anton" fontSize={84} letterSpacing="0.06em" fill={REAL.lampRed}>
            CLOSED
          </text>
        </g>
      )}
      {/* wet pavement: the lit glass mirrored in it */}
      <g filter="url(#ftBlurW)" opacity={o}>
        <rect x={40} y={1568} width={230} height={260} fill="url(#ftWet)" opacity={0.6} />
        <rect x={816} y={1568} width={230} height={260} fill="url(#ftWet)" opacity={0.6} />
        <rect x={350} y={1568} width={380} height={320} fill="url(#ftWet)" opacity={0.85} />
      </g>
      {/* night */}
      <rect x={-300} y={300} width={1680} height={1700} fill="url(#ftNight)" />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={540} cy={1640} rx={520} ry={120} fill="url(#ftSpill)" opacity={0.7 * o * flick} />
        <ellipse cx={150} cy={1600} rx={220} ry={70} fill="url(#ftSpill)" opacity={0.45 * o} />
        <ellipse cx={930} cy={1600} rx={220} ry={70} fill="url(#ftSpill)" opacity={0.45 * o} />
        <ellipse cx={540} cy={1090} rx={420} ry={360} fill="url(#ftLamp)" opacity={0.75 * (1 - o)} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */

const SKIN = ["#b98562", "#a8744f", "#c99a76", "#8f6244"];
const HAIR = ["#1f1611", "#2a1c12", "#15100c", "#3a2a1c"];

/** A guest seated at a table, side view, no facial features. `dir` 1 faces right. */
const Guest: React.FC<{ x: number; floor: number; dir: number; k: number; t: number; shirt: string; long?: boolean }> = ({ x, floor, dir, k, t, shirt, long }) => {
  const seat = floor - 100;
  const lean = Math.sin(t * 0.05 + k * 1.7) * 2.4;
  const eat = Math.max(0, Math.sin(t * 0.09 + k * 2.3));
  const skin = SKIN[k % 4];
  const hair = HAIR[(k * 3) % 4];
  const hx = x + dir * (10 + lean);
  const hy = seat - 150;
  return (
    <g>
      {/* chair */}
      <rect x={x - dir * 34 - 5} y={seat - 110} width={10} height={210} rx={4} fill="#3a2a1e" />
      <rect x={x - 30} y={seat} width={62} height={10} rx={4} fill="#4a3626" />
      <rect x={x + dir * 26 - 4} y={seat + 8} width={8} height={92} fill="#3a2a1e" />
      {/* legs */}
      <rect x={Math.min(x, x + dir * 62) - 4} y={seat - 20} width={70} height={26} rx={12} fill="#22262e" />
      <rect x={x + dir * 62 - 13} y={seat - 6} width={26} height={100} rx={10} fill="#22262e" />
      <rect x={x + dir * 62 - (dir > 0 ? 12 : 24)} y={floor - 12} width={36} height={12} rx={5} fill="#0f1012" />
      {/* torso */}
      <path d={`M${x - 30} ${seat} Q ${x - 34 + dir * lean} ${seat - 118} ${x + dir * (4 + lean)} ${seat - 122} Q ${x + 36 + dir * lean} ${seat - 118} ${x + 30} ${seat} Z`} fill={shirt} />
      <path d={`M${x - 30} ${seat} Q ${x - 34 + dir * lean} ${seat - 118} ${x + dir * (4 + lean)} ${seat - 122} Q ${x + 36 + dir * lean} ${seat - 118} ${x + 30} ${seat} Z`} fill="url(#dnCloth)" />
      {/* arm to the table */}
      <path d={`M${x + dir * (8 + lean)} ${seat - 98} Q ${x + dir * 22} ${seat - 52} ${x + dir * 66} ${seat - 62 - eat * 26}`} stroke={shirt} strokeWidth={21} fill="none" strokeLinecap="round" />
      <circle cx={x + dir * 68} cy={seat - 63 - eat * 26} r={10} fill={skin} />
      {/* neck, head, hair */}
      <rect x={hx - 9} y={hy + 18} width={18} height={22} fill={skin} />
      <ellipse cx={hx} cy={hy} rx={21} ry={25} fill={skin} />
      <path d={`M${hx - 22} ${hy + 2} Q ${hx - 24} ${hy - 28} ${hx + dir * 2} ${hy - 27} Q ${hx + dir * 22} ${hy - 26} ${hx + dir * 20} ${hy - 10} Q ${hx} ${hy - 16} ${hx - dir * 8} ${hy + 6} Q ${hx - dir * 12} ${hy + 20} ${hx - dir * 20} ${hy + 14} Z`} fill={hair} />
      {long && <path d={`M${hx - dir * 6} ${hy - 20} Q ${hx - dir * 30} ${hy} ${hx - dir * 24} ${hy + 46} Q ${hx - dir * 8} ${hy + 40} ${hx - dir * 10} ${hy + 4} Z`} fill={hair} />}
    </g>
  );
};

/** A two-top: table, plates, glasses, a candle. */
const Table: React.FC<{ x: number; floor: number; t: number; k: number }> = ({ x, floor, t, k }) => {
  const top = floor - 165;
  return (
    <g>
      <rect x={x - 78} y={top} width={156} height={11} rx={4} fill="#7a5a40" />
      <rect x={x - 78} y={top} width={156} height={3} rx={1.5} fill="#b08a66" opacity={0.7} />
      <rect x={x - 7} y={top + 11} width={14} height={144} fill="#4a3626" />
      <rect x={x - 44} y={floor - 10} width={88} height={10} rx={4} fill="#3a2a1e" />
      {[-40, 40].map((d, i) => (
        <g key={d}>
          <ellipse cx={x + d} cy={top - 3} rx={26} ry={5} fill="#f1ede3" />
          <ellipse cx={x + d} cy={top - 6} rx={15} ry={4} fill={i ? "#7a9a3a" : "#c2632a"} />
        </g>
      ))}
      <path d={`M${x - 8} ${top} v-26 h8 v26 M${x + 2} ${top} v-22 h7 v22`} fill="#cfe6ff" opacity={0.45} />
      <rect x={x - 3} y={top - 44} width={5} height={14} rx={2} fill="#ffe2b0" opacity={0.75 + 0.25 * Math.sin(t * 0.4 + k)} />
    </g>
  );
};

/** The manager on the floor: standing, back to us, waistcoat, a tablet in hand. */
const Manager: React.FC<{ x: number; floor: number; t: number }> = ({ x, floor, t }) => {
  const sway = Math.sin(t * 0.045) * 2;
  const head = floor - 386;
  return (
    <g transform={`translate(${sway} 0)`}>
      <ellipse cx={x} cy={floor + 4} rx={70} ry={9} fill="#000" opacity={0.5} />
      <rect x={x - 34} y={floor - 200} width={30} height={196} rx={9} fill="#16181c" />
      <rect x={x + 4} y={floor - 200} width={30} height={196} rx={9} fill="#16181c" />
      <rect x={x - 40} y={floor - 12} width={38} height={12} rx={5} fill="#0a0a0b" />
      <rect x={x + 2} y={floor - 12} width={38} height={12} rx={5} fill="#0a0a0b" />
      {/* shirt sleeves, waistcoat */}
      <path d={`M${x - 58} ${floor - 318} Q ${x - 84} ${floor - 262} ${x - 62} ${floor - 214}`} stroke="#eef0f2" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={`M${x + 58} ${floor - 318} Q ${x + 92} ${floor - 276} ${x + 70} ${floor - 236}`} stroke="#eef0f2" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d={`M${x - 62} ${floor - 326} Q ${x - 62} ${floor - 348} ${x - 30} ${floor - 350} H${x + 30} Q ${x + 62} ${floor - 348} ${x + 62} ${floor - 326} L${x + 48} ${floor - 190} H${x - 48} Z`} fill="#22262e" />
      <path d={`M${x} ${floor - 346} V${floor - 192}`} stroke="#3a3f48" strokeWidth={2} />
      <path d={`M${x - 46} ${floor - 232} H${x + 46}`} stroke="#3a3f48" strokeWidth={3} />
      {/* the tablet */}
      <g transform={`rotate(-14 ${x + 84} ${floor - 232})`}>
        <rect x={x + 62} y={floor - 262} width={46} height={62} rx={6} fill="#0c0d0f" stroke="#8d939c" strokeWidth={1.4} />
        <rect x={x + 66} y={floor - 258} width={38} height={54} rx={4} fill="#bcd6ff" opacity={0.85} />
      </g>
      <circle cx={x + 72} cy={floor - 232} r={10} fill={SKIN[0]} />
      {/* neck, head from behind */}
      <rect x={x - 12} y={head + 54} width={24} height={26} fill={SKIN[0]} />
      <ellipse cx={x} cy={head + 30} rx={27} ry={32} fill={SKIN[0]} />
      <path d={`M${x - 27} ${head + 34} Q ${x - 29} ${head - 2} ${x} ${head - 4} Q ${x + 29} ${head - 2} ${x + 27} ${head + 34} Q ${x + 24} ${head + 52} ${x} ${head + 56} Q ${x - 24} ${head + 52} ${x - 27} ${head + 34} Z`} fill="#15100c" />
      <rect x={x - 22} y={head + 66} width={44} height={12} rx={4} fill="#eef0f2" />
    </g>
  );
};

/**
 * The dining room on a Friday night (about 2.2 px = 1 cm): a back row of tables in soft focus, two
 * tables in front with guests, pendant lamps, a banquette wall. `full` 0..1 seats the guests (back row
 * first), `manager` shows the manager standing between the front tables.
 */
export const TABLES = [300, 790];
export const MANAGER = { x: 545, floor: 1530 };
export const Dining: React.FC<{ t: number; full?: number; manager?: number }> = ({ t, full = 1, manager = 0 }) => {
  const FL = 1500;
  const BF = 1330; // back row floor
  const shirts = ["#5b6b8c", "#8c5b4a", "#4f7a66", "#9a8a5a", "#6a5b8c", "#8c6b5b", "#3f5f7a", "#7a4f5f", "#5f7a4f", "#8c7a4a"];
  const seated = (i: number) => Math.max(0, Math.min(1, full * 10 - i * 0.9));
  const flick = 0.92 + 0.08 * noise1(t * 0.2, 5);
  return (
    <g>
      <defs>
        <linearGradient id="dnWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2a20" />
          <stop offset="1" stopColor="#2a1e17" />
        </linearGradient>
        <linearGradient id="dnFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2a1e" />
          <stop offset="1" stopColor="#15100b" />
        </linearGradient>
        <linearGradient id="dnCeil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120e0b" />
          <stop offset="1" stopColor="#2a2019" />
        </linearGradient>
        <linearGradient id="dnCloth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd59a" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id="dnPool">
          <stop offset="0" stopColor="#ffd59a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dnNight" gradientUnits="userSpaceOnUse" cx={540} cy={1240} r={960}>
          <stop offset="0" stopColor="#030405" stopOpacity="0.02" />
          <stop offset="0.5" stopColor="#030405" stopOpacity="0.3" />
          <stop offset="1" stopColor="#030405" stopOpacity="0.93" />
        </radialGradient>
        <filter id="dnBlur" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <filter id="dnSoft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      {/* room */}
      <rect x={-400} y={500} width={1880} height={400} fill="url(#dnCeil)" />
      <rect x={-400} y={900} width={1880} height={BF - 900} fill="url(#dnWall)" />
      <rect x={-400} y={900} width={1880} height={5} fill="#5a4636" />
      {/* wall panelling, framed pictures, a window on the night street */}
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={-90 + i * 150} y={1150} width={130} height={150} fill="none" stroke="#1f1610" strokeWidth={3} />
      ))}
      <rect x={-400} y={1136} width={1880} height={8} fill="#1f1610" />
      {[190, 890].map((x, i) => (
        <g key={x}>
          <rect x={x - 62} y={966} width={124} height={130} fill="#c9a56a" opacity={0.85} />
          <rect x={x - 50} y={978} width={100} height={106} fill={i ? "#3f5f5a" : "#6a3f2f"} />
          <circle cx={x + (i ? -14 : 12)} cy={1020} r={22} fill={i ? "#c9a56a" : "#d9b98a"} opacity={0.8} />
        </g>
      ))}
      <rect x={446} y={952} width={188} height={160} fill="#0d1620" stroke="#5a4636" strokeWidth={8} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <circle key={i} cx={462 + rand(i * 5) * 156} cy={970 + rand(i * 7 + 1) * 120} r={5 + rand(i) * 9} fill={["#ffd59a", "#ff8a5a", "#9fd0ff"][i % 3]} opacity={0.35} filter="url(#dnSoft)" />
      ))}
      <line x1={540} y1={952} x2={540} y2={1112} stroke="#5a4636" strokeWidth={5} />
      {/* wall lamps, a plant in the corner, festoon lights along the cornice */}
      {[30, 360, 720, 1050].map((x, i) => (
        <g key={x}>
          <rect x={x - 4} y={1000} width={8} height={18} fill="#1a130e" />
          <path d={`M${x - 16} 1018 H${x + 16} L${x + 10} 1046 H${x - 10} Z`} fill="#d9b176" />
          <ellipse cx={x} cy={1060} rx={90} ry={110} fill="url(#dnPool)" opacity={0.28 + 0.04 * Math.sin(t * 0.1 + i)} style={{ mixBlendMode: "screen" }} />
        </g>
      ))}
      {Array.from({ length: 19 }).map((_, i) => (
        <circle key={i} cx={-40 + i * 64} cy={916 + (i % 2) * 5} r={4.5} fill="#ffe2b0" opacity={0.6 + 0.3 * Math.sin(t * 0.12 + i * 2.1)} />
      ))}
      <g>
        <rect x={1010} y={1262} width={56} height={70} rx={6} fill="#3a2a1e" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const a = -1.9 + i * 0.36;
          const sw = Math.sin(t * 0.03 + i) * 3;
          return <path key={i} d={`M1038 1266 Q ${1038 + Math.cos(a) * 70 + sw} ${1266 + Math.sin(a) * 60} ${1038 + Math.cos(a) * 130 + sw * 2} ${1266 + Math.sin(a) * 150}`} stroke={i % 2 ? "#3b5a3d" : "#2f4a33"} strokeWidth={13} fill="none" strokeLinecap="round" />;
        })}
      </g>
      {/* back row: three tables, soft focus */}
      <g filter="url(#dnBlur)" opacity={0.8}>
        <rect x={-400} y={BF} width={1880} height={40} fill="#33241a" />
        {[150, 540, 930].map((x, i) => (
          <g key={x} transform={`translate(${x} ${BF}) scale(0.72) translate(${-x} ${-BF})`}>
            <g opacity={seated(i * 2)}>
              <Guest x={x - 108} floor={BF} dir={1} k={i * 2 + 4} t={t} shirt={shirts[(i * 2 + 4) % 10]} long={i === 1} />
            </g>
            <g opacity={seated(i * 2 + 1)}>
              <Guest x={x + 108} floor={BF} dir={-1} k={i * 2 + 5} t={t} shirt={shirts[(i * 2 + 5) % 10]} long={i === 0} />
            </g>
            <Table x={x} floor={BF} t={t} k={i + 3} />
          </g>
        ))}
      </g>
      {/* floor */}
      <rect x={-400} y={BF + 30} width={1880} height={700} fill="url(#dnFloor)" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <line key={i} x1={540 + (i - 4.5) * 170} y1={BF + 30} x2={540 + (i - 4.5) * 330} y2={1920} stroke="#120c08" strokeWidth={2} opacity={0.7} />
      ))}
      {TABLES.map((x) => (
        <ellipse key={x} cx={x} cy={1560} rx={250} ry={34} fill="url(#dnPool)" opacity={0.35} style={{ mixBlendMode: "screen" }} />
      ))}
      {/* pendant lamps */}
      {[150, 540, 930].map((x) => (
        <g key={x} opacity={0.75}>
          <line x1={x} y1={900} x2={x} y2={1000} stroke="#1a130e" strokeWidth={3} />
          <path d={`M${x - 26} 1030 Q ${x} 990 ${x + 26} 1030 Z`} fill="#c9a36a" />
        </g>
      ))}
      {TABLES.map((x) => (
        <g key={x}>
          <line x1={x} y1={900} x2={x} y2={1030} stroke="#1a130e" strokeWidth={4} />
          <path d={`M${x - 46} 1082 Q ${x} 1010 ${x + 46} 1082 Z`} fill="#d9b176" />
          <ellipse cx={x} cy={1082} rx={46} ry={7} fill="#fff1d0" opacity={flick} />
        </g>
      ))}
      {/* front tables and their guests */}
      {TABLES.map((x, i) => (
        <g key={x}>
          <ellipse cx={x} cy={FL + 6} rx={230} ry={16} fill="#000" opacity={0.45} />
          <g opacity={seated(6 + i * 2)}>
            <Guest x={x - 118} floor={FL} dir={1} k={i * 2} t={t} shirt={shirts[i * 2]} long={i === 1} />
          </g>
          <g opacity={seated(7 + i * 2)}>
            <Guest x={x + 118} floor={FL} dir={-1} k={i * 2 + 1} t={t} shirt={shirts[i * 2 + 1]} long={i === 0} />
          </g>
          <Table x={x} floor={FL} t={t} k={i} />
        </g>
      ))}
      {manager > 0 && (
        <g opacity={manager}>
          <Manager x={MANAGER.x} floor={MANAGER.floor} t={t} />
        </g>
      )}
      {/* a table edge in the foreground, out of focus */}
      <g filter="url(#dnSoft)" opacity={0.9}>
        <ellipse cx={90} cy={1790} rx={330} ry={70} fill="#2a1c12" />
        <path d="M150 1700 v-96 q-26 -10 -26 -44 h72 q0 34 -26 44 v96 z" fill="#cfe6ff" opacity={0.35} />
        <ellipse cx={-10} cy={1746} rx={80} ry={16} fill="#f1ede3" opacity={0.8} />
      </g>
      {/* night, lamp pools */}
      <rect x={-400} y={500} width={1880} height={1500} fill="url(#dnNight)" />
      <g style={{ mixBlendMode: "screen" }}>
        {TABLES.map((x) => (
          <ellipse key={x} cx={x} cy={1280} rx={300} ry={300} fill="url(#dnPool)" opacity={0.6 * flick} />
        ))}
        {[150, 540, 930].map((x) => (
          <ellipse key={x} cx={x} cy={1150} rx={170} ry={170} fill="url(#dnPool)" opacity={0.3} />
        ))}
      </g>
    </g>
  );
};
