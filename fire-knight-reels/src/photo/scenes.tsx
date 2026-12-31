import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Handset } from "../call/Handset";
import { C, E, FONT, SAFE, TYPE, ip, noise1, prog } from "../fk/theme";
import { Display, Label, Stack, TypeOn } from "../fk/ui";
import { ON_LEAD, Tick, leave, move, push } from "../ghar/kit";
import { Cam } from "../shop/fx";
import { Tag } from "../taala/kit";
import { Embers, Fire, Fume, Glow, PhoneCam, Plate, See, Sky, World, pt } from "./Plates";
import { P_LEN, P_START, w } from "./timing";

/** The pictures fill the frame; behind the captions they are held down to a deep, quiet tone. */
const TopFade: React.FC<{ to?: number; k?: number }> = ({ to = 780, k = 1 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(4,4,6,${0.82 * k}) 0px, rgba(4,4,6,${0.74 * k}) 360px, rgba(4,4,6,${0.66 * k}) ${to - 190}px, rgba(4,4,6,${0.3 * k}) ${to - 70}px, rgba(4,4,6,0) ${to + 70}px)` }} />
);
const FULL: Cam = { z: 1, cx: 540, cy: 1170, ay: 1170 };
const cl = (x: number) => Math.max(0, Math.min(1, x));
/** Firelight is never still. */
const flick = (t: number, k = 0) => 0.9 + 0.16 * noise1(t * 0.34 + k, k + 3) + 0.05 * noise1(t * 1.1, k + 7);
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: C.black }}>{children}</AbsoluteFill>;
const Low: React.FC<{ o?: number }> = ({ o = 1 }) => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 1500px, rgba(0,0,0,0.7) 1920px)", opacity: o }} />;

/** A picture burning in its frame: the quad of a hung photograph, charring from one corner behind a line of embers. */
const Char: React.FC<{ q: { x: number; y: number }[]; p: number; from: number; id: string }> = ({ q, p, from, id }) => {
  if (p <= 0) return null;
  const c = q[from];
  const R = Math.hypot(q[0].x - q[2].x, q[0].y - q[2].y) * 1.05 * p;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <clipPath id={`${id}c`}>
          <polygon points={q.map((k) => `${k.x},${k.y}`).join(" ")} />
        </clipPath>
        <filter id={`${id}f`} x="-50%" y="-50%" width="200%" height="200%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={5} seed={11} />
          <feDisplacementMap in="SourceGraphic" scale={90} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <circle cx={c.x} cy={c.y} r={R + 34} fill="#4a1c08" opacity={0.55} filter={`url(#${id}f)`} />
        <g style={{ filter: "drop-shadow(0 0 9px #ff7a1a)" }}>
          <circle cx={c.x} cy={c.y} r={R + 7} fill="#ff8a2a" filter={`url(#${id}f)`} />
        </g>
        <circle cx={c.x} cy={c.y} r={R} fill="#0a0504" filter={`url(#${id}f)`} />
      </g>
    </svg>
  );
};
const quad = (shot: Parameters<typeof pt>[0], k: string) => [0, 1, 2, 3].map((i) => pt(shot, `${k}${i}`));

