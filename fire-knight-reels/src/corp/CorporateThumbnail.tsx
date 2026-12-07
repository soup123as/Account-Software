import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, FONT } from "../fk/theme";
import { Grain, Vignette } from "../fk/ui";
import { Cam, CamView, toScreen } from "../shop/fx";
import { ElecRoom, LUG } from "./Cabinet";
import { GLOW, Tower } from "./Tower";

/**
 * Cover for the Corporate Owners reel (1080 x 1920 still). Everything that matters sits inside
 * Instagram's 3:4 grid crop (y 240-1680).
 *
 * The picture is the reel's open loop: the office tower at first light, the floors coming on, and one
 * warm glow low on its side that nobody has explained - ringed in gold and shown again, close, in a gold
 * loupe: the loose connection inside the electrical cabinet, glowing. No flame and no smoke, as in the
 * script ("raat se heat le raha hai"). Type follows the series' covers: lead lines, then one giant Anton
 * line with a gold word. The words are the script's own ("Corporate owners…", "Bas ek problem hai… jo
 * abhi kisi ko pata nahi.").
 */
export type CorpThumbProps = { t?: number };

// the tower stands left of centre with the street just above the logo row; the loupe has the right
const STREET: Cam = { z: 0.84, cx: 540, cy: 1650, ax: 372, ay: 1536 };
const RING = { ...toScreen(STREET, GLOW.x, GLOW.y), r: 50 };
const LOUPE = { x: 798, y: 1160, r: 210 };
// the three incomer lugs, their cables above and the breaker's rating below; the loose one in the middle
const CLOSE: Cam = { z: 3.9, cx: LUG.x, cy: LUG.y, ax: LOUPE.x, ay: LOUPE.y };
const HEAT = 0.86;

// The reel's close-up of the connection is shot at z 7. The loupe shows the same thing smaller, so its
// bloom is the close-up's in the set's own pixels: the wide-shot bloom (a fixed 23 px on screen) turned
// the glass into a beige haze.
const MACRO_BLOOM = (18 / (7 / 1.3)).toFixed(2);
const BLOOM = "contrast(2.6) brightness(0.62) saturate(1.35)";

export const CorporateThumbnail: React.FC<CorpThumbProps> = ({ t: t0 = 67 }) => {
  const t = t0 + useCurrentFrame();
  // the short gold link between the ring on the tower and the loupe
  const dx = LOUPE.x - RING.x;
  const dy = LOUPE.y - RING.y;
  const d = Math.hypot(dx, dy);
  const ux = dx / d;
  const uy = dy / d;
  const tower = <Tower t={t} day={0.4} lit={0.42} hot={1} />;
  const room = <ElecRoom t={t + 200} id="th" door={0} heat={HEAT} char={0.26} />;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={STREET}>{tower}</CamView>
      <CamView cam={STREET} style={{ filter: `${BLOOM} blur(18px)`, mixBlendMode: "screen", opacity: 0.42 }}>
        {tower}
      </CamView>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.95) 0px, rgba(0,0,0,0.9) 730px, rgba(0,0,0,0) 880px)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.94) 0px, rgba(0,0,0,0.6) 300px, rgba(0,0,0,0) 440px)" }} />

      {/* the ring on the one warm room, and the link to what is inside it */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={RING.x} cy={RING.y} r={RING.r} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={10} />
        <circle cx={RING.x} cy={RING.y} r={RING.r} fill="none" stroke={C.gold} strokeWidth={5} />
        <line x1={RING.x + ux * RING.r} y1={RING.y + uy * RING.r} x2={LOUPE.x - ux * LOUPE.r} y2={LOUPE.y - uy * LOUPE.r} stroke={C.gold} strokeWidth={5} strokeLinecap="round" />
      </svg>

      {/* the loupe: inside the cabinet, the connection that has been warming since last night */}
      <AbsoluteFill style={{ clipPath: `circle(${LOUPE.r}px at ${LOUPE.x}px ${LOUPE.y}px)`, background: C.black }}>
        {/* the set is lit for the whole room: at this size it needs its darks and its colour back */}
        <CamView cam={CLOSE} style={{ filter: "brightness(0.8) contrast(1.5) saturate(1.5)" }}>
          {room}
        </CamView>
        <CamView cam={CLOSE} style={{ filter: `${BLOOM} blur(${MACRO_BLOOM}px)`, mixBlendMode: "screen", opacity: 0.42 }}>
          {room}
        </CamView>
        {/* the hot bolt, drawn on top so that it still reads at grid size */}
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            opacity: 0.7,
            background: `radial-gradient(circle at ${LOUPE.x}px ${LOUPE.y + 2}px, rgba(255,244,220,0.95) 0px, rgba(255,205,96,0.8) 22px, rgba(255,150,40,0.5) 58px, rgba(240,90,24,0.22) 110px, rgba(226,54,26,0) 170px)`,
          }}
        />
        {/* lit at one point, like the reel's close-up: everything round the connection falls off to dark */}
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${LOUPE.x}px ${LOUPE.y}px, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${LOUPE.r * 0.45}px, rgba(0,0,0,0.75) ${LOUPE.r}px)` }} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: LOUPE.x - LOUPE.r,
          top: LOUPE.y - LOUPE.r,
          width: LOUPE.r * 2,
          height: LOUPE.r * 2,
          borderRadius: "50%",
          boxShadow: `0 0 0 7px ${C.gold}, 0 30px 90px 16px rgba(0,0,0,0.85), inset 0 0 70px 10px rgba(0,0,0,0.55)`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* a line of light on the glass */}
        <path d={`M${LOUPE.x - 169} ${LOUPE.y - 78} A 187 187 0 0 1 ${LOUPE.x - 47} ${LOUPE.y - 181}`} stroke="#ffffff" strokeOpacity={0.2} strokeWidth={5} fill="none" strokeLinecap="round" />
      </svg>

      {/* the hook, in the script's words */}
      <div style={{ position: "absolute", left: 120, top: 320, width: 840 }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" }}>
          Corporate owners,
          <br />
          bas ek problem hai…
          <br />
          jo abhi kisi ko
        </div>
        <div style={{ fontFamily: FONT.display, fontSize: 190, lineHeight: 1.0, letterSpacing: "0.01em", color: C.white, marginTop: 8, whiteSpace: "nowrap" }}>
          PATA <span style={{ color: C.gold }}>NAHI.</span>
        </div>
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
