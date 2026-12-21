import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, FONT } from "../fk/theme";
import { Grain, Vignette } from "../fk/ui";
import { StockRoom, TIP } from "../seller/StockRoom";
import { Cam } from "../shop/fx";
import { Shot } from "../taala/kit";
import { Pool, Smoulder } from "./scenes";
import { StoreDoor } from "./StoreDoor";

/**
 * Cover for the Comodo real-demo reel (1080 x 1920 still). Everything that matters sits inside Instagram's
 * 3:4 grid crop (y 240-1680).
 *
 * The picture is the reel's first question in one frame: the store room door standing ajar, thin smoke
 * leaving the gap, and a gold lens on the door that shows what is behind it, a mosquito coil smouldering
 * under the corner of a sheet of bubble wrap. Type follows the series' covers and is the script's first line,
 * the same words as the reel's first frame. Nothing flames here, nothing electrical is in the room, and no
 * product and no water is drawn (as in the reel's drawn scenes: the real footage shows the product).
 */
/** `lens: false` leaves the glass empty: render both and compare, to prove the mask paints nothing outside the ring. */
export type ComodoDemoThumbProps = { t?: number; lens?: boolean };

// the door from its name plate down to the sill, a little left of centre so the lens has the wall beside it
const DOOR_CAM: Cam = { z: 0.74, cx: 565, cy: 1200, ax: 430, ay: 1190 };
const LENS = { x: 742, y: 1262, r: 192 };
// through the lens: the coil low on the left of the glass, its lit end in the middle, the wrap's corner on
// the right, the thread of smoke climbing through the centre
const MAG = 3.7;
const IN_AT = { x: 372, y: 1543 };
const IN_CAM: Cam = { z: MAG, cx: IN_AT.x, cy: IN_AT.y, ax: LENS.x, ay: LENS.y };
const EMBER = { x: LENS.x + (TIP.x + 1 - IN_AT.x) * MAG, y: LENS.y + (TIP.y - IN_AT.y) * MAG };
const LENS_MASK = `radial-gradient(circle at ${LENS.x}px ${LENS.y}px, #000 0px, #000 ${LENS.r - 0.5}px, transparent ${LENS.r + 0.5}px)`;
const LEAD: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" };

export const ComodoDemoThumbnail: React.FC<ComodoDemoThumbProps> = ({ t: t0 = 7, lens = true }) => {
  const t = t0 + useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={DOOR_CAM} glow={0.3}>
        <StockRoom t={t + 150} uid="dmC" light={0} ember={1} creep={0.7} moon={0.35} door={false} board={false} thread={false} />
        <StoreDoor t={t} id="sdC" open={29} haze={1.4} boxes={false} />
      </Shot>
      {/* one lamp, off screen, on the door */}
      <Pool x={452} y={1168} r={590} />
      {/* the type's field: solid black to below the words, so the door comes up out of the dark under them */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #000 0px, #000 806px, rgba(0,0,0,0) 908px)" }} />
      {/* and the logo's */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 1506px, #000 1562px, #000 1920px)" }} />

      {/* The lens: the room behind the door, close. Cut out with a mask, not `clip-path` (under a clip-path,
          regions of the set's filtered layers are painted outside the circle). */}
      <AbsoluteFill style={{ maskImage: LENS_MASK, WebkitMaskImage: LENS_MASK, background: C.black, display: lens ? undefined : "none" }}>
        <Shot cam={IN_CAM} glow={0.5}>
          <StockRoom t={t + 150} uid="dmL" light={0} ember={1} creep={1} moon={0.35} door={false} board={false} thread={false} spot={{ x: 392, y: 1530, r: 210, o: 0.6 }} />
          <Smoulder t={t} p={0.75} at={TIP} />
        </Shot>
        {/* the ember's glow, drawn on top so that it still reads at grid size */}
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            background: `radial-gradient(circle at ${EMBER.x.toFixed(1)}px ${EMBER.y.toFixed(1)}px, rgba(255,244,220,0.95) 0px, rgba(255,179,58,0.78) 13px, rgba(255,106,26,0.4) 42px, rgba(226,54,26,0) 118px)`,
          }}
        />
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${LENS.x}px ${LENS.y - 30}px, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${LENS.r * 0.7}px, rgba(0,0,0,0.7) ${LENS.r + 30}px)` }} />
      </AbsoluteFill>
      {/* the lens's shadow on the door and the wall: a gradient with the lens's own disc cut out of it */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${LENS.x}px ${LENS.y + 18}px, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${LENS.r - 24}px, rgba(0,0,0,0.62) ${LENS.r - 23}px, rgba(0,0,0,0.62) ${LENS.r}px, rgba(0,0,0,0.28) ${LENS.r + 34}px, rgba(0,0,0,0) ${LENS.r + 92}px)`,
          clipPath: `path(evenodd, "M0 0H1080V1920H0Z M${LENS.x - LENS.r - 4} ${LENS.y} a${LENS.r + 4} ${LENS.r + 4} 0 1 0 ${2 * LENS.r + 8} 0 a${LENS.r + 4} ${LENS.r + 4} 0 1 0 ${-2 * LENS.r - 8} 0Z")`,
        }}
      />
      {/* the gold ring */}
      <div
        style={{
          position: "absolute",
          left: LENS.x - LENS.r,
          top: LENS.y - LENS.r,
          width: LENS.r * 2,
          height: LENS.r * 2,
          borderRadius: "50%",
          boxShadow: `0 0 0 8px ${C.gold}, inset 0 0 70px 10px rgba(0,0,0,0.5)`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* a line of light on the glass */}
        <path d={`M${LENS.x - LENS.r * 0.8} ${LENS.y - LENS.r * 0.37} A ${LENS.r * 0.89} ${LENS.r * 0.89} 0 0 1 ${LENS.x - LENS.r * 0.22} ${LENS.y - LENS.r * 0.86}`} stroke="#ffffff" strokeOpacity={0.2} strokeWidth={5.5} fill="none" strokeLinecap="round" />
      </svg>

      {/* the hook: the script's first line, in the lines of the reel's first frame */}
      <div style={{ position: "absolute", left: 120, top: 286, width: 840 }}>
        <div style={LEAD}>Jalne ki smell aayi,</div>
        <div style={LEAD}>aapne ignore ki…</div>
        <div style={LEAD}>par smell aayi</div>
        <div style={{ fontFamily: FONT.display, fontSize: 204, lineHeight: 1.0, letterSpacing: "0.01em", color: C.white, marginTop: 8, whiteSpace: "nowrap" }}>
          <span style={{ color: C.gold }}>KAHAN</span> SE,
        </div>
        <div style={{ ...LEAD, marginTop: 6 }}>kabhi socha?</div>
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