/* ------------------------------------------------------------------ */
/* 1 HOOK - "New Year ki raat ghar se nikalne se pehle ek photo le     */
/* lena. Kyun?" Frame 0 is the poster: a phone framing the family's    */
/* photo wall. It takes the picture; on "Kyun?" that picture burns.    */
/* ------------------------------------------------------------------ */
export const ActHook: React.FC = () => {
  const f = useCurrentFrame();
  const a = w("hook", "a", 1, 14);
  const LEN = P_LEN.hook;
  const shot = a[10] + 4;
  const flash = ip(f, [shot - 1, shot + 1, shot + 11], [0, 1, 0]);
  const burn = prog(f, a[13] - 16, LEN + 26, E.inOut);
  const lit = prog(f, a[13] - 18, a[13] + 4);
  const v = pt("wall_warm", "elders0");
  const z = 0.66 * (1 + prog(f, 0, LEN) * 0.05);
  const o1 = leave(a[13], true);
  return (
    <Bg>
      <World cam={push({ z: 1.12, cx: 540, cy: 1170, ay: 1170 }, f, 0, LEN, 0.05)} blur={13} dim={0.62 - 0.3 * lit}>
        <Plate s="wall_warm" />
      </World>
      <PhoneCam shutter={ip(f, [shot - 4, shot, shot + 6], [0, 1, 0])} flash={flash} turn={-1.4 + Math.sin(f * 0.045) * 0.5} y={Math.sin(f * 0.07) * 4}>
        <See cx={v.x + 10} cy={v.y - 10} z={z}>
          <Plate s="wall_warm" />
          <Plate s="wall_fire" o={lit} b={flick(f)} />
          <Char q={quad("wall_warm", "beach")} p={burn * 0.8} from={2} id="hk1" />
          <Char q={quad("wall_warm", "elders")} p={burn * 0.7} from={2} id="hk2" />
          <Fire t={f} x={v.x + 210} y={v.y + 640} h={760 * lit} k={1} o={lit} />
          <Fire t={f} x={v.x - 130} y={v.y + 660} h={560 * lit} k={2} o={lit} />
          <Embers t={f} x={v.x + 60} y={v.y + 480} w={600} h={800} o={lit} />
        </See>
      </PhoneCam>
      <TopFade to={790} />
      <Stack top={380}>
        <TypeOn words={["New", "Year", "ki", "raat"]} at={-90} out={o1} color={C.fa} />
        <TypeOn words={["ghar", "se", "nikalne", "se", "pehle"]} at={-70} out={o1} color={C.fa} />
        <Display words={["EK", { w: "PHOTO", c: C.gold }]} at={-50} out={o1} />
        <TypeOn words={["le", "lena."]} at={-30} out={o1} color={C.fa} />
      </Stack>
      <Stack top={430}>
        <Display words={[{ w: "KYUN?", c: C.gold }]} heard={a.slice(13, 14)} out={LEN + 20} />
      </Stack>
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 2 IMAGINE - "Imagine karo. Naye kapde pehne, mirror selfie li,"     */
/* ------------------------------------------------------------------ */
export const ActImagine: React.FC = () => {
  const f = useCurrentFrame();
  const b = w("imagine", "b", 1, 2);
  const c = w("imagine", "c", 1, 6);
  const LEN = P_LEN.imagine;
  const cut = c[0] - 5;
  const flash = ip(f, [c[4] + 5, c[4] + 7, c[4] + 18], [0, 0.95, 0]);
  const ph = pt("mirror", "phone");
  return (
    <Bg>
      {f < cut ? (
        <World cam={push(FULL, f, 0, cut, 0.06)}>
          <Sky t={f + 30} fw={0.5} y0={1000} y1={1100} x0={430} x1={760} size={0.4} n={3} />
          <Plate s="living_warm" />
        </World>
      ) : (
        <World cam={push({ z: 1.5, cx: Math.min(715, ph.x + 26), cy: 1215, ax: 540, ay: 1440 }, f, cut, LEN, 0.09)}>
          <Plate s="mirror" />
          <Glow x={ph.x - 62} y={1040} r={420} o={flash} c="255,250,240" />
        </World>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.5 }} />
      <TopFade to={780} />
      <Stack top={380}>
        <Display words={[{ w: "IMAGINE", c: C.gold }, "KARO."]} heard={b} out={leave(c[0])} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Naye", "kapde", "pehne,"]} heard={c.slice(0, 3)} out={LEN - 7} color={C.fa} />
        <Display words={["MIRROR", { w: "SELFIE", c: C.gold }]} heard={c.slice(3, 5)} out={LEN - 7} />
        <TypeOn words={["li,"]} heard={c.slice(5, 6)} out={LEN - 7} color={C.fa} />
      </Stack>
      <Low />
    </Bg>
  );
};

/* 3 LOCK - "ghar lock kiya aur party ke liye nikal gaye." */
export const ActLock: React.FC = () => {
  const f = useCurrentFrame();
  const c = w("lock", "c", 7, 15);
  const LEN = P_LEN.lock;
  const off = prog(f, c[4], c[7] + 4, E.inOut);
  return (
    <Bg>
      <World cam={push({ z: 1.02, cx: 540, cy: 1200, ay: 1200 }, f, 0, LEN, 0.1)}>
        <Plate s="door_lit" />
        <Plate s="door_dark" o={off} />
      </World>
      <TopFade to={780} />
      <Stack top={380}>
        <TypeOn words={["ghar"]} heard={c.slice(0, 1)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "LOCK", c: C.gold }, "KIYA"]} heard={c.slice(1, 3)} out={LEN - 7} />
        <TypeOn words={["aur", "party", "ke", "liye"]} heard={c.slice(3, 7)} out={LEN - 7} color={C.fa} />
        <TypeOn words={["nikal", "gaye."]} heard={c.slice(7, 9)} out={LEN - 7} color={C.fa} />
      </Stack>
      <Low />
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 4 STREET - "Raat ke 12 baje, poora mohalla celebrate kar raha hai." */
/* ------------------------------------------------------------------ */
/** Who stands where: picture, left, top, size. */
const CROWD: [number, number, number, number][] = [
  [3, 420, 1120, 0.62],
  [1, -60, 1130, 0.62],
  [4, 640, 1150, 0.7],
  [0, -300, 1200, 0.86],
  [2, 170, 1230, 0.86],
  [1, 640, 1260, 0.92],
];
export const ActStreet: React.FC = () => {
  const f = useCurrentFrame();
  const d = w("street", "d", 1, 10);
  const LEN = P_LEN.street;
  const fw = prog(f, d[2] - 8, d[2] + 4);
  return (
    <Bg>
      <World cam={push({ z: 1, cx: 540, cy: 1000, ay: 1190 }, f, 0, LEN, 0.09)}>
        <Sky t={f + 14} fw={fw} n={9} x0={40} x1={1040} y0={150} y1={700} size={1.55} haze="#8a4a92" />
        <Plate s="town" b={0.95 + 0.14 * fw * Math.abs(Math.sin(f * 0.13))} />
        <Glow x={540} y={900} r={900} o={0.26 * fw * (0.5 + 0.5 * Math.sin(f * 0.19))} c="255,150,210" />
      </World>
      <World cam={push({ z: 1, cx: 540, cy: 1700, ay: 1700 }, f, 0, LEN, 0.16)} blur={1.6}>
        {CROWD.map(([k, x, y, z], i) => (
          <Img key={i} src={staticFile(`photo3d/cheer${k}.webp`)} style={{ position: "absolute", left: x, top: y + Math.abs(Math.sin(f * 0.17 + i * 1.9)) * -26, width: 760 * z, transformOrigin: "50% 100%", rotate: `${Math.sin(f * 0.12 + i * 2.3) * 2.2}deg`, scale: i % 2 ? "-1 1" : undefined, filter: `brightness(${(1.05 + 0.35 * fw * Math.abs(Math.sin(f * 0.13 + i))).toFixed(3)})` }} />
        ))}
      </World>
      <TopFade to={760} />
      <Stack top={380}>
        <TypeOn words={["Raat", "ke", "12", "baje,"]} heard={d.slice(0, 4)} out={LEN - 7} color={C.fa} />
        <TypeOn words={["poora", "mohalla"]} heard={d.slice(4, 6)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "CELEBRATE", c: C.gold }]} heard={d.slice(6, 7)} out={LEN - 7} />
        <TypeOn words={["kar", "raha", "hai."]} heard={d.slice(7, 10)} out={LEN - 7} color={C.fa} />
      </Stack>
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 5 BALCONY - "Lekin ek jalta hua patakha aapki balcony mein gir      */
/* gaya. Kapdon mein aag lagi" The burning cracker falls out of the    */
/* sky onto the balcony, lies there, and the clothes over it catch.    */
/* ------------------------------------------------------------------ */
const Clothes: React.FC<{ burn: number }> = ({ burn }) => {
  const B = (key: string, on: number) => {
    const a = pt("balcony_night", key);
    const b = pt("balcony_night", `${key}_b`);
    const p = cl((burn - on - 0.14) / 0.6);
    const h = b.y - a.y;
    return p > 0 ? <ellipse key={key} cx={(a.x + b.x) / 2} cy={b.y + 46} rx={h * 0.62 * (0.35 + 0.65 * p)} ry={(h + 150) * p} fill="#000" /> : null;
  };
  return (
    <>
      {B("g_kurta", 0)}
      {B("g_saree", 0.24)}
      {B("g_towel", 0.3)}
      {B("g_shirt", 0.58)}
    </>
  );
};
export const ActBalcony: React.FC = () => {
  const f = useCurrentFrame();
  const e = w("balcony", "e", 1, 10);
  const g = w("balcony", "f", 1, 4);
  const LEN = P_LEN.balcony;
  const S = "balcony_night";
  const land = pt(S, "land");
  const hit = e[8] + 2;
  const p = prog(f, e[2] - 6, hit, (x) => x);
  const x = 1040 + (land.x - 1040) * p;
  const y = 700 + (land.y - 700) * (0.25 * p + 0.75 * p * p);
  const on = prog(f, hit + 2, g[0] + 6);
  const burn = prog(f, g[0] - 2, LEN + 34, (q) => q);
  const light = cl(on * 0.35 + burn * 1.6);
  const K = pt(S, "g_kurta_b");
  const Sa = pt(S, "g_saree_b");
  const To = pt(S, "g_towel_b");
  const wide: Cam = { z: 1.02, cx: 540, cy: 1100, ay: 1130 };
  let cam = push(wide, f, 0, e[7], 0.05);
  cam = move(cam, { z: 1.24, cx: (land.x + K.x) / 2, cy: K.y, ay: 1235 }, f, e[7] - 10, g[0] + 8);
  cam = push(cam, f, g[0] + 8, LEN, 0.05);
  const o1 = leave(g[0]);
  return (
    <Bg>
      <World cam={cam}>
        <Sky t={f + 60} fw={0.9} n={6} y0={60} y1={330} haze="#5a3f86" />
        <Plate s="balcony_bare" b={0.55 + 0.45 * light * flick(f)} />
        <Plate s="balcony_night" mask={<Clothes burn={burn} />} id="bcA" />
        <Plate s="balcony_fire" o={light * flick(f)} mask={<Clothes burn={burn} />} id="bcB" />
        {/* the cracker: a point of light with its smoke, then lying on the tiles */}
        {p > 0 && p < 1 && (
          <>
            {Array.from({ length: 22 }, (_, i) => {
              const q = Math.max(0, p - i * 0.013);
              return <Glow key={i} x={1040 + (land.x - 1040) * q + noise1(f * 0.6 + i, i) * 5} y={700 + (land.y - 700) * (0.25 * q + 0.75 * q * q)} r={30 - i} o={0.8 * (1 - i / 22)} c={i < 5 ? "255,226,150" : "255,120,40"} />;
            })}
            <Glow x={x} y={y} r={120} o={0.75 * flick(f * 2)} c="255,170,80" />
            <Glow x={x} y={y} r={16} o={1.1} c="255,250,230" />
          </>
        )}
        {p >= 1 && (
          <>
            <Glow x={land.x} y={land.y - 10} r={150} o={0.75 * flick(f * 2)} c="255,150,60" />
            <Fire t={f} x={land.x} y={land.y + 6} h={60 + 90 * on} k={3} />
            <Fume t={f} x={land.x} y={land.y - 10} h={330} o={0.3} k={1} />
          </>
        )}
        <Fire t={f} x={K.x} y={K.y + 60} h={420 * cl(burn / 0.3)} k={1} />
        <Fire t={f} x={K.x + 30} y={K.y - 90} h={330 * cl((burn - 0.16) / 0.3)} k={4} kind="tall" />
        <Fire t={f} x={Sa.x + 20} y={Sa.y + 40} h={400 * cl((burn - 0.26) / 0.34)} k={2} />
        <Fire t={f} x={To.x} y={To.y + 60} h={330 * cl((burn - 0.32) / 0.34)} k={5} />
        <Embers t={f} x={K.x} y={K.y + 80} w={300} h={560} o={cl(burn * 4)} />
        <Fume t={f} x={K.x} y={K.y - 160} h={620} o={0.24 * cl(burn * 3)} k={2} />
        <Glow x={K.x} y={K.y} r={560} o={0.3 * cl(burn * 2.4) * flick(f)} />
      </World>
      <TopFade to={780} />
      <Stack top={380}>
        <TypeOn words={["Lekin", "ek", "jalta", "hua"]} heard={e.slice(0, 4)} out={o1} color={C.fa} />
        <Display words={[{ w: "PATAKHA", c: C.gold }]} heard={e.slice(4, 5)} out={o1} />
        <TypeOn words={["aapki", "balcony", "mein"]} heard={e.slice(5, 8)} out={o1} color={C.fa} />
        <TypeOn words={["gir", "gaya."]} heard={e.slice(8, 10)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Kapdon", "mein"]} heard={g.slice(0, 2)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "AAG", c: C.gold }, "LAGI"]} heard={g.slice(2, 4)} out={LEN - 7} />
      </Stack>
      <Low />
    </Bg>
  );
};

/** The living room on fire, `p` 0..1 from the first curtain to the photographs. */
const RoomFire: React.FC<{ t: number; p: number; fw?: number }> = ({ t, p, fw = 1 }) => {
  const S = "living_fire";
  const a = pt(S, "curt_foot");
  const m = pt(S, "curt_mid");
  const c1 = pt(S, "con1");
  const c0 = pt(S, "con0");
  const k = (on: number, len = 0.24) => cl((p - on) / len);
  return (
    <>
      <Sky t={t + 40} fw={fw} y0={1000} y1={1100} x0={430} x1={760} size={0.4} n={3} />
      <Plate s="living_night" />
      <Plate s="living_fire" o={cl(p * 2.4) * flick(t)} />
      <Fire t={t} x={a.x + 6} y={a.y + 8} h={330 * k(0)} k={1} />
      <Fire t={t} x={m.x + 4} y={m.y + 70} h={330 * k(0.12)} k={4} kind="tall" />
      <Fire t={t} x={m.x + 30} y={m.y - 40} h={250 * k(0.24)} k={2} />
      <Fire t={t} x={c1.x} y={c1.y + 14} h={260 * k(0.36)} k={3} />
      <Fire t={t} x={(c1.x * 2 + c0.x) / 3} y={c1.y + 40} h={330 * k(0.5)} k={6} />
      <Fire t={t} x={(c1.x + c0.x * 2) / 3 + 10} y={c0.y} h={420 * k(0.64)} k={5} />
      <Fire t={t} x={a.x + 150} y={a.y + 20} h={210 * k(0.6)} k={8} />
      <Fume t={t} x={m.x + 40} y={m.y - 60} h={560} w={620} o={0.3 * cl(p * 2)} k={1} />
      <Fume t={t} x={m.x + 250} y={m.y - 90} h={460} w={760} o={0.26 * cl(p * 1.6)} k={2} blur={5} />
      <Glow x={a.x} y={m.y + 40} r={640} o={0.36 * cl(p * 2) * flick(t, 2)} />
      <Embers t={t} x={a.x + 60} y={a.y} w={420} h={620} o={cl(p * 3)} n={34} />
    </>
  );
};

/* 6 SPREAD - "aur ghar ke andar phailne lagi." */
export const ActSpread: React.FC = () => {
  const f = useCurrentFrame();
  const g = w("spread", "f", 5, 10);
  const LEN = P_LEN.spread;
  return (
    <Bg>
      <World cam={push({ z: 1.22, cx: 480, cy: 1100, ay: 1160 }, f, 0, LEN, 0.07)}>
        <RoomFire t={f} p={0.2 + 0.36 * prog(f, 0, LEN)} />
      </World>
      <TopFade to={780} />
      <Stack top={380}>
        <TypeOn words={["aur", "ghar", "ke"]} heard={g.slice(0, 3)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "ANDAR", c: C.gold }]} heard={g.slice(3, 4)} out={LEN - 7} />
        <TypeOn words={["phailne", "lagi."]} heard={g.slice(4, 6)} out={LEN - 7} color={C.fa} />
      </Stack>
      <Low />
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 7 PARTY - "Aap bahar naye saal ki memories bana rahe ho."           */
/* ------------------------------------------------------------------ */
/** The four of them as the phone sees them: two moments of the pose, the fireworks behind. */
const Friends: React.FC<{ t: number; next?: number }> = ({ t, next = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 458, height: 640, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -310, top: -640, width: 1080, height: 1920 }}>
      <Sky t={t} n={6} x0={330} x1={760} y0={680} y1={850} size={0.8} haze="#8a4a8a" />
    </div>
    <svg width={458} height={640} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 13 }, (_, i) => (
        <circle key={i} cx={i * 40 - 10} cy={70 + Math.sin((i / 12) * Math.PI) * 54} r={7} fill="#ffe2a0" opacity={0.7 + 0.3 * Math.sin(t * 0.2 + i)} style={{ filter: "drop-shadow(0 0 9px #ffb84a)" }} />
      ))}
    </svg>
    {[1 - next, next].map((o, i) => (
      <Img key={i} src={staticFile(`photo3d/friends${i}.webp`)} style={{ position: "absolute", left: -24 + Math.sin(t * 0.09) * 3, top: -40 + Math.sin(t * 0.13) * 4, width: 506, opacity: i ? o : 1, filter: `brightness(${(1.12 + 0.07 * Math.sin(t * 0.21)).toFixed(3)})` }} />
    ))}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(90% 70% at 50% 45%, rgba(255,190,110,0.10) 0%, rgba(20,8,40,0) 55%, rgba(8,4,24,0.45) 100%)" }} />
  </div>
);
export const ActParty: React.FC = () => {
  const f = useCurrentFrame();
  const g = w("party", "g", 1, 9);
  const LEN = P_LEN.party;
  const shot = g[5];
  return (
    <Bg>
      <World cam={push({ z: 1.12, cx: 540, cy: 1170, ay: 1170 }, f, 0, LEN, 0.08)} blur={3}>
        <Sky t={f} n={8} y0={180} y1={800} size={1.4} haze="#6a4a96" />
        <Plate s="party" />
      </World>
      <PhoneCam p={prog(f, -14, 8, E.out)} shutter={ip(f, [shot - 4, shot, shot + 6], [0, 1, 0])} flash={ip(f, [shot - 1, shot + 1, shot + 10], [0, 1, 0])} turn={1.6 + Math.sin(f * 0.05) * 0.6} y={Math.sin(f * 0.08) * 4}>
        <Friends t={f + 20} next={f > shot ? 1 : 0} />
      </PhoneCam>
      <TopFade to={760} />
      <Stack top={380}>
        <TypeOn words={["Aap", "bahar", "naye", "saal", "ki"]} heard={g.slice(0, 5)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "MEMORIES", c: C.gold }]} heard={g.slice(5, 6)} out={LEN - 7} />
        <TypeOn words={["bana", "rahe", "ho."]} heard={g.slice(6, 9)} out={LEN - 7} color={C.fa} />
      </Stack>
    </Bg>
  );
};

