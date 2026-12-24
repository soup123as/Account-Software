import React from "react";
import { noise1 } from "../fk/theme";
import { Mirror, Sleigh, StarLantern, StreetDefs } from "./Street";
import { Taxi, TaxiProps } from "./Taxi";

/**
 * The home that waits: a small one-storey Indian house from the street at night (world = frame
 * coordinates, 190 px = 1 m, the taxi's scale). Painted door under a concrete sunshade, a barred window with
 * its curtain lit from inside, a star lantern, bulbs along the parapet, pots by the steps, a child's
 * bicycle under the window. To the right of the house the parking space, empty until the taxi comes in
 * (SPOT = how far the taxi is moved from its own place to stand in it).
 *
 * Nobody is drawn. `peek` lifts the curtain's edge, `open` swings the door in, `porch` is the lamp by it.
 */
export const DOOR = { x0: 238, x1: 412, y0: 828, y1: 1212 };
export const WINDOW = { x0: 560, x1: 806, y0: 862, y1: 1070 };
export const SPOT = 800;

export const House: React.FC<{ t: number; peek?: number; open?: number; porch?: number; glow?: number }> = ({ t, peek = 0, open = 0, porch = 0.6, glow = 1 }) => {
  const D = DOOR;
  const Wn = WINDOW;
  const dw = D.x1 - D.x0;
  const leaf = dw * (1 - 0.8 * open); // the leaf turns in on its left hinge
  const mid = (Wn.x0 + Wn.x1) / 2;
  const breathe = 5 * noise1(t * 0.03, 6);
  const pull = 58 * peek; // the left half's inner edge, drawn aside at hand height
  const cur = (side: -1 | 1) => {
    const e = mid + side * 3; // the inner edge
    const outer = side < 0 ? Wn.x0 : Wn.x1;
    const p = side < 0 ? pull : 0;
    return `M${outer} ${Wn.y0} L${e} ${Wn.y0} C ${e - p * 0.3} ${Wn.y0 + 70}, ${e - p * 1.15} ${Wn.y0 + 104}, ${e - p} ${Wn.y0 + 138} S ${e - p * 0.5 + breathe} ${Wn.y1 - 24}, ${e - p * 0.62 + breathe} ${Wn.y1} L${outer} ${Wn.y1} Z`;
  };
  return (
    <g>
      <defs>
        <linearGradient id="hmWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4030" />
          <stop offset="0.5" stopColor="#6e5c40" />
          <stop offset="1" stopColor="#54472f" />
        </linearGradient>
        <linearGradient id="hmDoor" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1c5a55" />
          <stop offset="1" stopColor="#123f3c" />
        </linearGradient>
        <linearGradient id="hmIn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9b8" />
          <stop offset="0.6" stopColor="#ffc877" />
          <stop offset="1" stopColor="#d98c3a" />
        </linearGradient>
        <linearGradient id="hmCurt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2934a" />
          <stop offset="0.6" stopColor="#c4702c" />
          <stop offset="1" stopColor="#94501e" />
        </linearGradient>
        <radialGradient id="hmGlow">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.62" />
          <stop offset="0.4" stopColor="#ffb560" stopOpacity="0.24" />
          <stop offset="1" stopColor="#ff9a3a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hmWedge" gradientUnits="userSpaceOnUse" x1={0} y1={1212} x2={0} y2={1520}>
          <stop offset="0" stopColor="#ffdca0" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffb560" stopOpacity="0" />
        </linearGradient>
        <filter id="hmSoft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <clipPath id="hmWin">
          <rect x={Wn.x0} y={Wn.y0} width={Wn.x1 - Wn.x0} height={Wn.y1 - Wn.y0} />
        </clipPath>
        <clipPath id="hmDoorway">
          <rect x={D.x0} y={D.y0} width={dw} height={D.y1 - D.y0} />
        </clipPath>
      </defs>
      {/* wall, parapet, plinth */}
      <rect x={52} y={724} width={850} height={576} fill="url(#hmWall)" />
      <rect x={40} y={706} width={874} height={26} fill="#5a4d38" />
      <rect x={40} y={706} width={874} height={4} fill="#8a7653" opacity={0.7} />
      <rect x={52} y={1212} width={850} height={88} fill="#39322a" />
      <rect x={52} y={1212} width={850} height={4} fill="#776a55" opacity={0.6} />
      <path d="M902 724 V1300" stroke="#000" strokeWidth={6} opacity={0.4} />
      {/* night on the wall; the lamps bring it back */}
      <rect x={40} y={700} width={874} height={600} fill="#04060c" opacity={0.56} />
      <ellipse cx={mid} cy={(Wn.y0 + Wn.y1) / 2} rx={330} ry={270} fill="url(#hmGlow)" opacity={0.75 * glow} style={{ mixBlendMode: "screen" }} />
      <ellipse cx={452} cy={862} rx={330} ry={330} fill="url(#hmGlow)" opacity={porch} style={{ mixBlendMode: "screen" }} />

      {/* the doorway: the light inside, then the leaf */}
      <rect x={D.x0 - 14} y={D.y0 - 14} width={dw + 28} height={D.y1 - D.y0 + 14} fill="#2a2119" />
      <g clipPath="url(#hmDoorway)">
        <rect x={D.x0} y={D.y0} width={dw} height={D.y1 - D.y0} fill="url(#hmIn)" />
        {/* inside: a little tree with its lights, a picture rail, the floor */}
        <rect x={D.x0} y={D.y1 - 34} width={dw} height={34} fill="#b06c2c" />
        <path d={`M${D.x1 - 62} ${D.y1 - 34} l54 -190 l54 190 z`} fill="#2f6a3c" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={D.x1 - 10 + (i % 2 ? 1 : -1) * (3 + i * 5)} cy={D.y1 - 200 + i * 24} r={5} fill={["#fff3d2", "#e2402c", "#ffd24a"][i % 3]} opacity={0.75 + 0.25 * noise1(t * 0.14 + i, 4)} />
        ))}
        <path d={`M${D.x1 - 8} ${D.y1 - 250} l5 11 l12 1 l-9 8 l3 12 l-11 -7 l-11 7 l3 -12 l-9 -8 l12 -1 z`} fill="#ffe08a" />
        <path d={`M${D.x0} ${D.y0 + 44} Q ${D.x0 + dw / 2} ${D.y0 + 86} ${D.x1} ${D.y0 + 44}`} stroke="#b3271c" strokeWidth={5} fill="none" />
        {/* the leaf: painted wood, three panels */}
        <g transform={`translate(${D.x0} 0) scale(${(leaf / dw).toFixed(4)} 1)`}>
          <rect x={0} y={D.y0} width={dw} height={D.y1 - D.y0} fill="url(#hmDoor)" />
          {[
            [D.y0 + 24, 96],
            [D.y0 + 142, 96],
            [D.y0 + 260, 100],
          ].map(([y, h]) => (
            <g key={y}>
              {[18, dw / 2 + 8].map((x) => (
                <g key={x}>
                  <rect x={x} y={y} width={dw / 2 - 26} height={h} fill="#0d312f" />
                  <path d={`M${x} ${y + h} V${y} H${x + dw / 2 - 26}`} stroke="#000" strokeWidth={3} fill="none" opacity={0.4} />
                  <path d={`M${x} ${y + h} H${x + dw / 2 - 26} V${y}`} stroke="#3f8f87" strokeWidth={2} fill="none" opacity={0.5} />
                </g>
              ))}
            </g>
          ))}
          <circle cx={dw - 15} cy={D.y0 + 206} r={7} fill="#e2b65a" />
          <rect x={0} y={D.y0} width={dw} height={D.y1 - D.y0} fill="#04060c" opacity={0.36 - 0.28 * porch} />
          <rect x={dw - 4} y={D.y0} width={4} height={D.y1 - D.y0} fill="#ffd9a0" opacity={open > 0 ? 0.9 : 0.25} />
        </g>
      </g>
      {/* a wreath on the leaf while it is shut */}
      {open < 0.5 && (
        <g transform={`translate(${D.x0 + leaf / 2} ${D.y0 + 92}) scale(${(leaf / dw).toFixed(3)} 1)`} opacity={1 - open * 2}>
          <circle r={34} fill="none" stroke="#1f5a30" strokeWidth={17} />
          <circle r={34} fill="none" stroke="#3f8f52" strokeWidth={17} strokeDasharray="5 8" opacity={0.75} />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={34 * Math.cos((a * Math.PI) / 180)} cy={34 * Math.sin((a * Math.PI) / 180)} r={4.6} fill="#e2402c" />
          ))}
          <path d="M0 34 c -10 -12, -26 -8, -20 4 c 4 6, 14 2, 20 -4 c 10 -12, 26 -8, 20 4 c -4 6, -14 2, -20 -4 z" fill="#d63420" />
        </g>
      )}
      {/* sunshade, steps, the porch lamp */}
      <rect x={196} y={790} width={262} height={18} fill="#7d6d52" />
      <rect x={196} y={806} width={262} height={8} fill="#000" opacity={0.4} />
      <rect x={196} y={1212} width={262} height={44} fill="#5c5040" />
      <rect x={196} y={1212} width={262} height={5} fill="#a08e6d" opacity={0.7} />
      <rect x={170} y={1256} width={314} height={44} fill="#4c4235" />
      <rect x={170} y={1256} width={314} height={5} fill="#8a7a5e" opacity={0.7} />
      <path d="M452 846 h12 v22 h-12 z" fill="#1b1e21" />
      <circle cx={458} cy={882} r={15} fill="#fff3d2" opacity={0.35 + 0.65 * porch} />
      <circle cx={458} cy={882} r={74} fill="url(#stBulb)" opacity={0.85 * porch} style={{ mixBlendMode: "screen" }} />
      <StarLantern x={522} y={732} r={40} drop={58} t={t} tone="red" seed={4} />

      {/* the window: light, curtain, bars, frame */}
      <rect x={Wn.x0 - 14} y={Wn.y0 - 14} width={Wn.x1 - Wn.x0 + 28} height={Wn.y1 - Wn.y0 + 28} fill="#3a2a1c" />
      <g clipPath="url(#hmWin)">
        <rect x={Wn.x0} y={Wn.y0} width={Wn.x1 - Wn.x0} height={Wn.y1 - Wn.y0} fill="#ffedc4" />
        {([-1, 1] as const).map((d) => (
          <path key={d} d={cur(d)} fill="url(#hmCurt)" />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const u = i / 7;
          return (
            <g key={i}>
              <path d={`M${Wn.x0 + 9 + u * 112 * (1 - 0.16 * peek)} ${Wn.y0} C ${Wn.x0 + 9 + u * 112 - pull * u * 0.9} ${Wn.y0 + 120}, ${Wn.x0 + 9 + u * 112 - pull * u * 0.9} ${Wn.y0 + 140}, ${Wn.x0 + 8 + u * 112 - pull * u * 0.6} ${Wn.y1}`} stroke="#7a3f16" strokeWidth={6} fill="none" opacity={0.34} />
              <path d={`M${mid + 12 + u * 112} ${Wn.y0} V${Wn.y1}`} stroke="#7a3f16" strokeWidth={6} fill="none" opacity={0.34} />
            </g>
          );
        })}
        <rect x={Wn.x0} y={Wn.y0} width={Wn.x1 - Wn.x0} height={26} fill="#000" opacity={0.18} />
      </g>
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={Wn.x0 + 34 + i * 35.4} y={Wn.y0} width={5} height={Wn.y1 - Wn.y0} fill="#171b1f" opacity={0.82} />
      ))}
      <rect x={Wn.x0} y={Wn.y0 + 100} width={Wn.x1 - Wn.x0} height={5} fill="#171b1f" opacity={0.82} />
      <rect x={Wn.x0 - 26} y={Wn.y1 + 12} width={Wn.x1 - Wn.x0 + 52} height={13} fill="#8a7653" opacity={0.75} />

      {/* pots by the steps, the child's bicycle under the window */}
      {[
        [136, 1300, 1],
        [508, 1300, 0.9],
      ].map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          {[-52, -30, -10, 12, 34, 54].map((a, i) => (
            <path key={a} d={`M0 -46 Q ${a * 0.5} ${-92 - 12 * (i % 3)} ${a} ${-112 - 16 * ((i * 2) % 3)}`} stroke={i % 2 ? "#2f6a3c" : "#245030"} strokeWidth={9} fill="none" strokeLinecap="round" />
          ))}
          <path d="M-27 -50 H27 L19 0 H-19 Z" fill="#8a4526" />
          <rect x={-31} y={-56} width={62} height={12} rx={3} fill="#a5562f" />
        </g>
      ))}
      <g stroke="#14171a" fill="none">
        {[628, 752].map((x) => (
          <g key={x}>
            <circle cx={x} cy={1260} r={37} strokeWidth={7} />
            <circle cx={x} cy={1260} r={33} stroke="#aab1b7" strokeWidth={2} />
            {[0, 45, 90, 135].map((a) => (
              <path key={a} d={`M${x - 32} 1260 H${x + 32}`} stroke="#aab1b7" strokeWidth={1} opacity={0.6} transform={`rotate(${a + 12} ${x} 1260)`} />
            ))}
          </g>
        ))}
        <path d="M628 1260 L652 1196 M646 1212 L716 1206 L690 1262 Z M716 1206 L752 1260 L690 1262" stroke="#2f6fd0" strokeWidth={7.5} strokeLinejoin="round" strokeLinecap="round" />
        <path d="M652 1196 L648 1174 L630 1168 M648 1174 L668 1172" stroke="#c9ced3" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M716 1206 L713 1190 M698 1188 H732" stroke="#17191c" strokeWidth={9} strokeLinecap="round" />
        <circle cx={690} cy={1262} r={10} stroke="#c9ced3" strokeWidth={3.5} />
      </g>
      {/* the bulbs along the parapet */}
      {Array.from({ length: 25 }, (_, i) => {
        const x = 52 + i * 35.4;
        const u = ((x - 40) % 218) / 218;
        const y = 740 + 34 * 4 * u * (1 - u);
        const k = 0.8 + 0.2 * noise1(t * 0.09 + i, 31);
        return (
          <g key={i} opacity={glow}>
            <circle cx={x} cy={y} r={18} fill="url(#stBulb)" opacity={0.7 * k} style={{ mixBlendMode: "screen" }} />
            <circle cx={x} cy={y} r={4} fill="#fff0cc" />
          </g>
        );
      })}
      {/* what the open door throws out on the steps and the road */}
      {open > 0 && (
        <g opacity={open} style={{ mixBlendMode: "screen" }}>
          <path d={`M${D.x1 - dw * open} 1212 L${D.x1} 1212 L${D.x1 + 170} 1520 L${D.x0 - 130 + 60 * (1 - open)} 1520 Z`} fill="url(#hmWedge)" opacity={0.62} filter="url(#hmSoft)" />
          <ellipse cx={(D.x0 + D.x1) / 2 + 20} cy={1010} rx={330} ry={380} fill="url(#hmGlow)" opacity={0.95} />
        </g>
      )}
    </g>
  );
};

