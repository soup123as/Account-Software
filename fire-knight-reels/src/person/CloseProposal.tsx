import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, E, FONT, prog } from "../fk/theme";
import { Display, Grain, Stack, Vignette } from "../fk/ui";

/** PROPOSAL, not in the reel until the client approves it: another closing for "One vision. One mission. A safer tomorrow." */
const abs: React.CSSProperties = { position: "absolute" };
export const CUT = { mission: 38, tomorrow: 78, len: 138 } as const;

/** One vision: the same photo, close on the eyes, half in shadow. */
const Eyes: React.FC<{ f: number }> = ({ f }) => {
  const w = 2150 + 130 * (f / CUT.mission);
  const box: React.CSSProperties = { ...abs, width: w, height: w, left: 540 - 0.42 * w, top: 1030 - 0.315 * w };
  return (
    <AbsoluteFill>
      <Img src={staticFile("person/room.webp")} style={{ ...box, filter: "blur(12px) brightness(0.8)" }} />
      <Img src={staticFile("person/person.webp")} style={{ ...box, filter: "brightness(1.04) contrast(1.06)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(98deg, rgba(0,0,0,0) 46%, rgba(0,0,0,0.34) 66%, rgba(0,0,0,0.78) 92%)" }} />
    </AbsoluteFill>
  );
};

const SET: [string, number, number, number, number][] = [
  // id, centre x, centre y, width, order of the light
  ["sentinel", 226, 900, 380, 1], ["protector", 838, 890, 360, 3], ["guardian", 540, 1040, 310, 2], ["ranger", 236, 1250, 400, 0], ["comodo", 838, 1236, 390, 4],
];
/** One mission: five outlines against one light. A safer tomorrow: the light rises like a morning and shows all five. */
const Five: React.FC<{ f: number }> = ({ f }) => {
  const up = prog(f, CUT.tomorrow - 4, CUT.tomorrow + 34, E.inOut);
  const on = prog(f, CUT.mission, CUT.mission + 16, E.out);
  const sunY = 1330 - 250 * up;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: up, background: "linear-gradient(180deg, #000 640px, #0d1a38 760px, #3a4470 900px, #b5694a 1080px, #f2a75c 1220px, #ffd79a 1330px, #2a1a10 1342px, #000 1560px)" }} />
      <AbsoluteFill style={{ opacity: on, background: `radial-gradient(ellipse ${620 + 240 * up}px ${300 + 260 * up}px at 540px ${sunY}px, rgba(255,${170 + 50 * up},${90 + 90 * up},${0.85}), rgba(226,112,36,0.42) 45%, rgba(0,0,0,0) 100%)`, mixBlendMode: "screen" }} />
      {SET.map(([id, x, y, w, k]) => {
        const lit = prog(f, CUT.tomorrow + k * 4, CUT.tomorrow + 18 + k * 4, E.out);
        const src = staticFile(`person/p-${id}.webp`);
        const z = 1 + 0.05 * ((f - CUT.mission) / 100);
        return (
          <div key={id} style={{ ...abs, left: x, top: y, translate: "-50% -50%", scale: `${z}`, width: w }}>
            {y > 1000 && <Img src={src} style={{ ...abs, left: 0, top: "98%", width: w, transform: "scaleY(-1)", opacity: 0.34, filter: `brightness(${(0.05 + 0.7 * lit).toFixed(3)}) blur(5px)`, maskImage: "linear-gradient(0deg, #000 0%, rgba(0,0,0,0) 34%)" }} />}
            <Img src={src} style={{ width: w, display: "block", position: "relative", filter: `brightness(${(0.05 + (id === "protector" ? 1.45 : 1.0) * lit).toFixed(3)}) drop-shadow(0 0 2px rgba(255,190,120,${0.95 - 0.8 * lit})) drop-shadow(0 0 16px rgba(255,140,60,${0.55 - 0.47 * lit}))` }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const CloseProposal: React.FC = () => {
  const f = useCurrentFrame();
  const { mission: m, tomorrow: t, len } = CUT;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {f < m ? <Eyes f={f} /> : <Five f={f} />}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #000 600px, rgba(0,0,0,0) ${f < m ? 710 : 740}px, rgba(0,0,0,0) 1400px, #000 1600px)` }} />
      <Stack top={380}>
        {f < m && <Display words={["ONE", { w: "VISION.", c: C.gold }]} at={2} out={m - 5} />}
        {f >= m && f < t && <Display words={["ONE", { w: "MISSION.", c: C.gold }]} at={m + 2} out={t - 5} />}
        {f >= t && <Display words={["A", "SAFER", { w: "TOMORROW.", c: C.gold }]} at={t + 2} out={len - 8} />}
      </Stack>
      <Vignette strength={0.4} />
      <Grain opacity={0.04} />
      <AbsoluteFill style={{ background: "#000", opacity: prog(f, len - 7, len - 1) }} />
    </AbsoluteFill>
  );
};

/** The sheet sent for approval: five frames of the proposal, rendered first to public/person/board/. */
const PANELS = [
  ["0:00", "“One vision.”", "Close on Bill’s face, one side in soft shadow. The camera moves in slowly."],
  ["0:01", "“One mission.”", "Cut to dark. One light comes on behind five outlines."],
  ["0:03", "The light rises", "It climbs like a sunrise. The products light up one after another."],
  ["0:04", "“A safer tomorrow.”", "Full morning light. All five products are clear together."],
  ["0:05", "Logo", "Fades to the same logo ending as now."],
];
export const CloseBoard: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b0c0e", padding: "64px 70px", fontFamily: FONT.sans, color: C.fa }}>
    <div style={{ fontFamily: FONT.display, fontSize: 64, lineHeight: 1.1 }}>NEW CLOSING SCENE</div>
    <div style={{ fontSize: 30, marginTop: 8, color: "#b9bec6" }}>“One vision. One mission. A safer tomorrow.” Storyboard for approval, about 5 seconds.</div>
    <div style={{ display: "flex", gap: 30, marginTop: 40 }}>
      {PANELS.map(([t, h, d], i) => (
        <div key={h} style={{ width: 424 }}>
          <div style={{ width: 424, height: 640, borderRadius: 18, overflow: "hidden", border: "2px solid rgba(255,255,255,0.14)", boxSizing: "border-box", position: "relative" }}>
            <Img src={staticFile(`person/board/${i + 1}.jpg`)} style={{ width: 424, position: "absolute", top: -72 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22, fontSize: 26, color: C.gold, fontWeight: 600 }}><span>{i + 1}</span><span>{t}</span></div>
          <div style={{ fontSize: 34, fontWeight: 700, marginTop: 6 }}>{h}</div>
          <div style={{ fontSize: 27, lineHeight: 1.35, marginTop: 8, color: "#c9cdd3" }}>{d}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