/* 8 INSIDE - "Aur ghar ke andar? Purani memories jal rahi hain." */
export const ActInside: React.FC = () => {
  const f = useCurrentFrame();
  const h = w("inside", "h", 1, 9);
  const LEN = P_LEN.inside;
  const cut = h[4] - 5;
  const o1 = leave(h[4]);
  const S = "wall_fire";
  const c = pt(S, "con1");
  const d = pt(S, "con0");
  return (
    <Bg>
      {f < cut ? (
        <World cam={push(FULL, f, 0, cut, 0.08)}>
          <RoomFire t={f + 200} p={0.62 + 0.3 * prog(f, 0, cut)} />
        </World>
      ) : (
        <World cam={push(FULL, f, cut, LEN, 0.09)}>
          <Plate s="wall_fire" b={flick(f)} />
          <Char q={quad(S, "beach")} p={0.5 * prog(f, cut, LEN + 40)} from={1} id="in1" />
          <Char q={quad(S, "hills")} p={0.75 * prog(f, cut - 20, LEN + 20)} from={2} id="in2" />
          <Char q={quad(S, "birthday")} p={prog(f, cut - 30, LEN)} from={2} id="in3" />
          <Fire t={f} x={c.x - 30} y={c.y + 20} h={640} k={1} />
          <Fire t={f} x={(c.x + d.x) / 2 + 40} y={c.y + 60} h={380} k={4} />
          <Fire t={f} x={d.x + 60} y={d.y + 70} h={320} k={5} />
          <Fume t={f} x={c.x - 120} y={c.y - 300} h={620} w={700} o={0.26} k={1} />
          <Embers t={f} x={540} y={c.y + 60} w={900} h={760} n={40} />
          <Glow x={c.x} y={c.y - 60} r={620} o={0.34 * flick(f, 1)} />
        </World>
      )}
      <TopFade to={780} />
      <Stack top={380}>
        <TypeOn words={["Aur", "ghar", "ke"]} heard={h.slice(0, 3)} out={o1} color={C.fa} />
        <Display words={[{ w: "ANDAR?", c: C.gold }]} heard={h.slice(3, 4)} out={o1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Purani"]} heard={h.slice(4, 5)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "MEMORIES", c: C.gold }]} heard={h.slice(5, 6)} out={LEN - 7} />
        <TypeOn words={["jal", "rahi", "hain."]} heard={h.slice(6, 9)} out={LEN - 7} color={C.fa} />
      </Stack>
      <Low />
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 9 KEEPSAKES - "Family photographs. Bachpan ki cheezein. Parents ke  */
/* gifts." Three close shots in the firelight, one thing in each.      */
/* ------------------------------------------------------------------ */
export const KEEP_LEN = P_LEN.photos + P_LEN.toys + P_LEN.gifts;
export const ActKeep: React.FC = () => {
  const f = useCurrentFrame();
  const i1 = w("photos", "i", 1, 2);
  const c1 = P_START.toys - P_START.photos;
  const c2 = P_START.gifts - P_START.photos;
  const i2 = w("toys", "i", 3, 5).map((x) => x + c1);
  const i3 = w("gifts", "i", 6, 8).map((x) => x + c2);
  const q = quad("frames_fire", "beach");
  const ted = pt("toys_fire", "ted");
  const wat = pt("gifts_fire", "watch");
  return (
    <Bg>
      {f < c1 && (
        <World cam={push({ z: 1.04, cx: 540, cy: 1130, ay: 1150 }, f, 0, c1, 0.1)}>
          <Plate s="frames_fire" b={flick(f)} />
          <Char q={q} p={0.12 + 0.36 * prog(f, 0, c1)} from={2} id="kp" />
          <Fire t={f} x={q[2].x - 20} y={q[2].y + 40} h={330} k={1} />
          <Fire t={f} x={980} y={1720} h={760} k={2} blur={3} />
          <Embers t={f} x={600} y={1500} w={900} h={800} />
          <Glow x={960} y={1500} r={620} o={0.4 * flick(f)} />
        </World>
      )}
      {f >= c1 && f < c2 && (
        <World cam={push({ z: 1.0, cx: 540, cy: 1150, ay: 1150 }, f, c1, c2, 0.1)}>
          <Plate s="toys_fire" b={flick(f)} />
          <Fire t={f} x={ted.x + 330} y={1790} h={900} k={3} blur={3} />
          <Fire t={f} x={60} y={1500} h={430} k={5} blur={1} />
          <Embers t={f} x={500} y={1600} w={900} h={900} />
          <Glow x={1010} y={1450} r={620} o={0.42 * flick(f)} />
        </World>
      )}
      {f >= c2 && (
        <World cam={push({ z: 1.12, cx: Math.min(594, (540 + wat.x) / 2), cy: 1150, ay: 1150 }, f, c2, KEEP_LEN, 0.1)}>
          <Plate s="gifts_fire" b={flick(f)} />
          <Fire t={f} x={70} y={1560} h={640} k={2} blur={2} />
          <Fire t={f} x={1010} y={1800} h={620} k={4} blur={4} />
          <Embers t={f} x={500} y={1600} w={900} h={900} />
          <Glow x={80} y={1400} r={620} o={0.42 * flick(f)} />
        </World>
      )}
      <TopFade to={790} k={1.22} />
      <Stack top={380}>
        <TypeOn words={["Family"]} heard={i1.slice(0, 1)} out={leave(i2[0])} color={C.fa} />
        <Display words={[{ w: "PHOTOGRAPHS.", c: C.gold }]} heard={i1.slice(1, 2)} out={leave(i2[0])} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "BACHPAN", c: C.gold }]} heard={i2.slice(0, 1)} out={leave(i3[0])} />
        <TypeOn words={["ki", "cheezein."]} heard={i2.slice(1, 3)} out={leave(i3[0])} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Parents", "ke"]} heard={i3.slice(0, 2)} out={KEEP_LEN - 7} color={C.fa} />
        <Display words={[{ w: "GIFTS.", c: C.gold }]} heard={i3.slice(2, 3)} out={KEEP_LEN - 7} />
      </Stack>
      <Low />
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 10 SHOP - "Kuch cheezein dobara khareedi ja sakti hain. Lekin sab   */
/* kuch nahi." Sofa, curtains, table: all can be ordered again. Then   */
/* the family's picture on the floor, half burnt.                      */
/* ------------------------------------------------------------------ */
const Buy: React.FC<{ i: number; f: number; on: number; done: number; name: string; cx: number; cy: number; z: number }> = ({ i, f, on, done, name, cx, cy, z }) => {
  const p = prog(f, on - ON_LEAD, on + 11, E.out);
  if (p <= 0) return null;
  const H = 206;
  return (
    <div style={{ position: "absolute", left: 130, top: 770 + i * (H + 22), width: 820, height: H, borderRadius: 26, background: "linear-gradient(180deg, #1a1d23 0%, #101216 100%)", border: "1.5px solid rgba(250,250,250,0.14)", boxShadow: "0 22px 50px rgba(0,0,0,0.6)", opacity: p, translate: `0 ${(1 - p) * 46}px`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 16, top: 16, width: 270, height: H - 35, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${135 - cx * z}px, ${(H - 35) / 2 - cy * z}px) scale(${z})` }}>
          <Plate s="living_warm" b={1.12} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 318, top: 50, fontFamily: FONT.sans, fontWeight: 600, fontSize: 44, letterSpacing: "-0.02em", color: C.fa }}>{name}</div>
      <div style={{ position: "absolute", left: 318, top: 112, fontFamily: FONT.sans, fontWeight: 500, fontSize: 30, color: C.fa, opacity: 0.72 }}>Dobara order karein</div>
      <Tick x={746} y={H / 2} f={f} on={done} size={74} tone={C.gold} />
    </div>
  );
};
export const ActShop: React.FC = () => {
  const f = useCurrentFrame();
  const j = w("shop", "j", 1, 7);
  const k = w("shop", "k", 1, 4);
  const LEN = P_LEN.shop;
  const cut = k[0] - 6;
  return (
    <Bg>
      {f < cut ? (
        <>
          <World cam={push({ z: 1.1, cx: 540, cy: 1200, ay: 1200 }, f, 0, cut, 0.08)} blur={11} dim={0.36}>
            <Plate s="living_warm" />
          </World>
          <Buy i={0} f={f} on={j[0]} done={j[3]} name="Sofa" cx={930} cy={1455} z={0.86} />
          <Buy i={1} f={f} on={j[1] + 3} done={j[3] + 8} name="Curtains" cx={470} cy={1160} z={0.78} />
          <Buy i={2} f={f} on={j[2] + 2} done={j[3] + 16} name="Table" cx={590} cy={1450} z={0.86} />
        </>
      ) : (
        <World cam={push({ z: 1.02, cx: 540, cy: 1150, ay: 1130 }, f, cut, LEN + 10, 0.12)}>
          <Plate s="relic" b={1.5} />
          <Fume t={f} x={760} y={1180} h={420} o={0.2} k={1} blur={2} />
          <Embers t={f} x={640} y={1300} w={520} h={420} n={9} o={0.8} />
        </World>
      )}
      {f < cut ? null : (
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #000 0px, #000 210px, rgba(0,0,0,0.75) 330px, rgba(0,0,0,0) 620px)" }} />
      )}
      <TopFade to={740} />
      <Stack top={380}>
        <TypeOn words={["Kuch", "cheezein", "dobara"]} heard={j.slice(0, 3)} out={leave(k[0])} color={C.fa} />
        <Display words={[{ w: "KHAREEDI", c: C.gold }]} heard={j.slice(3, 4)} out={leave(k[0])} />
        <TypeOn words={["ja", "sakti", "hain."]} heard={j.slice(4, 7)} out={leave(k[0])} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Lekin"]} heard={k.slice(0, 1)} out={LEN - 7} color={C.fa} />
        <Display words={["SAB", "KUCH", { w: "NAHI.", c: C.gold }]} heard={k.slice(1, 4)} out={LEN - 7} />
      </Stack>
      <Low />
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 11 EMPTY - "Agar aap ghar par nahi ho, toh unhe protect karne ke    */
/* liye kaun hai?" The dark home, nobody in it; then the photographs.  */
/* ------------------------------------------------------------------ */
export const ActEmpty: React.FC = () => {
  const f = useCurrentFrame();
  const l = w("empty", "l", 1, 14);
  const LEN = P_LEN.empty;
  const cut = l[6] - 5;
  const o1 = leave(l[6]);
  return (
    <Bg>
      {f < cut ? (
        <World cam={push(FULL, f, 0, cut, 0.07)}>
          <Sky t={f} fw={0.9} y0={1000} y1={1100} x0={430} x1={760} size={0.4} n={3} />
          <Plate s="living_night" b={1.15 + 0.15 * Math.sin(f * 0.17)} />
        </World>
      ) : (
        <World cam={push(FULL, f, cut, LEN, 0.09)}>
          <Plate s="wall_night" b={1.25 + 0.16 * Math.sin(f * 0.17)} />
        </World>
      )}
      <TopFade to={780} />
      <Stack top={380}>
        <TypeOn words={["Agar", "aap"]} heard={l.slice(0, 2)} out={o1} color={C.fa} />
        <Display words={["GHAR", "PAR", { w: "NAHI", c: C.gold }]} heard={l.slice(2, 5)} out={o1} />
        <TypeOn words={["ho,"]} heard={l.slice(5, 6)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["toh", "unhe", "protect"]} heard={l.slice(6, 9)} out={LEN - 7} color={C.fa} />
        <TypeOn words={["karne", "ke", "liye"]} heard={l.slice(9, 12)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "KAUN", c: C.gold }, "HAI?"]} heard={l.slice(12, 14)} out={LEN - 7} />
      </Stack>
      <Low />
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 12 PRODUCT - "The Protector" on its studio card (client's render).  */
/* ------------------------------------------------------------------ */
export const ActProduct: React.FC = () => {
  const f = useCurrentFrame();
  const m = w("product", "m", 1, 2);
  const LEN = P_LEN.product;
  const p = prog(f, 0, 12, E.out);
  const sweep = ip(f, [m[1] - 2, m[1] + 26], [-30, 130], E.inOut);
  const CW = 820;
  const CH = 560;
  const W = 900;
  const Hh = (W * 1920) / 2560;
  return (
    <Bg>
      <div style={{ position: "absolute", left: 130, top: 800, width: CW, height: CH, borderRadius: 28, overflow: "hidden", background: "#d6d6d6", boxShadow: "0 40px 120px rgba(0,0,0,0.75), 0 0 0 1px rgba(250,250,250,0.08)", opacity: p, translate: `0 ${(1 - p) * 60}px`, scale: `${0.96 + 0.04 * p}` }}>
        <Img src={staticFile("product/protector.webp")} style={{ position: "absolute", left: (CW - W) / 2, top: (CH - Hh) / 2 + 10, width: W, height: Hh, scale: `${1 + prog(f, 0, LEN) * 0.05}` }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.3) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 130, top: 800 + CH + 32, opacity: prog(f, m[1], m[1] + 10) }}>
        <Label style={{ color: C.silver }}>
          The Protector <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={430}>
        <Display words={["THE", { w: "PROTECTOR", c: C.gold }]} heard={m} out={LEN - 5} />
      </Stack>
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 13 RESPOND - "detects indoor fire threats, sends alerts and         */
/* automatically activates suppression." The same home with the unit   */
/* on the ceiling. Its mist falls on the curtain; nothing electrical   */
/* stands anywhere near.                                               */
/* ------------------------------------------------------------------ */
export const RESPOND_LEN = P_LEN.detect + P_LEN.alert + P_LEN.spray;
export const ActRespond: React.FC = () => {
  const f = useCurrentFrame();
  const c1 = P_LEN.detect;
  const c2 = c1 + P_LEN.alert;
  const d = w("detect", "m", 3, 6);
  const al = w("alert", "m", 7, 8).map((x) => x + c1);
  const sp = w("spray", "m", 9, 12).map((x) => x + c2);
  const LEN = RESPOND_LEN;
  const S = "living_gfire";
  const u = pt(S, "unit");
  const eye = pt("unit_fire", "unit");
  const n1 = pt(S, "n1");
  const n2 = pt(S, "n2");
  const a = pt(S, "curt_foot");
  const base: Cam = { z: 1.3, cx: 430, cy: 1090, ax: 540, ay: 1140 };
  const cam = push(base, f, 0, LEN, 0.07);
  const mistOn = sp[2] - 12;
  const mist = prog(f, mistOn, mistOn + 14);
  const fire = ip(f, [0, c1, mistOn + 8, LEN], [0.5, 0.85, 0.9, 0.12]);
  const sense = prog(f, c2, c2 + 8) * (1 - prog(f, mistOn - 4, mistOn + 6));
  const phone = prog(f, c1 - 5, c1 + 6, E.out) * (1 - prog(f, c2 - 3, c2 + 6, E.in));
  const note = prog(f, al[0] - ON_LEAD, al[0] + 8, E.out);
  return (
    <Bg>
      {f < c1 && (
        <World cam={push({ z: 1.02, cx: 540, cy: 1170, ay: 1150 }, f, 0, c1, 0.06)}>
          <Sky t={f} fw={0.7} y0={1500} y1={1700} size={0.6} n={3} />
          <Plate s="unit_idle" b={0.5} />
          <Plate s="unit_fire" o={prog(f, 0, 12) * flick(f)} b={0.8} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: prog(f, 4, 14) }}>
            {[0, 1, 2, 3].map((i) => {
              const ph = (f * 0.02 + i / 4) % 1;
              const r = 70 + ph * 560;
              return <path key={i} d={`M${eye.x - r * 0.9} ${eye.y + r * 0.44} A ${r} ${r} 0 0 0 ${eye.x + r * 0.9} ${eye.y + r * 0.44}`} stroke={C.gold} strokeWidth={3} fill="none" opacity={(1 - ph) * 0.9} />;
            })}
          </svg>
        </World>
      )}
      {f >= c1 && (
      <World cam={cam} blur={phone * 9} dim={1 - 0.45 * phone}>
        <Sky t={f} fw={0.8} y0={1000} y1={1100} x0={430} x1={760} size={0.4} n={3} />
        <Plate s="living_guard" />
        <Plate s="living_gfire" o={cl(fire * 1.4) * flick(f)} />
        <Fire t={f} x={a.x + 4} y={a.y + 8} h={260 * fire} k={1} />
        <Fire t={f} x={a.x + 16} y={a.y - 60} h={240 * cl(fire * 1.5 - 0.5)} k={4} kind="tall" />
        <Glow x={a.x} y={a.y - 90} r={330} o={0.4 * fire * flick(f)} />
        <Fume t={f} x={a.x + 10} y={a.y - 130} h={360} o={0.2} k={2} />
        {sense > 0 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: sense }}>
            {[0, 1, 2, 3].map((i) => {
              const ph = (f * 0.022 + i / 4) % 1;
              const r = 30 + ph * 330;
              return <path key={i} d={`M${u.x - r} ${u.y + 16} A ${r} ${r * 0.92} 0 0 0 ${u.x + r} ${u.y + 16}`} stroke={C.gold} strokeWidth={2.4} fill="none" opacity={(1 - ph) * 0.9} />;
            })}
          </svg>
        )}
        {mist > 0 && (
          <>
            <Fume down t={f} x={n1.x} y={n1.y - 4} h={(a.y - n1.y + 60) * (0.35 + 0.65 * mist)} w={210} o={0.8 * mist} turn={13} k={1} />
            <Fume down t={f + 40} x={n2.x} y={n2.y - 4} h={(a.y - n2.y + 60) * (0.35 + 0.65 * mist)} w={230} o={0.75 * mist} turn={21} k={2} />
            <Fume t={f} x={a.x + 30} y={a.y + 40} h={330} w={420} o={0.4 * prog(f, mistOn + 10, mistOn + 30)} k={3} blur={4} />
          </>
        )}
        <Glow x={u.x} y={u.y + 8} r={60} o={0.7 * (0.5 + 0.5 * Math.sin(f * 0.5))} c="255,60,40" />
      </World>
      )}
      <TopFade to={790} />
      <Tag x={600} y={810} p={prog(f, d[0], d[0] + 8) * (1 - prog(f, c1 - 8, c1 - 2))}>
        The Protector
      </Tag>
      {phone > 0 && (
        <div style={{ position: "absolute", left: 540 - 190 * 0.9, top: 770, opacity: Math.min(1, phone * 1.6), translate: `0 ${((1 - phone) * 90).toFixed(1)}px` }}>
          <div style={{ transformOrigin: "0 0", scale: "0.9" }}>
            <Handset screen="lock" t={f} time="12:04" day="Friday, 1 January" notes={[{ app: "PROTECTOR", title: "Fire alert: Living room", body: "Fire detected · tap to view", danger: true, p: note }]} />
          </div>
        </div>
      )}
      <Stack top={380}>
        <Display words={[{ w: "DETECTS", c: C.gold }]} heard={d.slice(0, 1)} out={leave(al[0], true)} />
        <TypeOn words={["indoor", "fire", "threats,"]} heard={d.slice(1, 4)} out={leave(al[0], true)} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["sends"]} heard={al.slice(0, 1)} out={leave(sp[0])} color={C.fa} />
        <Display words={[{ w: "ALERTS", c: C.gold }]} heard={al.slice(1, 2)} out={leave(sp[0])} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["and"]} heard={sp.slice(0, 1)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "AUTOMATICALLY", c: C.gold }]} heard={sp.slice(1, 2)} out={LEN - 7} />
        <TypeOn words={["activates", "suppression."]} heard={sp.slice(2, 4)} out={LEN - 7} color={C.fa} />
      </Stack>
      <Low />
    </Bg>
  );
};

/* ------------------------------------------------------------------ */
/* 14 NEW - "Iss New Year, nayi memories banao. Purani memories ko     */
/* risk mein mat daalo." The party again, then the wall at home, safe, */
/* with tonight's picture hung among the old ones.                     */
/* ------------------------------------------------------------------ */
export const NEW_LEN = P_LEN.newmem + P_LEN.wall;
export const ActNew: React.FC = () => {
  const f = useCurrentFrame();
  const c1 = P_LEN.newmem;
  const n = w("newmem", "n", 1, 6);
  const m = w("wall", "n", 7, 13).map((x) => x + c1);
  const shot = n[4] + 3;
  const add = prog(f, c1 + 8, c1 + 22);
  const s0 = pt("wall_last", "selfie0");
  const s2 = pt("wall_last", "selfie2");
  return (
    <Bg>
      {f < c1 ? (
        <>
          <World cam={push({ z: 1.12, cx: 540, cy: 1170, ay: 1170 }, f, 0, c1, 0.08)} blur={3}>
            <Sky t={f + 200} n={8} y0={180} y1={800} size={1.4} haze="#6a4a96" />
            <Plate s="party" />
          </World>
          <PhoneCam p={prog(f, -14, 8, E.out)} shutter={ip(f, [shot - 4, shot, shot + 6], [0, 1, 0])} flash={ip(f, [shot - 1, shot + 1, shot + 10], [0, 1, 0])} turn={-1.6 + Math.sin(f * 0.05) * 0.6} y={Math.sin(f * 0.08) * 4}>
            <Friends t={f + 260} next={f > shot ? 1 : 0} />
          </PhoneCam>
        </>
      ) : (
        <World cam={push(FULL, f, c1, NEW_LEN + 6, 0.07)}>
          <Plate s="wall_warm" />
          <Plate s="wall_last" o={add} />
          <Glow x={(s0.x + s2.x) / 2} y={(s0.y + s2.y) / 2} r={230} o={0.5 * add * (1 - prog(f, c1 + 26, c1 + 50))} c="255,220,150" />
        </World>
      )}
      <TopFade to={770} />
      <Stack top={380}>
        <TypeOn words={["Iss", "New", "Year,"]} heard={n.slice(0, 3)} out={leave(m[0])} color={C.fa} />
        <Display words={[{ w: "NAYI", c: C.gold }, "MEMORIES"]} heard={n.slice(3, 5)} out={leave(m[0])} />
        <TypeOn words={["banao."]} heard={n.slice(5, 6)} out={leave(m[0])} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "PURANI", c: C.gold }, "MEMORIES"]} heard={m.slice(0, 2)} out={NEW_LEN - 7} />
        <TypeOn words={["ko", "risk", "mein"]} heard={m.slice(2, 5)} out={NEW_LEN - 7} color={C.fa} />
        <TypeOn words={["mat", "daalo."]} heard={m.slice(5, 7)} out={NEW_LEN - 7} color={C.fa} />
      </Stack>
      <Low />
    </Bg>
  );
};

/* 15 END - "Happy and Safe New Year from The Fire Knight." */
const EMBLEM_H = 260;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 430;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

export const ActEnd: React.FC = () => {
  const f = useCurrentFrame();
  const p = w("end", "o", 1, 9);
  const lg = p[5];
  const em = prog(f, lg - 4, lg + 10, E.out);
  const sheen = ip(f, [lg + 8, lg + 34], [-30, 130], E.inOut);
  const wm = prog(f, p[7] - 2, p[7] + 10, E.out);
  const tag = prog(f, p[8] + 14, p[8] + 24, E.out);
  const num = prog(f, p[8] + 28, p[8] + 40, E.out);
  const emblemSrc = staticFile("brand/emblem.png");
  const top = 720;
  const tagTop = top + EMBLEM_H + 36 + WORD_H + 38;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ opacity: 1 - 0.74 * prog(f, lg - 14, lg + 4) }}>
        <World cam={push({ z: 1, cx: 540, cy: 1200, ay: 1200 }, f, 0, lg, 0.08)}>
          <Sky t={f + 120} n={9} x0={80} x1={1000} y0={200} y1={1300} size={1.9} haze="#5a3f92" />
        </World>
        <TopFade to={800} />
        <Low />
      </AbsoluteFill>
      <Stack top={380}>
        <TypeOn words={["Happy", "and", "Safe"]} heard={p.slice(0, 3)} color={C.fa} />
        <Display words={["NEW", { w: "YEAR", c: C.gold }]} heard={p.slice(3, 5)} />
      </Stack>
      <div style={{ position: "absolute", left: 540 - EMBLEM_W / 2, top, width: EMBLEM_W, height: EMBLEM_H, opacity: em, translate: `0 ${(1 - em) * 40}px`, scale: `${0.94 + 0.06 * em}`, filter: em < 1 ? `blur(${(1 - em) * 12}px)` : undefined }}>
        <Img src={emblemSrc} style={{ width: "100%", height: "100%", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen - 14}%, rgba(255,255,255,0.55) ${sheen}%, rgba(255,255,255,0) ${sheen + 14}%)`, WebkitMaskImage: `url(${emblemSrc})`, WebkitMaskSize: "100% 100%", mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 540 - WORD_W / 2, top: top + EMBLEM_H + 36, width: WORD_W, height: WORD_H, clipPath: `inset(0 ${(1 - wm) * 100}% 0 0)`, opacity: wm > 0 ? 1 : 0 }}>
        <Img src={staticFile("brand/wordmark-light.png")} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop, textAlign: "center", fontFamily: FONT.sans, fontWeight: 500, fontSize: TYPE.support, letterSpacing: "-0.01em", color: C.fa, opacity: tag, translate: `0 ${(1 - tag) * 14}px` }}>
        Because every <span style={{ color: C.gold }}>second</span> matters.
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop + 92, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: num, translate: `0 ${(1 - num) * 18}px` }}>
        <Label style={{ fontSize: 22 }}>WhatsApp {WHATSAPP}</Label>
        <Label style={{ fontSize: 20 }}>thefireknight.in</Label>
      </div>
    </AbsoluteFill>
  );
};
