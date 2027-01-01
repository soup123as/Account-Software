import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, E, FONT, ip, prog } from "../fk/theme";
import { Display, Grain, Label, SafeGuide, Stack, TypeOn, Vignette } from "../fk/ui";
import { Fume, Glow } from "../photo/Plates";

/**
 * "Meet the person behind The Fire Knight": a 9:16 introduction built on one headshot. The client's own
 * script, word for word. The photo is used as it is; it is only split into layers (person.webp, room.webp,
 * rim.webp) so that light and focus can move. Name and designation are props (no
 * designation: the line shows the company alone). No drawn sets and no flames: the client asked for nothing cartoonish.
 */
export type PersonIntroProps = { name: string; designation: string; showSafe: boolean; audio: string | null };
export const personIntroDefaults: PersonIntroProps = { name: "Bill Kavvadas", designation: "", showSafe: false, audio: "audio/person-mix.wav" };

/** Scene lengths in frames; scripts/sound_person.py reads this line. */
export const PI = { force: 96, person: 96, reveal: 150, vision: 222, journey: 186, close: 126, end: 84 } as const;
export const PI_TOTAL = Object.values(PI).reduce((a, b) => a + b, 0);

const TOP = 620;
const abs: React.CSSProperties = { position: "absolute" };
const Black: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: C.black }}>{children}</AbsoluteFill>;
/** The dark the words stand on, and the fade under the picture. */
const Shade: React.FC<{ to?: number; low?: number }> = ({ to = 700, low = 1560 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, #000 0px, #000 ${to - 130}px, rgba(0,0,0,0.55) ${to - 50}px, rgba(0,0,0,0) ${to + 60}px, rgba(0,0,0,0) ${low - 260}px, #000 ${low + 100}px)` }} />
);
const fadeIn = (f: number, n = 8) => <AbsoluteFill style={{ background: "#000", opacity: 1 - prog(f, 0, n) }} />;
const fadeOut = (f: number, len: number, n = 7) => <AbsoluteFill style={{ background: "#000", opacity: prog(f, len - n, len - 1) }} />;

/** The headshot in depth. z zooms about the face; `lit` 0 is a silhouette; `rim` is the edge light. */
const Portrait: React.FC<{ z?: number; x?: number; y?: number; roomZ?: number; roomBlur?: number; blur?: number; lit?: number; room?: number; rim?: number; wipe?: number }> = ({ z = 1, x = 0, y = 0, roomZ = 1, roomBlur = 0, blur = 0, lit = 1, room = 1, rim = 0, wipe = 1 }) => {
  const box: React.CSSProperties = { ...abs, left: 0, top: TOP, width: 1080, height: 1080 };
  const person: React.CSSProperties = { ...box, transformOrigin: "42% 30%", transform: `translate(${x}px, ${y}px) scale(${z})` };
  const mask = wipe < 1 ? `linear-gradient(105deg, #000 ${wipe * 150 - 50}%, rgba(0,0,0,0) ${wipe * 150 - 5}%)` : undefined;
  return (
    <>
      <div style={{ ...abs, inset: 0, maskImage: mask }}>
        <Img src={staticFile("person/room.webp")} style={{ ...box, transformOrigin: "82% 24%", transform: `translate(${x * 0.3}px, ${y}px) scale(${roomZ})`, opacity: room, maskImage: "linear-gradient(180deg, rgba(0,0,0,0) 0%, #000 17%)", filter: `blur(${roomBlur}px) brightness(1.16) saturate(1.12)` }} />
      </div>
      {blur <= 0.1 && <Img src={staticFile("person/person.webp")} style={{ ...person, filter: "brightness(0)" }} />}
      {lit > 0 && <Img src={staticFile("person/person.webp")} style={{ ...person, opacity: lit, maskImage: mask, filter: blur > 0.1 ? `blur(${blur}px)` : undefined }} />}
      {rim > 0 && <Img src={staticFile("person/rim.webp")} style={{ ...person, opacity: rim, mixBlendMode: "screen" }} />}
    </>
  );
};

/* 1 - "Every mission has a driving force." Five close-ups of the company's five products
   in low light, cut fast and always moving (a logo here read as an end card); frame 0 is the poster. */
const SIZE = { ranger: [1371, 646], comodo: [1357, 696], sentinel: [1778, 1018], protector: [1719, 890], guardian: [414, 793] } as const;
type Product = keyof typeof SIZE;
/** [product, first frame, width on screen, the point looked at (0..1), where it sits, drift in px, brightness] */
const SHOTS: [Product, number, number, [number, number], [number, number], [number, number], number][] = [
  ["ranger", 0, 1900, [0.6, 0.36], [560, 1080], [-90, 14], 1.02],
  ["comodo", 24, 1950, [0.76, 0.36], [560, 1080], [100, 0], 1.16],
  ["sentinel", 43, 2350, [0.78, 0.33], [560, 1080], [-70, -60], 1.08],
  ["protector", 61, 1750, [0.36, 0.42], [540, 1080], [110, 50], 1.75],
  ["guardian", 78, 740, [0.5, 0.36], [540, 1090], [0, 70], 1.0],
];
const Macro: React.FC<{ shot: (typeof SHOTS)[number]; f: number; n: number }> = ({ shot, f, n }) => {
  const [id, , w, [u, v], [x, y], [dx, dy], k] = shot;
  const h = (w * SIZE[id][1]) / SIZE[id][0];
  const src = staticFile(`person/p-${id}.webp`);
  const q = f / n;
  const g = ip(q, [0, 0.9], [5, 105]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 720px 560px at ${x + dx * (0.5 - q)}px ${y}px, rgba(214,112,38,0.72), rgba(120,52,12,0.34) 55%, rgba(0,0,0,0) 100%)` }} />
      <div style={{ ...abs, left: x - u * w, top: y - v * h, width: w, height: h, transformOrigin: `${u * 100}% ${v * 100}%`, transform: `translate(${dx * (0.5 - q)}px, ${dy * (0.5 - q)}px) scale(${1 + 0.07 * q + 0.1 * (1 - prog(f, 0, 7, E.out)) * (f0(shot) ? 0 : 1)})`, filter: `brightness(${(k * (0.9 + 0.14 * q)).toFixed(3)}) contrast(1.06)` }}>
        <Img src={src} style={{ width: "100%", height: "100%" }} />
        <div style={{ ...abs, inset: 0, background: `linear-gradient(108deg, rgba(255,255,255,0) ${g - 9}%, rgba(255,226,186,0.55) ${g}%, rgba(255,255,255,0) ${g + 9}%)`, WebkitMaskImage: `url(${src})`, WebkitMaskSize: "100% 100%", mixBlendMode: "screen" }} />
      </div>
    </AbsoluteFill>
  );
};
const f0 = (s: (typeof SHOTS)[number]) => s[1] === 0;
/* The shield is kept for the sign-off. */
const Shield: React.FC<{ h: number; y: number; sheen: number; k?: number }> = ({ h, y, sheen, k = 1 }) => {
  const src = staticFile("brand/emblem.png");
  const w = (h * 762) / 909;
  return (
    <div style={{ ...abs, left: 540 - w / 2, top: y - h / 2, width: w, height: h, filter: `brightness(${k.toFixed(3)})` }}>
      <Img src={src} style={{ width: "100%", height: "100%" }} />
      <div style={{ ...abs, inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen - 16}%, rgba(255,238,210,0.8) ${sheen}%, rgba(255,255,255,0) ${sheen + 16}%)`, WebkitMaskImage: `url(${src})`, WebkitMaskSize: "100% 100%", mixBlendMode: "screen" }} />
    </div>
  );
};
const Force: React.FC = () => {
  const f = useCurrentFrame();
  const len = PI.force;
  return (
    <Black>
      {SHOTS.map((shot, i) => {
        const end = i + 1 < SHOTS.length ? SHOTS[i + 1][1] : len;
        return f >= shot[1] && f < end ? <Macro key={shot[0]} shot={shot} f={f - shot[1]} n={end - shot[1]} /> : null;
      })}
      <Shade to={680} low={1560} />
      <Stack top={350}>
        <TypeOn words={["Every", "mission", "has", "a"]} at={-90} out={len - 8} color={C.fa} />
        <Display words={["DRIVING", { w: "FORCE.", c: C.gold }]} at={-50} out={len - 8} />
      </Stack>
      {fadeOut(f, len)}
    </Black>
  );
};

