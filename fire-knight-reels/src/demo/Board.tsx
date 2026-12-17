import React from "react";
import { REAL, noise1 } from "../fk/theme";
import { Smoke } from "../shop/fx";

/**
 * The distribution board on the wall of a home or a shop (world = frame coordinates, 1 px = 0.5 mm at z 1,
 * so the enclosure is 380 x 300 mm). A sheet-steel box with a hinged door; behind the door a cover plate
 * with one opening, and in it a row of twelve 17.5 mm ways: a two-pole main switch, eight single-pole
 * breakers and two blanks. One breaker (TRIP) is the one that trips: its lever is the only one down.
 *
 * Behind the cover (shown with `xray`): the DIN rail, the breaker bodies with their screw terminals, the
 * comb busbar along the bottom, one wire up from each breaker into a loom that leaves through the roof,
 * the neutral and earth bars. The top terminal of the breaker that trips (HOT) is the loose connection:
 * `heat` discolours the screw, browns the insulation above it and makes it glow. It never burns here: this
 * reel shows no fire, no product and no water at anything electrical (client's rule of 8 Dec 2026).
 * With the cover on, `tell` is all that shows of it: a heat mark on the plate and a glow in the gap.
 *
 * No maker's name anywhere: the breakers carry only their rating.
 */
export const BOX = { x0: 160, y0: 800, w: 760, h: 600 };
const COVER = { x0: 182, y0: 822, w: 716, h: 556 };
const MOD = 35;
const SLOT = { x0: 330, y0: 1042, w: 12 * MOD, h: 96 };
const mx = (i: number) => SLOT.x0 + i * MOD;
const cxOf = (i: number) => mx(i) + MOD / 2;
/** The way that trips. */
export const TRIP_I = 6;
/** Centre of its face. */
export const TRIP = { x: cxOf(TRIP_I), y: 1090 };
/** Its top terminal, behind the cover: the loose connection. */
export const HOT = { x: cxOf(TRIP_I), y: 1016 };
/** Where its glow shows with the cover on: the gap above the breaker's face. */
export const GAP = { x: cxOf(TRIP_I), y: 1043 };
/** The centre of the door. */
export const DOOR_C = { x: BOX.x0 + BOX.w / 2, y: BOX.y0 + BOX.h / 2 };

const BODY = { y0: 1005, y1: 1175 };
const NOSE = { y0: 1045, y1: 1135 };
/* Circuits by room, the way such boards are marked. The one that trips feeds the room the board hangs in,
   so that room is dark until the lever goes back up. */
const LABELS = ["MAIN", "", "LIGHT", "FAN", "BED 1", "BED 2", "HALL", "AC", "GEYSER", "FRIDGE", "", ""];
const FONT = "FK DM Sans";
const cl = (x: number) => Math.max(0, Math.min(1, x));

export type BoardProps = {
  t: number;
  id?: string;
  /** The lever of the breaker that trips: 0 down (tripped), 1 up (on). */
  lever?: number;
  /** The door: degrees open. 0 is shut; past 90 it lies back against the wall and shows its inner face. */
  door?: number;
  /** 0..1: the cover (and the door, if shut) turn to glass and the wiring shows. */
  xray?: number;
  /** 0..1: the loose terminal behind the cover. */
  heat?: number;
  /** 0..1: what the cover lets out of it: the heat mark and the glow in the gap. */
  tell?: number;
  /** A knock, in px: the lever's click, the door's slam. */
  jolt?: number;
};

/** One wire: insulation with a soft highlight along it. */
const Wire: React.FC<{ d: string; c: string; w?: number; hi?: number }> = ({ d, c, w = 6.5, hi = 0.28 }) => (
  <>
    <path d={d} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={w + 2.4} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke="#fff" strokeOpacity={hi} strokeWidth={w * 0.24} strokeLinecap="round" strokeLinejoin="round" transform="translate(-1.1,-1.1)" />
  </>
);

/** Up from a breaker at x, across at level y, up the loom at xk to the roof. */
const loom = (x: number, y: number, xk: number) => {
  const r = Math.min(9, Math.abs(xk - x) / 2);
  const s = Math.sign(xk - x);
  return `M${x} ${BODY.y0 + 4} L${x} ${y + r} Q${x} ${y} ${x + s * r} ${y} L${xk - s * r} ${y} Q${xk} ${y} ${xk} ${y - r} L${xk} ${COVER.y0 - 6}`;
};

