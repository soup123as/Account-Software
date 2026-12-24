import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, FONT } from "../fk/theme";

/**
 * Christmas 2026, static feed post (1080 x 1350, 4:5).
 *
 * One picture, one line. From far away the picture is a flame; close up it is a Christmas tree made only of fairy
 * lights. The line says the same thing: may only the lights burn this Christmas. A greeting: no product, no claims.
 *
 * The picture comes from scripts/post_christmas_tree.py (Blender) + scripts/post_christmas_grade.py.
 * `guides` draws the margins, Instagram's 3:4 profile-grid crop and the type boxes. `picture: null` leaves only the
 * words and the logo on a transparent ground; scripts/post_christmas.sh lays them over the 16-bit picture.
 */
export const POST_W = 1080;
export const POST_H = 1350;
const M = 84;

export type ChristmasPostProps = { guides?: boolean; picture?: string | null };

export const ChristmasPost: React.FC<ChristmasPostProps> = ({ guides = false, picture = "posts/christmas-tree.jpg" }) => {
  const box: React.CSSProperties = guides ? { outline: "1px solid #35d0ff" } : {};
  const lead: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 600, fontSize: 50, lineHeight: 1.16, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" };
  const hit: React.CSSProperties = { fontFamily: FONT.display, fontSize: 168, lineHeight: 1.0, letterSpacing: "0.01em", color: C.white, whiteSpace: "nowrap" };
  return (
    <AbsoluteFill style={{ background: picture ? C.black : undefined }}>
      {picture ? <Img src={staticFile(picture)} style={{ position: "absolute", inset: 0, width: POST_W, height: POST_H }} /> : null}
      <div style={{ position: "absolute", left: M, top: 74, ...box }}>
        <div style={lead}>Iss Christmas, jalein toh</div>
        <div style={{ ...hit, marginTop: 10, marginLeft: -4 }}>SIRF</div>
        <div style={{ ...hit, marginLeft: -4, color: C.gold }}>LIGHTS.</div>
      </div>
      <div style={{ position: "absolute", left: M, right: M, bottom: 72, height: 66, display: "flex", alignItems: "center", justifyContent: "space-between", ...box }}>
        <div style={{ ...lead, fontSize: 46, lineHeight: 1 }}>Merry Christmas</div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Img src={staticFile("brand/emblem.png")} style={{ height: 66 }} />
          <Img src={staticFile("brand/wordmark-light.png")} style={{ height: 26 }} />
        </div>
      </div>
      {guides ? (
        <>
          <div style={{ position: "absolute", inset: M, border: "1px dashed rgba(255,255,255,.5)" }} />
          <div style={{ position: "absolute", left: (POST_W - POST_H * 0.75) / 2, width: POST_H * 0.75, top: 0, bottom: 0, border: "1px solid rgba(255,90,90,.8)" }} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
