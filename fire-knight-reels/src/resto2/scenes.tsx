import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, E, FONT, SAFE, TYPE, ip, noise1, prog } from "../fk/theme";
import { Display, Label, Reticle, Stack, TypeOn } from "../fk/ui";
import { Cam, CamView, toScreen } from "../shop/fx";
import { Phone } from "../shop/Phone";
import { TopFade } from "../shop/scenes1";
import { Chips, lerpCam } from "../server/scenes";
import { AC, FRIDGE, FRYER, HOOD, HOT, KADHAI, Kitchen, LAMPS, PAN, UNIT } from "../resto/Kitchen";
import { ClosedDoor, PosScreen } from "./sets";
import { Q_LEN, at } from "./timing";

const WIDE: Cam = { z: 0.94, cx: 560, cy: 1200, ay: 1236 };
const LINE: Cam = { z: 1.3, cx: 430, cy: 1180, ay: 1250 };
const CORNER: Cam = { z: 2.0, cx: HOT.x - 70, cy: HOT.y - 16, ay: 1270 };
const SYS: Cam = { z: 1.24, cx: 860, cy: 1110, ay: 1206 };
const flareAt = (f: number, a: number) => Math.max(0, Math.sin(prog(f, a, a + 26) * Math.PI));

/* ------------------------------------------------------------------ */
/* 1 HOOK - "Restaurant owner ho? Toh ek sawaal hai: Aapke restaurant mein sabse dangerous cheez */
/*           stove nahi ho... toh?"                                      */
/* ------------------------------------------------------------------ */
export const Q1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sa = at("hook", "sawaal");
  const aa = at("hook", "aapke");
  const st = at("hook", "stove");
  const t2 = at("hook", "toh2");
  const LEN = Q_LEN.hook;
  const SIDE: Cam = { z: 1.5, cx: 860, cy: 1196, ay: 1262 };
  const drift = prog(f, st + 14, LEN + 10, E.cam);
  const cam = lerpCam(LINE, SIDE, drift);
  cam.sx = noise1(f * 0.05, 3) * 2;
  const s = toScreen(cam, (KADHAI.x + PAN.x) / 2, 1262);
  const rp = prog(f, st - 4, st + 8, E.out) * (1 - prog(f, t2 - 2, t2 + 8));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f} tickets={6} steam={0.9} flare={Math.max(0.62 * (1 - prog(f, 14, 44)), flareAt(f, aa + 6) * 0.6)} hot={ip(f, [0, LEN], [0.5, 1])} corner={drift} ac={1} />
      </CamView>
      <TopFade to={880} />
      <Reticle x={s.x - 190} y={s.y - 130} w={380} h={210} p={rp} color="rgba(250,250,250,0.85)" len={30} thick={3} />
      <Stack top={380}>
        <Display words={[{ w: "RESTAURANT", c: C.gold }]} at={-44} out={sa - 6} />
        <Display words={["OWNER", "HO?"]} at={-36} out={sa - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Toh", "ek", "sawaal", "hai:"]} at={sa} out={aa - 5} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Sabse", "dangerous", "cheez"]} at={aa} perLetter={0.8} color={C.fa} />
        <Display words={[{ w: "STOVE", c: C.gold }, "NAHI", "HO…"]} at={st} />
        <Display words={["TOH?"]} at={t2} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2 FRIDAY - "Friday night. Restaurant full. Orders nonstop."          */
