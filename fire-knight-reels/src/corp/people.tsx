import React from "react";
import { HAIR, HairStyle, Head, SKIN } from "../resto/people";

/**
 * Office people for the corporate reel, in profile at the restaurant figures' proportions
 * (about 2.25 px = 1 cm, 7.5 heads tall) and with the same properly drawn heads. Everyone is drawn
 * FACING RIGHT around a local origin; flip with `dir` -1.
 */
const shade = "rgba(0,0,0,0.24)";
const limb = (x1: number, y1: number, x2: number, y2: number, w: number, c: string) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" />;

export type Look = { skin: number; hair: number; style: HairStyle; jacket: string; shirt: string; fem?: boolean; beard?: boolean; mo?: boolean; glasses?: boolean };

/** Thin-rimmed glasses for a head drawn with Head at scale s. */
const Glasses: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`} fill="none" stroke="#15171a" strokeWidth={1.6}>
    <rect x={8.5} y={-10.5} width={11} height={8} rx={2.6} fill="rgba(190,215,255,0.16)" />
    <path d="M8.5 -7.5 L-7 -5" />
  </g>
);

/**
 * A colleague seated at the meeting table, on the far side of it (the table is drawn afterwards and
 * hides everything below its top). Origin = the middle of the seat top; the floor is 100 px below.
 * `look` tips the head down to the laptop (+) or up to the screen (-); `type` moves the hands;
 * `back` 0..1 leans the figure away from the laptop, hands off the keys.
 */
export const Seated: React.FC<{ x: number; floor: number; dir?: number; t: number; k: number; who: Look; look?: number; type?: number; back?: number }> = ({ x, floor, dir = 1, t, k, who, look = 4, type = 1, back = 0 }) => {
  const seat = floor - 100;
  const breathe = Math.sin(t * 0.045 + k * 1.9) * 1.2;
  const lean = 5 - back * 13 + breathe;
  const tap = type * (1 - back) * Math.sin(t * 0.7 + k * 2.1) * 2.2;
  const skin = SKIN[who.skin];
  const hair = HAIR[who.hair];
  const hx = 8 + lean;
  const hy = -152;
  // near arm: shoulder -> elbow -> hand on the keyboard (or resting on the table edge when leaning back)
  const sx = 2 + lean;
  const ex = 30 + lean * 0.4 - back * 8;
  const ey = -58 + back * 6;
  const handX = 70 - back * 26;
  const handY = -79 + tap + back * 2;
  return (
    <g transform={`translate(${x} ${seat}) scale(${dir} 1)`}>
      {/* task chair: mesh back on a spine, seat, gas lift, star base */}
      <path d="M-58 -150 q-6 -4 -4 -14 l4 -6 q4 -6 12 -4 l6 2 q6 4 5 12 l-8 150 q-1 10 -11 10 h-4 z" fill="#15181c" />
      <path d="M-54 -166 q5 -5 12 -2 l-7 150" stroke="#fff" strokeOpacity={0.16} strokeWidth={2} fill="none" />
      <rect x={-52} y={-2} width={96} height={16} rx={8} fill="#1b1f24" />
      <rect x={-52} y={-2} width={96} height={3} rx={1.5} fill="#fff" opacity={0.12} />
      <rect x={-8} y={14} width={9} height={58} fill="#7d848b" />
      <path d="M-56 92 L-4 70 L50 92" stroke="#22262b" strokeWidth={9} fill="none" strokeLinecap="round" />
      {[-56, -4, 50].map((cx) => (
        <circle key={cx} cx={cx} cy={95} r={7} fill="#0d0e10" />
      ))}
      {/* legs under the table */}
      <rect x={-10} y={-24} width={84} height={26} rx={13} fill="#1d2129" />
      <path d="M56 -22 h20 v112 h-20 z" fill="#1d2129" />
      <path d="M52 88 h40 q6 0 6 6 v6 h-46 z" fill="#0c0d0f" />
      {/* far arm, behind the body */}
      {limb(10 + lean, -102, 36, -62, 17, who.jacket)}
      {limb(36, -62, handX + 6, handY + 3, 14, who.jacket)}
      {/* torso: jacket over a shirt */}
      <path d={`M-22 4 C -29 -40 -30 -88 ${-17 + lean} -116 C ${-7 + lean} -126 ${15 + lean} -124 ${21 + lean} -108 C 27 -70 23 -30 21 4 Z`} fill={who.jacket} />
      <path d={`M-22 4 C -29 -40 -30 -88 ${-17 + lean} -116 C ${-11 + lean} -82 -11 -40 -9 4 Z`} fill={shade} />
      {/* shirt front, collar, lapel */}
      <path d={`M${9 + lean} -121 L ${21 + lean} -108 L 22 -40 L 13 -40 Z`} fill={who.shirt} />
      <path d={`M${3 + lean} -122 L ${15 + lean} -110 L ${6 + lean} -103 Z`} fill="#ffffff" opacity={0.85} />
      <path d={`M${9 + lean} -119 L 15 -60 L 9 -40 L ${-1 + lean} -112 Z`} fill={who.jacket} />
      <path d={`M${9 + lean} -119 L 15 -60`} stroke="#000" strokeOpacity={0.35} strokeWidth={1.4} fill="none" />
      {!who.fem && <path d={`M${15 + lean} -108 l5 10 l-3 38 l-5 -6 z`} fill="#7a2a26" />}
      {/* near arm: sleeve, cuff, hand */}
      {limb(sx, -104, ex, ey, 22, who.jacket)}
      {limb(ex, ey, handX - 10, handY + 3, 17, who.jacket)}
      <rect x={handX - 20} y={handY - 5} width={11} height={15} rx={3} fill={who.shirt} transform={`rotate(${-18 + back * 10} ${handX - 14} ${handY + 2})`} />
      <ellipse cx={handX} cy={handY} rx={10} ry={6.5} fill={skin} />
      <path d={`M${handX + 2} ${handY - 2} q9 0 13 4`} stroke={skin} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* head */}
      <g transform={`translate(${hx} ${hy}) rotate(${look - back * 10})`}>
        <Head s={0.8} skin={skin} hair={hair} style={who.style} mo={who.mo} beard={who.beard} />
        {who.glasses && <Glasses s={0.8} />}
        {who.fem && <circle cx={-5} cy={7} r={2} fill="#e8c35a" />}
      </g>
    </g>
  );
};

/**
 * The presenter, standing beside the wall display. Origin = between the feet, on the floor; about
 * 168 cm. `gesture` 0..1 raises the near arm to the screen; `worry` 0..1 drops it and bows the head.
 */
export const Presenter: React.FC<{ x: number; floor: number; dir?: number; t: number; who: Look; gesture?: number; worry?: number }> = ({ x, floor, dir = 1, t, who, gesture = 1, worry = 0 }) => {
  const sway = Math.sin(t * 0.04) * 1.4;
  const g = gesture * (1 - worry);
  const beat = g * Math.sin(t * 0.11) * 3;
  const skin = SKIN[who.skin];
  const hair = HAIR[who.hair];
  // near arm: shoulder -> elbow -> hand (down by the side, or raised to the screen)
  const sx = 0 + sway;
  const sy = -318;
  const ex = 14 + g * 22;
  const ey = -262 - g * 34 + beat * 0.4;
  const hx2 = 22 + g * 52;
  const hy2 = -206 - g * 128 + beat;
  return (
    <g transform={`translate(${x} ${floor}) scale(${dir} 1)`}>
      <ellipse cx={6} cy={4} rx={70} ry={8} fill="#000" opacity={0.5} />
      {/* legs: tailored trousers, shoes */}
      <path d="M-15 -196 L-11 -10 L9 -10 L8 -196 Z" fill="#14171c" />
      <path d="M-17 -10 h33 q8 0 8 6 v4 h-41 z" fill="#09090a" />
      <path d="M-5 -196 L5 -10 L27 -10 L22 -196 Z" fill="#1c2027" />
      <path d="M1 -10 h36 q8 0 8 6 v4 h-44 z" fill="#0c0c0e" />
      {/* far arm, behind: the clicker held at the waist */}
      {limb(6 + sway, -316, 24, -262, 18, who.jacket)}
      {limb(24, -262, 46, -236, 15, who.jacket)}
      <rect x={42} y={-244} width={22} height={9} rx={4} fill="#0c0d0f" transform="rotate(-24 53 -240)" />
      <ellipse cx={48} cy={-234} rx={8} ry={6.5} fill={skin} />
      {/* blazer over a top */}
      <path d={`M-21 -190 C -27 -236 -28 -296 ${-19 + sway} -330 C ${-9 + sway} -342 ${14 + sway} -340 ${22 + sway} -322 C 28 -286 25 -232 23 -190 Z`} fill={who.jacket} />
      <path d={`M-21 -190 C -27 -236 -28 -296 ${-19 + sway} -330 C ${-13 + sway} -288 -11 -238 -9 -190 Z`} fill={shade} />
      <path d={`M${9 + sway} -335 L ${22 + sway} -322 L 23 -250 L 14 -250 Z`} fill={who.shirt} />
      <path d={`M${9 + sway} -333 L 16 -262 L 9 -236 L ${-2 + sway} -326 Z`} fill={who.jacket} />
      <path d={`M${9 + sway} -333 L 16 -262`} stroke="#000" strokeOpacity={0.35} strokeWidth={1.4} fill="none" />
      <circle cx={15} cy={-240} r={2.2} fill="#0b0c0e" />
      {/* near arm */}
      {limb(sx, sy, ex, ey, 22, who.jacket)}
      {limb(ex, ey, hx2 - 8, hy2 + 4, 17, who.jacket)}
      <ellipse cx={hx2} cy={hy2} rx={9} ry={7} fill={skin} />
      {g > 0.3 && <path d={`M${hx2 + 4} ${hy2 - 3} l14 -9`} stroke={skin} strokeWidth={5} strokeLinecap="round" opacity={Math.min(1, (g - 0.3) * 3)} />}
      {/* head */}
      <g transform={`translate(${7 + sway} -362) rotate(${-3 + worry * 14})`}>
        <Head s={0.82} skin={skin} hair={hair} style={who.style} />
        {who.fem && <circle cx={-5} cy={7} r={2} fill="#e8c35a" />}
      </g>
    </g>
  );
};

/** Head and shoulders in profile, for a video-call tile. Origin = the middle of the skull. */
export const Bust: React.FC<{ s?: number; who: Look; t: number }> = ({ s = 1, who, t }) => {
  const nod = Math.sin(t * 0.05) * 1.6;
  return (
    <g transform={`scale(${s})`}>
      <path d="M-70 150 C -70 86 -44 56 -14 48 L 12 48 C 44 56 62 86 62 150 Z" fill={who.jacket} />
      <path d="M-70 150 C -70 86 -44 56 -14 48 L -8 150 Z" fill={shade} />
      <path d="M-4 46 L 22 52 L 26 150 L 6 150 Z" fill={who.shirt} />
      <path d="M-8 44 L 14 60 L 2 74 Z" fill="#ffffff" opacity={0.85} />
      <path d="M14 60 L 22 80 L 18 150 L 8 150 L 10 76 Z" fill="#7a2a26" />
      <path d="M-4 46 L 16 110 L 6 150 L -22 150 Z" fill={who.jacket} />
      <g transform={`rotate(${4 + nod})`}>
        <Head s={1} skin={SKIN[who.skin]} hair={HAIR[who.hair]} style={who.style} beard={who.beard} mo={who.mo} />
        {who.glasses && <Glasses s={1} />}
      </g>
    </g>
  );
};

/** The four people in this reel. */
export const PEOPLE: Record<"lead" | "analyst" | "manager" | "client", Look> = {
  lead: { skin: 2, hair: 0, style: "bun", jacket: "#2b3550", shirt: "#f1ede6", fem: true },
  analyst: { skin: 1, hair: 2, style: "short", jacket: "#30343b", shirt: "#cfdcf0", beard: true, glasses: true },
  manager: { skin: 0, hair: 1, style: "long", jacket: "#5a3d36", shirt: "#f1ede6", fem: true },
  client: { skin: 3, hair: 4, style: "grey", jacket: "#22262e", shirt: "#e9edf2", mo: true, glasses: true },
};
