import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, FONT } from "../fk/theme";
import { Grain, Vignette } from "../fk/ui";
import { Cam } from "../shop/fx";
import { Shot, Spot } from "../taala/kit";
import { Board, HOT } from "./Board";

/**
 * Cover for the Comodo real-demo reel (1080 x 1920 still). Everything that matters sits inside Instagram's
 * 3:4 grid crop (y 240-1680).
 *
 * The picture is the reel's first question in one frame: the row of breakers by torch light, one lever down,
 * and a gold lens on the plate above it that shows what the cover hides, the one terminal that is still
 * heating. Type follows the series' covers and is the script's first line, the same words as the reel's
 * first frame. Nothing burns here, and no product and no water is drawn at the board (as in the reel).
 *
 * The headline is two Anton lines and both are short, so the lens sits in the pocket to their right. That
 * is what lets it be as large as the loupes on the other covers: centred under five lines of type it could
 * be no more than 280 px across. The row of breakers stays whole and centred, and a small gold ring on the
 * plate, tied to the lens, marks the spot the lens is looking at.
 */
/** `lens: false` leaves the glass empty: render both and compare, to prove the mask paints nothing outside the ring. */
export type ComodoDemoThumbProps = { t?: number; lens?: boolean };

const Z = 2.0; // twelve ways across the safe width
const SLOT_TOP = 1042; // the top edge of the opening the breakers show through (Board.tsx)
const ROW_CX = 540; // the middle of that opening
const LENS = { x: 764, y: 1020, r: 188 };
const ROW_TOP = LENS.y + LENS.r + 16; // where the opening's top edge sits on the cover
// the board: the whole row of breakers centred, its top edge just clear of the ring
const OUT_CAM: Cam = { z: Z, cx: ROW_CX, cy: SLOT_TOP, ax: 540, ay: ROW_TOP };
// where the loose terminal is, behind the plate, as the cover frames the board
const MARK = { x: 540 + (HOT.x - ROW_CX) * Z, y: ROW_TOP + (HOT.y + 4 - SLOT_TOP) * Z, r: 22 };
const MARK_D = Math.hypot(LENS.x - MARK.x, LENS.y - MARK.y);
const MARK_U = { x: (LENS.x - MARK.x) / MARK_D, y: (LENS.y - MARK.y) / MARK_D }; // from the mark towards the lens
// through the lens: the loose terminal low in the glass, its browned wire rising through the middle.
// 2.4 times the outside view puts the neighbours' screw heads just outside the glass (two dark discs
// either side of a glowing one read as a face).
const MAG = 2.4;
const IN_AT = 990; // the height of the board at the lens's centre
const K = (Z * MAG) / 3.4; // sizes that were tuned at the first lens's scale
const IN_CAM: Cam = { z: Z * MAG, cx: HOT.x, cy: IN_AT, ax: LENS.x, ay: LENS.y };
// the terminal's screw, as the lens shows it
const SCREW = { x: LENS.x, y: LENS.y + (HOT.y + 4 - IN_AT) * Z * MAG };
const LENS_MASK = `radial-gradient(circle at ${LENS.x}px ${LENS.y}px, #000 0px, #000 ${LENS.r - 0.5}px, transparent ${LENS.r + 0.5}px)`;
const TORCH = { x: 560, y: ROW_TOP + 90 };

export const ComodoDemoThumbnail: React.FC<ComodoDemoThumbProps> = ({ t: t0 = 7, lens = true }) => {
  const t = t0 + useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={OUT_CAM} glow={0.2}>
        <Board t={t} lever={0} door={105} tell={1} />
      </Shot>
      {/* a hand torch on the breaker that tripped */}
      <Spot x={TORCH.x} y={TORCH.y} r={520} o={1} edge={0.97} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${TORCH.x}px ${TORCH.y}px, rgba(255,236,200,0.14) 0px, rgba(255,236,200,0.04) 190px, rgba(255,236,200,0) 330px)`,
          mixBlendMode: "screen",
        }}
      />
      {/* the type's field: solid black to below the words, so the plate comes up out of the dark under them */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #000 0px, #000 1030px, rgba(0,0,0,0) 1195px)" }} />
      {/* and the logo's */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 1500px, #000 1562px, #000 1920px)" }} />

      {/* The lens: the same board with its cover turned to glass. Cut out with a mask, not `clip-path`
          (under a clip-path, regions of the set's filtered layers are painted outside the circle). */}
      <AbsoluteFill style={{ maskImage: LENS_MASK, WebkitMaskImage: LENS_MASK, background: C.black, display: lens ? undefined : "none" }}>
        <Shot cam={IN_CAM} glow={0.5}>
          <Board t={t} id="dbL" lever={0} door={105} xray={1} heat={0.9} />
        </Shot>
        {/* the terminal's glow, drawn on top so that it still reads at grid size */}
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            background: `radial-gradient(circle at ${SCREW.x}px ${SCREW.y.toFixed(1)}px, rgba(255,244,220,0.95) 0px, rgba(255,179,58,0.8) ${(15 * K).toFixed(1)}px, rgba(255,106,26,0.42) ${(44 * K).toFixed(1)}px, rgba(226,54,26,0) ${(118 * K).toFixed(1)}px)`,
          }}
        />
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${LENS.x}px ${LENS.y - 34}px, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${LENS.r * 0.68}px, rgba(0,0,0,0.72) ${LENS.r + 30}px)` }} />
      </AbsoluteFill>
      {/* the lens's shadow on the plate: a gradient with the lens's own disc cut out of it */}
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
        {/* where the lens is looking: a ring on the plate over the terminal, tied to the lens */}
        <circle cx={MARK.x} cy={MARK.y} r={MARK.r} fill="none" stroke={C.gold} strokeWidth={4} />
        <line
          x1={MARK.x + MARK_U.x * (MARK.r + 2)}
          y1={MARK.y + MARK_U.y * (MARK.r + 2)}
          x2={LENS.x - MARK_U.x * (LENS.r + 6)}
          y2={LENS.y - MARK_U.y * (LENS.r + 6)}
          stroke={C.gold}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <path d={`M${LENS.x - LENS.r * 0.8} ${LENS.y - LENS.r * 0.37} A ${LENS.r * 0.89} ${LENS.r * 0.89} 0 0 1 ${LENS.x - LENS.r * 0.22} ${LENS.y - LENS.r * 0.86}`} stroke="#ffffff" strokeOpacity={0.2} strokeWidth={5.5} fill="none" strokeLinecap="round" />
      </svg>

      {/* the hook: the script's first line, as on the reel's first frame */}
      <div style={{ position: "absolute", left: 120, top: 286, width: 840 }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" }}>MCB trip hui,</div>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" }}>aapne reset ki… par</div>
        <div style={{ fontFamily: FONT.display, fontSize: 204, lineHeight: 1.0, letterSpacing: "0.01em", color: C.white, marginTop: 8, whiteSpace: "nowrap" }}>TRIP HUI</div>
        <div style={{ fontFamily: FONT.display, fontSize: 204, lineHeight: 1.0, letterSpacing: "0.01em", color: C.gold, whiteSpace: "nowrap" }}>KYUN,</div>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, marginTop: 6, whiteSpace: "nowrap" }}>kabhi socha?</div>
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