/* ------------------------------------------------------------------ */
export const Q2Friday: React.FC = () => {
  const f = useCurrentFrame();
  const fr = at("friday", "friday");
  const fu = at("friday", "full");
  const or = at("friday", "orders");
  const p = prog(f, 0, 14, E.out);
  const hl = f < fu - 3 ? 0 : f < or - 3 ? 1 : 2;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <div style={{ position: "absolute", left: 130, top: 800, opacity: p, translate: `0 ${(1 - p) * 60}px`, scale: `${0.96 + 0.04 * p + prog(f, 0, Q_LEN.friday) * 0.02}` }}>
        <PosScreen t={f + 40} fill={prog(f, fu - 6, fu + 12)} rush={prog(f, or - 4, or + 10)} hl={hl} />
      </div>
      <Stack top={380}>
        <TypeOn words={[{ w: "Friday", c: C.gold }, "night."]} at={fr} color={C.fa} size={64} />
        <TypeOn words={["Restaurant", { w: "full.", c: C.gold }]} at={fu} color={C.fa} size={64} />
        <TypeOn words={["Orders", { w: "nonstop.", c: C.gold }]} at={or} color={C.fa} size={64} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3 LOAD - "Fryer, exhaust, AC, refrigerators, lights - sab ek saath load le rahe hain." */
/* ------------------------------------------------------------------ */
export const Q3Load: React.FC = () => {
  const f = useCurrentFrame();
  const cues = [at("load", "fryer"), at("load", "exhaust"), at("load", "ac"), at("load", "fridge"), at("load", "lights")];
  const sb = at("load", "sab");
  const ld = at("load", "load");
  const LEN = Q_LEN.load;
  const cam: Cam = { ...WIDE, z: 0.98 + prog(f, 0, LEN) * 0.05, cx: 570 };
  const pts = [
    { x: FRYER.x, y: FRYER.y + 14 },
    { x: HOOD.x, y: HOOD.y },
    { x: AC.x, y: AC.y },
    { x: FRIDGE.x, y: FRIDGE.y },
    { x: LAMPS.x + 180, y: LAMPS.y },
  ];
  const H = toScreen(cam, HOT.x, HOT.y);
  const pulse = f >= ld ? 1 + 0.5 * Math.sin(Math.min(1, prog(f, ld, ld + 14)) * Math.PI) : 1;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f + 300} tickets={7} steam={1} flare={flareAt(f, 10) * 0.5} hot={ip(f, [0, ld, LEN], [0.3, 0.6, 0.9])} corner={0.55} ac={1} />
      </CamView>
      <TopFade to={880} />
      {/* everything draws through the same point */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {pts.map((p, i) => {
          const s = toScreen(cam, p.x, p.y);
          const d = prog(f, cues[i], cues[i] + 12, E.out);
          if (d <= 0) return null;
          const mx = (s.x + H.x) / 2;
          const my = Math.min(s.y, H.y) - 70 - i * 14;
          return (
            <g key={i}>
              <path d={`M${s.x} ${s.y} Q ${mx} ${my} ${H.x} ${H.y}`} pathLength={1} stroke={C.gold} strokeWidth={3 * pulse} fill="none" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - d} opacity={0.85} />
              <circle cx={s.x} cy={s.y} r={9} fill={C.gold} />
              <circle cx={s.x} cy={s.y} r={9 + ((f * 0.8 + i * 9) % 26)} fill="none" stroke={C.gold} strokeWidth={2} opacity={1 - ((f * 0.8 + i * 9) % 26) / 26} />
            </g>
          );
        })}
        <circle cx={H.x} cy={H.y} r={16 * pulse} fill="none" stroke={C.gold} strokeWidth={4} opacity={prog(f, cues[0] + 8, cues[0] + 14)} />
      </svg>
      <Stack top={380}>
        <TypeOn words={["Fryer,", "exhaust,", "AC,"]} at={cues[0]} out={sb - 5} perLetter={1.4} color={C.fa} size={62} />
        <TypeOn words={["refrigerators,", "lights"]} at={cues[3]} out={sb - 5} perLetter={0.8} color={C.fa} size={62} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["sab", "ek", "saath"]} at={sb} color={C.fa} />
        <Display words={[{ w: "LOAD", c: C.gold }, "LE", "RAHE", "HAIN."]} at={ld} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4 POINT - "Aur kitchen ke peeche ek electrical point... slowly heat ho raha hai. */
