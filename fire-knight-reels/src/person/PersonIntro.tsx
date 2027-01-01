import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, E, FONT, SAFE, ip, prog } from "../fk/theme";
import { Display, Grain, Label, SafeGuide, Stack, TypeOn, Vignette } from "../fk/ui";
import { push } from "../ghar/kit";
import { Embers, Fire, Fume, Glow, Plate, World } from "../photo/Plates";

/**
 * "Meet the person behind The Fire Knight": a 9:16 introduction built on one headshot. The client's own
 * script, word for word. The photo is used as it is; it is only split into layers (person.webp, room.webp,
 * rim.webp) so that light and focus can move. Name and designation are props.
 */
export type PersonIntroProps = { name: string; designation: string; showSafe: boolean; audio: string | null };
export const personIntroDefaults: PersonIntroProps = { name: "[Full Name]", designation: "[Designation]", showSafe: false, audio: "audio/person-mix.wav" };

/** Scene lengths in frames; scripts/sound_person.py reads this line. */
export const PI = { force: 84, person: 96, reveal: 150, vision: 186, journey: 186, close: 96, end: 120 } as const;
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

/* 1 - "Every mission has a driving force." The shield with the fire behind it; frame 0 is the poster. */
const Force: React.FC = () => {
  const f = useCurrentFrame();
  const len = PI.force;
  const src = staticFile("brand/emblem.png");
  const h = 520;
  const w = (h * 762) / 909;
  const sheen = ip(f, [6, 50], [-30, 130], E.inOut);
  return (
    <Black>
      <World cam={push({ z: 1, cx: 540, cy: 1090, ay: 1090 }, f, 0, len, 0.1)}>
        <Glow x={540} y={1130} r={620} o={0.62 + 0.08 * Math.sin(f * 0.4)} />
        <Fire t={f + 20} x={350} y={1420} h={640} k={1} o={0.95} />
        <Fire t={f + 50} x={735} y={1420} h={600} k={2} o={0.95} />
        <Fire t={f} x={540} y={1440} h={820} k={3} o={0.9} blur={2} />
        <div style={{ ...abs, left: 540 - w / 2, top: 1090 - h / 2, width: w, height: h, filter: "drop-shadow(0 0 34px rgba(0,0,0,0.9))" }}>
          <Img src={src} style={{ width: "100%", height: "100%" }} />
          <div style={{ ...abs, inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen - 14}%, rgba(255,240,215,0.7) ${sheen}%, rgba(255,255,255,0) ${sheen + 14}%)`, WebkitMaskImage: `url(${src})`, WebkitMaskSize: "100% 100%", mixBlendMode: "screen" }} />
        </div>
        <Fire t={f + 70} x={430} y={1470} h={250} k={1} />
        <Fire t={f + 35} x={660} y={1470} h={230} k={2} />
        <Embers t={f} x={540} y={1400} w={760} h={700} n={34} />
      </World>
      <Shade to={690} low={1500} />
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
      <Embers t={f} x={540} y={1560} w={980} h={820} n={26} o={0.9} />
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
      <Embers t={f + 96} x={540} y={1560} w={980} h={820} n={18} o={0.8 * (1 - prog(f, 60, 130))} />
      <Shade to={670} low={1600} />
      <Stack top={322}>
        <TypeOn words={["Meet"]} at={26} out={len - 8} color={C.fa} />
        <Display words={name.split(" ").map((w, i, a) => ({ w, c: i === a.length - 1 && a.length > 1 ? C.gold : C.fa }))} at={36} out={len - 8} size={150} maxWidth={820} />
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 16, fontFamily: FONT.sans, fontWeight: 600, fontSize: 40, letterSpacing: "-0.01em", color: C.fa, whiteSpace: "nowrap", opacity: line * (1 - prog(f, len - 8, len - 1)), translate: `0 ${(1 - line) * 16}px` }}>
          <span>{designation}</span>
          <span style={{ width: 3, height: 36, background: C.gold, scale: `1 ${line}` }} />
          <span>The Fire Knight</span>
        </div>
      </Stack>
      {fadeOut(f, len, 6)}
    </Black>
  );
};

/* 4 - "The person behind a vision built around making fire protection smarter, more accessible and more
   reliable." Three of the company's own products, one to a word. */
const CARD_H = 226;
const Card: React.FC<{ i: number; f: number; at: number; src: string; lead: string; word: string; w: number; dx?: number; dy?: number }> = ({ i, f, at, src, lead, word, w, dx = 0, dy = 0 }) => {
  const p = prog(f, at, at + 14, E.out);
  const g = ip(f, [at + 4, at + 34], [-40, 140], E.inOut);
  if (p <= 0) return null;
  return (
    <div style={{ ...abs, left: SAFE.x0, width: 820, top: 704 + i * (CARD_H + 24), height: CARD_H, borderRadius: 26, overflow: "hidden", background: "linear-gradient(100deg, #1d2127, #101317)", border: "2px solid rgba(255,255,255,0.1)", opacity: p, translate: `${(1 - p) * 120}px 0`, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined }}>
      <div style={{ ...abs, left: 0, top: 0, width: 350, height: CARD_H, overflow: "hidden", background: "radial-gradient(circle at 50% 42%, #ffffff, #cfd3d8)" }}>
        <Img src={staticFile(src)} style={{ ...abs, width: w, left: 175 - w / 2 + dx, top: "50%", translate: `0 calc(-50% + ${dy}px)`, scale: `${1.08 - 0.08 * prog(f, at, at + 60, E.out)}`, mixBlendMode: "multiply" }} />
      </div>
      <div style={{ ...abs, left: 390, top: 0, height: CARD_H, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {lead && <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 42, letterSpacing: "-0.02em", color: C.fa, marginBottom: 2 }}>{lead}</div>}
        <div style={{ fontFamily: FONT.display, fontSize: 88, lineHeight: 1.06, letterSpacing: "0.01em", color: C.gold, whiteSpace: "nowrap" }}>{word}</div>
      </div>
      <div style={{ ...abs, inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${g - 12}%, rgba(255,255,255,0.2) ${g}%, rgba(255,255,255,0) ${g + 12}%)` }} />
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
        <TypeOn words={["The", "person", "behind", "a", "vision"]} at={6} out={len - 8} color={C.fa} />
        <TypeOn words={["built", "around", "making"]} at={34} out={len - 8} color={C.fa} />
        <Display words={["FIRE", "PROTECTION"]} at={54} out={len - 8} />
      </Stack>
      <AbsoluteFill style={{ opacity: 1 - prog(f, len - 9, len - 2) }}>
        <Card i={0} f={f} at={74} src="product/comodo.webp" lead="" word="SMARTER," w={330} />
        <Card i={1} f={f} at={94} src="product/protector.webp" lead="more" word="ACCESSIBLE" w={430} />
        <Card i={2} f={f} at={114} src="product/ranger-cylinder.png" lead="and more" word="RELIABLE." w={310} />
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

