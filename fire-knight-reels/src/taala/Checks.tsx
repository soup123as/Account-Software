import React from "react";
import { rand } from "../fk/theme";

/**
 * The four things checked on the way out, each a close-up in frame coordinates:
 *  - `Stove`: a two-burner steel gas stove on a granite counter. `light` 0 is the dark kitchen of the
 *    thought; `light` 1 is the tube light on, knobs standing at OFF (`KNOB`). `read` 0 hides the knob's
 *    pointer and the OFF mark, so the dark shot cannot be read (at 0.22 light the pointer still showed).
 *  - `IronShot`: the iron on its heel, its plug lying out of the wall socket (`SOCKET`).
 *  - `SwitchShot`: the switchboard; `flip` 0..1 turns the last rocker off and `light` takes the room down.
 *  - `ChargerShot`: the phone charger pulled out, on the bedside table under its socket.
 * No one is drawn: these are the looks a person gives each thing before leaving.
 */
export const KNOB = { x: 350, y: 1183 };
export const SOCKET = { x: 360, y: 1010 };
export const BOARD_C = { x: 540, y: 1030 };

const STEEL = (
  <>
    <linearGradient id="ckSteel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f1f3f4" />
      <stop offset="0.12" stopColor="#c9ced2" />
      <stop offset="0.6" stopColor="#a4abb1" />
      <stop offset="1" stopColor="#6d747a" />
    </linearGradient>
    <linearGradient id="ckSteelTop" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfc" />
      <stop offset="1" stopColor="#aeb5ba" />
    </linearGradient>
    <linearGradient id="ckBrassB" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#8a6418" />
      <stop offset="0.4" stopColor="#f3d27a" />
      <stop offset="1" stopColor="#7a5512" />
    </linearGradient>
    <radialGradient id="ckKnob" cx="0.36" cy="0.3" r="0.9">
      <stop offset="0" stopColor="#4a4d52" />
      <stop offset="0.5" stopColor="#1b1c1f" />
      <stop offset="1" stopColor="#050506" />
    </radialGradient>
    <linearGradient id="ckGranite" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3b3e44" />
      <stop offset="1" stopColor="#17181b" />
    </linearGradient>
    <linearGradient id="ckPlate" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fbfaf7" />
      <stop offset="1" stopColor="#d8d4cb" />
    </linearGradient>
    <linearGradient id="ckWood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8d6644" />
      <stop offset="1" stopColor="#3f2a1a" />
    </linearGradient>
    <filter id="ckSoft" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
    <filter id="ckSoftS" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="5" />
    </filter>
  </>
);

/** A lit, painted wall with the light falling off to the corners. */
const Wall: React.FC<{ id: string; tone?: string; cx?: number; cy?: number }> = ({ id, tone = "#b7ae9e", cx = 540, cy = 1040 }) => (
  <>
    <defs>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={1050}>
        <stop offset="0" stopColor="#000" stopOpacity="0" />
        <stop offset="0.4" stopColor="#000" stopOpacity="0.3" />
        <stop offset="1" stopColor="#000" stopOpacity="0.9" />
      </radialGradient>
    </defs>
    <rect x={-300} y={200} width={1680} height={1900} fill={tone} />
  </>
);

/** One knob of the stove: black bakelite with a grip bar and a white pointer. `a` degrees, 0 = OFF (up). */
const Knob: React.FC<{ x: number; y: number; a: number; read?: number }> = ({ x, y, a, read = 1 }) => (
  <g>
    <text x={x} y={y - 52} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={19} letterSpacing={1.5} fill="#30343a" opacity={read}>
      OFF
    </text>
    <circle cx={x} cy={y - 78} r={3.4} fill="#c9302c" opacity={read} />
    {/* the flame marks: high at the left, low below it */}
    <path d={`M${x - 66} ${y + 6} c -9 -10 2 -16 0 -26 c 10 8 13 17 5 26 z`} fill="#30343a" />
    <path d={`M${x - 50} ${y + 46} c -5 -6 1 -9 0 -15 c 6 5 8 10 3 15 z`} fill="#30343a" />
    <ellipse cx={x + 4} cy={y + 8} rx={42} ry={40} fill="#000" opacity={0.4} filter="url(#ckSoftS)" />
    <circle cx={x} cy={y} r={38} fill="url(#ckKnob)" />
    <circle cx={x} cy={y} r={38} fill="none" stroke="#6b6f75" strokeWidth={1.4} opacity={0.7} />
    <g transform={`rotate(${a} ${x} ${y})`}>
      <rect x={x - 10} y={y - 36} width={20} height={72} rx={9} fill="#26282c" stroke="#55595f" strokeWidth={1.2} />
      <rect x={x - 6} y={y - 33} width={4} height={62} rx={2} fill="#fff" opacity={0.16} />
      <rect x={x - 2.4} y={y - 33} width={4.8} height={22} rx={2} fill="#f4f4f1" opacity={read} />
    </g>
  </g>
);

