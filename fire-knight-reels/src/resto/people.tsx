import React from "react";

/**
 * People for the restaurant reels, drawn in profile with real proportions (about 7.5 heads tall):
 * a face (brow, eye, nose, lips, jaw, ear), hair, neck, shoulders, two-part arms with hands, clothes
 * with collars and folds. Everyone is drawn FACING RIGHT around a local origin; flip with `dir` -1.
 * The client asked for proper figures after the first, faceless versions.
 */
export const SKIN = ["#c08a62", "#a8724d", "#d2a078", "#8f5f41"];
export const HAIR = ["#1c1410", "#2a1c13", "#120d0a", "#3a2a1e", "#6b6660"];
const shade = "rgba(0,0,0,0.22)";

export type HairStyle = "short" | "side" | "long" | "bun" | "grey";

/** A head in profile, facing right. Origin = middle of the skull; about 62 px tall at s = 1. */
export const Head: React.FC<{ s?: number; skin: string; hair: string; style?: HairStyle; mo?: boolean; beard?: boolean; smile?: number }> = ({ s = 1, skin, hair, style = "short", mo, beard, smile = 0 }) => (
  <g transform={`scale(${s})`}>
    {/* hair that falls behind the neck */}
    {style === "long" && <path d="M-20 -6 C -30 10 -29 40 -20 58 C -8 60 -2 44 -6 20 C -8 8 -10 0 -12 -8 Z" fill={hair} />}
    {style === "bun" && <circle cx={-24} cy={-12} r={11} fill={hair} />}
    {/* neck */}
    <path d="M-11 18 L-13 44 L9 44 L5 22 Z" fill={skin} />
    <path d="M-11 18 L-13 44 L-4 44 L-3 24 Z" fill={shade} />
    {/* face */}
    <path d="M-19 -4 C -21 -24 -6 -33 6 -31 C 15 -29 21 -21 21 -11 L 21 -5 L 26.5 4.5 L 21.5 6.5 L 22.5 10 L 20.5 12.5 L 21.5 16 C 21 22 16 27 9 28 L 0 28 C -8 27 -14 22 -16 14 C -19 9 -19 2 -19 -4 Z" fill={skin} />
    {/* jaw shadow, cheek */}
    <path d="M-16 14 C -14 22 -8 27 0 28 L 9 28 C 2 26 -6 22 -9 12 Z" fill={shade} />
    {beard && <path d="M-15 8 C -14 22 -6 30 4 30 L 12 29 C 18 27 21 22 21.5 16 L 16 15 C 10 18 2 16 -4 8 Z" fill={hair} opacity={0.92} />}
    {/* ear */}
    <path d="M-7 -4 C -12 -6 -13 4 -9 8 C -6 10 -3 8 -4 2 Z" fill={skin} />
    <path d="M-8 -1 C -10 0 -10 4 -8 6" stroke={shade} strokeWidth={1.4} fill="none" strokeLinecap="round" />
    {/* brow, eye, lips */}
    <path d="M8.5 -11.5 Q 13 -14 18 -11.5" stroke={hair} strokeWidth={2.2} fill="none" strokeLinecap="round" />
    <ellipse cx={13.6} cy={-6} rx={2.3} ry={1.7} fill="#1b1410" />
    <path d="M11 -8.2 Q 14 -9.4 17 -7.6" stroke="#1b1410" strokeWidth={1} fill="none" />
    <path d={`M15 13 Q 18.5 ${14.4 + smile * 1.6} 21.4 ${12.6 - smile * 0.8}`} stroke="#7a3f2f" strokeWidth={1.8} fill="none" strokeLinecap="round" />
    {mo && <path d="M15 8.6 Q 19 7.6 23 10" stroke={hair} strokeWidth={3} fill="none" strokeLinecap="round" />}
    {/* hair on the skull */}
    {style !== "grey" ? (
      <path d="M-20 -2 C -25 -30 -6 -40 9 -36 C 19 -33 24 -24 22 -13 C 15 -21 5 -23 -3 -19 C -7 -12 -7 -5 -8 -1 C -12 2 -17 3 -20 -2 Z" fill={hair} />
    ) : (
      <path d="M-20 -2 C -24 -26 -8 -34 4 -34 C 0 -28 -6 -22 -6 -12 C -8 -6 -8 -2 -8 -1 C -12 2 -17 3 -20 -2 Z" fill={hair} />
    )}
    {style === "side" && <path d="M22 -13 C 20 -26 8 -32 -2 -30 C 8 -30 16 -24 17 -14 Z" fill={hair} />}
    {(style === "long" || style === "bun") && <path d="M-8 -1 C -6 -8 -4 -14 2 -18 C -6 -20 -12 -14 -13 -4 Z" fill={hair} />}
    {/* a line of light on the hair */}
    <path d="M-12 -28 C -4 -34 6 -34 14 -29" stroke="#ffffff" strokeOpacity={0.14} strokeWidth={2} fill="none" strokeLinecap="round" />
  </g>
);

