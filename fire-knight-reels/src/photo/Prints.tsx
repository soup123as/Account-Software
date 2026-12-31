import React from "react";
import { AbsoluteFill } from "remotion";
import { Couple, Kind, Photo } from "./people";

/** The pictures inside the frames, printed to PNG for the 3D set (scripts/photo_prints.mjs). */
export const Print: React.FC<{ kind: Kind | "couple"; w: number; h: number; flash: number }> = ({ kind, w, h, flash }) => (
  <AbsoluteFill style={{ background: kind === "couple" ? "transparent" : "#fff" }}>
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      {kind === "couple" ? <Couple id="cp" flash={flash} tall={Math.max(0, (h - 740) / 1.24)} /> : <Photo kind={kind} x={0} y={0} w={w} h={h} id="pr" />}
    </svg>
  </AbsoluteFill>
);