/*            Na flame. Na smoke. Na kisi ko smell."                     */
/* ------------------------------------------------------------------ */
export const Q4Point: React.FC = () => {
  const f = useCurrentFrame();
  const pe = at("point", "peeche");
  const po = at("point", "point");
  const sl = at("point", "slowly");
  const hw = at("point", "heatW");
  const n1 = at("point", "naFlame");
  const n2 = at("point", "naSmoke");
  const n3 = at("point", "naSmell");
  const LEN = Q_LEN.point;
  const cam = lerpCam({ ...WIDE, z: 1.03, cx: 570 }, CORNER, prog(f, pe, po + 30, E.cam));
  cam.z += prog(f, po + 30, LEN) * 0.16;
  cam.sx = noise1(f * 0.1, 4) * 1.2;
  const mv = prog(f, pe, po + 30);
  const h = toScreen(cam, HOT.x - 6, HOT.y - 12);
  const rp = prog(f, po + 6, po + 18, E.out) * (1 - prog(f, n1 - 8, n1));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f + 600} tickets={8} steam={1} flare={flareAt(f, 6) * 0.5} hot={ip(f, [0, sl, LEN], [0.5, 0.75, 1])} corner={mv * 0.5} ac={1} />
      </CamView>
      <TopFade to={880} />
      <Reticle x={h.x - 120} y={h.y - 110} w={240} h={200} p={rp} color={C.gold} len={30} thick={3} />
      <Stack top={380}>
        <TypeOn words={["Kitchen", "ke", "peeche", "ek"]} at={pe} out={sl - 6} color={C.fa} />
        <Display words={[{ w: "ELECTRICAL", c: C.gold }, "POINT…"]} at={po - 8} out={sl - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["slowly"]} at={sl} out={n1 - 6} color={C.fa} />
        <Display words={[{ w: "HEAT", c: C.gold }, "HO", "RAHA", "HAI."]} at={hw} out={n1 - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={[{ w: "Na", c: C.gold }, "flame."]} at={n1} color={C.fa} size={64} />
        <TypeOn words={[{ w: "Na", c: C.gold }, "smoke."]} at={n2} color={C.fa} size={64} />
        <TypeOn words={[{ w: "Na", c: C.gold }, "kisi", "ko", "smell."]} at={n3} color={C.fa} size={64} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5 WHO - "Ab batao, sabse pehle notice kaun karega? Chef busy hai. Manager floor par hai. */
/*          Customers ko toh obviously kuch pata nahi."                  */
/* ------------------------------------------------------------------ */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; n: string; label: React.ReactNode; p: number; children: React.ReactNode }> = ({ x, y, w = 398, h = 300, n, label, p, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 26,
      overflow: "hidden",
      background: "linear-gradient(180deg, #17191c 0%, #0c0d0f 100%)",
      border: "1.5px solid rgba(250,250,250,0.12)",
      boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
      opacity: p,
      translate: `0 ${(1 - p) * 40}px`,
      scale: `${0.94 + 0.06 * p}`,
      filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
    }}
  >
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h - 80, overflow: "hidden" }}>{children}</div>
    <div style={{ position: "absolute", left: 22, bottom: 20, fontFamily: FONT.sans, fontWeight: 600, fontSize: 30, color: C.fa, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
      <span style={{ color: C.gold, marginRight: 10 }}>{n}</span>
      {label}
    </div>
  </div>
);

export const Q5Who: React.FC = () => {
  const f = useCurrentFrame();
  const ba = at("who", "batao");
  const no = at("who", "notice");
  const ch = at("who", "chef");
  const ma = at("who", "manager");
  const cu = at("who", "customers");
  const X = SAFE.x0;
  const Y = 760;
  const tp = (a: number) => prog(f, a, a + 12, E.out);
  const dim = (k: string) => <span style={{ color: C.ash, fontWeight: 500 }}>{k}</span>;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Tile x={X} y={Y} n="01" label={<>Chef {dim("busy hai")}</>} p={tp(ch)}>
        <CamView cam={{ z: 0.92, cx: 470, cy: 1190, ax: 199, ay: 118 }}>
          <Kitchen t={f + 900} tickets={8} steam={1} flare={0.55 + 0.35 * Math.sin(f * 0.16)} />
        </CamView>
      </Tile>
      <Tile x={X + 422} y={Y} n="02" label={<>Manager {dim("floor par")}</>} p={tp(ma)}>
        <div style={{ position: "absolute", left: 14, top: 12, transformOrigin: "0 0", scale: "0.452" }}>
          <PosScreen t={f + 300} fill={1} rush={1} />
        </div>
      </Tile>
      <Tile x={X} y={Y + 324} w={820} h={340} n="03" label={<>Customers {dim("ko kuch pata nahi")}</>} p={tp(cu)}>
        {/* the dining room, mid-service: lit tables, food on them */}
        <svg width={820} height={260} viewBox="0 0 820 260">
          <rect width={820} height={260} fill="#1c1611" />
          <rect x={0} y={206} width={820} height={54} fill="#120e0a" />
          {[150, 410, 670].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 0 V50`} stroke="#3a3027" strokeWidth={3} />
              <path d={`M${x - 34} 78 Q ${x} 34 ${x + 34} 78 Z`} fill="#c9a36a" />
              <ellipse cx={x} cy={150} rx={150} ry={110} fill="#ffcf8a" opacity={0.1 + 0.03 * Math.sin(f * 0.1 + i)} />
              <rect x={x - 84} y={150} width={168} height={10} rx={3} fill="#7a5c44" />
              <rect x={x - 6} y={160} width={12} height={48} fill="#4a382b" />
              <rect x={x - 40} y={204} width={80} height={6} rx={3} fill="#4a382b" />
              <ellipse cx={x - 40} cy={147} rx={26} ry={5} fill="#f1ede3" />
              <ellipse cx={x - 40} cy={145} rx={15} ry={3.4} fill="#c2632a" />
              <ellipse cx={x + 40} cy={147} rx={26} ry={5} fill="#f1ede3" />
              <ellipse cx={x + 40} cy={145} rx={15} ry={3.4} fill="#7a9a3a" />
              <path d={`M${x - 4} 150 V128 h8 V150`} fill="#cfe6ff" opacity={0.5} />
              <rect x={x - 5} y={120} width={3} height={12} fill="#ffe2b0" opacity={0.7 + 0.3 * Math.sin(f * 0.4 + i)} />
              {[-1, 1].map((d) => (
                <g key={d}>
                  <rect x={x + d * 122 - 24} y={168} width={48} height={8} rx={3} fill="#3a3027" />
                  <rect x={x + d * 122 + (d < 0 ? -26 : 18)} y={110} width={8} height={64} rx={3} fill="#3a3027" />
                  <path d={`M${x + d * 122 - 20} 176 V206 M${x + d * 122 + 20} 176 V206`} stroke="#2a221b" strokeWidth={5} />
                </g>
              ))}
            </g>
          ))}
        </svg>
      </Tile>
      <Stack top={380}>
        <TypeOn words={["Ab", "batao,", "sabse", "pehle"]} at={ba} color={C.fa} />
        <Display words={[{ w: "NOTICE", c: C.gold }, "KAUN", "KAREGA?"]} at={no} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6 NIGHT - "Aur agar yahi problem raat ko restaurant band hone ke baad start ho? */
/*            Tab toh notice karne wala bhi koi nahi."                   */
/* ------------------------------------------------------------------ */
export const Q6Night: React.FC = () => {
  const f = useCurrentFrame();
  const ag = at("night", "agar");
  const ra = at("night", "raat");
  const bd = at("night", "band");
  const tb = at("night", "tab");
  const ko = at("night", "koi");
  const LEN = Q_LEN.night;
  const off = prog(f, ra - 6, ra + 14, E.inOut);
  const cam = lerpCam({ ...WIDE, z: 0.98, cx: 570 }, { z: 1.4, cx: 800, cy: 1170, ay: 1250 }, prog(f, bd, LEN, E.cam));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen
          t={f + 1300}
          lights={1 - 0.68 * off}
          gas={1 - off}
          fryer={1 - off}
          tandoor={1 - 0.75 * off}
          steam={0.8 * (1 - off)}
          tickets={7 * (1 - off)}
          hot={ip(f, [0, tb, LEN], [0.7, 0.9, 1])}
          flame={ip(f, [tb, LEN], [0, 0.45], E.inOut)}
          smoke={ip(f, [bd, LEN], [0, 0.5])}
          corner={0.3 + 0.6 * off}
          ac={1 - 0.6 * off}
        />
      </CamView>
      <TopFade to={880} />
      <Stack top={380}>
        <TypeOn words={["Aur", "agar", "yahi", "problem"]} at={ag} out={tb - 6} color={C.fa} />
        <Display words={[{ w: "RAAT", c: C.gold }, "KO,"]} at={ra} out={tb - 6} />
        <TypeOn words={["restaurant", "band", "hone", "ke", "baad?"]} at={bd} out={tb - 6} perLetter={0.8} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Tab", "toh", "notice", "karne", "wala"]} at={tb} perLetter={0.8} color={C.fa} />
        <Display words={["KOI", { w: "NAHI.", c: C.gold }]} at={ko - 4} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7 GAP - "Yahin actual gap hai. Fire ko visible hone ka wait karoge... ya usse pehle system ko dekhne doge?" */
/* ------------------------------------------------------------------ */
export const Q7Gap: React.FC = () => {
  const f = useCurrentFrame();
  const yh = at("gap", "yahin");
  const gp = at("gap", "gap");
  const vi = at("gap", "visible");
  const wa = at("gap", "wait");
  const ya = at("gap", "ya");
  const sy = at("gap", "system");
  const LEN = Q_LEN.gap;
  const UP: Cam = { z: 1.45, cx: UNIT.x + 10, cy: 1070, ay: 1200 };
  let cam = lerpCam({ z: 1.4, cx: 800, cy: 1170, ay: 1250 }, { ...CORNER, z: 1.8 }, prog(f, 0, vi + 20, E.cam));
  cam = lerpCam(cam, UP, prog(f, ya - 6, ya + 16, E.cam));
  cam.sx = noise1(f * 0.15, 4) * 1.2;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f + 1600} lights={0.32} gas={0} fryer={0} tandoor={0.25} steam={0} tickets={0} hot={1} flame={ip(f, [0, wa, LEN], [0.45, 0.7, 0.9])} smoke={ip(f, [0, LEN], [0.5, 0.75])} corner={0.9} ac={0.4} outline={prog(f, sy, sy + 12, E.out)} />
      </CamView>
      <TopFade to={880} />
      <Stack top={380}>
        <TypeOn words={["Yahin"]} at={yh} out={vi - 6} color={C.fa} />
        <Display words={["ACTUAL", { w: "GAP.", c: C.gold }]} at={gp} out={vi - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Fire", "ko", "visible", "hone", "ka"]} at={vi} out={ya - 6} perLetter={0.8} color={C.fa} />
        <Display words={[{ w: "WAIT", c: C.gold }, "KAROGE…"]} at={wa} out={ya - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["ya", "usse", "pehle"]} at={ya} color={C.fa} />
        <Display words={[{ w: "SYSTEM", c: C.gold }, "KO"]} at={sy} />
        <TypeOn words={["dekhne", "doge?"]} at={sy + 12} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 8 PRODUCT - "That's where The Protector comes in."                   */
/* ------------------------------------------------------------------ */
export const Q8Product: React.FC = () => {
  const f = useCurrentFrame();
  const th = at("product", "thats");
  const pr = at("product", "protector");
  const p = prog(f, 0, 16, E.out);
  const sweep = ip(f, [pr - 4, pr + 30], [-30, 130], E.inOut);
  const CW = 840;
  const CH = 560;
  const CT = 820;
  const W = 900;
  const Hh = (W * 1920) / 2560;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <div
        style={{
          position: "absolute",
          left: 540 - CW / 2,
          top: CT,
          width: CW,
          height: CH,
          borderRadius: 28,
          overflow: "hidden",
          background: "#d6d6d6",
          boxShadow: "0 40px 120px rgba(0,0,0,0.75), 0 0 0 1px rgba(250,250,250,0.08)",
          opacity: p,
          translate: `0 ${(1 - p) * 60}px`,
          scale: `${0.96 + 0.04 * p}`,
          filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined,
        }}
      >
        <Img src={staticFile("product/protector.webp")} style={{ position: "absolute", left: (CW - W) / 2, top: (CH - Hh) / 2 + 10, width: W, height: Hh, scale: `${1 + prog(f, 0, Q_LEN.product) * 0.035}` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.12) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.28) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 120, top: CT + CH + 34, opacity: prog(f, pr + 6, pr + 18) }}>
        <Label style={{ color: C.silver }}>
          The Protector <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={380}>
        <TypeOn words={["That’s", "where"]} at={th} color={C.fa} />
        <Display words={["THE", { w: "PROTECTOR", c: C.gold }]} at={pr} />
        <TypeOn words={["comes", "in."]} at={pr + 14} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9 SYSTEM - "Ceiling-mounted system 24/7 flame, heat aur gas monitor karta hai. Threat confirm hote hi */
/*   photo capture karta hai, alert seedha phone par bhejta hai - aur water-based suppression */
/*   automatically activate karta hai."                                  */
/* ------------------------------------------------------------------ */
export const Q9System: React.FC = () => {
  const f = useCurrentFrame();
  const ce = at("system", "ceiling");
  const fl = at("system", "flame");
  const he = at("system", "heat");
  const ga = at("system", "gas");
  const mo = at("system", "monitor");
  const th = at("system", "threat");
  const ph = at("system", "photo");
  const al = at("system", "alert");
  const pn = at("system", "phone");
  const wt = at("system", "water");
  const aw = at("system", "autoW");
  const ac = at("system", "activate");
  const LEN = Q_LEN.system;
  const cam: Cam = { ...SYS, z: SYS.z + prog(f, 0, LEN) * 0.08, sx: f >= aw && f < LEN - 16 ? noise1(f * 0.8, 2) * 1.1 : 0 };
  const flame = ip(f, [0, th, aw + 14, aw + 54], [0.3, 0.6, 0.72, 0], E.inOut);
  const sense = ip(f, [ce, ce + 10, aw - 4, aw + 6], [0, 1, 1, 0]);
  const alarm = f >= aw ? 1 : 0;
  const mist = prog(f, aw + 8, aw + 32, E.out);
  const h = toScreen(cam, HOT.x, HOT.y - 24);
  const rp = prog(f, th, th + 10, E.out) * (1 - prog(f, al - 6, al));
  const flash = f >= ph ? Math.max(0, 1 - (f - ph) / 9) : 0;
  const card = prog(f, ph + 4, ph + 20, E.out) * (1 - prog(f, al - 8, al));
  const back = prog(f, al - 6, al + 8, E.inOut) * (1 - prog(f, wt - 8, wt + 4, E.inOut));
  const pp = prog(f, al - 2, al + 14, E.out) * (1 - prog(f, wt - 8, wt + 2, E.in));
  const note = prog(f, pn - 4, pn + 8, E.out);
  const tStill = 2100 + ph;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ filter: back > 0 ? `blur(${back * 9}px)` : undefined, opacity: 1 - back * 0.45 }}>
        <CamView cam={cam}>
          <Kitchen t={f + 2100} lights={0.34} gas={0} fryer={0} tandoor={0.25} steam={0} tickets={0} hot={1 - prog(f, aw + 20, aw + 56)} flame={flame} smoke={ip(f, [0, aw + 40, LEN], [0.5, 0.55, 0.25])} protector={1} sense={sense} alarm={alarm} mist={mist} corner={1} ac={0.4} />
        </CamView>
        {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.5})` }} />}
      </AbsoluteFill>
      <TopFade to={880} />
      <Reticle x={h.x - 96} y={h.y - 96} w={192} h={180} p={rp} color={C.gold} len={28} thick={3} />
      {/* the photo, taken before it acts */}
      {card > 0 && (
        <div style={{ position: "absolute", left: 540 - 260, top: 960, width: 520, height: 470, background: "#F4F2EC", borderRadius: 10, padding: 20, boxSizing: "border-box", boxShadow: "0 30px 80px rgba(0,0,0,0.75)", opacity: card, rotate: `${-4 + (1 - card) * 8}deg`, scale: `${0.86 + 0.14 * card}`, translate: `0 ${(1 - card) * 60}px` }}>
          <div style={{ position: "relative", width: 480, height: 360, overflow: "hidden", background: "#000" }}>
            <CamView cam={{ z: 0.86, cx: 900, cy: 1150, ax: 240, ay: 180 }}>
              <Kitchen t={tStill} lights={0.5} gas={0} fryer={0} tandoor={0.25} steam={0} tickets={0} hot={1} flame={0.55} smoke={0.5} protector={0} corner={1} ac={0.4} />
            </CamView>
            <div style={{ position: "absolute", left: 14, bottom: 10, fontFamily: FONT.sans, fontWeight: 600, fontSize: 20, color: "#FFB33A", letterSpacing: "0.04em" }}>02:10:36</div>
          </div>
          <div style={{ marginTop: 16, fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, color: "#1b1b1b", letterSpacing: "-0.01em" }}>Photo · before activation</div>
        </div>
      )}
      {pp > 0 && (
        <div style={{ position: "absolute", left: 540 - 190, top: 880, opacity: pp, translate: `0 ${(1 - pp) * 70}px` }}>
          <Phone mode="alert" t={f} note={note} time="2:10" app="PROTECTOR" title="Fire alert: Kitchen" body="Photo captured · tap to view" danger />
        </div>
      )}
      <Stack top={380}>
        <TypeOn words={["Ceiling-mounted.", { w: "24/7.", c: C.gold }]} at={ce} out={th - 6} color={C.fa} />
        <Chips names={["Flame", "Heat", "Gas"]} on={[fl, he, ga]} f={f} out={th - 6} />
        <Display words={["MONITOR."]} at={mo} out={th - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Threat", "confirm", "hote", "hi"]} at={th} out={al - 6} color={C.fa} />
        <Display words={[{ w: "PHOTO", c: C.gold }, "CAPTURE."]} at={ph} out={al - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Alert", "seedha"]} at={al} out={wt - 6} color={C.fa} />
        <Display words={[{ w: "PHONE", c: C.gold }, "PAR."]} at={pn} out={wt - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Water-based", "suppression"]} at={wt} color={C.fa} />
        <Display words={[{ w: "AUTOMATICALLY", c: C.gold }]} at={aw} />
        <Display words={["ACTIVATE."]} at={ac} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 10 BOTH - "Busy dinner ho ya empty restaurant - problem ko pehle kisi insaan ke notice karne ka wait nahi." */
/* ------------------------------------------------------------------ */
export const Q10Both: React.FC = () => {
  const f = useCurrentFrame();
  const bu = at("both", "busy");
  const em = at("both", "empty");
  const pr = at("both", "problem");
  const ins = at("both", "insaan");
  const wn = at("both", "waitNahi");
  const LEN = Q_LEN.both;
  const off = prog(f, em - 6, em + 12, E.inOut);
  const cam: Cam = { z: 1.0 + prog(f, 0, LEN) * 0.06, cx: 610, cy: 1190, ay: 1236 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f + 2600} lights={1 - 0.66 * off} gas={1 - off} fryer={1 - off} tandoor={1 - 0.75 * off} steam={0.9 * (1 - off)} tickets={7 * (1 - off)} flare={flareAt(f, bu + 4) * 0.7 * (1 - off)} protector={1} sense={0.9} corner={0.45 + 0.3 * off} ac={1 - 0.6 * off} />
      </CamView>
      <TopFade to={880} />
      <Stack top={380}>
        <Display words={["BUSY", "DINNER"]} at={bu} out={pr - 6} />
        <TypeOn words={["ho", "ya"]} at={bu + 16} out={pr - 6} color={C.fa} />
        <Display words={[{ w: "EMPTY", c: C.gold }, "RESTAURANT"]} at={em} out={pr - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["kisi", "insaan", "ke", "notice", "karne", "ka"]} at={ins - 8} perLetter={0.7} color={C.fa} />
        <Display words={["WAIT", { w: "NAHI.", c: C.gold }]} at={wn - 4} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 11 NEXT DAY - "Because ek fire sirf equipment nahi jalati. Next day ka service bhi band kar sakti hai." */
/* ------------------------------------------------------------------ */
export const Q11NextDay: React.FC = () => {
  const f = useCurrentFrame();
  const be = at("nextday", "because");
  const eq = at("nextday", "equipment");
  const nd = at("nextday", "nextDay");
  const bw = at("nextday", "bandW");
  const LEN = Q_LEN.nextday;
  const cam: Cam = { z: 1.0 + prog(f, 0, LEN) * 0.08, cx: 540, cy: 1150, ay: 1180 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <ClosedDoor t={f} />
      </CamView>
      <TopFade to={880} />
      <Stack top={380}>
        <TypeOn words={["Ek", "fire", "sirf", "equipment"]} at={be} out={nd - 6} color={C.fa} />
        <Display words={["NAHI", { w: "JALATI.", c: C.gold }]} at={eq + 6} out={nd - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Next", "day", "ka", "service", "bhi"]} at={nd} perLetter={0.8} color={C.fa} />
        <Display words={[{ w: "BAND", c: C.gold }, "KAR", "SAKTI", "HAI."]} at={bw} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 12 END - "The Protector by The Fire Knight."                         */
/* ------------------------------------------------------------------ */
const EMBLEM_H = 300;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 450;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

export const Q12End: React.FC = () => {
  const f = useCurrentFrame();
  const tp = at("end", "tp");
  const lg = at("end", "logo");
  const dm = at("end", "dm");
  const em = prog(f, lg, lg + 16, E.out);
  const sheen = ip(f, [lg + 12, lg + 40], [-30, 130], E.inOut);
  const wm = prog(f, lg + 8, lg + 22, E.out);
  const tag = prog(f, lg + 22, lg + 34, E.out);
  const cta = prog(f, dm - 6, dm + 8, E.out);
  const num = prog(f, dm + 8, dm + 20, E.out);
  const emblemSrc = staticFile("brand/emblem.png");
  const top = 470;
  const tagTop = top + EMBLEM_H + 40 + WORD_H + 40;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {/* "The Protector" - then - "by The Fire Knight" */}
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: 330, textAlign: "center", opacity: prog(f, tp, tp + 10, E.out), translate: `0 ${(1 - prog(f, tp, tp + 10, E.out)) * 20}px` }}>
        <div style={{ fontFamily: FONT.display, fontSize: 84, lineHeight: 1.02, letterSpacing: "0.01em", color: C.white }}>
          THE <span style={{ color: C.gold }}>PROTECTOR</span>
        </div>
        <div style={{ marginTop: 10, fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, letterSpacing: "0.18em", color: C.ash, opacity: prog(f, lg - 4, lg + 6) }}>BY</div>
      </div>
      <div style={{ position: "absolute", left: 540 - EMBLEM_W / 2, top, width: EMBLEM_W, height: EMBLEM_H, opacity: em, translate: `0 ${(1 - em) * 40}px`, scale: `${0.94 + 0.06 * em}`, filter: em < 1 ? `blur(${(1 - em) * 12}px)` : undefined }}>
        <Img src={emblemSrc} style={{ width: "100%", height: "100%", display: "block" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen - 14}%, rgba(255,255,255,0.55) ${sheen}%, rgba(255,255,255,0) ${sheen + 14}%)`,
            WebkitMaskImage: `url(${emblemSrc})`,
            WebkitMaskSize: "100% 100%",
            mixBlendMode: "screen",
          }}
        />
      </div>
      <div style={{ position: "absolute", left: 540 - WORD_W / 2, top: top + EMBLEM_H + 40, width: WORD_W, height: WORD_H, clipPath: `inset(0 ${(1 - wm) * 100}% 0 0)`, opacity: wm > 0 ? 1 : 0 }}>
        <Img src={staticFile("brand/wordmark-light.png")} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop, textAlign: "center", fontFamily: FONT.sans, fontWeight: 500, fontSize: TYPE.support, letterSpacing: "-0.01em", color: C.fa, opacity: tag, translate: `0 ${(1 - tag) * 14}px` }}>
        Because every <span style={{ color: C.gold }}>second</span> matters.
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop + 84, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: cta, translate: `0 ${(1 - cta) * 24}px` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 34px", borderRadius: 999, border: `2px solid ${C.gold}`, background: "rgba(240,178,66,0.14)", fontFamily: FONT.sans, whiteSpace: "nowrap" }}>
          <span style={{ fontWeight: 600, fontSize: 34, color: C.fa }}>
            <span style={{ color: C.gold }}>DM us</span> for a free consultation
          </span>
        </div>
        <div style={{ opacity: num, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Label style={{ fontSize: 22 }}>WhatsApp {WHATSAPP}</Label>
          <Label style={{ fontSize: 20 }}>thefireknight.in</Label>
        </div>
      </div>
    </AbsoluteFill>
  );
};