export const Stove: React.FC<{ t: number; light?: number; knob?: number; read?: number }> = ({ t, light = 1, knob = 0, read = 1 }) => {
  const burner = (x: number) => (
    <g>
      <ellipse cx={x} cy={1114} rx={128} ry={9} fill="#7b8288" />
      <ellipse cx={x} cy={1112} rx={118} ry={6} fill="#2a2c2f" />
      <rect x={x - 38} y={1090} width={76} height={20} rx={8} fill="url(#ckBrassB)" />
      <rect x={x - 26} y={1080} width={52} height={12} rx={5} fill="#1c1d1f" />
      {/* pan support, seen from the side */}
      <g stroke="#101113" strokeWidth={9} strokeLinecap="round" fill="none">
        <path d={`M${x - 118} 1112 L${x - 96} 1064 H${x - 30}`} />
        <path d={`M${x + 118} 1112 L${x + 96} 1064 H${x + 30}`} />
        <path d={`M${x - 46} 1112 V1070 M${x + 46} 1112 V1070`} />
      </g>
      <path d={`M${x - 94} 1062 H${x - 32} M${x + 32} 1062 H${x + 94}`} stroke="#5d6166" strokeWidth={2} opacity={0.7} />
    </g>
  );
  return (
    <g>
      <defs>
        {STEEL}
        <pattern id="ckTile" width="250" height="250" patternUnits="userSpaceOnUse" patternTransform="translate(40 -40)">
          <rect width="250" height="250" fill="#c6c0b3" />
          <rect x="0" y="0" width="246" height="121" fill="#d3cdc0" />
          <rect x="-125" y="125" width="246" height="121" fill="#cfc9bc" />
          <rect x="125" y="125" width="246" height="121" fill="#d6d0c3" />
        </pattern>
        <radialGradient id="ckKitNight" gradientUnits="userSpaceOnUse" cx={480} cy={1150} r={1050}>
          <stop offset="0" stopColor="#000" stopOpacity="0.02" />
          <stop offset="0.42" stopColor="#000" stopOpacity="0.36" />
          <stop offset="1" stopColor="#000" stopOpacity="0.92" />
        </radialGradient>
        <linearGradient id="ckMoon" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#9fc0ff" stopOpacity="0" />
          <stop offset="1" stopColor="#9fc0ff" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      {/* tiled wall, counter */}
      <rect x={-300} y={200} width={1680} height={1100} fill="url(#ckTile)" />
      <rect x={-300} y={1244} width={1680} height={48} fill="url(#ckGranite)" />
      <rect x={-300} y={1244} width={1680} height={3} fill="#8d939b" opacity={0.6} />
      <rect x={-300} y={1292} width={1680} height={56} fill="#101113" />
      <rect x={-300} y={1292} width={1680} height={4} fill="#5d6269" opacity={0.7} />
      <rect x={-300} y={1348} width={1680} height={700} fill="url(#ckWood)" />
      <rect x={300} y={1420} width={480} height={12} rx={6} fill="#c8cdd2" opacity={0.7} />
      {/* speckles in the granite (a few, large and soft) */}
      {Array.from({ length: 26 }).map((_, i) => (
        <circle key={i} cx={-200 + rand(i * 3.3) * 1500} cy={1250 + rand(i * 5.1) * 36} r={1.6 + rand(i * 7.7) * 2} fill="#9aa0a8" opacity={0.25} />
      ))}

      {/* the gas hose, away to the cylinder under the counter */}
      <path d="M948 1196 C 1030 1196, 1050 1230, 1052 1300" stroke="#b5521a" strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M950 1190 C 1028 1190, 1044 1224, 1046 1290" stroke="#f08a45" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* stove: feet, body, top plate */}
      {[176, 904].map((x) => (
        <rect key={x} x={x - 20} y={1232} width={40} height={14} rx={4} fill="#101113" />
      ))}
      <ellipse cx={540} cy={1248} rx={440} ry={10} fill="#000" opacity={0.55} filter="url(#ckSoftS)" />
      <rect x={132} y={1128} width={816} height={106} rx={10} fill="url(#ckSteel)" />
      <rect x={132} y={1128} width={816} height={106} rx={10} fill="none" stroke="#5d646a" strokeWidth={1.4} />
      <rect x={118} y={1110} width={844} height={22} rx={8} fill="url(#ckSteelTop)" />
      <rect x={118} y={1128} width={844} height={4} fill="#5d646a" opacity={0.6} />
      <rect x={140} y={1222} width={800} height={10} rx={5} fill="#000" opacity={0.16} />
      {burner(330)}
      {burner(750)}
      {/* a blank maker's plate between the knobs */}
      <rect x={480} y={1166} width={120} height={32} rx={6} fill="#b9bfc4" stroke="#7b8288" strokeWidth={1.2} />
      <rect x={486} y={1171} width={108} height={3} rx={1.5} fill="#fff" opacity={0.6} />
      <Knob x={KNOB.x} y={KNOB.y} a={knob} read={read} />
      <Knob x={730} y={KNOB.y} a={0} read={read} />
      {/* the gas lighter, where it always lies */}
      <g transform="rotate(-7 760 1262)">
        <rect x={640} y={1254} width={150} height={10} rx={5} fill="#c9ced2" />
        <rect x={790} y={1246} width={120} height={26} rx={10} fill="#2a5fae" />
        <rect x={798} y={1250} width={100} height={5} rx={2.5} fill="#fff" opacity={0.3} />
        <rect x={838} y={1240} width={30} height={10} rx={4} fill="#17181b" />
      </g>

      {/* light: the tube light's falloff; with it off, only the window's blue on the steel edges */}
      <rect x={-300} y={200} width={1680} height={1900} fill="url(#ckKitNight)" />
      <rect x={-300} y={200} width={1680} height={1900} fill="#03050a" opacity={(1 - light) * 0.9} />
      <g opacity={1 - light} style={{ mixBlendMode: "screen" }}>
        <polygon points="640,700 1380,560 1380,1300 640,1246" fill="url(#ckMoon)" opacity={0.2} />
        <rect x={118} y={1110} width={844} height={3} fill="#a9c6ff" opacity={0.6} />
        <path d={`M${KNOB.x - 26} ${KNOB.y - 28} A 38 38 0 0 1 ${KNOB.x + 30} ${KNOB.y - 24}`} stroke="#a9c6ff" strokeWidth={2.4} fill="none" opacity={0.55} />
        <path d="M704 1155 A 38 38 0 0 1 760 1159" stroke="#a9c6ff" strokeWidth={2.4} fill="none" opacity={0.55} />
        <path d="M234 1064 H300 M360 1064 H426 M654 1064 H720 M780 1064 H846" stroke="#a9c6ff" strokeWidth={2} opacity={0.4} />
        <rect x={790} y={1246} width={120} height={3} rx={1.5} fill="#a9c6ff" opacity={0.5} transform="rotate(-7 760 1262)" />
      </g>
      {/* a soft pool from the tube light on the steel */}
      <g style={{ mixBlendMode: "screen" }} opacity={light}>
        <ellipse cx={500} cy={1120} rx={420} ry={60} fill="#fff" opacity={0.16 + 0.02 * Math.sin(t * 0.2)} filter="url(#ckSoft)" />
      </g>
    </g>
  );
};

