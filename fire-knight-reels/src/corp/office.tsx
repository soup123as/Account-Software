import React from "react";
import { REAL, noise1, rand } from "../fk/theme";
import { Smoke } from "../shop/fx";
import { Wisps } from "./smoke";
import { Bust, PEOPLE, Presenter, Seated } from "./people";

/**
 * The office on a Monday morning (world = frame coordinates, about 2.25 px = 1 cm for the rooms).
 * Meeting  - the glass-walled meeting room: wall display, the team, morning sun through the window.
 * Desk     - one desk, square-on: laptop, the Wi-Fi access point on the wall, a coffee.
 * OpsFloor - the open floor: three workstations and the row behind them.
 * ElecDoor - the corridor door of the server room, which also holds the electrical cabinet
 *            (plate SERVER ROOM, a DANGER 415 VOLTS sign on the leaf).
 * Every screen in these sets is illustrative; no real app or brand is copied.
 */

/* ------------------------------------------------------------------ */
/* Screens                                                             */
/* ------------------------------------------------------------------ */
const SANS = "FK DM Sans";

/** The Wi-Fi sign: three arcs and a dot, optionally struck through. Origin = the dot. */
export const WifiGlyph: React.FC<{ s?: number; color: string; slash?: string; on?: number[] }> = ({ s = 1, color, slash, on = [1, 1, 1] }) => (
  <g transform={`scale(${s})`} fill="none" strokeLinecap="round">
    {[14, 26, 38].map((r, i) => (
      <path key={r} d={`M${-r * 0.74} ${-r * 0.68} A ${r} ${r} 0 0 1 ${r * 0.74} ${-r * 0.68}`} stroke={color} strokeWidth={6} opacity={on[i]} />
    ))}
    <circle r={4.6} fill={color} stroke="none" />
    {slash && <line x1={-30} y1={-42} x2={30} y2={8} stroke={slash} strokeWidth={6} />}
  </g>
);

/**
 * What a display shows, drawn in its own pixels (0..w, 0..h). Layers, each 0..1:
 * `on` the presentation's title slide, `join` "Client joining in 10 min", `live` "Client joined",
 * `lost` the no-connection screen, `wait` the client's own view while waiting for the host.
 */
export const ScreenArt: React.FC<{ id: string; w: number; h: number; t: number; on?: number; join?: number; live?: number; lost?: number; wait?: number }> = ({ id, w, h, t, on = 0, join = 0, live = 0, lost = 0, wait = 0 }) => {
  const k = w / 424;
  const dots = ".".repeat(1 + (Math.floor(t / 12) % 3));
  const ring = (t * 0.035) % 1;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}Bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14284a" />
          <stop offset="1" stopColor="#0a1428" />
        </linearGradient>
        <linearGradient id={`${id}Sheen`} x1="0" y1="0" x2="1" y2="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.015" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}Room`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a3c30" />
          <stop offset="1" stopColor="#1c1612" />
        </linearGradient>
        <clipPath id={`${id}Clip`}>
          <rect width={w} height={h} />
        </clipPath>
        <clipPath id={`${id}Tile`}>
          <rect x={w - 150 * k} y={h - 118 * k} width={126 * k} height={94 * k} rx={9 * k} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}Clip)`}>
        <rect width={w} height={h} fill="#05070a" />
        {/* the title slide */}
        {on > 0 && (
          <g opacity={on}>
            <rect width={w} height={h} fill={`url(#${id}Bg)`} />
            <rect x={30 * k} y={44 * k} width={46 * k} height={5 * k} rx={2.5 * k} fill="#7fb2ff" />
            <text x={30 * k} y={88 * k} fontFamily={SANS} fontWeight={700} fontSize={30 * k} fill="#f4f6fa" letterSpacing={-0.5 * k}>
              Client Presentation
            </text>
            <text x={30 * k} y={114 * k} fontFamily={SANS} fontWeight={500} fontSize={15 * k} fill="#f4f6fa" opacity={0.6}>
              Quarterly business review
            </text>
            {[0, 1, 2, 3, 4].map((i) => {
              const bh = (34 + i * 20 + (i === 3 ? -8 : 0)) * k;
              return <rect key={i} x={(262 + i * 28) * k} y={198 * k - bh} width={18 * k} height={bh} rx={2 * k} fill={i === 4 ? "#a9ccff" : "#5b8fdc"} opacity={0.9} />;
            })}
            <path d={`M${262 * k} ${150 * k} L ${299 * k} ${138 * k} L ${327 * k} ${118 * k} L ${355 * k} ${108 * k} L ${392 * k} ${78 * k}`} stroke="#f4f6fa" strokeWidth={2.4 * k} fill="none" opacity={0.75} strokeLinejoin="round" />
            <rect x={30 * k} y={214 * k} width={364 * k} height={1.5 * k} fill="#fff" opacity={0.18} />
          </g>
        )}
        {/* the client is about to join */}
        {join > 0 && (
          <g opacity={join} transform={`translate(0 ${(1 - join) * 16 * k})`}>
            <rect x={26 * k} y={146 * k} width={206 * k} height={48 * k} rx={24 * k} fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" strokeWidth={1.2 * k} />
            <circle cx={50 * k} cy={170 * k} r={(16 + ring * 12) * k} fill="none" stroke="#9cc4ff" strokeWidth={1.6 * k} opacity={1 - ring} />
            <circle cx={50 * k} cy={170 * k} r={16 * k} fill="#3b6fc4" />
            <text x={50 * k} y={176 * k} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={17 * k} fill="#fff">
              C
            </text>
            <text x={76 * k} y={166 * k} fontFamily={SANS} fontWeight={700} fontSize={15 * k} fill="#fff">
              Client
            </text>
            <text x={76 * k} y={184 * k} fontFamily={SANS} fontWeight={500} fontSize={13 * k} fill="#fff" opacity={0.75}>
              joining in 10 min
            </text>
          </g>
        )}
        {/* the client is on the call */}
        {live > 0 && (
          <g opacity={live}>
            <rect x={26 * k} y={146 * k} width={176 * k} height={48 * k} rx={24 * k} fill="rgba(60,200,110,0.18)" stroke="rgba(90,220,130,0.7)" strokeWidth={1.2 * k} />
            <circle cx={50 * k} cy={170 * k} r={16 * k} fill="#3b6fc4" />
            <text x={50 * k} y={176 * k} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={17 * k} fill="#fff">
              C
            </text>
            <circle cx={84 * k} cy={170 * k} r={5 * k} fill="#4ade80" />
            <text x={96 * k} y={175.5 * k} fontFamily={SANS} fontWeight={700} fontSize={15 * k} fill="#fff">
              Client joined
            </text>
          </g>
        )}
        {/* no connection */}
        {lost > 0 && (
          <g opacity={lost}>
            <rect width={w} height={h} fill="#07090c" />
            <g transform={`translate(${w / 2} ${h * 0.5})`}>
              <WifiGlyph s={1.25 * k} color="#7d8590" slash={REAL.lampRed} />
            </g>
            <text x={w / 2} y={h * 0.72} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={22 * k} fill="#d7dbe0">
              No connection
            </text>
            <text x={w / 2} y={h * 0.83} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={13 * k} fill="#d7dbe0" opacity={0.5}>
              Retrying{dots}
            </text>
          </g>
        )}
        {/* the client's own screen: waiting for the host */}
        {wait > 0 && (
          <g opacity={wait}>
            <rect width={w} height={h} fill="#0d1016" />
            <rect width={w} height={30 * k} fill="#151a22" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={(16 + i * 14) * k} cy={15 * k} r={4 * k} fill="#3a4250" />
            ))}
            <text x={64 * k} y={20 * k} fontFamily={SANS} fontWeight={600} fontSize={12 * k} fill="#c9d0da" opacity={0.7}>
              Vendor presentation
            </text>
            <g transform={`translate(${w * 0.36} ${h * 0.44})`}>
              <circle r={20 * k} fill="none" stroke="#2a3340" strokeWidth={4 * k} />
              <path d={`M0 ${-20 * k} A ${20 * k} ${20 * k} 0 0 1 ${20 * k} 0`} stroke="#9cc4ff" strokeWidth={4 * k} fill="none" strokeLinecap="round" transform={`rotate(${t * 9})`} />
            </g>
            <text x={w * 0.36} y={h * 0.67} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={19 * k} fill="#eef1f5">
              Waiting for the host
            </text>
            <text x={w * 0.36} y={h * 0.76} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={13 * k} fill="#eef1f5" opacity={0.55}>
              to start the meeting{dots}
            </text>
            {/* self view: the client, checking the time */}
            <rect x={w - 150 * k} y={h - 118 * k} width={126 * k} height={94 * k} rx={9 * k} fill={`url(#${id}Room)`} />
            <g clipPath={`url(#${id}Tile)`}>
              <g transform={`translate(${w - 92 * k} ${h - 78 * k})`}>
                <Bust s={0.62 * k} who={PEOPLE.client} t={t} />
              </g>
            </g>
            <rect x={w - 150 * k} y={h - 118 * k} width={126 * k} height={94 * k} rx={9 * k} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={1.2 * k} />
            <text x={w - 142 * k} y={h - 30 * k} fontFamily={SANS} fontWeight={600} fontSize={10.5 * k} fill="#fff" opacity={0.85}>
              Client
            </text>
          </g>
        )}
        <rect width={w} height={h} fill={`url(#${id}Sheen)`} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* Meeting room                                                        */