const limb = (x1: number, y1: number, x2: number, y2: number, w: number, c: string, key?: string) => <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" />;

/**
 * A guest seated at a table, eating. Local origin = the middle of the chair seat's top; the floor is
 * 100 px below. `k` picks the look; `t` animates a small lean and the hand to the plate.
 */
export const Guest: React.FC<{ x: number; floor: number; dir: number; k: number; t: number; shirt: string; fem?: boolean }> = ({ x, floor, dir, k, t, shirt, fem }) => {
  const seat = floor - 100;
  const lean = Math.sin(t * 0.05 + k * 1.7) * 2.2;
  const eat = Math.max(0, Math.sin(t * 0.09 + k * 2.3));
  const skin = SKIN[k % 4];
  const hair = HAIR[(k * 3) % 4];
  const style: HairStyle = fem ? (k % 2 ? "bun" : "long") : k % 3 === 0 ? "side" : "short";
  const hx = 6 + lean;
  const hy = -150;
  // elbow and hand of the near arm
  const ex = 22 + lean * 0.5;
  const ey = -52;
  const handX = 64;
  const handY = -64 - eat * 20;
  return (
    <g transform={`translate(${x} ${seat}) scale(${dir} 1)`}>
      {/* chair: rear leg and back post, seat, front leg, back rails */}
      <rect x={-40} y={-116} width={9} height={216} rx={4} fill="#3a2a1e" />
      <rect x={-40} y={-116} width={3} height={216} fill="#5a4230" />
      <rect x={-36} y={-104} width={14} height={8} rx={3} fill="#4a3626" />
      <rect x={-36} y={-62} width={14} height={8} rx={3} fill="#4a3626" />
      <rect x={-38} y={0} width={74} height={10} rx={4} fill="#5a4230" />
      <rect x={24} y={8} width={8} height={92} fill="#3a2a1e" />
      {/* far leg, far arm (behind the body) */}
      <rect x={-4} y={-22} width={70} height={24} rx={11} fill="#1b1e25" />
      {limb(8 + lean, -100, 30, -58, 18, shirt)}
      {/* legs: thigh, shin, shoe */}
      <rect x={-8} y={-24} width={82} height={27} rx={13} fill="#262a33" />
      <path d="M56 -22 h20 v112 h-20 z" fill="#262a33" />
      <path d="M52 88 h40 q6 0 6 6 v6 h-46 z" fill="#101114" />
      {/* torso */}
      <path d={`M-20 4 C -27 -40 -28 -86 ${-16 + lean} -114 C ${-6 + lean} -124 ${14 + lean} -122 ${20 + lean} -106 C 25 -70 22 -30 20 4 Z`} fill={shirt} />
      <path d={`M-20 4 C -27 -40 -28 -86 ${-16 + lean} -114 C ${-10 + lean} -80 -10 -40 -8 4 Z`} fill={shade} />
      {fem ? (
        // a dupatta over the shoulder
        <path d={`M${-12 + lean} -116 C ${2 + lean} -108 14 -80 12 -30 L 4 -30 C 4 -74 ${-6 + lean} -100 ${-18 + lean} -110 Z`} fill="#ffffff" opacity={0.32} />
      ) : (
        // collar
        <path d={`M${2 + lean} -120 L ${14 + lean} -108 L ${4 + lean} -102 Z`} fill="#ffffff" opacity={0.5} />
      )}
      {/* near arm: sleeve to the elbow, forearm, hand */}
      {limb(2 + lean, -104, ex, ey, 21, shirt)}
      {limb(ex, ey, handX - 8, handY + 2, 16, fem ? skin : shirt)}
      <ellipse cx={handX} cy={handY} rx={9} ry={7.5} fill={skin} />
      <path d={`M${handX + 4} ${handY - 2} l12 -8`} stroke="#c9ced4" strokeWidth={2.4} strokeLinecap="round" />
      {/* head */}
      <g transform={`translate(${hx} ${hy}) rotate(${4 + eat * 6})`}>
        <Head s={0.8} skin={skin} hair={hair} style={style} mo={!fem && k % 4 === 1} beard={!fem && k % 5 === 3} smile={k % 2} />
        {fem && <circle cx={-6} cy={8} r={2.2} fill="#f0c95a" />}
      </g>
    </g>
  );
};