/** A two-module wall plate: a three-pin socket and its switch. */
const SocketPlate: React.FC<{ x: number; y: number; on?: boolean }> = ({ x, y, on = false }) => (
  <g>
    <rect x={x - 150} y={y - 104} width={300} height={208} rx={18} fill="#000" opacity={0.35} filter="url(#ckSoftS)" transform="translate(8 12)" />
    <rect x={x - 150} y={y - 104} width={300} height={208} rx={18} fill="url(#ckPlate)" />
    <rect x={x - 150} y={y - 104} width={300} height={208} rx={18} fill="none" stroke="#a9a498" strokeWidth={1.6} />
    <rect x={x - 136} y={y - 90} width={272} height={180} rx={10} fill="none" stroke="#c9c5bb" strokeWidth={1.4} />
    {/* socket */}
    <rect x={x - 126} y={y - 80} width={150} height={160} rx={8} fill="#f6f4ef" stroke="#c4bfb3" strokeWidth={1.2} />
    <circle cx={x - 51} cy={y - 36} r={15} fill="#1d1c1a" />
    <circle cx={x - 86} cy={y + 30} r={12} fill="#1d1c1a" />
    <circle cx={x - 16} cy={y + 30} r={12} fill="#1d1c1a" />
    <circle cx={x - 55} cy={y - 40} r={5} fill="#fff" opacity={0.12} />
    {/* switch: off = the top of the rocker pressed in */}
    <rect x={x + 44} y={y - 80} width={82} height={160} rx={8} fill="#f6f4ef" stroke="#c4bfb3" strokeWidth={1.2} />
    <rect x={x + 58} y={y - 58} width={54} height={116} rx={7} fill={on ? "#fbfaf7" : "#e3dfd6"} stroke="#b9b4a8" strokeWidth={1.2} />
    <rect x={x + 58} y={on ? y : y - 58} width={54} height={58} rx={7} fill="#000" opacity={0.1} />
    <rect x={x + 62} y={on ? y - 54 : y + 4} width={46} height={5} rx={2.5} fill="#fff" opacity={0.9} />
    {on && <rect x={x + 74} y={y - 48} width={22} height={6} rx={3} fill="#e3281c" />}
  </g>
);

