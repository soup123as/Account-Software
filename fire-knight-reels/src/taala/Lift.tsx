import React from "react";
import { REAL, noise1 } from "../fk/theme";

/**
 * Inside the lift, facing its closed doors (frame coordinates). Brushed-steel door leaves, the header
 * with the floor indicator (`IND`: amber digit and arrow behind black glass), the button panel on the
 * right return wall, a handrail on the left. Nobody is drawn: the ride is told by the indicator counting
 * and the light sliding on the steel.
 *
 * Props: `floor` (3 → 1 counts down; a fraction slides the digits), `dir` (-1 down, 1 up), `move` 0..1
 * (how much the reflections drift), `dim` 0..1 (the car light falling off for the thought).
 */
export const IND = { x: 540, y: 792 };

export type LiftProps = { t: number; floor: number; dir?: -1 | 1; move?: number; dim?: number };

export const Lift: React.FC<LiftProps> = ({ t, floor, dir = -1, move = 1, dim = 0 }) => {
  const n0 = Math.floor(floor);
  const fr = floor - n0;
  // going down the numbers fall away upward; the next one comes up from below
  const slide = dir < 0 ? 1 - fr : fr;
  const cur = dir < 0 ? n0 + 1 : n0;
  const nxt = dir < 0 ? n0 : n0 + 1;
  const name = (n: number) => (n <= 0 ? "G" : String(n));
  const drift = t * 0.9 * move;
  const band = (x0: number, w: number, o: number, k: number) => {
    const x = x0 + noise1(drift * 0.03 + k, k) * 26 + Math.sin(drift * 0.021 + k) * 14;
    return <rect key={k} x={x} y={900} width={w} height={1080} fill="#eef4ff" opacity={o} filter="url(#lfSoft)" />;
  };
  return (
    <g>
      <defs>
        <linearGradient id="lfLeaf" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5b6168" />
          <stop offset="0.18" stopColor="#8c939b" />
          <stop offset="0.5" stopColor="#737a82" />
          <stop offset="0.82" stopColor="#9199a1" />
          <stop offset="1" stopColor="#585e65" />
        </linearGradient>
        <linearGradient id="lfFall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.45" stopColor="#000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0.86" />
        </linearGradient>
        <linearGradient id="lfHead" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#23262a" />
          <stop offset="0.7" stopColor="#3c4147" />
          <stop offset="1" stopColor="#5a6067" />
        </linearGradient>
        <linearGradient id="lfSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#16181b" />
          <stop offset="1" stopColor="#3a3f45" />
        </linearGradient>
        <radialGradient id="lfAmber">
          <stop offset="0" stopColor={REAL.beacon} stopOpacity="0.5" />
          <stop offset="1" stopColor={REAL.beacon} stopOpacity="0" />
        </radialGradient>
        <pattern id="lfDots" width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill="#000" />
          <circle cx="3.5" cy="3.5" r="2.5" fill="#fff" />
        </pattern>
        <mask id="lfMatrix">
          <rect x={IND.x - 160} y={IND.y - 80} width={320} height={160} fill="url(#lfDots)" />
        </mask>
        <clipPath id="lfWin">
          <rect x={IND.x - 142} y={IND.y - 58} width={284} height={116} rx={10} />
        </clipPath>
        <filter id="lfSoft" x="-80%" y="-10%" width="260%" height="120%">
          <feGaussianBlur stdDeviation="22 0" />
        </filter>
        <filter id="lfGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* the car: side walls, header, door jambs */}
      <rect x={-200} y={300} width={1480} height={1800} fill="#0e0f11" />
      <polygon points="-200,560 112,660 112,1980 -200,2080" fill="url(#lfSide)" />
      <polygon points="968,660 1280,560 1280,2080 968,1980" fill="#2a2e33" />
      <rect x={112} y={640} width={856} height={262} fill="url(#lfHead)" />
      <rect x={112} y={896} width={856} height={6} fill="#aab2ba" opacity={0.6} />
      <rect x={112} y={900} width={40} height={1080} fill="#2c3035" />
      <rect x={928} y={900} width={40} height={1080} fill="#2c3035" />
      <rect x={148} y={900} width={4} height={1080} fill="#9aa2aa" opacity={0.4} />
      <rect x={928} y={900} width={4} height={1080} fill="#9aa2aa" opacity={0.4} />

      {/* door leaves */}
      <rect x={152} y={902} width={388} height={1078} fill="url(#lfLeaf)" />
      <rect x={540} y={902} width={388} height={1078} fill="url(#lfLeaf)" />
      {[band(210, 46, 0.16, 1), band(388, 90, 0.07, 2), band(602, 60, 0.12, 3), band(790, 110, 0.06, 4)]}
      <rect x={152} y={902} width={776} height={1078} fill="url(#lfFall)" />
      <rect x={536} y={902} width={8} height={1078} fill="#0b0c0e" />
      <rect x={533} y={902} width={3} height={1078} fill="#c3cbd3" opacity={0.35} />
      <rect x={544} y={902} width={3} height={1078} fill="#c3cbd3" opacity={0.2} />

      {/* handrail, left */}
      <polygon points="-200,1392 112,1420 112,1438 -200,1414" fill="#b9c1c9" />
      <polygon points="-200,1392 112,1420 112,1424 -200,1397" fill="#f2f6fa" opacity={0.7} />

      {/* button panel on the right return wall, foreshortened */}
      <polygon points="990,1010 1100,994 1100,1560 990,1530" fill="#3b4046" />
      <polygon points="990,1010 1100,994 1100,1000 990,1016" fill="#c3cbd3" opacity={0.5} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const y = 1070 + i * 62;
        const lit = i === 6;
        return (
          <g key={i}>
            <ellipse cx={1034} cy={y - 3} rx={15} ry={20} fill="#16181b" />
            <ellipse cx={1034} cy={y - 3} rx={12} ry={17} fill={lit ? REAL.beacon : "#8d949b"} opacity={lit ? 0.95 : 0.55} />
            {lit && <ellipse cx={1034} cy={y - 3} rx={34} ry={40} fill="url(#lfAmber)" />}
            <ellipse cx={1078} cy={y - 10} rx={12} ry={18} fill="#16181b" />
            <ellipse cx={1078} cy={y - 10} rx={9} ry={15} fill="#8d949b" opacity={0.5} />
          </g>
        );
      })}

      {/* floor indicator: black glass in a steel bezel, amber dot-matrix digit and arrow */}
      <rect x={IND.x - 158} y={IND.y - 74} width={316} height={148} rx={16} fill="#9aa2aa" />
      <rect x={IND.x - 158} y={IND.y - 74} width={316} height={5} rx={2} fill="#f2f6fa" opacity={0.8} />
      <rect x={IND.x - 148} y={IND.y - 64} width={296} height={128} rx={12} fill="#060607" />
      <g clipPath="url(#lfWin)">
        <ellipse cx={IND.x + 10} cy={IND.y} rx={170} ry={90} fill="url(#lfAmber)" opacity={0.5} />
        <g mask="url(#lfMatrix)">
          <g fill={REAL.beacon}>
            {/* arrow: three chevrons running the way the car is going */}
            {[0, 1, 2].map((i) => {
              const ph = (((t * 0.07 * (move > 0 ? 1 : 0) + i / 3) % 1) + 1) % 1;
              const y = IND.y + (dir < 0 ? -46 + ph * 92 : 46 - ph * 92);
              const s = dir < 0 ? 1 : -1;
              return <path key={i} d={`M${IND.x - 112} ${y - 14 * s} L${IND.x - 78} ${y + 12 * s} L${IND.x - 44} ${y - 14 * s} L${IND.x - 44} ${y - 30 * s} L${IND.x - 78} ${y - 4 * s} L${IND.x - 112} ${y - 30 * s} Z`} opacity={Math.sin(Math.PI * ph)} />;
            })}
            <text x={IND.x + 52} y={IND.y + 38 - slide * 132 + 132} textAnchor="middle" fontFamily="FK Anton" fontSize={116}>
              {name(nxt)}
            </text>
            <text x={IND.x + 52} y={IND.y + 38 - slide * 132} textAnchor="middle" fontFamily="FK Anton" fontSize={116}>
              {name(cur)}
            </text>
          </g>
        </g>
        <rect x={IND.x - 148} y={IND.y - 64} width={296} height={40} fill="#fff" opacity={0.05} />
      </g>

      {/* the car light, from above; it falls away for the thought */}
      <rect x={-200} y={300} width={1480} height={1800} fill="#04050a" opacity={dim * 0.62} />
    </g>
  );
};
