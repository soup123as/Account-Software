import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { C } from "../fk/theme";
import { Label } from "../fk/ui";
import { at } from "./timing";

/** The frames several cues are heard on, local to a scene (one per caption word, and for picture events). */
export const ats = (scene: Parameters<typeof at>[0], ...cues: Parameters<typeof at>[1][]) => cues.map((c) => at(scene, c));

/**
 * The window the real footage plays in: one fixed rectangle from the first real shot to the last, so the
 * cuts inside it read as cuts in one film. 820 x 616 is the safe width at the clips' own 4:3 crop; the
 * shots in public/demo are cut to exactly this size (scripts/demo_footage.py), so nothing is scaled here.
 * The product render sits in the same rectangle on its studio card.
 */
export const WIN = { x: 130, y: 790, w: 820, h: 616, r: 28 };

/** `p` 0..1 is the entry (rise, blur clear); once in, the window does not move. */
export const Window: React.FC<{ p?: number; children: React.ReactNode; bg?: string }> = ({ p = 1, children, bg = "#0b0b0c" }) =>
  p <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: WIN.x,
        top: WIN.y,
        width: WIN.w,
        height: WIN.h,
        borderRadius: WIN.r,
        overflow: "hidden",
        background: bg,
        boxShadow: "0 40px 120px rgba(0,0,0,0.75), 0 0 0 1.5px rgba(250,250,250,0.16)",
        opacity: p,
        translate: `0 ${(1 - p) * 60}px`,
        scale: `${0.96 + 0.04 * p}`,
        filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined,
      }}
    >
      {children}
    </div>
  );

/**
 * One of the real shots, from its frame `from`. Muted: the mix carries the clips' own sound, placed by the
 * same cues. OffthreadVideo, because the render browser has no H.264 decoder of its own.
 * The footage is never retimed, frozen or drawn on: labels and tags only.
 */
export const Footage: React.FC<{ shot: "a_unit" | "a_take" | "b_light" | "b_take"; from?: number }> = ({ shot, from = 0 }) => (
  <OffthreadVideo src={staticFile(`demo/${shot}.mp4`)} trimBefore={Math.max(0, Math.round(from))} muted style={{ position: "absolute", left: 0, top: 0, width: WIN.w, height: WIN.h }} />
);

/** The line under the window: what the viewer is looking at, in small caps. Parts are joined by gold dots. */
export const Caption: React.FC<{ parts: string[]; p?: number; fresh?: number }> = ({ parts, p = 1, fresh = 1 }) =>
  p <= 0 ? null : (
    <div style={{ position: "absolute", left: WIN.x, top: WIN.y + WIN.h + 22, opacity: p }}>
      <Label style={{ color: C.silver }}>
        {parts.map((s, i) => (
          <span key={i} style={{ opacity: i === parts.length - 1 ? fresh : 1 }}>
            {i > 0 && <span style={{ color: C.gold }}>{"  ·  "}</span>}
            {s}
          </span>
        ))}
      </Label>
    </div>
  );

/** A tag inside the window, at window coordinates. */
export const WinTag: React.FC<{ x: number; y: number; p: number; children: React.ReactNode }> = ({ x, y, p, children }) =>
  p <= 0 ? null : (
    <div style={{ position: "absolute", left: WIN.x + x, top: WIN.y + y, opacity: p, translate: `0 ${(1 - p) * 10}px`, background: "rgba(0,0,0,0.78)", border: `1.5px solid ${C.gold}`, borderRadius: 8, padding: "7px 14px 5px" }}>
      <Label style={{ color: C.fa, fontSize: 22 }}>{children}</Label>
    </div>
  );

/**
 * The caption field over a drawn set: solid black to `to - 110`, gone by `to`. The board is a pale object,
 * so the shop reels' 95% fade would leave it showing behind the words.
 */
export const TopBlack: React.FC<{ to?: number; o?: number }> = ({ to = 810, o = 1 }) =>
  o <= 0 ? null : <AbsoluteFill style={{ background: `linear-gradient(180deg, #000 0px, #000 ${to - 110}px, rgba(0,0,0,0) ${to}px)`, opacity: o }} />;
