import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, FONT } from "../fk/theme";
import { Grain, Vignette } from "../fk/ui";
import { Shot } from "../ghar/kit";
import { Embers, Fire, Glow, World } from "../photo/Plates";
import { Factory, GEN, HOT } from "./Factory";

/**
 * Cover for the Ranger New Year reel (1080 x 1920 still). Everything that matters sits inside Instagram's
 * 3:4 grid crop (y 240-1680). The script's first line over its cause and its result in one picture: the
 * output board at 0000 on 1 January, and the generator on fire under it.
 */
const CAM = { z: 1.12, cx: 520, cy: 1130, ay: 1235 };
export type RangerThumbProps = { t?: number };

export const RangerThumbnail: React.FC<RangerThumbProps> = ({ t: t0 = 47 }) => {
  const t = t0 + useCurrentFrame();
  const lead: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 600, fontSize: 62, lineHeight: 1.12, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" };
  const big: React.CSSProperties = { fontFamily: FONT.display, fontSize: 204, lineHeight: 0.98, letterSpacing: "0.01em", whiteSpace: "nowrap" };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={CAM} glow={0.42}>
        <Factory t={t} lights={0.42} run={0} gen={0} jan={1} count={0} heat={1} fire={0.35} smoke={0.35} boardFront uid="rt" />
      </Shot>
      {/* the set is flat-lit: some shadow behind the flames, or they go pale on the green cover */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 300px 330px at 200px 1400px, rgba(18,5,0,0.78) 0%, rgba(18,5,0,0.6) 45%, rgba(18,5,0,0) 100%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "screen" }}>
      <World cam={CAM}>
        <Glow x={GEN.x} y={GEN.y - 60} r={420} o={0.7} />
        <Fire t={t} x={GEN.x - 10} y={GEN.y - 40} h={330} w={300} k={1} />
        <Fire t={t} x={HOT.x + 20} y={GEN.y + 92} h={250} w={230} k={2} />
        <Fire t={t} x={HOT.x - 70} y={GEN.y + 92} h={170} w={150} k={3} />
        <Embers t={t} x={GEN.x + 20} y={GEN.y - 80} w={260} h={360} n={26} />
      </World>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #000 0px, #000 860px, rgba(0,0,0,0) 965px)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, #000 0px, #000 330px, rgba(0,0,0,0) 460px)" }} />
      <div style={{ position: "absolute", left: 120, top: 268, width: 840 }}>
        <div style={lead}>New Year ki subah</div>
        <div style={lead}>aapke business ka</div>
        <div style={{ ...big, color: C.fa, marginTop: 6 }}>REVENUE</div>
        <div style={{ ...big, color: C.gold }}>ZERO</div>
        <div style={{ ...lead, position: "absolute", left: 420, top: 480 }}>ho jaaye…</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1580, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Img src={staticFile("brand/emblem.png")} style={{ height: 84 }} />
        <Img src={staticFile("brand/wordmark-light.png")} style={{ height: 34 }} />
      </div>
      <Vignette strength={0.45} />
      <Grain opacity={0.04} />
    </AbsoluteFill>
  );
};