/* ------------------------------------------------------------------ */
export const SCREEN = { x: 250, y: 1000, w: 424, h: 238 };
const FL = 1540; // where the figures stand
const WB = 1452; // foot of the back wall
const CEIL = 906;
export const TEAM = { lead: 172, a: 606, b: 806 };

/** A laptop edge-on on the table, for a colleague sitting to the right of it and facing left. */
const LaptopSide: React.FC<{ x: number; y: number; glow: number }> = ({ x, y, glow }) => (
  <g>
    <polygon points={`${x + 6},${y - 62} ${x + 86},${y - 96} ${x + 86},${y - 8} ${x + 18},${y - 2}`} fill="#bcd6ff" opacity={0.1 * glow} style={{ mixBlendMode: "screen" }} />
    <rect x={x} y={y - 6} width={64} height={6} rx={2.5} fill="#9aa0a7" />
    <rect x={x} y={y - 6} width={64} height={1.6} fill="#fff" opacity={0.5} />
    <path d={`M${x + 3} ${y - 5} L ${x - 13} ${y - 64}`} stroke="#3a3e44" strokeWidth={5} strokeLinecap="round" />
    <path d={`M${x + 5.4} ${y - 6} L ${x - 10.4} ${y - 63}`} stroke="#cfe2ff" strokeWidth={1.6} opacity={0.75 * glow} strokeLinecap="round" />
  </g>
);

export type MeetingProps = {
  t: number;
  ready?: number; // the key light on the team
  gesture?: number; // the lead's arm up to the screen
  worry?: number; // the lead's arm down, head bowed
  back?: number; // the seated two lean away from their laptops
  on?: number;
  join?: number;
  live?: number;
  lost?: number;
};