/* 6 - "One vision. One mission. A safer tomorrow." Morning comes up behind the street. */
const Close: React.FC = () => {
  const f = useCurrentFrame();
  const len = PI.close;
  const d = prog(f, 0, 84, E.inOut);
  return (
    <Black>
      <World cam={push({ z: 1, cx: 540, cy: 880, ay: 1190 }, f, 0, len, 0.07)}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #14265a 8%, #4c5a9c 20%, #d9805a 33%, #ffc27a 42%, #ffdca0 52%)", opacity: 0.45 + 0.55 * d }} />
        <Glow x={470} y={940 - 150 * d} r={520} o={0.5 + 0.4 * d} c="255,205,130" />
        <Plate s="town" b={0.95 + 0.2 * d} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,90,0) 40%, rgba(255,170,90,0.35) 75%)", mixBlendMode: "soft-light", opacity: d }} />
      </World>
      <Shade to={700} low={1700} />
      <Stack top={350}>
        <TypeOn words={["One", "vision."]} at={5} out={len - 8} color={C.fa} />
        <TypeOn words={["One", "mission."]} at={22} out={len - 8} color={C.fa} />
        <Display words={["A", "SAFER", { w: "TOMORROW.", c: C.gold }]} at={40} stagger={5} out={len - 8} />
      </Stack>
      {fadeIn(f)}
      {fadeOut(f, len)}
    </Black>
  );
};

/* 7 - "Meet the person behind The Fire Knight." */
const End: React.FC<{ name: string; designation: string }> = ({ name, designation }) => {
  const f = useCurrentFrame();
  const len = PI.end;
  const p = prog(f, 0, 18, E.out);
  const n = prog(f, 32, 44, E.out);
  const l = prog(f, 44, 58, E.out);
  const PW = 820;
  const PH = 560;
  const s = PW / 1080;
  return (
    <Black>
      <Glow x={540} y={960} r={760} o={0.24 * p} c="255,150,70" />
      <Stack top={336}>
        <TypeOn words={["Meet", "the", "person", "behind"]} at={2} color={C.fa} />
        <Display words={["THE", "FIRE", { w: "KNIGHT.", c: C.gold }]} at={14} />
      </Stack>
      <div style={{ ...abs, left: SAFE.x0, top: 590, width: PW, height: PH, borderRadius: 30, overflow: "hidden", opacity: p, scale: `${0.95 + 0.05 * p}`, border: "2px solid rgba(240,178,66,0.55)", background: "#101216" }}>
        <div style={{ ...abs, left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${s}) translate(0px, ${-TOP - 14}px)` }}>
          <Portrait z={ip(f, [0, len], [1, 1.03])} />
        </div>
      </div>
      <div style={{ ...abs, left: SAFE.x0, width: PW, top: 1174, textAlign: "center", fontFamily: FONT.sans, fontWeight: 600, fontSize: 40, letterSpacing: "-0.01em", color: C.fa, opacity: n, translate: `0 ${(1 - n) * 14}px` }}>
        {name} <span style={{ color: C.gold }}>|</span> {designation}
      </div>
      <div style={{ ...abs, left: 0, right: 0, top: 1268, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, opacity: l, translate: `0 ${(1 - l) * 14}px` }}>
        <Img src={staticFile("brand/emblem.png")} style={{ height: 92 }} />
        <Img src={staticFile("brand/wordmark-light.png")} style={{ height: 36 }} />
      </div>
      <div style={{ ...abs, left: 0, right: 0, top: 1392, textAlign: "center", opacity: l }}>
        <Label style={{ fontSize: 24 }}>thefireknight.in</Label>
      </div>
      {fadeIn(f, 4)}
    </Black>
  );
};

export const PersonIntro: React.FC<PersonIntroProps> = ({ name, designation, showSafe, audio }) => {
  const acts: [keyof typeof PI, React.ReactNode][] = [
    ["force", <Force />], ["person", <Person />], ["reveal", <Reveal name={name} designation={designation} />], ["vision", <Vision />], ["journey", <Journey />], ["close", <Close />], ["end", <End name={name} designation={designation} />],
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