/** The floor manager, standing, a tablet in hand. Local origin = between the feet, on the floor. */
export const Manager: React.FC<{ x: number; floor: number; dir?: number; t: number }> = ({ x, floor, dir = 1, t }) => {
  const sway = Math.sin(t * 0.045) * 1.6;
  const tap = Math.max(0, Math.sin(t * 0.22)) * 4;
  const skin = SKIN[0];
  return (
    <g transform={`translate(${x} ${floor}) scale(${dir} 1)`}>
      <ellipse cx={6} cy={4} rx={74} ry={9} fill="#000" opacity={0.5} />
      {/* far leg, near leg, shoes */}
      <path d="M-14 -200 L-10 -10 L10 -10 L8 -200 Z" fill="#14161a" />
      <path d="M-16 -10 h34 q8 0 8 6 v4 h-42 z" fill="#0a0a0b" />
      <path d="M-4 -200 L6 -10 L28 -10 L22 -200 Z" fill="#1c1f25" />
      <path d="M2 -10 h36 q8 0 8 6 v4 h-44 z" fill="#0d0d0f" />
      {/* far arm, behind: holds the tablet from underneath */}
      {limb(4 + sway, -322, 22, -262, 20, "#dfe2e6")}
      {limb(22, -262, 58, -268, 16, "#dfe2e6")}
      {/* shirt and waistcoat */}
      <path d={`M-20 -196 C -26 -240 -27 -300 ${-18 + sway} -334 C ${-8 + sway} -346 ${14 + sway} -344 ${22 + sway} -326 C 27 -290 24 -236 22 -196 Z`} fill="#eef0f2" />
      <path d={`M-20 -196 C -26 -240 -27 -300 ${-18 + sway} -334 C ${-6 + sway} -342 ${8 + sway} -340 ${14 + sway} -330 L 20 -292 C 24 -256 23 -226 22 -196 Z`} fill="#22262e" />
      <path d={`M-20 -196 C -26 -240 -27 -300 ${-18 + sway} -334 C ${-12 + sway} -290 -10 -240 -8 -196 Z`} fill="rgba(0,0,0,0.3)" />
      <path d={`M${14 + sway} -330 L ${24 + sway} -318 L 21 -300 Z`} fill="#8a2a22" />
      {[-286, -262, -238].map((y) => (
        <circle key={y} cx={19} cy={y} r={2} fill="#8d939c" />
      ))}
      {/* the tablet */}
      <g transform="rotate(-18 66 -286)">
        <rect x={46} y={-316} width={46} height={62} rx={6} fill="#0c0d0f" stroke="#8d939c" strokeWidth={1.4} />
        <rect x={50} y={-312} width={38} height={54} rx={4} fill="#bcd6ff" opacity={0.9} />
        {[0, 1, 2].map((r) => (
          <rect key={r} x={54} y={-304 + r * 12} width={r === 1 ? 20 : 28} height={4} rx={2} fill="#3a5a8a" opacity={0.7} />
        ))}
      </g>
      <ellipse cx={60} cy={-266} rx={9} ry={7} fill={skin} />
      {/* near arm: rolled sleeve, forearm, a finger on the screen */}
      {limb(-2 + sway, -324, 14, -268, 22, "#eef0f2")}
      {limb(14, -268, 50, -290 + tap * 0.4, 15, skin)}
      <rect x={6} y={-278} width={18} height={9} rx={4} fill="#d6d9dd" transform="rotate(-20 15 -274)" />
      <ellipse cx={56} cy={-292 + tap * 0.4} rx={8} ry={6.5} fill={skin} />
      {/* head, looking down at the screen */}
      <g transform={`translate(${6 + sway} -366) rotate(10)`}>
        <Head s={0.82} skin={skin} hair={HAIR[2]} style="side" beard />
      </g>
    </g>
  );
};

/**
 * The chef at the range, tossing a kadhai. Local origin = between the feet, on the floor; about 172 cm
 * at 2.6 px = 1 cm. `hand` is where the kadhai's handle is, relative to the origin (facing right).
 */
