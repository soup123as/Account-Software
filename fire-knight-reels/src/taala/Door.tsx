import React from "react";
import { REAL, rand } from "../fk/theme";

/**
 * The front door of a flat, seen square-on from the corridor at night (4 px = 1 cm).
 * A teak door in its frame with a flat-number plate, a door viewer (`PEEP`), three hinges, and the thing
 * every Indian door has: an aldrop (a sliding steel bolt in two guides, its hanging handle hooked over a
 * staple) with a brass padlock through the staple (`LOCK`). One warm lamp over the door is the key light.
 *
 * The latch, the padlock and the door viewer are drawn in "hero units" (ten to a pixel), so the camera can
 * go from the whole door (z 1) to the padlock filling the frame (z 13) on one set.
 *
 * Props: `tug` 0..1 pulls the padlock down against the staple and `sway` (degrees) swings it; `lamp` is the
 * corridor light; `under` is light leaking under the door from inside (the unit's emergency light).
 */
export const FLOOR = 1560;
export const DOOR = { x0: 350, x1: 730, y0: 700 };
export const STAPLE = { x: 655, y: 1126 };
export const LOCK = { x: 655, y: 1149 };
export const PEEP = { x: 540, y: 1010 };
export const LAMP = { x: 540, y: 612 };

export type DoorProps = { t: number; tug?: number; sway?: number; lamp?: number; under?: number };

const GRAIN = Array.from({ length: 54 }).map((_, i) => {
  const x = 354 + rand(i * 3.1 + 1) * 372;
  const dx = (rand(i * 9.3 + 2) - 0.5) * 12;
  return {
    d: `M${x.toFixed(1)} 702 C ${(x + dx).toFixed(1)} 980, ${(x - dx).toFixed(1)} 1280, ${(x + dx * 0.5).toFixed(1)} 1556`,
    w: 0.4 + rand(i * 5.7 + 3) * 1.5,
    o: 0.05 + rand(i * 2.3 + 4) * 0.13,
    dark: rand(i * 7.7 + 5) > 0.38,
  };
});

const Screw: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={14} fill="#3f4449" />
    <circle r={12} fill="#8d949a" />
    <circle r={12} fill="none" stroke="#e9edf0" strokeWidth={1.6} opacity={0.5} strokeDasharray="20 60" />
    <rect x={-10} y={-1.8} width={20} height={3.6} fill="#2c3034" transform={`rotate(${a})`} />
  </g>
);