const Night: React.FC<{ id: string }> = ({ id }) => <rect x={-300} y={200} width={1680} height={1900} fill={`url(#${id})`} />;

export const IronShot: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      {STEEL}
      <linearGradient id="ckCover" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7f97b8" />
        <stop offset="1" stopColor="#3d4d66" />
      </linearGradient>
      <linearGradient id="ckIronBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fdfdfc" />
        <stop offset="1" stopColor="#c3c8ce" />
      </linearGradient>
      <linearGradient id="ckSole" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#6d747a" />
        <stop offset="0.35" stopColor="#f1f3f4" />
        <stop offset="1" stopColor="#8d949a" />
      </linearGradient>
    </defs>
    <Wall id="ckIronNight" cx={470} cy={1080} />
    <SocketPlate x={SOCKET.x} y={SOCKET.y} />
    {/* the ironing table */}
    <rect x={-300} y={1300} width={1680} height={60} fill="url(#ckCover)" />
    <rect x={-300} y={1300} width={1680} height={4} fill="#c3d2ea" opacity={0.6} />
    <rect x={-300} y={1360} width={1680} height={700} fill="#1b2230" />
    {/* cord: from the iron's heel, along the table, to the plug lying under the socket */}
    <path d="M812 1292 C 900 1296, 900 1252, 780 1262 C 640 1274, 560 1296, 470 1280" stroke="#1b1b1c" strokeWidth={11} fill="none" strokeLinecap="round" />
    <path d="M812 1289 C 898 1292, 896 1250, 780 1259 C 640 1271, 560 1292, 470 1277" stroke="#6b6b6d" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
    {/* the plug top, pins up, on the table */}
    <g transform="rotate(-10 420 1262)">
      <rect x={372} y={1186} width={20} height={46} rx={5} fill="url(#ckBrassB)" />
      <rect x={446} y={1186} width={20} height={46} rx={5} fill="url(#ckBrassB)" />
      <rect x={406} y={1170} width={26} height={60} rx={6} fill="url(#ckBrassB)" />
      <rect x={352} y={1226} width={136} height={72} rx={22} fill="#f3f1ec" stroke="#b9b4a8" strokeWidth={1.4} />
      <rect x={364} y={1234} width={112} height={8} rx={4} fill="#fff" opacity={0.9} />
      <rect x={352} y={1276} width={136} height={22} rx={11} fill="#000" opacity={0.1} />
    </g>
    <ellipse cx={420} cy={1304} rx={96} ry={8} fill="#000" opacity={0.4} filter="url(#ckSoftS)" />
    {/* the iron, on its heel */}
    <ellipse cx={742} cy={1304} rx={150} ry={10} fill="#000" opacity={0.45} filter="url(#ckSoftS)" />
    <path d="M640 1296 L668 1010 Q 676 962 712 1004 L812 1296 Z" fill="url(#ckSole)" />
    <path d="M668 1010 Q 676 962 712 1004 L812 1296 H786 L700 1020 Q 690 1000 684 1024 L664 1296 H640 Z" fill="#3a4046" opacity={0.25} />
    <path d="M700 1016 Q 742 950 800 996 L884 1250 Q 892 1296 850 1296 H812 Z" fill="url(#ckIronBody)" />
    <path d="M760 1040 Q 800 1010 830 1052 L880 1210 Q 870 1236 846 1224 L790 1066 Q 780 1046 760 1040 Z" fill="#16181b" opacity={0.9} />
    <path d="M772 1050 Q 800 1028 822 1060 L866 1200" stroke="#fff" strokeWidth={2} fill="none" opacity={0.25} />
    <path d="M700 1016 Q 742 950 800 996" stroke="#2f7f8f" strokeWidth={12} fill="none" strokeLinecap="round" />
    <circle cx={770} cy={1262} r={22} fill="#e9ecee" stroke="#8d949a" strokeWidth={1.6} />
    <rect x={767} y={1244} width={6} height={18} rx={3} fill="#2f7f8f" />
    <circle cx={826} cy={1270} r={5} fill="#5a1a14" />
    <Night id="ckIronNight" />
    <g style={{ mixBlendMode: "screen" }}>
      <ellipse cx={520} cy={1120} rx={420} ry={320} fill="#ffe2b0" opacity={0.08 + 0.01 * Math.sin(t * 0.2)} filter="url(#ckSoft)" />
    </g>
  </g>
);