/* 2 - "Every vision has a person behind it." Only an outline, edge-lit, coming closer. */
const Person: React.FC = () => {
  const f = useCurrentFrame();
  const len = PI.person;
  return (
    <Black>
      <Glow x={480} y={1050} r={700} o={0.3 + 0.28 * prog(f, 0, 60)} c="255,138,48" />
      <Fume t={f} x={260} y={1640} h={900} o={0.34} k={1} blur={3} />
      <Fume t={f} x={820} y={1640} h={860} o={0.3} k={2} blur={3} />
      <Portrait z={ip(f, [0, len], [0.95, 1.03])} lit={0} room={0} rim={ip(f, [6, 40], [0, 1])} />
      <Shade to={650} low={1560} />
      <Stack top={350}>
        <TypeOn words={["Every", "vision", "has"]} at={6} out={len - 8} color={C.fa} />
        <Display words={["A", { w: "PERSON", c: C.gold }]} at={24} out={len - 8} />
        <TypeOn words={["behind", "it."]} at={38} out={len - 8} color={C.fa} />
      </Stack>
      {fadeIn(f)}
    </Black>
  );
};

/* 3 - The reveal. The light crosses the picture from the left; then the name. */
const Reveal: React.FC<{ name: string; designation: string }> = ({ name, designation }) => {
  const f = useCurrentFrame();
  const len = PI.reveal;
  const wipe = prog(f, 4, 30, E.inOut);
  const line = prog(f, 62, 76, E.out);
  return (
    <Black>
      <Portrait z={ip(f, [0, len], [1.03, 1.09])} roomZ={ip(f, [0, len], [1, 1.03])} wipe={wipe} rim={1 - prog(f, 16, 40)} />
      {wipe > 0 && wipe < 1 && <AbsoluteFill style={{ background: `linear-gradient(105deg, rgba(255,190,110,0) ${wipe * 130 - 28}%, rgba(255,205,140,0.5) ${wipe * 130 - 14}%, rgba(255,190,110,0) ${wipe * 130}%)`, mixBlendMode: "screen" }} />}
      <Shade to={670} low={1600} />
      <Stack top={322}>
        <TypeOn words={["Meet"]} at={26} out={len - 8} color={C.fa} />
        <Display words={name.split(" ").map((w, i, a) => ({ w, c: i === a.length - 1 && a.length > 1 ? C.gold : C.fa }))} at={36} out={len - 8} size={150} maxWidth={820} />
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 16, fontFamily: FONT.sans, fontWeight: 600, fontSize: 40, letterSpacing: "-0.01em", color: C.fa, whiteSpace: "nowrap", opacity: line * (1 - prog(f, len - 8, len - 1)), translate: `0 ${(1 - line) * 16}px` }}>
          {designation && <span>{designation}</span>}
          <span style={{ width: 3, height: 36, background: C.gold, scale: `1 ${line}` }} />
          <span>The Fire Knight</span>
        </div>
      </Stack>
      {fadeOut(f, len, 6)}
    </Black>
  );
};

