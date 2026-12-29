import React from "react";
import { HAIR, Head, SKIN } from "../resto/people";

/*
 * Somebody running out of the room, in profile. Local origin = the floor under the hips; about 172 cm at
 * 2.5 px = 1 cm (430 px). Faces right; pass dir = -1 to run left. `phase` is the stride in radians (one
 * full stride = 2π, about 300 px of travel), so the legs can be tied to the distance run, forwards or in
 * a rewind. A laptop is held against the chest with the far arm; the near arm pumps.
 * `rim` 0..1 is firelight on the back (the fire is behind the runner).
 */
const D = Math.PI / 180;
const seg = (x: number, y: number, a: number, len: number) => ({ x: x + Math.sin(a * D) * len, y: y + Math.cos(a * D) * len });
const leg = (ph: number) => {
  const a = 40 * Math.sin(ph) + 8; // thigh, from straight down, forwards positive
  const b = 12 + 85 * Math.max(0, Math.sin(ph - 1.15 * Math.PI)); // the knee folds as the leg comes through
  const knee = seg(0, 0, a, 104);
  const foot = seg(knee.x, knee.y, a - b, 104);
  return { knee, foot, toe: a - b + 78 };
};
const line = (p: { x: number; y: number }, q: { x: number; y: number }, w: number, c: string) => <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={c} strokeWidth={w} strokeLinecap="round" />;

export const Runner: React.FC<{ x: number; floor: number; phase: number; dir?: number; s?: number; rim?: number }> = ({ x, floor, phase, dir = 1, s = 1, rim = 0 }) => {
  const near = leg(phase);
  const far = leg(phase + Math.PI);
  const hip = { x: 0, y: -Math.max(near.foot.y, far.foot.y) - 14 }; // the lower foot is on the floor
  const at = (p: { x: number; y: number }) => ({ x: p.x + hip.x, y: p.y + hip.y });
  const lean = 15;
  const sh = seg(hip.x, hip.y, 180 - lean, 132); // shoulder
  const swing = Math.sin(phase + Math.PI); // the near arm goes with the far leg
  const elbow = seg(sh.x, sh.y, -8 + 34 * swing, 72);
  const hand = seg(elbow.x, elbow.y, 78 + 30 * swing, 64);
  const skin = SKIN[0];
  const shirt = "#3f6f8f";
  const shirtD = "#2c5069";
  const pant = "#2b2f38";
  const pantD = "#1c1f26";
  const shoe = (l: ReturnType<typeof leg>, c: string) => {
    const f = at(l.foot);
    return <ellipse cx={f.x + Math.sin(l.toe * D) * 16} cy={f.y + Math.cos(l.toe * D) * 16 - 2} rx={27} ry={11} fill={c} transform={`rotate(${90 - l.toe} ${f.x} ${f.y})`} />;
  };
  const body = (
    <>
      {/* far leg */}
      {line(hip, at(far.knee), 44, pantD)}
      {line(at(far.knee), at(far.foot), 34, pantD)}
      {shoe(far, "#0e0f12")}
      {/* far arm, behind the laptop */}
      {line({ x: sh.x + 6, y: sh.y + 6 }, { x: sh.x + 44, y: sh.y + 74 }, 30, shirtD)}
      {/* near leg */}
      {line(hip, at(near.knee), 46, pant)}
      {line(at(near.knee), at(near.foot), 36, pant)}
      {shoe(near, "#15171b")}
      {/* torso */}
      <path
        d={`M${hip.x - 30} ${hip.y + 6} L${sh.x - 30} ${sh.y + 8} Q${sh.x - 8} ${sh.y - 22} ${sh.x + 26} ${sh.y + 2} L${hip.x + 34} ${hip.y + 2} Q${hip.x + 2} ${hip.y + 22} ${hip.x - 30} ${hip.y + 6} Z`}
        fill={shirt}
      />
      <path d={`M${hip.x - 30} ${hip.y + 6} L${sh.x - 30} ${sh.y + 8} L${sh.x - 10} ${sh.y + 10} L${hip.x - 8} ${hip.y + 10} Z`} fill="#000" opacity={0.22} />
      {/* the laptop, clutched to the chest */}
      <g transform={`rotate(${-lean - 4} ${sh.x + 40} ${sh.y + 74})`}>
        <rect x={sh.x + 18} y={sh.y + 22} width={22} height={128} rx={6} fill="#c9ccd1" />
        <rect x={sh.x + 18} y={sh.y + 22} width={8} height={128} rx={4} fill="#8e939b" />
      </g>
      <ellipse cx={sh.x + 52} cy={sh.y + 96} rx={13} ry={10} fill={skin} />
      {/* near arm */}
      {line({ x: sh.x - 4, y: sh.y + 12 }, elbow, 32, shirt)}
      {line(elbow, hand, 22, skin)}
      <circle cx={hand.x} cy={hand.y} r={13} fill={skin} />
      {/* head, chin forward */}
      <g transform={`translate(${sh.x + 14} ${sh.y - 44}) rotate(8)`}>
        <Head s={0.92} skin={skin} hair={HAIR[0]} style="short" />
      </g>
    </>
  );
  return (
    <g transform={`translate(${x} ${floor}) scale(${dir * s} ${s})`}>
      <ellipse cx={10} cy={2} rx={110} ry={12} fill="#000" opacity={0.55} />
      {/* firelight from behind: the same figure in orange, a few pixels towards the fire */}
      {rim > 0 && (
        <g transform="translate(-7 -2)" opacity={rim} style={{ filter: "brightness(0) saturate(100%) invert(62%) sepia(86%) saturate(1900%) hue-rotate(346deg) brightness(104%)" }}>
          {body}
        </g>
      )}
      <g style={{ filter: `brightness(${0.62 + 0.1 * rim})` }}>{body}</g>
    </g>
  );
};