export const SwitchShot: React.FC<{ t: number; flip?: number; light?: number }> = ({ t, flip = 0, light = 1 }) => {
  const xs = [296, 394, 492, 590];
  return (
    <g>
      <defs>{STEEL}</defs>
      <Wall id="ckSwNight" cx={540} cy={1040} />
      <rect x={BOARD_C.x - 330} y={BOARD_C.y - 130} width={660} height={260} rx={22} fill="#000" opacity={0.4} filter="url(#ckSoftS)" transform="translate(10 14)" />
      <rect x={BOARD_C.x - 330} y={BOARD_C.y - 130} width={660} height={260} rx={22} fill="url(#ckPlate)" />
      <rect x={BOARD_C.x - 330} y={BOARD_C.y - 130} width={660} height={260} rx={22} fill="none" stroke="#a9a498" strokeWidth={1.6} />
      <rect x={BOARD_C.x - 312} y={BOARD_C.y - 112} width={624} height={224} rx={12} fill="none" stroke="#c9c5bb" strokeWidth={1.4} />
      {xs.map((x, i) => {
        // every rocker is off but the third, which goes off with `flip`
        const on = i === 2 ? 1 - flip : 0;
        return (
          <g key={x}>
            <rect x={x - 42} y={BOARD_C.y - 96} width={84} height={192} rx={8} fill="#f6f4ef" stroke="#c4bfb3" strokeWidth={1.2} />
            <rect x={x - 30} y={BOARD_C.y - 74} width={60} height={148} rx={8} fill="#efece5" stroke="#b9b4a8" strokeWidth={1.2} />
            <rect x={x - 30} y={BOARD_C.y - 74 + on * 74} width={60} height={74} rx={8} fill="#000" opacity={0.11} />
            <rect x={x - 26} y={BOARD_C.y + 6 - on * 76} width={52} height={5} rx={2.5} fill="#fff" opacity={0.95} />
            <rect x={x - 12} y={BOARD_C.y - 62} width={24} height={7} rx={3.5} fill="#e3281c" opacity={on} />
          </g>
        );
      })}
      {/* the fan regulator */}
      <rect x={688 - 42} y={BOARD_C.y - 96} width={84} height={192} rx={8} fill="#f6f4ef" stroke="#c4bfb3" strokeWidth={1.2} />
      <circle cx={688} cy={BOARD_C.y} r={32} fill="#e9e6df" stroke="#a9a498" strokeWidth={1.4} />
      <circle cx={688} cy={BOARD_C.y} r={22} fill="#f8f7f3" stroke="#b9b4a8" strokeWidth={1.2} />
      <rect x={686} y={BOARD_C.y - 22} width={4} height={14} rx={2} fill="#55524b" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={688 + Math.cos((-150 + i * 60) * (Math.PI / 180)) * 44} cy={BOARD_C.y + Math.sin((-150 + i * 60) * (Math.PI / 180)) * 44} r={2.4} fill="#8d887d" />
      ))}
      {/* a socket at the end of the board */}
      <rect x={786 - 42} y={BOARD_C.y - 96} width={84} height={192} rx={8} fill="#f6f4ef" stroke="#c4bfb3" strokeWidth={1.2} />
      <circle cx={786} cy={BOARD_C.y - 30} r={11} fill="#1d1c1a" />
      <circle cx={766} cy={BOARD_C.y + 22} r={9} fill="#1d1c1a" />
      <circle cx={806} cy={BOARD_C.y + 22} r={9} fill="#1d1c1a" />
      <Night id="ckSwNight" />
      <rect x={-300} y={200} width={1680} height={1900} fill="#03050a" opacity={(1 - light) * 0.8} />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={540} cy={1040} rx={470} ry={300} fill="#ffe2b0" opacity={(0.1 + 0.01 * Math.sin(t * 0.2)) * light} filter="url(#ckSoft)" />
        <rect x={BOARD_C.x - 330} y={BOARD_C.y - 130} width={660} height={4} rx={2} fill="#a9c6ff" opacity={(1 - light) * 0.5} />
      </g>
    </g>
  );
};

