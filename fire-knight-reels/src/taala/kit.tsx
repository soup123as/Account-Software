import React from "react";
import { AbsoluteFill } from "remotion";
import { C, E, prog } from "../fk/theme";
import { HIT_LEAD, Label, TYPE_LEAD } from "../fk/ui";
import { Cam, CamView } from "../shop/fx";
import { at } from "./timing";

/**
 * A set shot with a soft bloom over it, so lamps, LEDs and brass glow the way they do on camera.
 * The blur is applied before the camera's scale, so it is divided by the zoom: at z 10 an 18 px blur
 * would turn the whole frame to fog.
 */
export const Shot: React.FC<{ cam: Cam; children: React.ReactNode; glow?: number }> = ({ cam, children, glow = 0.42 }) => (
  <>
    <CamView cam={cam}>{children}</CamView>
    {glow > 0 && (
      <CamView cam={cam} style={{ filter: `contrast(2.6) brightness(0.62) saturate(1.35) blur(${(18 / Math.max(1, cam.z / 1.3)).toFixed(2)}px)`, mixBlendMode: "screen", opacity: glow }}>
        {children}
      </CamView>
    )}
  </>
);

/** The close-ups are lit at one point: everything round it falls off to dark. */
export const Spot: React.FC<{ x: number; y: number; r: number; o: number; edge?: number }> = ({ x, y, r, o, edge = 0.78 }) =>
  o <= 0 ? null : (
    <AbsoluteFill
      style={{ background: `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${(r * 0.42).toFixed(1)}px, rgba(0,0,0,${edge}) ${r.toFixed(1)}px)`, opacity: o }}
    />
  );

/** A small caps tag on a dark pill, for naming what the camera is looking at. */
export const Tag: React.FC<{ x: number; y: number; p: number; children: React.ReactNode }> = ({ x, y, p, children }) =>
  p <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, opacity: p, translate: `0 ${(1 - p) * 10}px`, background: "rgba(0,0,0,0.72)", border: `1.5px solid ${C.gold}`, borderRadius: 8, padding: "7px 14px 5px" }}>
      <Label style={{ color: C.fa, fontSize: 22 }}>{children}</Label>
    </div>
  );

/**
 * The frames several cues are heard on, local to a scene. Every caption is given these as `heard`, one per
 * word, so each word arrives as the voice says it; picture events use the same frames.
 */
export const ats = (scene: Parameters<typeof at>[0], ...cues: Parameters<typeof at>[1][]) => cues.map((c) => at(scene, c));

/**
 * The frame an old caption group starts to leave, so that it has gone (the exit takes 7 frames) as the next
 * group's first word arrives. `hit`: that word is an Anton word, which starts rising 3 frames before it is
 * heard; a typed word starts 1 frame before.
 */
export const leave = (nextHeard: number, hit = false) => nextHeard - (hit ? HIT_LEAD : TYPE_LEAD) - 7;

/**
 * "Checked": a tick that draws itself inside a ring, at a screen point. A UI graphic, so it is gold
 * (or white with `tone`). `f` is the current frame and `on` the frame it lands on.
 */
export const Tick: React.FC<{ x: number; y: number; f: number; on: number; size?: number; tone?: string; out?: number }> = ({ x, y, f, on, size = 92, tone = C.gold, out }) => {
  const p = prog(f, on, on + 9, E.out);
  const d = prog(f, on + 2, on + 11, E.out);
  const o = out === undefined ? 0 : prog(f, out, out + 6);
  if (p <= 0 || o >= 1) return null;
  const r = size / 2;
  return (
    <svg width={size + 40} height={size + 40} viewBox={`${-r - 20} ${-r - 20} ${size + 40} ${size + 40}`} style={{ position: "absolute", left: x - r - 20, top: y - r - 20, opacity: p * (1 - o), scale: `${1.5 - 0.5 * p}`, overflow: "visible" }}>
      <circle r={r} fill="rgba(0,0,0,0.78)" stroke={tone} strokeWidth={size * 0.055} />
      <path d={`M${-r * 0.42} ${r * 0.04} L${-r * 0.1} ${r * 0.36} L${r * 0.46} ${-r * 0.32}`} fill="none" stroke={tone} strokeWidth={size * 0.1} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
    </svg>
  );
};

/** "Not checked": a question mark in a ring, at a screen point (gold; a UI graphic). */
export const Ask: React.FC<{ x: number; y: number; f: number; on: number; size?: number; out?: number }> = ({ x, y, f, on, size = 64, out }) => {
  const p = prog(f, on, on + 9, E.out);
  const o = out === undefined ? 0 : prog(f, out, out + 6);
  if (p <= 0 || o >= 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: "50%",
        boxSizing: "border-box",
        border: `${Math.max(2, size * 0.055)}px solid ${C.gold}`,
        background: "rgba(0,0,0,0.78)",
        color: C.gold,
        fontFamily: "FK DM Sans",
        fontWeight: 700,
        fontSize: size * 0.62,
        lineHeight: `${size * 0.9}px`,
        textAlign: "center",
        opacity: p * (1 - o),
        scale: `${1.5 - 0.5 * p}`,
      }}
    >
      ?
    </div>
  );
};