export const Door: React.FC<DoorProps> = ({ t, tug = 0, sway = 0, lamp = 1, under = 0 }) => {
  const blink = Math.sin(t * 0.5) > 0;
  const uC = blink ? REAL.lampRed : REAL.beacon;
  const uO = under * (Math.sin(t * 0.5) > 0 ? 1 : 0.55);
  return (
    <g>
      <defs>
        <linearGradient id="drWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d8273" />
          <stop offset="1" stopColor="#6a6055" />
        </linearGradient>
        <linearGradient id="drFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#57524a" />
          <stop offset="1" stopColor="#15130f" />
        </linearGradient>
        <linearGradient id="drFrame" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a2d17" />
          <stop offset="0.5" stopColor="#6a4222" />
          <stop offset="1" stopColor="#3a2211" />
        </linearGradient>
        <linearGradient id="drLeaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a66d3f" />
          <stop offset="0.45" stopColor="#8a5530" />
          <stop offset="1" stopColor="#5d371b" />
        </linearGradient>
        <linearGradient id="drSheen" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0.3" stopColor="#ffe2b8" stopOpacity="0" />
          <stop offset="0.48" stopColor="#ffe2b8" stopOpacity="0.14" />
          <stop offset="0.62" stopColor="#ffe2b8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="drNight" gradientUnits="userSpaceOnUse" cx={540} cy={1000} r={1150}>
          <stop offset="0" stopColor="#060504" stopOpacity="0.08" />
          <stop offset="0.42" stopColor="#060504" stopOpacity="0.42" />
          <stop offset="1" stopColor="#060504" stopOpacity="0.94" />
        </radialGradient>
        <radialGradient id="drWarm">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#ffbe6a" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffbe6a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="drUnder">
          <stop offset="0" stopColor={uC} stopOpacity="0.85" />
          <stop offset="1" stopColor={uC} stopOpacity="0" />
        </radialGradient>
        {/* hero-unit materials */}
        <linearGradient id="drSteelH" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f555b" />
          <stop offset="0.22" stopColor="#eef1f3" />
          <stop offset="0.5" stopColor="#a9b0b6" />
          <stop offset="0.82" stopColor="#4a5055" />
          <stop offset="1" stopColor="#2b2f33" />
        </linearGradient>
        <linearGradient id="drSteelV" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4f555b" />
          <stop offset="0.25" stopColor="#e6eaed" />
          <stop offset="0.55" stopColor="#a2a9af" />
          <stop offset="1" stopColor="#3a3f44" />
        </linearGradient>
        <linearGradient id="drPlate" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#aab1b7" />
          <stop offset="0.5" stopColor="#7f868c" />
          <stop offset="1" stopColor="#4b5055" />
        </linearGradient>
        <linearGradient id="drShk" gradientUnits="userSpaceOnUse" x1={-84} y1={0} x2={84} y2={0}>
          <stop offset="0" stopColor="#353a3f" />
          <stop offset="0.08" stopColor="#f0f3f5" />
          <stop offset="0.2" stopColor="#6a7076" />
          <stop offset="0.5" stopColor="#c2c8cd" />
          <stop offset="0.8" stopColor="#6a7076" />
          <stop offset="0.9" stopColor="#e3e7ea" />
          <stop offset="1" stopColor="#353a3f" />
        </linearGradient>
        <linearGradient id="drBrass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7a6" />
          <stop offset="0.3" stopColor="#dcae48" />
          <stop offset="0.7" stopColor="#a67820" />
          <stop offset="1" stopColor="#5e400c" />
        </linearGradient>
        <linearGradient id="drBrassFace" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor="#efcd72" />
          <stop offset="0.5" stopColor="#c99a34" />
          <stop offset="1" stopColor="#8c6418" />
        </linearGradient>
        <radialGradient id="drGlass" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#38424f" />
          <stop offset="0.6" stopColor="#0c1016" />
          <stop offset="1" stopColor="#020304" />
        </radialGradient>
        <filter id="drSh" x="-30%" y="-30%" width="170%" height="170%">
          <feDropShadow dx="16" dy="26" stdDeviation="13" floodColor="#140a03" floodOpacity="0.62" />
        </filter>
        <filter id="drSoft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="drSoftW" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
      </defs>

      {/* corridor wall, skirting, floor */}
      <rect x={-700} y={0} width={2480} height={FLOOR} fill="url(#drWall)" />
      <rect x={-700} y={FLOOR - 44} width={2480} height={44} fill="#2b2622" />
      <rect x={-700} y={FLOOR - 44} width={2480} height={3} fill="#8a7f70" opacity={0.5} />
      <rect x={-700} y={FLOOR} width={2480} height={520} fill="url(#drFloor)" />
      {Array.from({ length: 13 }).map((_, i) => (
        <line key={i} x1={540 + (i - 6) * 170} y1={FLOOR} x2={540 + (i - 6) * 420} y2={FLOOR + 520} stroke="#14120e" strokeWidth={2.4} opacity={0.6} />
      ))}
      {[70, 190, 380].map((d) => (
        <line key={d} x1={-700} y1={FLOOR + d} x2={1780} y2={FLOOR + d} stroke="#14120e" strokeWidth={2.4} opacity={0.5} />
      ))}

      {/* the lamp over the door */}
      <rect x={LAMP.x - 84} y={LAMP.y - 30} width={168} height={16} rx={6} fill="#2a2724" />
      <rect x={LAMP.x - 70} y={LAMP.y - 18} width={140} height={46} rx={20} fill="#fff1d6" opacity={0.25 + 0.75 * lamp} />
      <rect x={LAMP.x - 70} y={LAMP.y - 18} width={140} height={46} rx={20} fill="none" stroke="#3a352f" strokeWidth={3} />

      {/* door frame and leaf */}
      <rect x={DOOR.x0 - 28} y={DOOR.y0 - 28} width={DOOR.x1 - DOOR.x0 + 56} height={FLOOR - DOOR.y0 + 28} fill="url(#drFrame)" />
      <rect x={DOOR.x0 - 28} y={DOOR.y0 - 28} width={DOOR.x1 - DOOR.x0 + 56} height={5} fill="#c18a55" opacity={0.5} />
      <rect x={DOOR.x0 - 6} y={DOOR.y0 - 6} width={DOOR.x1 - DOOR.x0 + 12} height={FLOOR - DOOR.y0 + 6} fill="#1d1109" />
      <rect x={DOOR.x0} y={DOOR.y0} width={DOOR.x1 - DOOR.x0} height={FLOOR - DOOR.y0 - 5} fill="url(#drLeaf)" />
      {GRAIN.map((g, i) => (
        <path key={i} d={g.d} stroke={g.dark ? "#3a2110" : "#e0aa72"} strokeWidth={g.w} opacity={g.o} fill="none" />
      ))}
      {/* cathedral figure in the grain */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${430 + i * 14} 1560 C ${440 + i * 10} 1250, ${470 + i * 4} 1090, ${490} ${1010 - i * 60} C ${510 - i * 4} 1090, ${540 - i * 10} 1250, ${550 - i * 14} 1560`} stroke="#3a2110" strokeWidth={1.4} opacity={0.13} fill="none" />
      ))}
      <rect x={DOOR.x0} y={DOOR.y0} width={DOOR.x1 - DOOR.x0} height={FLOOR - DOOR.y0 - 5} fill="url(#drSheen)" />
      {/* two grooves across the leaf, and a moulded edge */}
      {[902, 1344].map((y) => (
        <g key={y}>
          <rect x={DOOR.x0} y={y} width={DOOR.x1 - DOOR.x0} height={4} fill="#2c1809" opacity={0.75} />
          <rect x={DOOR.x0} y={y + 4} width={DOOR.x1 - DOOR.x0} height={1.6} fill="#e0aa72" opacity={0.35} />
        </g>
      ))}
      <rect x={DOOR.x0 + 16} y={DOOR.y0 + 16} width={DOOR.x1 - DOOR.x0 - 32} height={FLOOR - DOOR.y0 - 40} fill="none" stroke="#2c1809" strokeWidth={1.6} opacity={0.4} />
      <rect x={DOOR.x0} y={DOOR.y0} width={3} height={FLOOR - DOOR.y0 - 5} fill="#000" opacity={0.35} />
      {/* hinges */}
      {[790, 1130, 1470].map((y) => (
        <g key={y}>
          <rect x={DOOR.x0 - 5} y={y - 24} width={10} height={48} rx={3} fill="url(#drSteelV)" />
          <rect x={DOOR.x0 - 5} y={y - 8} width={10} height={1.4} fill="#2b2f33" />
          <rect x={DOOR.x0 - 5} y={y + 8} width={10} height={1.4} fill="#2b2f33" />
        </g>
      ))}
      {/* flat number */}
      <rect x={496} y={806} width={88} height={40} rx={4} fill="#000" opacity={0.3} transform="translate(2 3)" />
      <rect x={496} y={806} width={88} height={40} rx={4} fill="url(#drBrass)" />
      <rect x={499} y={809} width={82} height={34} rx={3} fill="none" stroke="#5e400c" strokeWidth={1} opacity={0.6} />
      <text x={540} y={836} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={26} fill="#3a2706" letterSpacing={2}>
        302
      </text>
      {/* doorbell on the wall */}
      <rect x={806} y={1068} width={48} height={66} rx={7} fill="#e9e6df" />
      <rect x={806} y={1068} width={48} height={66} rx={7} fill="none" stroke="#9a958a" strokeWidth={1.2} />
      <circle cx={830} cy={1108} r={13} fill="#cfcabf" stroke="#8d887d" strokeWidth={1.2} />
      <circle cx={830} cy={1082} r={3} fill={REAL.beacon} opacity={0.9} />
      {/* coir mat */}
      <polygon points={`404,${FLOOR + 14} 676,${FLOOR + 14} 704,${FLOOR + 70} 376,${FLOOR + 70}`} fill="#8a6a40" />
      <polygon points={`404,${FLOOR + 14} 676,${FLOOR + 14} 704,${FLOOR + 70} 376,${FLOOR + 70}`} fill="none" stroke="#4e3a1f" strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={398 - i * 6} y1={FLOOR + 26 + i * 12} x2={682 + i * 6} y2={FLOOR + 26 + i * 12} stroke="#5e4726" strokeWidth={2} opacity={0.5} />
      ))}

      {/* door viewer (hero units) */}
      <g transform={`translate(${PEEP.x} ${PEEP.y}) scale(0.1)`}>
        <circle r={86} fill="#000" opacity={0.35} transform="translate(8 12)" filter="url(#drSoft)" />
        <circle r={80} fill="url(#drBrass)" />
        <circle r={80} fill="none" stroke="#5e400c" strokeWidth={3} opacity={0.7} />
        <circle r={58} fill="#8c6418" />
        <circle r={50} fill="url(#drGlass)" />
        <path d="M-32 -18 A 38 38 0 0 1 6 -38" stroke="#cfe0ff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.55} />
        <circle cx={16} cy={18} r={6} fill="#cfe0ff" opacity={0.2} />
      </g>

      {/* the aldrop and the padlock (hero units: 40 to a centimetre) */}
      <g transform={`translate(${STAPLE.x} ${STAPLE.y}) scale(0.1)`}>
        <g filter="url(#drSh)">
          {/* guide brackets on the door, and the keeper on the frame */}
          {[-420, 432].map((x, i) => (
            <g key={x}>
              <rect x={x - 80} y={-384} width={160} height={248} rx={18} fill="url(#drPlate)" />
              <rect x={x - 80} y={-384} width={160} height={7} rx={3} fill="#f0f3f5" opacity={0.55} />
              <Screw x={x - 52} y={-352} a={20 + i * 40} />
              <Screw x={x + 52} y={-352} a={70 - i * 30} />
              <Screw x={x - 52} y={-168} a={-30 + i * 50} />
              <Screw x={x + 52} y={-168} a={10 + i * 25} />
            </g>
          ))}
          <rect x={792} y={-372} width={128} height={224} rx={16} fill="url(#drPlate)" />
          <Screw x={856} y={-344} a={35} />
          <Screw x={856} y={-176} a={-20} />
          {/* the bolt */}
          <rect x={-650 - tug * 4} y={-292} width={1560} height={64} rx={32} fill="url(#drSteelH)" />
          <circle cx={-650 - tug * 4} cy={-260} r={40} fill="url(#drPlate)" />
          <circle cx={-660 - tug * 4} cy={-270} r={12} fill="#fff" opacity={0.35} />
          {[-420, 432].map((x) => (
            <g key={x}>
              <rect x={x - 64} y={-312} width={128} height={104} rx={20} fill="url(#drSteelH)" />
              <rect x={x - 64} y={-312} width={128} height={104} rx={20} fill="none" stroke="#2b2f33" strokeWidth={2} opacity={0.6} />
            </g>
          ))}
          <rect x={808} y={-310} width={96} height={100} rx={18} fill="url(#drSteelH)" />
          {/* staple plate on the door */}
          <rect x={-70} y={-66} width={140} height={132} rx={14} fill="url(#drPlate)" />
          <Screw x={-44} y={-40} a={15} />
          <Screw x={44} y={40} a={-50} />
          {/* the hanging handle, hooked over the staple */}
          <g transform={`translate(0 ${tug * 5})`}>
            <path d="M-50 -250 H50 V52 A50 50 0 0 1 -50 52 Z" fill="url(#drSteelV)" />
            <path d="M-50 -250 H50 V52 A50 50 0 0 1 -50 52 Z" fill="none" stroke="#2b2f33" strokeWidth={2.4} opacity={0.6} />
            <rect x={-56} y={-306} width={112} height={92} rx={22} fill="url(#drSteelH)" />
            <rect x={-56} y={-306} width={112} height={92} rx={22} fill="none" stroke="#2b2f33" strokeWidth={2.4} opacity={0.6} />
            <rect x={-24} y={-42} width={48} height={84} rx={22} fill="#120b05" />
            <rect x={-38} y={-200} width={5} height={150} rx={2} fill="#fff" opacity={0.4} />
            <path d="M18 -180 l10 60 M-6 -150 l6 40" stroke="#3a3f44" strokeWidth={2} opacity={0.35} />
          </g>
        </g>
        {/* the padlock: its shackle through the staple */}
        <g transform={`rotate(${(-7 * tug + sway).toFixed(3)}) translate(0 ${(tug * 12).toFixed(2)})`}>
          <g filter="url(#drSh)">
            <path d="M-67 160 V67 A67 67 0 0 1 67 67 V160" stroke="url(#drShk)" strokeWidth={31} fill="none" />
            <path d="M-74 150 V67 A74 74 0 0 1 -30 0" stroke="#fff" strokeWidth={5} opacity={0.5} fill="none" strokeLinecap="round" />
            <rect x={-110} y={138} width={220} height={186} rx={26} fill="url(#drBrass)" />
          </g>
          <rect x={-99} y={149} width={198} height={164} rx={17} fill="url(#drBrassFace)" />
          <rect x={-99} y={149} width={198} height={164} rx={17} fill="none" stroke="#6b4a10" strokeWidth={2} opacity={0.55} />
          <rect x={-104} y={141} width={208} height={9} rx={4} fill="#fff7d8" opacity={0.6} />
          <rect x={-110} y={300} width={220} height={24} rx={12} fill="#3a2706" opacity={0.4} />
          {/* a soft reflection of the corridor lamp across the brass */}
          <polygon points="-88,160 -20,160 -74,304 -96,304" fill="#fff8e0" opacity={0.2} filter="url(#drSoft)" />
          <polygon points="30,156 52,156 8,308 -6,308" fill="#fff8e0" opacity={0.11} filter="url(#drSoft)" />
          {/* rivets and the keyhole */}
          {[-74, 74].map((x) => (
            <g key={x}>
              <circle cx={x} cy={176} r={10} fill="#8c6418" />
              <circle cx={x - 2.5} cy={173.5} r={4} fill="#fbe7a6" opacity={0.8} />
            </g>
          ))}
          <circle cx={0} cy={246} r={37} fill="#a67820" />
          <circle cx={0} cy={246} r={37} fill="none" stroke="#5e400c" strokeWidth={2.4} />
          <circle cx={0} cy={246} r={30} fill="none" stroke="#fbe7a6" strokeWidth={1.6} opacity={0.5} />
          <circle cx={0} cy={238} r={11.5} fill="#170f03" />
          <path d="M-5.5 240 h11 l4.5 30 h-20z" fill="#170f03" />
          <path d="M-86 196 h40 M46 196 h40" stroke="#6b4a10" strokeWidth={2} opacity={0.45} />
          {/* fine scratches: it has been tugged every day for years */}
          <path d="M-60 226 l34 12 M24 280 l46 -9 M-78 286 l26 6" stroke="#fff3c4" strokeWidth={1.4} opacity={0.28} />
        </g>
        {/* the staple, in front of the shackle that runs through it */}
        <g filter="url(#drSh)">
          <rect x={-15} y={-44} width={30} height={88} rx={15} fill="url(#drSteelV)" />
        </g>
        <rect x={-9} y={-34} width={5} height={66} rx={2.5} fill="#fff" opacity={0.55} />
      </g>

      {/* night: the lamp's pool falls off to dark */}
      <rect x={-700} y={0} width={2480} height={2100} fill="url(#drNight)" opacity={0.55 + 0.45 * lamp} />
      <rect x={-700} y={0} width={2480} height={2100} fill="#050404" opacity={(1 - lamp) * 0.55} />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={LAMP.x} cy={LAMP.y + 150} rx={520} ry={640} fill="url(#drWarm)" opacity={0.75 * lamp} />
        <ellipse cx={LAMP.x} cy={LAMP.y + 6} rx={130} ry={60} fill="#ffe2b0" opacity={0.5 * lamp} filter="url(#drSoftW)" />
        <ellipse cx={540} cy={FLOOR + 120} rx={300} ry={70} fill="url(#drWarm)" opacity={0.3 * lamp} />
        {under > 0 && (
          <>
            <rect x={DOOR.x0 + 4} y={FLOOR - 7} width={DOOR.x1 - DOOR.x0 - 8} height={7} fill={uC} opacity={uO} />
            <ellipse cx={540} cy={FLOOR + 26} rx={330} ry={86} fill="url(#drUnder)" opacity={uO * 0.75} />
            <ellipse cx={540} cy={FLOOR - 30} rx={230} ry={46} fill="url(#drUnder)" opacity={uO * 0.3} />
          </>
        )}
      </g>
    </g>
  );
};