export const Meeting: React.FC<MeetingProps> = ({ t, ready = 1, gesture = 1, worry = 0, back = 0, on = 0, join = 0, live = 0, lost = 0 }) => {
  const scr = Math.max(on * (1 - lost * 0.85), 0);
  const sun = 0.9 + 0.1 * noise1(t * 0.02, 2);
  return (
    <g>
      <defs>
        <linearGradient id="mtCeil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0c0e" />
          <stop offset="1" stopColor="#1c1f23" />
        </linearGradient>
        <linearGradient id="mtWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b3e43" />
          <stop offset="1" stopColor="#2a2c30" />
        </linearGradient>
        <pattern id="mtSlat" width="20" height="40" patternUnits="userSpaceOnUse">
          <rect width="20" height="40" fill="#3a2b20" />
          <rect x="0" y="0" width="13" height="40" fill="#5a4332" />
          <rect x="0" y="0" width="2" height="40" fill="#8a6a4e" opacity="0.6" />
          <rect x="13" y="0" width="7" height="40" fill="#170f0a" />
        </pattern>
        <linearGradient id="mtSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f7ea8" />
          <stop offset="0.6" stopColor="#c9b79c" />
          <stop offset="1" stopColor="#f6c98e" />
        </linearGradient>
        <radialGradient id="mtSun" gradientUnits="userSpaceOnUse" cx={1010} cy={1340} r={420}>
          <stop offset="0" stopColor="#fff4dc" stopOpacity="0.95" />
          <stop offset="0.3" stopColor="#ffd9a0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mtFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c3038" />
          <stop offset="1" stopColor="#0d0e11" />
        </linearGradient>
        <linearGradient id="mtShaft" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.34" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mtTop" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8f887c" />
          <stop offset="0.6" stopColor="#d9d2c4" />
          <stop offset="1" stopColor="#fff1d6" />
        </linearGradient>
        <radialGradient id="mtDark" gradientUnits="userSpaceOnUse" cx={600} cy={1240} r={980}>
          <stop offset="0" stopColor="#030405" stopOpacity={0.3 - 0.24 * ready} />
          <stop offset="0.5" stopColor="#030405" stopOpacity={0.55 - 0.2 * ready} />
          <stop offset="1" stopColor="#030405" stopOpacity="0.93" />
        </radialGradient>
        <radialGradient id="mtPool">
          <stop offset="0" stopColor="#fff1d6" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mtScr">
          <stop offset="0" stopColor="#9cc4ff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#9cc4ff" stopOpacity="0" />
        </radialGradient>
        <filter id="mtFar" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* ceiling, back wall with its timber-slat panel, the window on the city */}
      <rect x={-400} y={560} width={1880} height={CEIL - 560} fill="url(#mtCeil)" />
      <rect x={-400} y={CEIL} width={1880} height={WB - CEIL} fill="url(#mtWall)" />
      <rect x={196} y={CEIL} width={532} height={WB - CEIL} fill="url(#mtSlat)" />
      <rect x={-400} y={CEIL} width={1120} height={4} fill="#000" opacity={0.5} />
      <g>
        <rect x={728} y={CEIL} width={760} height={WB - CEIL} fill="url(#mtSky)" />
        <g filter="url(#mtFar)" opacity={0.62}>
          {[
            [740, 1190, 90],
            [840, 1240, 60],
            [906, 1150, 110],
            [1030, 1262, 80],
            [1120, 1196, 96],
            [1226, 1250, 120],
          ].map(([x, y, bw]) => (
            <rect key={x} x={x} y={y} width={bw} height={WB - y} fill="#3d4a5c" />
          ))}
        </g>
        <rect x={728} y={CEIL} width={760} height={WB - CEIL} fill="url(#mtSun)" opacity={sun} />
        {/* roller blinds, a third of the way down */}
        <rect x={728} y={CEIL} width={760} height={110} fill="#d9d2c4" opacity={0.42} />
        <rect x={728} y={CEIL + 106} width={760} height={5} fill="#8a8378" />
        {[728, 916, 1104, 1292].map((x) => (
          <rect key={x} x={x - 6} y={CEIL} width={12} height={WB - CEIL} fill="#14161a" />
        ))}
        <rect x={728} y={WB - 14} width={760} height={14} fill="#14161a" />
      </g>
      <rect x={-400} y={WB - 10} width={1128} height={10} fill="#1b1d20" />
      {/* floor: carpet tiles, the window's light lying across them */}
      <rect x={-400} y={WB} width={1880} height={520} fill="url(#mtFloor)" />
      {[1478, 1516, 1572, 1660, 1790].map((y) => (
        <line key={y} x1={-400} y1={y} x2={1480} y2={y} stroke="#000" strokeWidth={2} opacity={0.35} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={540 + (i - 5.5) * 150} y1={WB} x2={540 + (i - 5.5) * 300} y2={1920} stroke="#000" strokeWidth={2} opacity={0.3} />
      ))}
      <polygon points={`728,${WB} 1480,${WB} 1480,1920 60,1920`} fill="url(#mtShaft)" opacity={0.55 * sun} style={{ mixBlendMode: "screen" }} />

      {/* the wall display, with its camera bar underneath */}
      <rect x={SCREEN.x - 4} y={SCREEN.y + 4} width={SCREEN.w + 22} height={SCREEN.h + 18} fill="#000" opacity={0.45} />
      <rect x={SCREEN.x - 9} y={SCREEN.y - 9} width={SCREEN.w + 18} height={SCREEN.h + 18} rx={7} fill="#0a0b0d" />
      <rect x={SCREEN.x - 9} y={SCREEN.y - 9} width={SCREEN.w + 18} height={2} fill="#fff" opacity={0.22} />
      <g transform={`translate(${SCREEN.x} ${SCREEN.y})`}>
        <ScreenArt id="mtS" w={SCREEN.w} h={SCREEN.h} t={t} on={on} join={join} live={live} lost={lost} />
      </g>
      <rect x={SCREEN.x + 132} y={SCREEN.y + SCREEN.h + 20} width={160} height={16} rx={8} fill="#0d0e10" />
      <circle cx={SCREEN.x + 212} cy={SCREEN.y + SCREEN.h + 28} r={4.5} fill="#1f2731" stroke="#3a4250" strokeWidth={1} />
      <circle cx={SCREEN.x + 272} cy={SCREEN.y + SCREEN.h + 28} r={1.8} fill={lost > 0.5 ? "#6a7078" : "#4ade80"} opacity={0.9} />

      {/* the pendant light over the table */}
      {[520, 860].map((x) => (
        <line key={x} x1={x} y1={CEIL} x2={x} y2={970} stroke="#0c0d0f" strokeWidth={2} />
      ))}
      <rect x={470} y={968} width={440} height={12} rx={4} fill="#17191c" />
      <rect x={474} y={978} width={432} height={4} rx={2} fill="#fff1d6" opacity={0.95} />

      {/* the lead beside the screen; two colleagues on the far side of the table */}
      <Presenter x={TEAM.lead} floor={FL} t={t} who={PEOPLE.lead} gesture={gesture} worry={worry} />
      <Seated x={TEAM.a} floor={FL} dir={-1} t={t} k={1} who={PEOPLE.analyst} look={back > 0.5 ? -4 : 6} back={back} />
      <Seated x={TEAM.b} floor={FL} dir={-1} t={t} k={2} who={PEOPLE.manager} look={back > 0.5 ? -8 : 2} type={0.5} back={back} />

      {/* table: top, steel legs, what is on it */}
      <ellipse cx={690} cy={FL + 6} rx={330} ry={15} fill="#000" opacity={0.5} />
      {[446, 912].map((x) => (
        <g key={x}>
          <rect x={x} y={1385} width={16} height={FL - 1385} fill="#17191c" />
          <rect x={x} y={1385} width={3} height={FL - 1385} fill="#fff" opacity={0.14} />
          <rect x={x - 26} y={FL - 8} width={68} height={8} rx={3} fill="#17191c" />
        </g>
      ))}
      <rect x={396} y={1371} width={574} height={16} rx={4} fill="url(#mtTop)" />
      <rect x={396} y={1371} width={574} height={3} rx={1.5} fill="#fff" opacity={0.7} />
      <rect x={396} y={1387} width={574} height={10} fill="#000" opacity={0.35} />
      <LaptopSide x={506} y={1371} glow={1 - back * 0.7} />
      <LaptopSide x={706} y={1371} glow={1 - back * 0.7} />
      <path d="M430 1371 v-30 h16 v30 z" fill="#cfe6ff" opacity={0.35} />
      <rect x={431} y={1352} width={14} height={18} fill="#cfe6ff" opacity={0.25} />
      <path d="M644 1371 l8 -9 h26 l8 9 z" fill="#15171a" />
      <circle cx={665} cy={1365} r={2} fill={lost > 0.5 ? "#6a7078" : "#4ade80"} />

      {/* light: what the room keeps dark, then the lamp, the sun and the screen */}
      <rect x={-400} y={560} width={1880} height={1400} fill="url(#mtDark)" />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={690} cy={1180} rx={430} ry={300} fill="url(#mtPool)" opacity={0.2 + 0.5 * ready} />
        <ellipse cx={SCREEN.x + SCREEN.w / 2} cy={SCREEN.y + SCREEN.h / 2 + 40} rx={380} ry={300} fill="url(#mtScr)" opacity={0.55 * scr} />
        <polygon points={`728,${CEIL + 110} 1480,${CEIL + 110} 1480,1700 380,1700`} fill="url(#mtShaft)" opacity={0.3 * sun} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* One desk: laptop, Wi-Fi, coffee                                     */
/* ------------------------------------------------------------------ */
export const LAPTOP = { x: 410, y: 1195, sx: 202, sy: 1068, sw: 416, sh: 254 };
export const AP = { x: 806, y: 1004 };
export const CUP = { x: 806, y: 1396 };

export type DeskProps = {
  t: number;
  laptop?: number; // screen on
  wifi?: number; // access point up: LED and the three arcs
  coffee?: number; // the cup has arrived
  down?: number; // the network has gone: the access point's light turns red and its arcs stop
  lost?: number; // the laptop has noticed ("No connection"); follows `down` unless given
  client?: number; // 1 = the client's desk instead: warm lamp, their screen waiting for the host
};

export const Desk: React.FC<DeskProps> = ({ t, laptop = 1, wifi = 1, coffee = 1, down = 0, lost = down, client = 0 }) => {
  const L = LAPTOP;
  const ledC = down > 0.5 ? REAL.lampRed : "#3BEA6A";
  const ledO = down > 0.5 ? (Math.sin(t * 0.5) > 0 ? 1 : 0.25) : wifi;
  const cupIn = Math.max(0, Math.min(1, coffee));
  const cupX = CUP.x + (1 - cupIn) * 300;
  const steam = Math.max(0, cupIn * 2 - 1);
  const arcs = [0, 1, 2].map((i) => Math.max(0, Math.min(1, wifi * 3 - i)) * (1 - down) * (0.6 + 0.4 * Math.sin(t * 0.16 - i * 0.9)));
  return (
    <g>
      <defs>
        <linearGradient id="dkWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={client ? "#3a312a" : "#33373d"} />
          <stop offset="1" stopColor={client ? "#241d18" : "#22252a"} />
        </linearGradient>
        <linearGradient id="dkTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b513c" />
          <stop offset="1" stopColor="#3f2f23" />
        </linearGradient>
        <linearGradient id="dkAlu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c3c8ce" />
          <stop offset="1" stopColor="#767c84" />
        </linearGradient>
        <linearGradient id="dkBlind" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="dkMug" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f6f4ef" />
          <stop offset="0.55" stopColor="#d9d5cc" />
          <stop offset="1" stopColor="#9c978c" />
        </linearGradient>
        <radialGradient id="dkDark" gradientUnits="userSpaceOnUse" cx={520} cy={1230} r={900}>
          <stop offset="0" stopColor="#030405" stopOpacity="0.12" />
          <stop offset="0.5" stopColor="#030405" stopOpacity="0.5" />
          <stop offset="1" stopColor="#030405" stopOpacity="0.94" />
        </radialGradient>
        <radialGradient id="dkScr">
          <stop offset="0" stopColor="#9cc4ff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#9cc4ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dkLamp">
          <stop offset="0" stopColor="#ffcf94" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="#ffcf94" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffcf94" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dkLed">
          <stop offset="0" stopColor={ledC} stopOpacity="0.5" />
          <stop offset="1" stopColor={ledC} stopOpacity="0" />
        </radialGradient>
        <filter id="dkSteam" x="-100%" y="-50%" width="300%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      {/* wall, with the morning coming through a blind */}
      <rect x={-400} y={560} width={1880} height={860} fill="url(#dkWall)" />
      <g opacity={0.5 - 0.2 * client} style={{ mixBlendMode: "screen" }}>
        {Array.from({ length: 9 }).map((_, i) => (
          <polygon key={i} points={`-400,${800 + i * 62} 760,${930 + i * 62} 760,${956 + i * 62} -400,${826 + i * 62}`} fill="url(#dkBlind)" opacity={0.34} />
        ))}
      </g>
      {/* the desk */}
      <polygon points="-400,1352 1480,1352 1480,1424 -400,1424" fill="url(#dkTop)" />
      <rect x={-400} y={1352} width={1880} height={3} fill="#c9a882" opacity={0.5} />
      <rect x={-400} y={1424} width={1880} height={26} fill="#2a1f17" />
      <rect x={-400} y={1424} width={1880} height={2.5} fill="#8a6a4e" opacity={0.6} />
      <rect x={-400} y={1450} width={1880} height={500} fill="#100e0c" />

      {/* access point on the wall, its conduit, and its three arcs */}
      {client < 0.5 && (
        <g>
          <rect x={AP.x + 60} y={AP.y - 7} width={700} height={14} fill="#c9ccd1" />
          <rect x={AP.x + 60} y={AP.y - 7} width={700} height={3} fill="#fff" opacity={0.5} />
          <rect x={AP.x - 70} y={AP.y - 62} width={150} height={150} rx={36} fill="#000" opacity={0.4} />
          <rect x={AP.x - 76} y={AP.y - 76} width={152} height={152} rx={36} fill="url(#dkMug)" />
          <rect x={AP.x - 76} y={AP.y - 76} width={152} height={152} rx={36} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} />
          <circle cx={AP.x} cy={AP.y} r={44} fill="none" stroke="#b9bcc2" strokeWidth={3} />
          <circle cx={AP.x} cy={AP.y} r={44} fill="none" stroke={ledC} strokeWidth={5} opacity={ledO} />
          <circle cx={AP.x} cy={AP.y} r={5} fill="#aeb2b8" />
          {[0, 1, 2].map((i) => {
            const r = 122 + i * 46;
            return <path key={i} d={`M${AP.x - r * 0.64} ${AP.y - r * 0.77} A ${r} ${r} 0 0 1 ${AP.x + r * 0.64} ${AP.y - r * 0.77}`} stroke="#F0B242" strokeWidth={7} fill="none" strokeLinecap="round" opacity={arcs[i]} />;
          })}
        </g>
      )}
      {/* the laptop */}
      <ellipse cx={L.x} cy={1414} rx={300} ry={14} fill="#000" opacity={0.45} />
      <rect x={L.sx - 12} y={L.sy - 12} width={L.sw + 24} height={L.sh + 30} rx={14} fill="#0b0c0e" />
      <rect x={L.sx - 12} y={L.sy - 12} width={L.sw + 24} height={2.5} rx={1} fill="#fff" opacity={0.25} />
      <circle cx={L.x} cy={L.sy - 5} r={2.2} fill="#2a2f36" />
      <g transform={`translate(${L.sx} ${L.sy})`}>
        <ScreenArt id="dkS" w={L.sw} h={L.sh} t={t} on={client ? 0 : laptop} lost={client ? 0 : lost} wait={client ? laptop : 0} />
      </g>
      <rect x={L.x - 180} y={1340} width={360} height={9} fill="#1b1d21" />
      <polygon points={`${L.x - 236},1349 ${L.x + 236},1349 ${L.x + 268},1410 ${L.x - 268},1410`} fill="url(#dkAlu)" />
      <polygon points={`${L.x - 214},1354 ${L.x + 214},1354 ${L.x + 232},1388 ${L.x - 232},1388`} fill="#15171a" />
      {[0, 1, 2, 3].map((r) => (
        <line key={r} x1={L.x - 216 - r * 4.4} y1={1362 + r * 8.4} x2={L.x + 216 + r * 4.4} y2={1362 + r * 8.4} stroke="#2c3036" strokeWidth={5} strokeDasharray="22 4" />
      ))}
      <polygon points={`${L.x - 62},1392 ${L.x + 62},1392 ${L.x + 66},1407 ${L.x - 66},1407`} fill="#8e949b" opacity={0.7} />
      <rect x={L.x - 268} y={1408} width={536} height={5} rx={2} fill="#5d636a" />
      <rect x={L.x - 268} y={1408} width={536} height={1.4} fill="#fff" opacity={0.5} />

      {/* the coffee */}
      {cupIn > 0 && client < 0.5 && (
        <g transform={`translate(${cupX - CUP.x} 0)`} opacity={Math.min(1, cupIn * 3)}>
          <ellipse cx={CUP.x} cy={CUP.y + 8} rx={110} ry={11} fill="#000" opacity={0.4} />
          <ellipse cx={CUP.x} cy={CUP.y} rx={92} ry={14} fill="#e9e6df" />
          <ellipse cx={CUP.x} cy={CUP.y - 3} rx={92} ry={13} fill="#f8f6f1" />
          <ellipse cx={CUP.x} cy={CUP.y - 4} rx={60} ry={8} fill="#cfcabf" />
          <path d={`M${CUP.x + 50} ${CUP.y - 84} q52 -4 50 26 q-2 30 -56 30`} stroke="url(#dkMug)" strokeWidth={15} fill="none" strokeLinecap="round" />
          <path d={`M${CUP.x - 58} ${CUP.y - 100} L ${CUP.x - 50} ${CUP.y - 22} Q ${CUP.x - 46} ${CUP.y - 6} ${CUP.x - 30} ${CUP.y - 6} L ${CUP.x + 30} ${CUP.y - 6} Q ${CUP.x + 46} ${CUP.y - 6} ${CUP.x + 50} ${CUP.y - 22} L ${CUP.x + 58} ${CUP.y - 100} Z`} fill="url(#dkMug)" />
          <ellipse cx={CUP.x} cy={CUP.y - 100} rx={58} ry={11} fill="#f8f6f1" />
          <ellipse cx={CUP.x} cy={CUP.y - 99} rx={50} ry={8.4} fill="#3a2416" />
          <ellipse cx={CUP.x - 6} cy={CUP.y - 99} rx={34} ry={5} fill="#7a4f2c" opacity={0.75} />
          <rect x={CUP.x - 46} y={CUP.y - 88} width={7} height={66} rx={3.5} fill="#fff" opacity={0.55} />
          <g filter="url(#dkSteam)" opacity={steam}>
            {[0, 1, 2].map((i) => {
              const ph = t * 0.05 + i * 2.1;
              const sx = CUP.x - 22 + i * 22;
              return <path key={i} d={`M${sx} ${CUP.y - 108} q ${14 * Math.sin(ph)} -34 0 -64 q ${-16 * Math.sin(ph + 1)} -34 ${6 * Math.sin(ph)} -70`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.3 + 0.12 * Math.sin(ph * 1.3)} />;
            })}
          </g>
        </g>
      )}

      {/* light */}
      <rect x={-400} y={560} width={1880} height={1400} fill="url(#dkDark)" />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={L.x} cy={1250} rx={470} ry={330} fill="url(#dkScr)" opacity={0.55 * laptop * (1 - lost * 0.5)} />
        {client < 0.5 && <ellipse cx={AP.x} cy={AP.y} rx={150} ry={150} fill="url(#dkLed)" opacity={ledO * 0.7} />}
        {client > 0.5 && <ellipse cx={1000} cy={1130} rx={640} ry={560} fill="url(#dkLamp)" opacity={0.75} />}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* The open floor                                                      */
/* ------------------------------------------------------------------ */
const Monitor: React.FC<{ x: number; y: number; w: number; t: number; on: number; k: number }> = ({ x, y, w, t, on, k }) => {
  const h = w * 0.6;
  const dots = ".".repeat(1 + (Math.floor(t / 12 + k) % 3));
  return (
    <g>
      <rect x={x + w / 2 - 9} y={y + h} width={18} height={34} fill="#191b1f" />
      <rect x={x + w / 2 - 46} y={y + h + 30} width={92} height={8} rx={3} fill="#22252a" />
      <rect x={x - 7} y={y - 7} width={w + 14} height={h + 14} rx={7} fill="#0a0b0d" />
      <rect x={x - 7} y={y - 7} width={w + 14} height={2} fill="#fff" opacity={0.2} />
      <rect x={x} y={y} width={w} height={h} fill="#06080b" />
      {on > 0 && (
        <g opacity={on}>
          <rect x={x} y={y} width={w} height={h} fill="#0e1a2e" />
          <rect x={x} y={y} width={w} height={h * 0.12} fill="#16284a" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const bh = h * (0.18 + 0.42 * rand(k * 7 + i));
            return <rect key={i} x={x + w * (0.08 + i * 0.075)} y={y + h * 0.86 - bh} width={w * 0.05} height={bh} fill={i % 2 ? "#5b8fdc" : "#3fb37a"} />;
          })}
          <path d={`M${x + w * 0.58} ${y + h * 0.7} l ${w * 0.08} ${-h * 0.14} l ${w * 0.08} ${h * 0.06} l ${w * 0.08} ${-h * 0.22} l ${w * 0.08} ${h * 0.04}`} stroke="#f4f6fa" strokeWidth={2.4} fill="none" opacity={0.8} />
          {[0, 1, 2].map((r) => (
            <rect key={r} x={x + w * 0.58} y={y + h * (0.2 + r * 0.07)} width={w * (0.3 - r * 0.06)} height={h * 0.03} rx={2} fill="#fff" opacity={0.4} />
          ))}
        </g>
      )}
      {on < 1 && (
        <g opacity={1 - on}>
          <g transform={`translate(${x + w / 2} ${y + h * 0.52})`}>
            <WifiGlyph s={w / 250} color="#6f7782" slash={REAL.lampRed} />
          </g>
          <text x={x + w / 2} y={y + h * 0.8} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={w * 0.075} fill="#c9ced6">
            Offline{dots}
          </text>
        </g>
      )}
      <polygon points={`${x},${y} ${x + w * 0.3},${y} ${x + w * 0.12},${y + h} ${x},${y + h}`} fill="#fff" opacity={0.035} />
    </g>
  );
};