/** The house, its parking space, the road in front, and the taxi when it comes home. */
export const HomeStreet: React.FC<{ t: number; peek?: number; open?: number; porch?: number; car?: number; taxi?: Omit<TaxiProps, "t">; sleigh?: number }> = ({ t, peek, open = 0, porch = 0.6, car, taxi, sleigh = 0 }) => (
  <g>
    <StreetDefs />
    {/* the yard wall behind the parking space, and the neighbour's dark wall on the left */}
    <rect x={-900} y={700} width={960} height={600} fill="#0a0b0e" />
    <rect x={902} y={1010} width={1500} height={290} fill="#1a1815" />
    <rect x={902} y={1000} width={1500} height={14} fill="#3a352c" />
    {Array.from({ length: 11 }, (_, r) => (
      <path key={r} d={`M902 ${1036 + r * 24} H2400`} stroke="#000" strokeWidth={2} opacity={0.35} />
    ))}
    {/* the lamp on the yard wall lights the empty space */}
    <rect x={1064} y={986} width={16} height={26} fill="#22262a" />
    <circle cx={1072} cy={978} r={11} fill="#fff0cc" />
    <circle cx={1072} cy={978} r={120} fill="url(#stBulb)" opacity={0.75} style={{ mixBlendMode: "screen" }} />
    <ellipse cx={1160} cy={1130} rx={470} ry={230} fill="url(#hmGlow)" opacity={0.55} style={{ mixBlendMode: "screen" }} />
    <House t={t} peek={peek} open={open} porch={porch} />

    {/* the road: wet, with the window, the door and the lamp in it */}
    <rect x={-900} y={1298} width={3400} height={900} fill="url(#stRoad)" />
    <rect x={-900} y={1298} width={3400} height={3} fill="#5a5348" opacity={0.5} />
    <g filter="url(#stStreak)" style={{ mixBlendMode: "screen" }}>
      <rect x={WINDOW.x0 + 16} y={1304} width={WINDOW.x1 - WINDOW.x0 - 32} height={210} fill="url(#stWarmV)" opacity={0.42} />
      <rect x={430} y={1304} width={56} height={240} fill="url(#stWarmV)" opacity={0.42 * porch} />
      <rect x={1048} y={1304} width={48} height={230} fill="url(#stWarmV)" opacity={0.42} />
      <rect x={506} y={1304} width={34} height={240} fill="url(#stWarmV)" opacity={0.2} />
      {open > 0 && <rect x={DOOR.x0} y={1304} width={DOOR.x1 - DOOR.x0} height={260} fill="url(#stWarmV)" opacity={0.6 * open} />}
    </g>
    {car !== undefined && taxi && (
      <>
        <g transform={`translate(${car} 0)`}>
          {sleigh < 1 && (
            <Mirror id="hrT" t={t} x0={40} x1={1040} o={0.5 * (1 - sleigh)}>
              <Taxi t={t} {...taxi} inner={0} beam={0} />
            </Mirror>
          )}
          {sleigh > 0 && (
            <Mirror id="hrS" t={t} x0={40} x1={1040} ripple={0.8} o={0.92 * sleigh} depth={330}>
              <Sleigh />
            </Mirror>
          )}
          <Taxi t={t} {...taxi} />
        </g>
        {(taxi.lights ?? 0) > 0 && (
          <ellipse cx={Math.min(car + 60, 860)} cy={1150} rx={300} ry={170} fill="url(#hmGlow)" opacity={0.5 * (taxi.lights ?? 0)} style={{ mixBlendMode: "screen" }} />
        )}
      </>
    )}
  </g>
);
