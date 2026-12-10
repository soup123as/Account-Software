import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, FONT } from "../fk/theme";
import { Grain, Vignette } from "../fk/ui";
import { Cam } from "../shop/fx";
import { Door, LOCK } from "./Door";
import { Living } from "./Living";
import { Shot } from "./kit";

/**
 * Cover for the "Do baar" reel (1080 x 1920 still). Everything that matters sits inside Instagram's 3:4
 * grid crop (y 240-1680).
 *
 * The picture is the reel's two halves in one frame. Outside: the padlock on the door bolt, mid-pull, the
 * thing everybody checks. Inside, in a gold loupe: the living room the door hides, with the warmth nobody
 * has looked at leaking out from behind the sofa. No flame, as in the reel. Type follows the series'
 * covers and is the script's first line, the same words as the reel's first frame.
 */
export type DoBaarThumbProps = { t?: number };

// The padlock hangs left of centre, low, on the bolt's handle. At this size the bolt itself and its guide
// bracket would sit behind the headline, so the top field is solid black down to y 850 and the handle
// comes down out of it: text never sits on an object.
const LOCK_AT = { x: 322, y: 1340 };
const DOOR_CAM: Cam = { z: 13.4, cx: LOCK.x, cy: LOCK.y, ax: LOCK_AT.x, ay: LOCK_AT.y };
const LOUPE = { x: 782, y: 1172, r: 208 };
// the whole sofa, edge to edge, and the floor in front of it
const ROOM_CAM: Cam = { z: 0.8, cx: 546, cy: 1430, ax: LOUPE.x, ay: LOUPE.y };
const LOUPE_MASK = `radial-gradient(circle at ${LOUPE.x}px ${LOUPE.y}px, #000 0px, #000 ${LOUPE.r - 0.5}px, transparent ${LOUPE.r + 0.5}px)`;
// where the board is, behind the sofa, on screen
const HOT = { x: LOUPE.x + (640 - 546) * 0.8, y: LOUPE.y + (1560 - 1430) * 0.8 };

export const DoBaarThumbnail: React.FC<DoBaarThumbProps> = ({ t: t0 = 34 }) => {
  const t = t0 + useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={DOOR_CAM}>
        <Door t={t} tug={0.85} sway={-5} />
      </Shot>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #000 0px, #000 850px, rgba(0,0,0,0) 990px)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.94) 0px, rgba(0,0,0,0.6) 300px, rgba(0,0,0,0) 440px)" }} />

      {/* The loupe: what is on the other side of the door. It is cut out with a mask, not with
          `clip-path: circle()`: under a clip-path, rectangles of the room set (the regions of its filtered and
          blended layers) were painted outside the circle at full size, as a faint box round the loupe that
          lightened or darkened the wood. Nothing showed at half size. */}
      <AbsoluteFill style={{ maskImage: LOUPE_MASK, WebkitMaskImage: LOUPE_MASK, background: C.black }}>
        {/* the set is lit for the wide shot: at this size it needs its colour and its darks back */}
        <AbsoluteFill style={{ filter: "brightness(1.12) contrast(1.22) saturate(1.3)" }}>
          <Shot cam={ROOM_CAM}>
            <Living t={t + 300} uid="c" boardHeat={1} smoke={0.4} lit={{ sofa: 0.75 }} />
          </Shot>
        </AbsoluteFill>
        {/* the warmth under the sofa, drawn on top so that it still reads at grid size */}
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            opacity: 0.8,
            background: `radial-gradient(ellipse 190px 70px at ${HOT.x.toFixed(0)}px ${HOT.y.toFixed(0)}px, rgba(255,236,200,0.9) 0px, rgba(255,170,70,0.7) 30%, rgba(240,100,30,0.32) 62%, rgba(226,54,26,0) 100%)`,
          }}
        />
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${LOUPE.x}px ${LOUPE.y}px, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${LOUPE.r * 0.6}px, rgba(0,0,0,0.72) ${LOUPE.r}px)` }} />
      </AbsoluteFill>
      {/* the loupe's shadow on the door: a gradient (a box-shadow with a 90 px blur came out in rectangular steps
          on the mid-tone wood), drawn after the loupe with the loupe's own disc cut out of it */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${LOUPE.x}px ${LOUPE.y + 24}px, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${LOUPE.r - 30}px, rgba(0,0,0,0.7) ${LOUPE.r - 29}px, rgba(0,0,0,0.7) ${LOUPE.r}px, rgba(0,0,0,0.32) ${LOUPE.r + 44}px, rgba(0,0,0,0) ${LOUPE.r + 120}px)`,
          clipPath: `path(evenodd, "M0 0H1080V1920H0Z M${LOUPE.x - LOUPE.r - 3} ${LOUPE.y} a${LOUPE.r + 3} ${LOUPE.r + 3} 0 1 0 ${2 * LOUPE.r + 6} 0 a${LOUPE.r + 3} ${LOUPE.r + 3} 0 1 0 ${-2 * LOUPE.r - 6} 0Z")`,
        }}
      />
      {/* the gold ring, over the shadow's inner edge */}
      <div
        style={{
          position: "absolute",
          left: LOUPE.x - LOUPE.r,
          top: LOUPE.y - LOUPE.r,
          width: LOUPE.r * 2,
          height: LOUPE.r * 2,
          borderRadius: "50%",
          boxShadow: `0 0 0 7px ${C.gold}, inset 0 0 70px 10px rgba(0,0,0,0.55)`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* a line of light on the glass */}
        <path d={`M${LOUPE.x - 167} ${LOUPE.y - 77} A 185 185 0 0 1 ${LOUPE.x - 46} ${LOUPE.y - 179}`} stroke="#ffffff" strokeOpacity={0.2} strokeWidth={5} fill="none" strokeLinecap="round" />
      </svg>

      {/* the hook: the script's first line, as on the reel's first frame */}
      <div style={{ position: "absolute", left: 120, top: 320, width: 840 }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" }}>Taala laga ke</div>
        <div style={{ fontFamily: FONT.display, fontSize: 244, lineHeight: 1.0, letterSpacing: "0.01em", color: C.white, marginTop: 6, whiteSpace: "nowrap" }}>
          <span style={{ color: C.gold }}>DO</span> BAAR
        </div>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, marginTop: 6, whiteSpace: "nowrap" }}>kheench ke dekhte ho?</div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 1570, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Img src={staticFile("brand/emblem.png")} style={{ height: 84 }} />
        <Img src={staticFile("brand/wordmark-light.png")} style={{ height: 34 }} />
      </div>
      <Vignette strength={0.6} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};