export const Chef: React.FC<{ x: number; floor: number; dir?: number; t: number; hand?: { x: number; y: number } }> = ({ x, floor, dir = 1, t, hand = { x: 76, y: -286 } }) => {
  const bob = Math.sin(t * 0.32) * 2;
  const toss = Math.sin(t * 0.32) * 5;
  const skin = SKIN[1];
  const hx = hand.x;
  const hy = hand.y + toss;
  return (
    <g transform={`translate(${x} ${floor + bob}) scale(${dir} 1)`}>
      <ellipse cx={8} cy={4 - bob} rx={96} ry={11} fill="#000" opacity={0.45} />
      {/* legs: checked trousers, clogs */}
      <path d="M-18 -232 L-14 -12 L12 -12 L10 -232 Z" fill="#1a1c20" />
      <path d="M-20 -12 h40 q9 0 9 7 v5 h-49 z" fill="#0b0b0c" />
      <path d="M-6 -232 L8 -12 L34 -12 L26 -232 Z" fill="#23262c" />
      <path d="M4 -12 h42 q9 0 9 7 v5 h-51 z" fill="#101113" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d={`M${-4 + i * 1.6} ${-214 + i * 26} l26 4`} stroke="#3a3f47" strokeWidth={1.4} opacity={0.7} />
      ))}
      {/* far arm, behind: the ladle in the kadhai */}
      {limb(6, -382, 30, -326, 24, "#d9dce1")}
      {limb(30, -326, hx - 6, hy - 34, 18, "#d9dce1")}
      <path d={`M${hx - 2} ${hy - 36} L ${hx + 46} ${hy - 6}`} stroke="#aab1b8" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={hx + 50} cy={hy - 3} rx={11} ry={6} fill="#8e959d" />
      <ellipse cx={hx - 4} cy={hy - 36} rx={9} ry={8} fill={skin} />
      {/* jacket: double-breasted, standing collar */}
      <path d="M-24 -226 C -32 -280 -34 -350 -22 -392 C -10 -406 18 -404 28 -384 C 34 -340 30 -276 26 -226 Z" fill="#f1f2f4" />
      <path d="M-24 -226 C -32 -280 -34 -350 -22 -392 C -14 -340 -12 -280 -10 -226 Z" fill="rgba(20,28,40,0.2)" />
      <path d="M10 -398 C 18 -396 26 -390 28 -384 L 30 -330 L 14 -330 Z" fill="#ffffff" opacity={0.55} />
      <path d="M-6 -404 L18 -402 L22 -388 L-10 -390 Z" fill="#e3e5e9" />
      {[-362, -330, -298, -266].map((y) => (
        <g key={y}>
          <circle cx={22} cy={y} r={3} fill="#c9ccd1" />
          <circle cx={11} cy={y} r={3} fill="#c9ccd1" />
        </g>
      ))}
      {/* apron: bib tied at the waist, falling to the knee */}
      <path d="M-22 -244 L28 -244 L36 -92 L4 -90 L-12 -236 Z" fill="#ffffff" />
      <path d="M-22 -244 L28 -244 L28 -236 L-22 -236 Z" fill="#d6d9dd" />
      <path d="M-22 -240 q-16 6 -20 26 M-22 -240 q-10 14 -6 36" stroke="#e3e5e9" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M8 -230 q10 60 6 136" stroke="#d6d9dd" strokeWidth={2} fill="none" />
      {/* near arm: sleeve, forearm, the hand on the handle */}
      {limb(0, -384, 22, -322, 27, "#f1f2f4")}
      {limb(22, -322, hx - 10, hy - 2, 20, "#f1f2f4")}
      <rect x={hx - 26} y={hy - 12} width={12} height={22} rx={5} fill="#d6d9dd" transform={`rotate(-70 ${hx - 20} ${hy})`} />
      <ellipse cx={hx - 2} cy={hy} rx={11} ry={9} fill={skin} />
      {/* neckerchief, head, toque */}
      <path d="M-8 -404 L20 -400 L10 -384 Z" fill="#8a2a22" />
      <g transform="translate(6 -436) rotate(8)">
        <Head s={0.98} skin={skin} hair={HAIR[0]} style="short" mo />
        <g transform="scale(0.98)">
          <path d="M-22 -18 C -22 -30 22 -34 24 -20 L 24 -6 C 10 -14 -8 -14 -22 -6 Z" fill="#f4f5f7" />
          <path d="M-24 -20 C -40 -52 -22 -78 -2 -72 C 8 -92 34 -86 36 -64 C 50 -50 40 -26 24 -20 C 10 -30 -8 -30 -24 -20 Z" fill="#f8f9fa" />
          <path d="M-8 -26 q-4 -24 4 -42 M12 -26 q6 -22 0 -44" stroke="#c9ccd1" strokeWidth={2} fill="none" />
          <path d="M-22 -6 C -8 -14 10 -14 24 -6" stroke="#c9ccd1" strokeWidth={1.6} fill="none" />
        </g>
      </g>
    </g>
  );
};