/* the bars behind the cover */
const NBAR = { x: 240, y: 1270 };
const EBAR = { x: 695, y: 880 };
const RED = "#C4241C";
const BLACK = "#1b1c1f";
const GREEN = "#2F8F4B";

/** A screw head seen end on. */
const Screw: React.FC<{ x: number; y: number; r?: number; a?: number; tone?: string }> = ({ x, y, r = 5, a = 30, tone = "#b9bcc0" }) => (
  <g>
    <circle cx={x} cy={y} r={r + 1.6} fill="#0b0c0d" />
    <circle cx={x} cy={y} r={r} fill={tone} />
    <circle cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.45} fill="#fff" opacity={0.28} />
    <line x1={x - r * 0.72} y1={y} x2={x + r * 0.72} y2={y} stroke="#2a2b2e" strokeWidth={1.3} transform={`rotate(${a} ${x} ${y})`} />
  </g>
);

export const Board: React.FC<BoardProps> = ({ t, id = "db", lever = 1, door = 105, xray = 0, heat = 0, tell = 0, jolt = 0 }) => {
  const u = (s: string) => `url(#${id}${s})`;
  const flick = 0.82 + 0.18 * noise1(t * 0.42, 5) + 0.06 * Math.sin(t * 0.9);
  const pulse = 0.72 + 0.28 * Math.sin(t * 0.21);
  const glass = 1 - 0.9 * xray; // the cover's and the door's opacity
  const th = (door * Math.PI) / 180;
  const cs = Math.cos(th);
  const sn = Math.sin(th);
  const xh = BOX.x0;
  const xf = xh + BOX.w * cs;
  const k = 1 + 0.085 * sn; // the free edge swings towards the camera
  const yc = DOOR_C.y;
  const hh = BOX.h / 2;
  const doorPts = `${xh},${BOX.y0} ${xf},${yc - hh * k} ${xf},${yc + hh * k} ${xh},${BOX.y0 + BOX.h}`;
  const shut = door < 0.5;
  // the levers: all up but the one that trips; the main's two are joined
  const levY = (on: number) => 1088 - 23 * on;

  const Nose: React.FC<{ i: number; on: number; main?: boolean }> = ({ i, on, main }) => {
    const x = mx(i);
    const c = x + MOD / 2;
    const ly = levY(on);
    return (
      <g>
        <rect x={x + 0.8} y={NOSE.y0} width={MOD - 1.6} height={NOSE.y1 - NOSE.y0} rx={2.2} fill={u("Nose")} stroke="#77746a" strokeWidth={0.7} />
        <rect x={x + 2} y={NOSE.y0 + 1.2} width={MOD - 4} height={1.4} fill="#fff" opacity={0.75} />
        {/* the rating, in its box */}
        <rect x={c - 10.5} y={NOSE.y0 + 6} width={21} height={10.5} rx={1.2} fill="none" stroke="#3b3b3b" strokeWidth={0.6} />
        <text x={c} y={NOSE.y0 + 14.3} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={7.4} fill="#2b2b2b">
          {main ? "C40" : i === 7 ? "C20" : i >= 8 ? "C16" : i === TRIP_I ? "C16" : "C10"}
        </text>
        {/* the lever's slot and the lever */}
        <rect x={c - 8} y={1064} width={16} height={50} rx={3} fill="#08090a" />
        <rect x={c - 8} y={1064} width={16} height={5} rx={2.5} fill="#000" opacity={0.6} />
        <rect x={c - 6} y={ly} width={12} height={25} rx={2.6} fill={u("Lev")} stroke="#000" strokeWidth={0.5} />
        <rect x={c - 4.6} y={ly + 1.6} width={9.2} height={2.2} rx={1.1} fill="#fff" opacity={0.22 + 0.2 * on} />
        <rect x={c - 3.2} y={ly + 10} width={6.4} height={1.3} fill="#e9e9e9" opacity={0.75} />
        <text x={c} y={NOSE.y1 - 5} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={5.2} letterSpacing={0.4} fill="#5b5b5b">
          {on > 0.5 ? "ON" : "OFF"}
        </text>
      </g>
    );
  };

  const leftX = [507, 516, 525, 534];
  const leftY = [900, 918, 936, 954];
  const hotD = loom(cxOf(6), 954, 546);

  return (
    <g transform={jolt ? `translate(0 ${jolt.toFixed(2)})` : undefined}>
      <defs>
        <radialGradient id={`${id}Wall`} gradientUnits="userSpaceOnUse" cx={470} cy={760} r={1500}>
          <stop offset="0" stopColor="#59626b" />
          <stop offset="0.45" stopColor="#353b42" />
          <stop offset="1" stopColor="#14171a" />
        </radialGradient>
        <linearGradient id={`${id}Rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9d4c5" />
          <stop offset="1" stopColor="#9c9786" />
        </linearGradient>
        <linearGradient id={`${id}Cover`} x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor="#efebdf" />
          <stop offset="0.55" stopColor="#e2ddcf" />
          <stop offset="1" stopColor="#c2bdad" />
        </linearGradient>
        <linearGradient id={`${id}Nose`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbfaf5" />
          <stop offset="0.5" stopColor="#ebe8df" />
          <stop offset="1" stopColor="#cfcbbf" />
        </linearGradient>
        <linearGradient id={`${id}Lev`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3c40" />
          <stop offset="0.35" stopColor="#1c1d20" />
          <stop offset="1" stopColor="#0b0b0c" />
        </linearGradient>
        <linearGradient id={`${id}Door`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1ede1" />
          <stop offset="0.5" stopColor="#dfdacc" />
          <stop offset="1" stopColor="#b9b4a3" />
        </linearGradient>
        <linearGradient id={`${id}Body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d7d4ca" />
          <stop offset="1" stopColor="#a9a69b" />
        </linearGradient>
        <linearGradient id={`${id}Rail`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#aab0b6" />
          <stop offset="0.5" stopColor="#7b8187" />
          <stop offset="1" stopColor="#555a60" />
        </linearGradient>
        <linearGradient id={`${id}Brass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2bf62" />
          <stop offset="1" stopColor="#8c6b22" />
        </linearGradient>
        <linearGradient id={`${id}Back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1e22" />
          <stop offset="1" stopColor="#0c0d0f" />
        </linearGradient>
        <radialGradient id={`${id}Hot`}>
          <stop offset="0" stopColor={REAL.fireYellow} stopOpacity="0.9" />
          <stop offset="0.35" stopColor={REAL.fireOrange} stopOpacity="0.55" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Scorch`}>
          <stop offset="0" stopColor="#1a0c05" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#4a230f" stopOpacity="0.6" />
          <stop offset="1" stopColor="#6a3a16" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Stain`}>
          <stop offset="0" stopColor="#5e3208" stopOpacity="0.72" />
          <stop offset="0.55" stopColor="#8a5a1e" stopOpacity="0.4" />
          <stop offset="1" stopColor="#a67c3a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}Burn`} gradientUnits="userSpaceOnUse" x1="0" y1={BODY.y0} x2="0" y2={920}>
          <stop offset="0" stopColor="#120904" stopOpacity="1" />
          <stop offset="0.5" stopColor="#3a1a0c" stopOpacity="0.85" />
          <stop offset="1" stopColor="#5a2a12" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}Night`} gradientUnits="userSpaceOnUse" cx={540} cy={1080} r={1150}>
          <stop offset="0.3" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.78" />
        </radialGradient>
        <filter id={`${id}Soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={`${id}Soft2`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <clipPath id={`${id}BodyClip`}>
          <rect x={mx(TRIP_I) + 0.8} y={BODY.y0} width={MOD - 1.6} height={BODY.y1 - BODY.y0} rx={2} />
        </clipPath>
      </defs>

      {/* the wall, and the trunking that runs up and down from the box */}
      <rect x={-2600} y={-1600} width={6400} height={6400} fill={u("Wall")} />
      <rect x={506} y={BOX.y0 - 1500} width={68} height={1502} fill="#cfcabb" />
      <rect x={506} y={BOX.y0 - 1500} width={9} height={1502} fill="#fff" opacity={0.3} />
      <rect x={564} y={BOX.y0 - 1500} width={10} height={1502} fill="#000" opacity={0.22} />
      <rect x={506} y={BOX.y0 + BOX.h - 2} width={68} height={1500} fill="#cfcabb" />
      <rect x={506} y={BOX.y0 + BOX.h - 2} width={9} height={1500} fill="#fff" opacity={0.3} />
      <rect x={564} y={BOX.y0 + BOX.h - 2} width={10} height={1500} fill="#000" opacity={0.22} />
      <rect x={538.5} y={BOX.y0 + BOX.h - 2} width={1.6} height={1500} fill="#000" opacity={0.25} />

      {/* the box's shadow on the wall, then the box */}
      <rect x={BOX.x0 - 6} y={BOX.y0 + 8} width={BOX.w + 30} height={BOX.h + 26} rx={16} fill="#000" opacity={0.55} filter={u("Soft")} />
      <rect x={BOX.x0} y={BOX.y0} width={BOX.w} height={BOX.h} rx={9} fill={u("Rim")} stroke="#6f6b5e" strokeWidth={1.2} />
      <rect x={BOX.x0 + 3} y={BOX.y0 + 3} width={BOX.w - 6} height={2.2} rx={1} fill="#fff" opacity={0.6} />
      {/* hinges */}
      {[858, 1306].map((y) => (
        <g key={y}>
          <rect x={BOX.x0 - 7} y={y} width={11} height={36} rx={4} fill="#8f949a" stroke="#4d5156" strokeWidth={0.8} />
          <rect x={BOX.x0 - 5} y={y + 3} width={2.4} height={30} rx={1.2} fill="#fff" opacity={0.5} />
        </g>
      ))}
      <rect x={COVER.x0 - 3} y={COVER.y0 - 3} width={COVER.w + 6} height={COVER.h + 6} rx={5} fill="#000" opacity={0.5} />

      {/* ---- behind the cover ---- */}
      {xray > 0 && (
        <g>
          <rect x={COVER.x0} y={COVER.y0} width={COVER.w} height={COVER.h} rx={3} fill={u("Back")} />
          {/* the DIN rail */}
          <rect x={302} y={1062} width={476} height={56} fill={u("Rail")} />
          <rect x={302} y={1062} width={476} height={2} fill="#fff" opacity={0.5} />
          {Array.from({ length: 19 }, (_, i) => (
            <rect key={i} x={310 + i * 25} y={1084} width={15} height={11} rx={5.5} fill="#16181b" />
          ))}
          {/* incomer: neutral and phase down from the roof into the main switch */}
          <Wire d={`M${cxOf(0)} ${COVER.y0 - 6} L${cxOf(0)} ${BODY.y0 + 4}`} c={BLACK} w={10} hi={0.4} />
          <Wire d={`M${cxOf(1)} ${COVER.y0 - 6} L${cxOf(1)} ${BODY.y0 + 4}`} c={RED} w={10} />
          {/* out of the main: the phase to the comb busbar, the neutral straight down to its bar */}
          <Wire d={`M${cxOf(0)} ${BODY.y1 - 4} L${cxOf(0)} ${NBAR.y + 6}`} c={BLACK} w={8} hi={0.4} />
          <Wire d={`M${cxOf(1)} ${BODY.y1 - 4} L${cxOf(1)} 1186 Q${cxOf(1)} 1193 ${cxOf(1) + 8} 1193 L404 1193`} c={RED} w={8} />
          {/* the comb busbar under the eight breakers */}
          {Array.from({ length: 8 }, (_, n) => (
            <rect key={n} x={cxOf(n + 2) - 4.5} y={BODY.y1 - 2} width={9} height={14} fill="#c77e42" stroke="#6d3f1c" strokeWidth={0.6} />
          ))}
          <rect x={400} y={1184} width={282} height={19} rx={3} fill="#8a1a15" stroke="#3f0b09" strokeWidth={0.8} />
          <rect x={402} y={1186} width={278} height={3} rx={1.5} fill="#fff" opacity={0.28} />
          {/* the neutral bar, bottom left: its wires leave through the floor */}
          {Array.from({ length: 5 }, (_, n) => {
            const x = NBAR.x + 22 + n * 25.2;
            const y = 1352 - n * 7;
            const xk = 512 + n * 7;
            return <Wire key={n} d={`M${x} ${NBAR.y + 18} L${x} ${y - 8} Q${x} ${y} ${x + 8} ${y} L${xk - 8} ${y} Q${xk} ${y} ${xk} ${y + 8} L${xk} ${COVER.y0 + COVER.h + 6}`} c={BLACK} w={5.6} hi={0.42} />;
          })}
          {/* the earth bar, top right: its wires join the loom through the roof */}
          {Array.from({ length: 5 }, (_, n) => {
            const x = EBAR.x + 22 + n * 25.2;
            const y = 866 - n * 7.5;
            const xk = 584 + n * 8.5;
            return <Wire key={n} d={`M${x} ${EBAR.y + 4} L${x} ${y + 8} Q${x} ${y} ${x - 8} ${y} L${xk + 8} ${y} Q${xk} ${y} ${xk} ${y - 8} L${xk} ${COVER.y0 - 6}`} c={GREEN} w={5.6} />;
          })}
          {[NBAR, EBAR].map((b, bi) => (
            <g key={bi}>
              <rect x={b.x} y={b.y} width={170} height={23} rx={2.5} fill={u("Brass")} stroke="#5c4514" strokeWidth={0.8} />
              <rect x={b.x + 2} y={b.y + 2} width={166} height={2.4} fill="#fff" opacity={0.45} />
              {Array.from({ length: 6 }, (_, n) => (
                <Screw key={n} x={b.x + 22 + n * 25.2} y={b.y + 13} r={4.2} a={20 + n * 37} tone="#cfd2d6" />
              ))}
            </g>
          ))}
          {/* one wire up from each breaker into the loom; the hot one is drawn last */}
          {[2, 3, 4, 5].map((i, n) => (
            <Wire key={i} d={loom(cxOf(i), leftY[n], leftX[n])} c={RED} />
          ))}
          {[9, 8, 7].map((i, n) => (
            <Wire key={i} d={loom(cxOf(i), leftY[n], 1080 - leftX[n])} c={RED} />
          ))}
          <Wire d={hotD} c={RED} />
          {/* what the heat has done to its insulation */}
          {heat > 0 && (
            <g>
              <path d={`M${HOT.x} ${BODY.y0 + 4} L${HOT.x} 962`} fill="none" stroke={u("Burn")} strokeWidth={7.4} strokeLinecap="round" opacity={cl(heat * 1.5)} />
              {[0, 1, 2, 3, 4].map((n) => (
                <ellipse key={n} cx={HOT.x - 2.2 + ((n * 37) % 5)} cy={BODY.y0 - 4 - n * 7.5} rx={1.5 + (n % 2) * 0.7} ry={1.1} fill="#050302" opacity={cl(heat * 1.6 - n * 0.16) * 0.9} />
              ))}
            </g>
          )}
          {/* ties round the loom */}
          {[848, 874].map((y) => (
            <rect key={y} x={501} y={y} width={78} height={5} rx={2} fill="#0a0a0b" opacity={0.92} />
          ))}
          {/* the breaker bodies and their terminals */}
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i}>
              <rect x={mx(i) + 0.8} y={BODY.y0} width={MOD - 1.6} height={BODY.y1 - BODY.y0} rx={2} fill={u("Body")} stroke="#5f5c53" strokeWidth={0.7} />
              <rect x={mx(i) + 2.2} y={BODY.y0 + 1.2} width={MOD - 4.4} height={1.3} fill="#fff" opacity={0.5} />
              <Screw x={cxOf(i)} y={HOT.y + 4} a={i * 53} />
              <Screw x={cxOf(i)} y={1160} a={40 + i * 31} />
            </g>
          ))}
          {/* the loose one: the body round it scorched, the screw tinted, then glowing */}
          {heat > 0 && (
            <g>
              <g clipPath={u("BodyClip")}>
                <ellipse cx={HOT.x} cy={HOT.y - 2} rx={30} ry={36} fill={u("Scorch")} opacity={cl(heat * 1.4) * 0.9} />
              </g>
              <circle cx={HOT.x} cy={HOT.y + 4} r={5.2} fill="#6b3413" opacity={cl(heat * 2) * 0.7} />
              <circle cx={HOT.x} cy={HOT.y + 4} r={5.2} fill={REAL.fireOrange} opacity={cl((heat - 0.25) * 1.6) * 0.9 * flick} />
              <circle cx={HOT.x} cy={HOT.y + 4} r={3.2} fill={REAL.fireYellow} opacity={cl((heat - 0.5) * 2.2) * 0.9 * flick} />
            </g>
          )}
        </g>
      )}

      {/* ---- the breakers' faces: what the opening in the cover shows ---- */}
      {xray < 1 && <rect x={SLOT.x0 - 1} y={SLOT.y0} width={SLOT.w + 2} height={SLOT.h} fill="#060607" opacity={1 - xray} />}
      {/* the glow in the gap above the breaker that trips (cover on) */}
      {tell > 0 && xray < 1 && (
        <g opacity={(1 - xray) * tell}>
          <rect x={mx(TRIP_I) + 1} y={SLOT.y0 - 0.4} width={MOD - 2} height={3.6} fill={REAL.fireOrange} opacity={0.55 + 0.4 * pulse * flick} />
          <rect x={mx(TRIP_I) + 6} y={SLOT.y0 + 0.4} width={MOD - 12} height={2} fill={REAL.fireYellow} opacity={0.5 * pulse * flick} />
        </g>
      )}
      <Nose i={0} on={1} main />
      <Nose i={1} on={1} main />
      <rect x={cxOf(0) - 9} y={levY(1) + 5} width={MOD + 18} height={9} rx={3} fill="#17181a" stroke="#000" strokeWidth={0.5} />
      <rect x={cxOf(0) - 7} y={levY(1) + 6.2} width={MOD + 14} height={1.8} rx={0.9} fill="#fff" opacity={0.3} />
      {[2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <Nose key={i} i={i} on={i === TRIP_I ? lever : 1} />
      ))}
      {[10, 11].map((i) => (
        <g key={i}>
          <rect x={mx(i) + 0.8} y={NOSE.y0} width={MOD - 1.6} height={NOSE.y1 - NOSE.y0} rx={2} fill="#cbc7ba" stroke="#77746a" strokeWidth={0.7} />
          <rect x={mx(i) + 5} y={NOSE.y0 + 40} width={MOD - 10} height={10} rx={2} fill="#000" opacity={0.12} />
        </g>
      ))}

      {/* ---- the cover plate, with its opening ---- */}
      <g opacity={glass}>
        <path
          d={`M${COVER.x0} ${COVER.y0} h${COVER.w} v${COVER.h} h${-COVER.w} Z M${SLOT.x0 - 1} ${SLOT.y0} v${SLOT.h} h${SLOT.w + 2} v${-SLOT.h} Z`}
          fill={u("Cover")}
          fillRule="evenodd"
          stroke="#7b776a"
          strokeWidth={0.9}
        />
        <rect x={COVER.x0 + 2} y={COVER.y0 + 2} width={COVER.w - 4} height={2} fill="#fff" opacity={0.7} />
        {/* the opening's edge: lit below, in shadow above */}
        <rect x={SLOT.x0 - 3} y={SLOT.y0 - 3} width={SLOT.w + 6} height={SLOT.h + 6} rx={2} fill="none" stroke="#8f8b7d" strokeWidth={1.4} />
        <rect x={SLOT.x0 - 2} y={SLOT.y0 + SLOT.h + 1.4} width={SLOT.w + 4} height={1.4} fill="#fff" opacity={0.6} />
        {[
          [204, 844],
          [876, 844],
          [204, 1356],
          [876, 1356],
        ].map(([x, y], n) => (
          <Screw key={n} x={x} y={y} r={6} a={25 + n * 50} tone="#c9ccd0" />
        ))}
        {/* the circuit strip */}
        <rect x={SLOT.x0} y={1152} width={SLOT.w} height={26} rx={2} fill="#f8f6ef" stroke="#8d897c" strokeWidth={0.7} />
        {Array.from({ length: 11 }, (_, n) =>
          n === 0 ? null : <line key={n} x1={mx(n + 1)} y1={1153} x2={mx(n + 1)} y2={1177} stroke="#8d897c" strokeWidth={0.5} />,
        )}
        {LABELS.map((s, i) =>
          s ? (
            <text key={i} x={i === 0 ? mx(1) : cxOf(i)} y={1168.4} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={i === 0 ? 8 : s.length > 5 ? 6.3 : 7.2} letterSpacing={0.3} fill="#2c2c2c">
              {s}
            </text>
          ) : null,
        )}
        {/* the heat mark on the plate above the breaker that trips */}
        {tell > 0 && <ellipse cx={GAP.x} cy={GAP.y - 15} rx={25} ry={17} fill={u("Stain")} opacity={0.3 + 0.7 * tell} />}
      </g>
      {/* the plate, as glass: its edges stay */}
      {xray > 0 && (
        <g opacity={xray * 0.5} fill="none" stroke="#f1ede1" strokeWidth={1.1}>
          <rect x={COVER.x0} y={COVER.y0} width={COVER.w} height={COVER.h} rx={3} />
          <rect x={SLOT.x0 - 1} y={SLOT.y0} width={SLOT.w + 2} height={SLOT.h} />
        </g>
      )}
      {/* light and smoke from the loose terminal */}
      {tell > 0 && xray < 1 && <ellipse cx={GAP.x} cy={GAP.y - 2} rx={34} ry={20} fill={u("Hot")} opacity={(1 - xray) * tell * 0.5 * pulse * flick} />}
      {xray > 0 && heat > 0 && (
        <g opacity={xray}>
          <circle cx={HOT.x} cy={HOT.y + 2} r={150} fill={u("Hot")} opacity={cl(heat * 0.9) * 0.2 * flick} />
          <circle cx={HOT.x} cy={HOT.y + 3} r={44} fill={u("Hot")} opacity={cl((heat - 0.15) * 1.5) * 0.75 * flick} />
          <Smoke id={`${id}Wisp`} t={t} amount={cl((heat - 0.55) * 2) * 0.5} emit={[{ x: HOT.x - 3, y: HOT.y - 12, w: 10 }]} rise={170} size={12} tone="#a9a9ad" />
        </g>
      )}

      {/* ---- the door ---- */}
      {door > 90 ? (
        // lying back: its inner face, with the circuit chart stuck inside
        <g opacity={1}>
          <polygon points={doorPts} fill="#b3ae9e" stroke="#5f5b50" strokeWidth={1} />
          <g transform={`translate(${xh} 0) scale(${cs.toFixed(4)} 1) translate(${-xh} 0)`}>
            <rect x={xh + 150} y={900} width={460} height={300} rx={4} fill="#f4f2ea" opacity={0.9} />
            {[0, 1, 2, 3, 4, 5, 6].map((n) => (
              <rect key={n} x={xh + 170} y={930 + n * 36} width={420} height={2} fill="#555" opacity={0.5} />
            ))}
          </g>
          <rect x={xf - 6 * sn} y={yc - hh * k} width={12 * sn} height={BOX.h * k} fill="#e8e4d7" />
        </g>
      ) : (
        <g opacity={shut ? glass : 1}>
          <polygon points={doorPts} fill={u("Door")} stroke="#6f6b5e" strokeWidth={1.2} />
          <polygon points={doorPts} fill="#000" opacity={0.34 * sn} />
          <g transform={`translate(${xh} 0) scale(${Math.max(0.001, cs).toFixed(4)} 1) translate(${-xh} 0)`}>
            <rect x={BOX.x0 + 16} y={BOX.y0 + 16} width={BOX.w - 32} height={BOX.h - 32} rx={5} fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.4} />
            <rect x={BOX.x0 + 17.5} y={BOX.y0 + 17.5} width={BOX.w - 32} height={BOX.h - 32} rx={5} fill="none" stroke="#000" strokeOpacity={0.22} strokeWidth={1.4} />
            {/* the latch */}
            <circle cx={872} cy={yc} r={19} fill="#0e0f10" opacity={0.5} />
            <circle cx={872} cy={yc} r={16} fill="#b7bbc0" stroke="#55595e" strokeWidth={1} />
            <circle cx={868} cy={yc - 4} r={7} fill="#fff" opacity={0.4} />
            <rect x={869.6} y={yc - 10} width={4.8} height={20} rx={2} fill="#2b2d30" />
            {/* the hazard sticker every such door carries */}
            <path d={`M222 ${BOX.y0 + 84} L270 ${BOX.y0 + 84} L246 ${BOX.y0 + 42} Z`} fill="#F2C218" stroke="#141414" strokeWidth={3} strokeLinejoin="round" />
            <path d={`M249 ${BOX.y0 + 52} L241 ${BOX.y0 + 66} L247 ${BOX.y0 + 66} L243 ${BOX.y0 + 79} L253 ${BOX.y0 + 62} L247 ${BOX.y0 + 62} Z`} fill="#141414" />
          </g>
          {/* the door's own edge, seen as it swings */}
          {sn > 0.02 && <rect x={xf - 1} y={yc - hh * k} width={10 * sn + 1} height={BOX.h * k} fill="#f3efe3" stroke="#6f6b5e" strokeWidth={0.6} />}
        </g>
      )}
      {shut && xray > 0 && <rect x={BOX.x0} y={BOX.y0} width={BOX.w} height={BOX.h} rx={9} fill="none" stroke="#f1ede1" strokeWidth={1.2} opacity={xray * 0.45} />}

      {/* the room falls off to dark round the board */}
      <rect x={-2600} y={-1600} width={6400} height={6400} fill={u("Night")} />
    </g>
  );
};