/** `on` 0..1: how much of the floor is still working; the screens go one after another. */
export const OpsFloor: React.FC<{ t: number; on?: number }> = ({ t, on = 1 }) => {
  const up = (i: number) => Math.max(0, Math.min(1, on * 7 - (5 - i)));
  const lit = 0.25 + 0.75 * on;
  return (
    <g>
      <defs>
        <linearGradient id="opSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f7ea8" />
          <stop offset="1" stopColor="#f0c08a" />
        </linearGradient>
        <linearGradient id="opFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2e35" />
          <stop offset="1" stopColor="#0b0c0e" />
        </linearGradient>
        <radialGradient id="opDark" gradientUnits="userSpaceOnUse" cx={540} cy={1260} r={950}>
          <stop offset="0" stopColor="#030405" stopOpacity={0.34 - 0.2 * on} />
          <stop offset="0.5" stopColor="#030405" stopOpacity={0.62 - 0.14 * on} />
          <stop offset="1" stopColor="#030405" stopOpacity="0.94" />
        </radialGradient>
        <radialGradient id="opScr">
          <stop offset="0" stopColor="#9cc4ff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#9cc4ff" stopOpacity="0" />
        </radialGradient>
        <filter id="opFar" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id="opNear" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
      </defs>
      {/* ceiling with its light lines, window wall, far row */}
      <rect x={-400} y={560} width={1880} height={346} fill="#101215" />
      {[0, 1, 2].map((i) => (
        <polygon key={i} points={`${150 + i * 330},906 ${170 + i * 330},906 ${134 + i * 420 - 80},700 ${106 + i * 420 - 80},700`} fill="#fff1d6" opacity={0.5 + 0.2 * on} />
      ))}
      <rect x={-400} y={906} width={1880} height={330} fill="url(#opSky)" />
      <g filter="url(#opFar)" opacity={0.6}>
        {[-60, 80, 210, 400, 560, 700, 880, 1010].map((x, i) => (
          <rect key={x} x={x} y={1030 + ((i * 37) % 90)} width={90 + ((i * 23) % 50)} height={240} fill="#3d4a5c" />
        ))}
      </g>
      <rect x={-400} y={906} width={1880} height={70} fill="#d9d2c4" opacity={0.4} />
      {[-150, 80, 310, 540, 770, 1000, 1230].map((x) => (
        <rect key={x} x={x - 5} y={906} width={10} height={330} fill="#14161a" />
      ))}
      <rect x={-400} y={1226} width={1880} height={14} fill="#14161a" />
      <rect x={-400} y={1240} width={1880} height={700} fill="url(#opFloor)" />
      <g filter="url(#opFar)" opacity={0.85}>
        <rect x={-400} y={1262} width={1880} height={12} fill="#b9b3a7" opacity={0.6} />
        <rect x={-400} y={1274} width={1880} height={70} fill="#1c1f24" />
        {[40, 300, 560, 820].map((x, i) => (
          <g key={x} transform={`translate(${x} 1164) scale(0.62)`}>
            <Monitor x={0} y={0} w={250} t={t} on={up(i % 3)} k={i + 5} />
          </g>
        ))}
      </g>
      {/* the near row: three workstations */}
      <rect x={-400} y={1384} width={1880} height={20} fill="#d9d4c9" />
      <rect x={-400} y={1384} width={1880} height={3} fill="#fff" opacity={0.6} />
      <rect x={-400} y={1404} width={1880} height={170} fill="#1b1e23" />
      {[388, 692].map((x) => (
        <rect key={x} x={x} y={1320} width={8} height={254} fill="#2a2e35" />
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Monitor x={116 + i * 304} y={1176} w={250} t={t} on={up(3 + i)} k={i} />
          <rect x={150 + i * 304} y={1374} width={150} height={9} rx={3} fill="#15171a" />
          <rect x={318 + i * 304} y={1372} width={30} height={11} rx={5} fill="#15171a" />
        </g>
      ))}
      {/* chairs pushed back, out of focus */}
      <g filter="url(#opNear)">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${240 + i * 304 + (i - 1) * 30} 0)`}>
            <rect x={-92} y={1500} width={184} height={230} rx={40} fill="#0d0f12" />
            <rect x={-92} y={1500} width={184} height={8} rx={4} fill="#fff" opacity={0.1} />
            <rect x={-12} y={1730} width={24} height={200} fill="#0b0c0e" />
          </g>
        ))}
      </g>
      <rect x={-400} y={560} width={1880} height={1400} fill="url(#opDark)" />
      <g style={{ mixBlendMode: "screen" }}>
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={241 + i * 304} cy={1280} rx={220} ry={190} fill="url(#opScr)" opacity={0.5 * up(3 + i)} />
        ))}
        <rect x={-400} y={906} width={1880} height={330} fill="#f0c08a" opacity={0.06 * lit} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* The server / electrical room's door, from the corridor              */
/* ------------------------------------------------------------------ */
export const EDOOR = { x0: 396, x1: 684, y0: 912, y1: 1540 };

/** `leak` 0..1: smoke coming out round the door and through its louvre; `glow` a flicker behind it. */
export const ElecDoor: React.FC<{ t: number; leak?: number; glow?: number }> = ({ t, leak = 0, glow = 0 }) => {
  const D = EDOOR;
  const w = D.x1 - D.x0;
  const fl = glow * (0.7 + 0.3 * noise1(t * 0.5, 3));
  return (
    <g>
      <defs>
        <linearGradient id="edWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4b4f55" />
          <stop offset="1" stopColor="#33363b" />
        </linearGradient>
        <linearGradient id="edFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#34373d" />
          <stop offset="1" stopColor="#0c0d0f" />
        </linearGradient>
        <linearGradient id="edDoor" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6a737c" />
          <stop offset="0.5" stopColor="#56606a" />
          <stop offset="1" stopColor="#434c55" />
        </linearGradient>
        <linearGradient id="edPool" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1d6" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="edDark" gradientUnits="userSpaceOnUse" cx={540} cy={1200} r={960}>
          <stop offset="0" stopColor="#030405" stopOpacity="0.14" />
          <stop offset="0.5" stopColor="#030405" stopOpacity="0.52" />
          <stop offset="1" stopColor="#030405" stopOpacity="0.94" />
        </radialGradient>
        <radialGradient id="edSpot">
          <stop offset="0" stopColor="#fff1d6" stopOpacity="0.5" />
          <stop offset="0.55" stopColor="#fff1d6" stopOpacity="0.18" />
          <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="edFire">
          <stop offset="0" stopColor={REAL.fireOrange} stopOpacity="0.7" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="edRefl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f98a2" stopOpacity="0.3" />
          <stop offset="1" stopColor="#8f98a2" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* ceiling, wall, skirting, polished floor */}
      <rect x={-400} y={560} width={1880} height={170} fill="#121416" />
      <rect x={-400} y={724} width={1880} height={10} fill="#1f2225" />
      <rect x={-400} y={734} width={1880} height={806} fill="url(#edWall)" />
      <rect x={-400} y={1512} width={1880} height={28} fill="#23262a" />
      <rect x={-400} y={1512} width={1880} height={2.5} fill="#fff" opacity={0.2} />
      <rect x={-400} y={1540} width={1880} height={420} fill="url(#edFloor)" />
      {[1582, 1650, 1760, 1900].map((y) => (
        <line key={y} x1={-400} y1={y} x2={1480} y2={y} stroke="#000" strokeWidth={2} opacity={0.45} />
      ))}
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={i} x1={i * 108} y1={1540} x2={-540 + i * 216} y2={1920} stroke="#000" strokeWidth={2} opacity={0.4} />
      ))}
      {/* the office beyond a glass partition, left; a framed print, right */}
      <rect x={-400} y={800} width={560} height={712} fill="#1a2028" />
      <rect x={-400} y={800} width={560} height={712} fill="#f0c08a" opacity={0.12} />
      {[-140, 20].map((x) => (
        <g key={x} opacity={0.7}>
          <rect x={x} y={1260} width={110} height={70} rx={4} fill="#0e1218" />
          <rect x={x + 6} y={1266} width={98} height={58} fill="#27456e" />
          <rect x={x + 44} y={1330} width={22} height={34} fill="#0e1218" />
          <rect x={x - 30} y={1362} width={170} height={10} fill="#3a3f47" />
        </g>
      ))}
      <rect x={150} y={800} width={12} height={712} fill="#6a7077" />
      <rect x={-400} y={800} width={562} height={8} fill="#6a7077" />
      <polygon points="-400,808 -240,808 -330,1512 -400,1512" fill="#fff" opacity={0.04} />
      <rect x={800} y={900} width={170} height={120} fill="#17191c" stroke="#8a8f96" strokeWidth={3} />
      <path d="M812 1008 L 860 946 L 898 986 L 926 960 L 958 1008 Z" fill="#3d4a5c" />
      <circle cx={930} cy={930} r={10} fill="#d9a56a" opacity={0.8} />

      {/* downlight over the door */}
      <polygon points={`500,734 580,734 ${D.x1 + 90},1540 ${D.x0 - 90},1540`} fill="url(#edPool)" opacity={0.4} />
      <rect x={500} y={726} width={80} height={10} rx={3} fill="#fff1d6" opacity={0.85} />

      {/* frame, leaf, hinges, louvre, handle */}
      <rect x={D.x0 - 16} y={D.y0 - 16} width={w + 32} height={D.y1 - D.y0 + 16} fill="#25292e" />
      <rect x={D.x0} y={D.y0} width={w} height={D.y1 - D.y0} fill="url(#edDoor)" />
      <rect x={D.x0} y={D.y0} width={4} height={D.y1 - D.y0} fill="#fff" opacity={0.16} />
      <rect x={D.x0} y={D.y0} width={w} height={3} fill="#fff" opacity={0.2} />
      {[D.y0 + 70, D.y0 + 314, D.y1 - 110].map((y) => (
        <rect key={y} x={D.x0 - 4} y={y} width={10} height={44} rx={3} fill="#aab1b8" />
      ))}
      <rect x={D.x0 + 52} y={D.y1 - 150} width={w - 104} height={96} rx={3} fill="#2c3238" />
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i}>
          <rect x={D.x0 + 58} y={D.y1 - 144 + i * 11.4} width={w - 116} height={6} fill="#151a1f" />
          <rect x={D.x0 + 58} y={D.y1 - 144 + i * 11.4} width={w - 116} height={1.4} fill={fl > 0.05 ? REAL.fireYellow : "#fff"} opacity={fl > 0.05 ? 0.6 * fl : 0.22} />
        </g>
      ))}
      <rect x={D.x0} y={D.y1 - 40} width={w} height={40} fill="#8d949b" opacity={0.45} />
      <rect x={D.x1 - 52} y={1212} width={20} height={64} rx={5} fill="#b9bfc5" />
      <rect x={D.x1 - 112} y={1230} width={76} height={12} rx={6} fill="#cfd4d9" />
      <rect x={D.x1 - 112} y={1230} width={76} height={3} rx={1.5} fill="#fff" opacity={0.7} />
      {/* the warning sign on the door, the room's plate, the card reader */}
      <g transform={`translate(${D.x0 + w / 2} 1076)`}>
        <rect x={-66} y={-66} width={132} height={150} rx={6} fill="#f4f2ea" />
        <polygon points="0,-52 46,28 -46,28" fill="#F2C230" stroke="#1a1a1a" strokeWidth={5} strokeLinejoin="round" />
        <polygon points="5,-28 -12,4 0,4 -6,22 14,-8 2,-8" fill="#1a1a1a" />
        <text x={0} y={60} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={22} letterSpacing={1.5} fill="#C61F1A">
          DANGER
        </text>
        <text x={0} y={78} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={13} letterSpacing={1} fill="#1a1a1a">
          415 VOLTS
        </text>
      </g>
      <rect x={724} y={1066} width={214} height={56} rx={5} fill="#14263f" />
      <rect x={724} y={1066} width={214} height={3} fill="#fff" opacity={0.3} />
      <text x={831} y={1102} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={20} letterSpacing={2.2} fill="#e9edf2">
        SERVER ROOM
      </text>
      <rect x={734} y={1176} width={62} height={104} rx={8} fill="#17191c" />
      <rect x={746} y={1212} width={38} height={46} rx={4} fill="#22262a" />
      <circle cx={765} cy={1194} r={4.2} fill="#FF2A1E" />
      {/* the door mirrored in the floor */}
      <polygon points={`${D.x0},1540 ${D.x1},1540 ${D.x1 + 50},1800 ${D.x0 - 50},1800`} fill="url(#edRefl)" opacity={0.6} />

      <rect x={-400} y={560} width={1880} height={1400} fill="url(#edDark)" />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={540} cy={1160} rx={470} ry={600} fill="url(#edSpot)" opacity={0.5} />
        <ellipse cx={540} cy={1480} rx={330} ry={200} fill="url(#edFire)" opacity={fl * 0.8} />
        <rect x={D.x0 + 4} y={D.y1 - 3} width={w - 8} height={3} fill={REAL.fireYellow} opacity={fl} />
      </g>
      <text x={831} y={1102} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={20} letterSpacing={2.2} fill="#e9edf2" opacity={0.7}>
        SERVER ROOM
      </text>
      <circle cx={765} cy={1194} r={4.2} fill="#FF2A1E" />
      {/* smoke: out of the louvre and up the leaf, over the top of the frame, past the handle side; the downlight catches it */}
      <Wisps id="edLv" t={t} amount={leak * 1.5} from={{ x: 540, y: D.y1 - 100, w: 170, h: 80 }} rise={470} size={46} n={34} warm={fl} />
      <Wisps id="edTop" t={t + 23} amount={leak * 1.5} from={{ x: 540, y: D.y0 + 2, w: w + 16 }} rise={170} size={40} n={26} />
      <Wisps id="edSide" t={t + 57} amount={leak * 0.9} from={{ x: D.x1 + 4, y: 1180, w: 10, h: 420 }} rise={300} drift={46} size={38} n={12} />
      <Smoke id="edHaze" t={t + 40} amount={leak * 0.9} emit={[{ x: 540, y: 880, w: 1000 }]} rise={130} size={100} tone="#8f9298" />
    </g>
  );
};