export const ChargerShot: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>{STEEL}</defs>
    <Wall id="ckChNight" tone="#aeb2b4" cx={480} cy={1100} />
    <SocketPlate x={SOCKET.x} y={SOCKET.y} />
    {/* bedside table, a corner of the bed behind it */}
    <path d="M760 1318 V1120 Q 760 1080 800 1080 H1400 V1318 Z" fill="#4f6183" />
    <path d="M800 1080 H1400" stroke="#9fb0d2" strokeWidth={3} opacity={0.5} />
    <path d="M830 1140 q120 34 300 6" stroke="#1c2538" strokeWidth={3} fill="none" opacity={0.4} />
    <rect x={-300} y={1300} width={1140} height={20} rx={6} fill="#a67b56" />
    <rect x={-300} y={1300} width={1140} height={4} fill="#d9b48c" opacity={0.6} />
    <rect x={-300} y={1320} width={1120} height={740} fill="url(#ckWood)" />
    <rect x={120} y={1362} width={560} height={150} rx={8} fill="none" stroke="#2f1f14" strokeWidth={3} />
    <circle cx={400} cy={1437} r={9} fill="#c9a985" />
    {/* the charger, pulled out, and its cable in a loose coil */}
    <ellipse cx={500} cy={1304} rx={230} ry={9} fill="#000" opacity={0.4} filter="url(#ckSoftS)" />
    <path d="M452 1266 C 560 1220, 700 1230, 690 1270 C 680 1310, 540 1300, 548 1268 C 556 1240, 640 1246, 650 1276" stroke="#efeeea" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M452 1263 C 560 1217, 700 1227, 690 1267" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
    <rect x={640} y={1268} width={34} height={16} rx={4} fill="#c9ced2" />
    <g transform="rotate(8 396 1250)">
      <rect x={336} y={1214} width={28} height={16} rx={6} fill="url(#ckBrassB)" transform="translate(-34 12)" />
      <rect x={336} y={1214} width={28} height={16} rx={6} fill="url(#ckBrassB)" transform="translate(-34 50)" />
      <rect x={330} y={1206} width={124} height={92} rx={18} fill="#fbfaf7" stroke="#b9b4a8" strokeWidth={1.4} />
      <rect x={342} y={1214} width={100} height={8} rx={4} fill="#fff" />
      <rect x={330} y={1276} width={124} height={22} rx={11} fill="#000" opacity={0.08} />
      <circle cx={432} cy={1252} r={4} fill="#c4bfb3" />
    </g>
    <Night id="ckChNight" />
    <g style={{ mixBlendMode: "screen" }}>
      <ellipse cx={500} cy={1150} rx={430} ry={300} fill="#ffe2b0" opacity={0.08 + 0.01 * Math.sin(t * 0.2)} filter="url(#ckSoft)" />
    </g>
  </g>
);