/* 4 - "The person behind a vision built around making fire protection smarter, more accessible and more
   reliable." All five of the company's products, each with its name. */
const TILES: { id: Product; name: string; at: number; x: number; y: number; w: number; h: number; pw: number }[] = [
  { id: "guardian", name: "GUARDIAN", at: 34, x: 130, y: 724, w: 262, h: 732, pw: 226 },
  { id: "ranger", name: "RANGER", at: 44, x: 408, y: 724, w: 542, h: 171, pw: 276 },
  { id: "sentinel", name: "SENTINEL", at: 54, x: 408, y: 911, w: 542, h: 171, pw: 262 },
  { id: "comodo", name: "COMODO", at: 64, x: 408, y: 1098, w: 542, h: 171, pw: 272 },
  { id: "protector", name: "PROTECTOR", at: 74, x: 408, y: 1285, w: 542, h: 171, pw: 272 },
];
const Tile: React.FC<(typeof TILES)[number] & { f: number }> = ({ id, name, at, x, y, w, h, pw, f }) => {
  const p = prog(f, at, at + 14, E.out);
  const tall = h > w;
  const g = ip(f, [at + 4, at + 34], [-40, 140], E.inOut);
  if (p <= 0) return null;
  const label: React.CSSProperties = { fontFamily: FONT.display, fontSize: 46, lineHeight: 1, letterSpacing: "0.015em", color: C.fa, whiteSpace: "nowrap" };
  const stage: React.CSSProperties = { ...abs, left: 0, top: 0, width: tall ? w : 318, height: tall ? h - 92 : h, overflow: "hidden", background: "radial-gradient(circle at 50% 42%, #ffffff, #c9ced4)", display: "flex", alignItems: "center", justifyContent: "center" };
  return (
    <div style={{ ...abs, left: x, top: y, width: w, height: h, borderRadius: 24, overflow: "hidden", background: "linear-gradient(100deg, #1d2127, #101317)", border: "2px solid rgba(255,255,255,0.1)", boxSizing: "border-box", opacity: p, translate: tall ? `0 ${(1 - p) * 110}px` : `${(1 - p) * 120}px 0`, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined }}>
      <div style={stage}>
        <Img src={staticFile(`person/p-${id}.webp`)} style={{ width: pw, scale: `${1.1 - 0.1 * prog(f, at, at + 60, E.out)}` }} />
      </div>
      <div style={tall ? { ...abs, left: 0, right: 0, bottom: 0, height: 88, display: "flex", alignItems: "center", justifyContent: "center" } : { ...abs, left: 318, right: 0, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={label}>{name}</span>
      </div>
      <div style={{ ...abs, inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${g - 12}%, rgba(255,255,255,0.22) ${g}%, rgba(255,255,255,0) ${g + 12}%)` }} />
    </div>
  );
};
const Vision: React.FC = () => {
  const f = useCurrentFrame();
  const len = PI.vision;
  return (
    <Black>
      <AbsoluteFill style={{ filter: "blur(16px) brightness(0.42)" }}>
        <Portrait z={ip(f, [0, len], [1.12, 1.2])} roomZ={1.05} />
      </AbsoluteFill>
      <Glow x={900} y={1100} r={700} o={0.26} c="255,140,60" />
      <Shade to={690} low={1640} />
      <Stack top={350}>
        <TypeOn words={["The", "person", "behind", "a", "vision"]} at={4} out={100} color={C.fa} />
        <TypeOn words={["built", "around", "making"]} at={28} out={100} color={C.fa} />
        <Display words={["FIRE", "PROTECTION"]} at={46} out={100} />
      </Stack>
      <Stack top={326}>
        <Display words={[{ w: "SMARTER,", c: C.gold }]} at={108} out={len - 8} size={104} />
        <div style={{ height: 14 }} />
        <Display words={["MORE", { w: "ACCESSIBLE", c: C.gold }]} at={124} out={len - 8} size={104} />
        <div style={{ height: 14 }} />
        <Display words={["AND", "MORE", { w: "RELIABLE.", c: C.gold }]} at={142} out={len - 8} size={104} />
      </Stack>
      <AbsoluteFill style={{ opacity: 1 - prog(f, len - 9, len - 2) }}>
        {TILES.map((t) => <Tile key={t.id} {...t} f={f} />)}
      </AbsoluteFill>
      {fadeIn(f)}
    </Black>
  );
};

/* 5 - "Driven by innovation and a commitment to fire safety, he plays an integral role in shaping The Fire
   Knight's journey." Focus starts on the name on the wall and comes forward to the person. */
const Journey: React.FC = () => {
  const f = useCurrentFrame();
  const len = PI.journey;
  const rack = prog(f, 40, 66, E.inOut);
  const back = prog(f, 138, 160, E.inOut);
  const mv = prog(f, 0, 78, E.inOut);
  return (
    <Black>
      <Portrait z={1.3 - 0.1 * mv + 0.04 * prog(f, 78, len)} x={-270 + 262 * mv} y={74} roomZ={1.5 - 0.4 * mv} roomBlur={4.5 * rack * (1 - back)} blur={9 * (1 - rack)} />
      <Shade to={690} low={1620} />
      <Stack top={350}>
        <TypeOn words={["Driven", "by"]} at={6} out={88} color={C.fa} />
        <Display words={[{ w: "INNOVATION", c: C.gold }]} at={18} out={88} />
        <TypeOn words={["and", "a", "commitment", "to"]} at={36} out={88} color={C.fa} />
        <TypeOn words={["fire", "safety,"]} at={56} out={88} color={C.fa} />
      </Stack>
      <Stack top={350}>
        <TypeOn words={["he", "plays", "an", "integral", "role"]} at={97} out={len - 8} color={C.fa} />
        <TypeOn words={["in", "shaping", "The", "Fire", "Knight’s"]} at={122} out={len - 8} color={C.fa} />
        <Display words={[{ w: "JOURNEY.", c: C.gold }]} at={146} out={len - 8} />
      </Stack>
      {fadeIn(f)}
      {fadeOut(f, len)}
    </Black>
  );
};

/* 6 - "One vision. One mission. A safer tomorrow." The portrait again; at the end its light goes back to the edge. */
const Close: React.FC = () => {
  const f = useCurrentFrame();
  const len = PI.close;
  const out = prog(f, len - 24, len - 6, E.inOut);
  return (
    <Black>
      <Portrait z={ip(f, [0, len], [1.16, 1.05])} y={56} roomZ={ip(f, [0, len], [1.1, 1.03])} lit={1 - out} room={1 - out} rim={out} />
      <Shade to={690} low={1620} />
      <Stack top={350}>
        <TypeOn words={["One", "vision."]} at={5} out={len - 12} color={C.fa} />
        <TypeOn words={["One", "mission."]} at={24} out={len - 12} color={C.fa} />
        <Display words={["A", "SAFER", { w: "TOMORROW.", c: C.gold }]} at={44} stagger={5} out={len - 12} />
      </Stack>
      {fadeIn(f)}
      {fadeOut(f, len, 5)}
    </Black>
  );
};

/* 7 - The sign-off: the shield, the name, the address. */
const End: React.FC = () => {
  const f = useCurrentFrame();
  const p = prog(f, 0, 14, E.out);
  const n = prog(f, 12, 26, E.out);
  const l = prog(f, 28, 40, E.out);
  return (
    <Black>
      <Glow x={540} y={840} r={620} o={0.3 * p} c="255,150,70" />
      <div style={{ ...abs, inset: 0, opacity: p, transformOrigin: "540px 840px", scale: `${0.94 + 0.06 * p + 0.03 * prog(f, 0, PI.end)}` }}>
        <Shield h={470} y={840} sheen={ip(f, [12, 50], [-30, 130], E.inOut)} />
      </div>
      <Img src={staticFile("brand/wordmark-light.png")} style={{ ...abs, left: 270, top: 1130, width: 540, clipPath: `inset(0 ${(1 - n) * 100}% 0 0)` }} />
      <div style={{ ...abs, left: 0, right: 0, top: 1226, textAlign: "center", opacity: l, translate: `0 ${(1 - l) * 12}px` }}>
        <Label style={{ fontSize: 26 }}>thefireknight.in</Label>
      </div>
    </Black>
  );
};

export const PersonIntro: React.FC<PersonIntroProps> = ({ name, designation, showSafe, audio }) => {
  const acts: [keyof typeof PI, React.ReactNode][] = [
    ["force", <Force />], ["person", <Person />], ["reveal", <Reveal name={name} designation={designation} />], ["vision", <Vision />], ["journey", <Journey />], ["close", <Close />], ["end", <End />],
  ];
  let at = 0;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {acts.map(([k, el]) => {
        const from = at;
        at += PI[k];
        return <Sequence key={k} name={k} from={from} durationInFrames={PI[k]}>{el}</Sequence>;
      })}
      <Vignette strength={0.5} />
      <Grain opacity={0.04} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
