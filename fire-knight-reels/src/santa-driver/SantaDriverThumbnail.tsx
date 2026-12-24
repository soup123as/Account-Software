import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, FONT } from "../fk/theme";
import { Grain, Vignette } from "../fk/ui";
import { Street } from "./Street";
import { Shot } from "./kit";

/**
 * Cover for the Christmas reel (1080 x 1920 still). Everything that matters sits inside Instagram's 3:4
 * grid crop (y 240-1680).
 *
 * The reel's idea in one frame: an ordinary taxi on a Christmas street, and in the wet road under it Santa's
 * sleigh. The words are the script's first line. The camera sits lower than in the reel, so the whole
 * reflection shows above the logo.
 */
export type SantaThumbProps = { t?: number };

export const SantaDriverThumbnail: React.FC<SantaThumbProps> = ({ t: t0 = 34 }) => {
  const t = t0 + useCurrentFrame();
  const lead: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 600, fontSize: 64, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={{ z: 1.02, cx: 540, cy: 1300, ay: 1226 }}>
        <Street t={t} taxi={{ sign: 0.9, lights: 0.55 }} sleigh={1} ripple={0.7} van={false} />
      </Shot>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #000 0px, #000 690px, rgba(0,0,0,0) 800px)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, #000 0px, #000 330px, rgba(0,0,0,0) 440px)" }} />
      <div style={{ position: "absolute", left: 120, top: 292, width: 840 }}>
        <div style={lead}>Har</div>
        <div style={{ fontFamily: FONT.display, fontSize: 250, lineHeight: 1.0, letterSpacing: "0.01em", color: C.gold, marginTop: 2, whiteSpace: "nowrap" }}>SANTA</div>
        <div style={{ ...lead, marginTop: 6 }}>laal kapdon mein nahi aata.</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1580, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Img src={staticFile("brand/emblem.png")} style={{ height: 84 }} />
        <Img src={staticFile("brand/wordmark-light.png")} style={{ height: 34 }} />
      </div>
      <Vignette strength={0.55} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};
