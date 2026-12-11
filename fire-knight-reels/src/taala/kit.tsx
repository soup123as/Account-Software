import React from "react";
import { AbsoluteFill, interpolateColors } from "remotion";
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
 * A thing that appears on a word (a chip, a tile, a question mark, a banner) starts this many frames
 * before the word is heard. Its fade starts from nothing and clears a blur, so started on the heard frame
 * it is first readable two frames after the word; with the lead it is there as the word starts, the way a
 * typed word (1 frame) and an Anton word (3 frames) are. Its sound stays on the word: it marks the landing.
 */
export const ON_LEAD = 2;
export const early = (...heard: number[]) => heard.map((h) => h - ON_LEAD);

/*
 * A list that builds (the same three pieces as in the corporate reel). Where the voice runs several short
 * things into one another with no pause to change captions in ("Threat confirm ho toh" and "alert" are three
 * frames apart), the items are rows of one group: each arrives on its word and stays. A row is an Anton
 * word with its small typed words on the same baseline. The gold word is the one being said; a finished
 * row gives the gold up and its small words fall back.
 */
export const ROW_A = 84; // Anton
export const ROW_D = 40; // DM Sans: the small words that only carry the sentence ("ho toh")
export const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: "flex", alignItems: "flex-end", gap: Math.round(ROW_A * 0.22), height: Math.ceil(ROW_A * 1.02), marginBottom: 6 }}>{children}</div>
);
/**
 * The typed words of a row, set at `size`: on the Anton baseline, and falling back by `dim` once the voice
 * has moved on (`done`). With the boxes of a row bottom-aligned the typed words' baseline would sit above
 * the Anton baseline (by the difference of the two fonts' descent at their line heights): `top` undoes it.
 */
export const Small: React.FC<{ f: number; size?: number; done?: number; dim?: number; children: React.ReactNode }> = ({ f, size = ROW_D, done, dim = 0.45, children }) => (
  <div style={{ position: "relative", top: 0.239 * size - 0.0864 * ROW_A, opacity: done === undefined ? 1 : 1 - dim * prog(f, done - 4, done + 4) }}>{children}</div>
);
/** Gold while its clause is being said, white once the voice has moved on to the next one. */
export const said = (f: number, done: number) => interpolateColors(f, [done - 4, done + 4], [C.gold, C.white]);

/**
 * "Checked": a tick that draws itself inside a ring, at a screen point. A UI graphic, so it is gold
 * (or white with `tone`). `f` is the current frame and `on` the frame it lands on; `dur` is how long the
 * ring and the stroke each take (9 frames; 6 where the voice leaves a shot under a second).
 */
export const Tick: React.FC<{ x: number; y: number; f: number; on: number; size?: number; tone?: string; out?: number; dur?: number }> = ({ x, y, f, on, size = 92, tone = C.gold, out, dur = 9 }) => {
  const p = prog(f, on, on + dur, E.out);
  const d = prog(f, on + 2, on + 2 + dur, E.out);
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
