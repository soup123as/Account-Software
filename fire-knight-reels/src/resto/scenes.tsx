import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, E, FONT, REAL, SAFE, ip, noise1, prog } from "../fk/theme";
import { Display, Label, Reticle, Stack, TypeOn } from "../fk/ui";
import { Cam, CamView, toScreen } from "../shop/fx";
import { TopFade } from "../shop/scenes1";
import { lerpCam } from "../server/scenes";
import { FRYER, HOT, KADHAI, Kitchen, PAN, TANDOOR, UNIT, CEIL } from "./Kitchen";
import { R_LEN, at } from "./timing";

const WIDE: Cam = { z: 0.94, cx: 560, cy: 1200, ay: 1236 };
const flareAt = (f: number, a: number) => Math.max(0, Math.sin(prog(f, a, a + 26) * Math.PI));

/* ------------------------------------------------------------------ */
/* 1 HOOK - "Restaurant owner ho? Toh ek normal busy day hi kabhi-kabhi sabse risky day hota hai." */
/* ------------------------------------------------------------------ */
export const R1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const to = at("hook", "toh");
  const ri = at("hook", "risky");
  const LEN = R_LEN.hook;
  // the busy line first; the camera drifts to the corner nobody is watching
  const LINE: Cam = { z: 1.3, cx: 430, cy: 1180, ay: 1250 };
  const SIDE: Cam = { z: 1.5, cx: 860, cy: 1196, ay: 1262 };
  const cam = lerpCam(LINE, SIDE, prog(f, to, LEN + 10, E.cam));
  const drift = prog(f, to, LEN, E.cam);
  cam.sx = noise1(f * 0.05, 3) * 2;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f} tickets={6} steam={0.9} flare={Math.max(0.62 * (1 - prog(f, 14, 44)), flareAt(f, to + 4) * 0.5)} hot={ip(f, [0, LEN], [0.6, 1])} smoke={0.14 + 0.2 * drift} corner={drift} />
      </CamView>
      <TopFade to={880} />
      <Stack top={380}>
        <Display words={[{ w: "RESTAURANT", c: C.gold }]} at={-44} out={to - 6} />
        <Display words={["OWNER", "HO?"]} at={-36} out={to - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Ek", "normal", "busy", "day", "hi"]} at={to} perLetter={0.8} color={C.fa} />
        <Display words={["SABSE", { w: "RISKY", c: C.gold }, "DAY."]} at={ri} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2 MORNING - "Subah kitchen open hota hai. Gas on. Fryer heat up. Tandoor ready. Everything normal." */
/* ------------------------------------------------------------------ */
export const R2Morning: React.FC = () => {
  const f = useCurrentFrame();
  const su = at("morning", "subah");
  const ga = at("morning", "gas");
  const fy = at("morning", "fryer");
  const ta = at("morning", "tandoor");
  const no = at("morning", "normal");
  const cam: Cam = { ...WIDE, z: 0.98 + prog(f, 0, R_LEN.morning) * 0.06, cx: 450, cy: 1200 };
  // tube lights stutter on
  const on = prog(f, su + 4, su + 16);
  const lights = 0.14 + 0.86 * on * (f < su + 12 ? 0.55 + 0.45 * Math.sin(f * 2.1) ** 2 : 1);
  const mark = (x: number, y: number, a: number, w: number, h: number) => {
    const s = toScreen(cam, x, y);
    const p = prog(f, a, a + 10, E.out) * (1 - prog(f, a + 24, a + 32));
    return <Reticle x={s.x - w / 2} y={s.y - h / 2} w={w} h={h} p={p} color={C.gold} len={24} thick={3} />;
  };
  const row = (n: string, words: string[], a: number) => (
    <TypeOn words={[{ w: n, c: C.gold }, ...words]} at={a} out={no - 6} color={C.fa} size={62} />
  );
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f + 300} lights={lights} gas={prog(f, ga, ga + 10, E.out)} fryer={prog(f, fy, fy + 24)} tandoor={prog(f, ta - 2, ta + 22)} steam={prog(f, fy + 10, no) * 0.4} tickets={0} />
      </CamView>
      <TopFade to={880} />
      {mark((KADHAI.x + PAN.x) / 2, 1270, ga, 290, 130)}
      {mark(FRYER.x, 1236, fy, 200, 150)}
      {mark(TANDOOR.x, 1210, ta, 200, 210)}
      <Stack top={380}>
        <TypeOn words={["Subah", "kitchen"]} at={su} out={ga - 6} color={C.fa} />
        <Display words={[{ w: "OPEN", c: C.gold }, "HOTA", "HAI."]} at={su + 8} out={ga - 6} />
      </Stack>
      <Stack top={380}>
        {row("01", ["Gas", "on."], ga)}
        {row("02", ["Fryer", "heat", "up."], fy)}
        {row("03", ["Tandoor", "ready."], ta)}
      </Stack>
      <Stack top={380}>
        <Display words={["EVERYTHING"]} at={no} />
        <Display words={[{ w: "NORMAL.", c: C.gold }]} at={no + 6} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3 RUSH - "Phir lunch rush start. Ek pan overheat hua? Side mein rakho, next order nikalo." */
/* ------------------------------------------------------------------ */
export const R3Rush: React.FC = () => {
  const f = useCurrentFrame();
  const ph = at("rush", "phir");
  const ru = at("rush", "rush");
  const pn = at("rush", "pan");
  const ov = at("rush", "overheat");
  const si = at("rush", "side");
  const nx = at("rush", "next");
  const LEN = R_LEN.rush;
  const LINE: Cam = { z: 1.32, cx: 460, cy: 1180, ay: 1250 };
  const cam = lerpCam({ ...WIDE, z: 1.04, cx: 450 }, LINE, prog(f, 0, pn, E.cam));
  cam.sx = noise1(f * 0.3, 4) * 1.6;
  const tickets = ip(f, [ru, pn - 4], [1, 6.2]) + prog(f, nx, nx + 8, E.out);
  const flare = Math.max(flareAt(f, ru + 4), flareAt(f, pn + 14) * 0.6, flareAt(f, nx + 6) * 0.9);
  const panHeat = ip(f, [pn - 6, ov + 8, LEN], [0, 1, 0.8]);
  const aside = prog(f, si + 4, si + 20, E.inOut);
  const s = toScreen(cam, PAN.x + aside * 128, PAN.y - 30);
  const rp = prog(f, ov, ov + 10, E.out) * (1 - prog(f, si, si + 8));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f + 700} tickets={tickets} steam={1} flare={flare} pan={panHeat} aside={aside} hot={0.35} />
      </CamView>
      <TopFade to={880} />
      <Reticle x={s.x - 100} y={s.y - 90} w={200} h={150} p={rp} color={C.gold} len={26} thick={3} />
      <Stack top={380}>
        <TypeOn words={["Phir"]} at={ph} out={pn - 6} color={C.fa} />
        <Display words={["LUNCH", { w: "RUSH.", c: C.gold }]} at={ru} out={pn - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Ek", "pan"]} at={pn} out={si - 6} color={C.fa} />
        <Display words={[{ w: "OVERHEAT", c: C.gold }, "HUA?"]} at={ov} out={si - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["“Side", "mein", "rakho,"]} at={si} color={C.fa} />
        <Display words={["NEXT", { w: "ORDER", c: C.gold }]} at={nx} />
        <TypeOn words={["nikalo.”"]} at={nx + 12} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4 BLIND - "Agar fire wahi start ho jahan kisi ka attention hi nahi hai... toh first response kya hai? */
/*            Chef notice kare? Ya pehle system react kare?"             */
/* ------------------------------------------------------------------ */
export const R4Blind: React.FC = () => {
  const f = useCurrentFrame();
  const ag = at("blind", "agar");
  const ja = at("blind", "jahan");
  const fi = at("blind", "first");
  const ch = at("blind", "chef");
  const ya = at("blind", "ya");
  const sy = at("blind", "system");
  const LEN = R_LEN.blind;
  const LINE: Cam = { z: 1.32, cx: 460, cy: 1180, ay: 1250 };
  const CORNER: Cam = { z: 2.0, cx: HOT.x - 70, cy: HOT.y - 16, ay: 1270 };
  const UP: Cam = { z: 1.45, cx: UNIT.x + 10, cy: 1070, ay: 1200 };
  let cam = lerpCam(LINE, CORNER, prog(f, ag, ja + 24, E.cam));
  cam = lerpCam(cam, { ...LINE, z: 1.2 }, prog(f, ch - 5, ch + 9, E.cam));
  cam = lerpCam(cam, UP, prog(f, ya - 6, ya + 14, E.cam));
  cam.z += prog(f, ja + 24, ch) * 0.12;
  cam.sx = noise1(f * 0.2, 4) * 1.4;
  const hot = ip(f, [0, ja, fi], [0.4, 0.7, 1]);
  const flame = ip(f, [fi - 6, ch, LEN], [0, 0.55, 0.85], E.inOut);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f + 1100} tickets={8} steam={1} flare={Math.max(flareAt(f, ch + 2) * 0.9, flareAt(f, 20) * 0.5)} pan={0.5} aside={1} hot={hot} flame={flame} corner={prog(f, ag, ja + 24) * (1 - prog(f, ch - 5, ch + 9)) + prog(f, ya - 6, ya + 14)} smoke={ip(f, [ja, ch, LEN], [0.1, 0.4, 0.6])} outline={prog(f, sy, sy + 12, E.out)} />
      </CamView>
      <TopFade to={880} />
      <Stack top={380}>
        <TypeOn words={["Agar", "fire", "wahi", "start", "ho"]} at={ag} out={fi - 6} perLetter={0.8} color={C.fa} />
        <TypeOn words={["jahan", "kisi", "ka"]} at={ja} out={fi - 6} color={C.fa} />
        <Display words={[{ w: "ATTENTION", c: C.gold }, "NAHI…"]} at={ja + 14} out={fi - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["toh"]} at={fi} out={ch - 5} color={C.fa} />
        <Display words={["FIRST", { w: "RESPONSE", c: C.gold }]} at={fi + 4} out={ch - 5} />
        <Display words={["KYA", "HAI?"]} at={fi + 16} out={ch - 5} />
      </Stack>
      <Stack top={380}>
        <Display words={["CHEF"]} at={ch} out={ya - 5} />
        <TypeOn words={["notice", "kare?"]} at={ch + 8} out={ya - 5} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Ya", "pehle"]} at={ya} color={C.fa} />
        <Display words={[{ w: "SYSTEM", c: C.gold }]} at={sy} />
        <TypeOn words={["react", "kare?"]} at={sy + 10} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5 LOSS - "Ek incident means: Kitchen stop. Orders cancel. Aur customers? Woh reopening tak wait nahi karte." */
/* ------------------------------------------------------------------ */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; n: string; label: string; p: number; gold?: boolean; children: React.ReactNode }> = ({ x, y, w = 398, h = 300, n, label, p, gold, children }) => (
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
      border: `1.5px solid ${gold ? C.gold : "rgba(250,250,250,0.12)"}`,
      boxShadow: gold ? "0 0 36px rgba(240,178,66,0.2)" : "0 24px 60px rgba(0,0,0,0.6)",
      opacity: p,
      translate: `0 ${(1 - p) * 40}px`,
      scale: `${0.94 + 0.06 * p}`,
      filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
    }}
  >
    <svg width={w} height={h - 80} viewBox={`0 0 ${w} ${h - 80}`} style={{ position: "absolute", left: 0, top: 0 }}>
      {children}
    </svg>
    <div style={{ position: "absolute", left: 22, bottom: 20, fontFamily: FONT.sans, fontWeight: 600, fontSize: 30, color: C.fa, letterSpacing: "-0.01em" }}>
      <span style={{ color: C.gold, marginRight: 10 }}>{n}</span>
      {label}
    </div>
  </div>
);

export const R5Loss: React.FC = () => {
  const f = useCurrentFrame();
  const inc = at("loss", "incident");
  const st = at("loss", "stop");
  const ca = at("loss", "cancel");
  const cu = at("loss", "customers");
  const wa = at("loss", "wait");
  const X = SAFE.x0;
  const Y = 740;
  const tp = (a: number) => prog(f, a, a + 12, E.out);
  const stamp = prog(f, ca + 12, ca + 18, E.out);
  const swing = Math.sin(f * 0.07) * 4;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Tile x={X} y={Y} n="01" label="Kitchen stop" p={tp(st)}>
        {/* a cold range: no flame, valve shut, hood lamp off */}
        <polygon points="30,34 368,34 340,0 58,0" fill="#4a5058" />
        <rect x={30} y={34} width={338} height={12} fill="#2b2f35" />
        <rect x={150} y={46} width={98} height={7} rx={3} fill="#5a6068" />
        <rect x={40} y={150} width={318} height={70} fill="#3a3f46" />
        <rect x={40} y={142} width={318} height={10} rx={3} fill="#aab0b7" />
        <rect x={70} y={132} width={258} height={8} fill="#121416" />
        <path d="M110 126 Q 170 184 230 126 Z" fill="#5a6068" />
        <path d="M110 126 H230" stroke="#c9ced4" strokeWidth={3} />
        <path d="M110 126 q-14 -6 -14 6 M230 126 q14 -6 14 6" stroke="#8d949a" strokeWidth={5} fill="none" strokeLinecap="round" />
        {[100, 160, 220, 280].map((x) => (
          <g key={x}>
            <circle cx={x} cy={186} r={13} fill="#121416" stroke="#6a7078" strokeWidth={1.6} />
            <rect x={x - 1.5} y={175} width={3} height={11} fill="#c9ced4" />
          </g>
        ))}
        <rect x={0} y={92} width={398} height={9} fill="#9a7a14" />
        <rect x={300} y={78} width={38} height={10} rx={4} fill={REAL.lampRed} />
        <rect x={290} y={86} width={22} height={20} rx={3} fill="#8d949a" />
      </Tile>
      <Tile x={X + 422} y={Y} n="02" label="Orders cancel" p={tp(ca)}>
        <g transform="rotate(-4 199 110)">
          <rect x={124} y={14} width={150} height={196} fill="#f4f2ea" />
          <rect x={124} y={14} width={150} height={26} fill="#dedbd0" />
          <rect x={140} y={22} width={70} height={8} rx={4} fill="#8a877c" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x={140} y={58 + i * 26} width={i % 2 ? 70 : 92} height={7} rx={3.5} fill="#8a877c" />
              <rect x={244} y={58 + i * 26} width={16} height={7} rx={3.5} fill="#8a877c" />
            </g>
          ))}
        </g>
        <g transform={`translate(199 118) rotate(-14) scale(${1.8 - 0.8 * stamp})`} opacity={stamp}>
          <rect x={-112} y={-27} width={224} height={54} rx={7} fill="rgba(12,13,15,0.85)" stroke={REAL.lampRed} strokeWidth={5} />
          <text x={0} y={14} textAnchor="middle" fontFamily="FK Anton" fontSize={38} letterSpacing="0.05em" fill={REAL.lampRed}>
            CANCELLED
          </text>
        </g>
      </Tile>
      <Tile x={X} y={Y + 324} w={820} h={340} n="03" label="Customers" p={tp(cu)} gold={f >= wa}>
        {/* the dining room, lights off: empty tables, the sign on the door */}
        <rect x={0} y={206} width={820} height={54} fill="#141618" />
        <rect x={0} y={204} width={820} height={3} fill="#2b2f35" />
        {[150, 400].map((x) => (
          <g key={x}>
            <rect x={x - 70} y={150} width={140} height={9} rx={3} fill="#5a4636" />
            <rect x={x - 5} y={159} width={10} height={48} fill="#3a2d22" />
            <rect x={x - 34} y={204} width={68} height={6} rx={3} fill="#3a2d22" />
            {[-1, 1].map((d) => (
              <g key={d}>
                <rect x={x + d * 104 - 22} y={166} width={44} height={8} rx={3} fill="#2f343c" />
                <rect x={x + d * 104 + (d < 0 ? -24 : 16)} y={110} width={8} height={62} rx={3} fill="#2f343c" />
                <path d={`M${x + d * 104 - 18} 174 V206 M${x + d * 104 + 18} 174 V206`} stroke="#23272c" strokeWidth={5} />
              </g>
            ))}
            <rect x={x - 12} y={130} width={24} height={20} rx={3} fill="#e9e6dc" opacity={0.5} />
          </g>
        ))}
        {/* glass door with the sign */}
        <rect x={610} y={26} width={150} height={180} rx={4} fill="#0f1317" stroke="#4a5058" strokeWidth={4} />
        <rect x={744} y={104} width={8} height={36} rx={4} fill="#8d949a" />
        <g transform={`rotate(${swing} 685 50)`}>
          <path d="M685 50 L652 84 M685 50 L718 84" stroke="#c9ced4" strokeWidth={2} />
          <circle cx={685} cy={50} r={4} fill="#c9ced4" />
          <rect x={632} y={84} width={106} height={48} rx={6} fill="#f4f2ea" />
          <text x={685} y={117} textAnchor="middle" fontFamily="FK Anton" fontSize={30} letterSpacing="0.06em" fill={REAL.lampRed}>
            CLOSED
          </text>
        </g>
      </Tile>
      <Stack top={380}>
        <TypeOn words={["Ek", "incident", "means:"]} at={inc} out={cu - 6} color={C.fa} />
        <TypeOn words={["Kitchen", { w: "stop.", c: C.gold }]} at={st} out={cu - 6} color={C.fa} size={64} />
        <TypeOn words={["Orders", { w: "cancel.", c: C.gold }]} at={ca} out={cu - 6} color={C.fa} size={64} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Aur", "customers?"]} at={cu} color={C.fa} />
        <Display words={["WAIT", { w: "NAHI", c: C.gold }, "KARTE."]} at={wa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6 PRODUCT - "The Fire Knight ka protection system"                   */
/* ------------------------------------------------------------------ */
export const R6Product: React.FC = () => {
  const f = useCurrentFrame();
  const tf = at("product", "tfk");
  const pr = at("product", "protection");
  const p = prog(f, 0, 16, E.out);
  const sweep = ip(f, [pr - 6, pr + 30], [-30, 130], E.inOut);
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
        <Img src={staticFile("product/protector.webp")} style={{ position: "absolute", left: (CW - W) / 2, top: (CH - Hh) / 2 + 10, width: W, height: Hh, scale: `${1 + prog(f, 0, R_LEN.product) * 0.035}` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.12) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.28) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 120, top: CT + CH + 34, opacity: prog(f, pr + 6, pr + 18) }}>
        <Label style={{ color: C.silver }}>
          The Protector <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={380}>
        <TypeOn words={["The", "Fire", "Knight", "ka"]} at={tf} color={C.fa} />
        <Display words={[{ w: "PROTECTION", c: C.gold }]} at={pr} />
        <Display words={["SYSTEM"]} at={pr + 6} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7 SYSTEM - "risk area ko monitor karne, fire ko early detect karne aur automatic response */
/*             initiate karne ke liye designed hai."                     */
/* ------------------------------------------------------------------ */
export const R7System: React.FC = () => {
  const f = useCurrentFrame();
  const ra = at("system", "riskArea");
  const mo = at("system", "monitor");
  const ea = at("system", "early");
  const de = at("system", "detect");
  const au = at("system", "auto");
  const ds = at("system", "designed");
  const LEN = R_LEN.system;
  const cam: Cam = { z: 1.24 + prog(f, 0, LEN) * 0.08, cx: 860, cy: 1110, ay: 1206, sx: f >= au && f < LEN - 20 ? noise1(f * 0.8, 2) * 1.1 : 0 };
  const hot = ip(f, [0, ea, de], [0.5, 0.8, 1]);
  const flame = ip(f, [ea - 4, de + 6, au + 16, au + 52], [0, 0.6, 0.7, 0], E.inOut);
  const sense = ip(f, [ra - 4, ra + 8, au - 2, au + 8], [0, 1, 1, 0]);
  const alarm = f >= au ? 1 : 0;
  const mist = prog(f, au + 10, au + 34, E.out);
  const h = toScreen(cam, HOT.x, HOT.y - 24);
  const rp = prog(f, de, de + 10, E.out) * (1 - prog(f, au - 4, au + 4));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CamView cam={cam}>
        <Kitchen t={f + 1700} tickets={8} steam={0.8} pan={0.3} aside={1} hot={hot * (1 - prog(f, au + 20, au + 56))} flame={flame} smoke={ip(f, [ea, de, au + 50, LEN], [0.1, 0.45, 0.5, 0.2])} protector={1} sense={sense} alarm={alarm} mist={mist} corner={1} />
      </CamView>
      <TopFade to={880} />
      <Reticle x={h.x - 90} y={h.y - 90} w={180} h={170} p={rp} color={C.gold} len={28} thick={3} />
      <Stack top={380}>
        <TypeOn words={["Risk", "area", "ko"]} at={ra} out={ea - 6} color={C.fa} />
        <Display words={[{ w: "MONITOR.", c: C.gold }]} at={mo} out={ea - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Fire", "ko", "early"]} at={ea} out={au - 6} color={C.fa} />
        <Display words={[{ w: "DETECT.", c: C.gold }]} at={de} out={au - 6} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "AUTOMATIC", c: C.gold }]} at={au} />
        <Display words={["RESPONSE."]} at={au + 8} />
        <TypeOn words={["ke", "liye", "designed", "hai."]} at={ds - 12} weight={500} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 8 CLOSE - "Par ek sawaal aur add karo: kya mera restaurant khud respond kar sakta hai?" */
/* ------------------------------------------------------------------ */
export const R8Close: React.FC = () => {
  const f = useCurrentFrame();
  const sa = at("close", "sawaal");
  const ad = at("close", "add");
  const me = at("close", "mera");
  const kh = at("close", "khud");
  const rows = ["Food quality", "Gas", "Inventory", "Reviews"];
  const card = prog(f, 0, 14, E.out);
  const add = prog(f, ad, ad + 14, E.out);
  const CT = 800;
  const RH = 104;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <div
        style={{
          position: "absolute",
          left: 150,
          top: CT,
          width: 780,
          padding: "22px 0",
          borderRadius: 34,
          background: "linear-gradient(180deg, #15171b 0%, #0b0c0e 100%)",
          border: "1.5px solid rgba(250,250,250,0.12)",
          boxShadow: "0 40px 110px rgba(0,0,0,0.7)",
          opacity: card,
          translate: `0 ${(1 - card) * 60}px`,
          fontFamily: FONT.sans,
        }}
      >
        <div style={{ padding: "4px 36px 14px", fontWeight: 600, fontSize: 24, letterSpacing: "0.18em", color: C.ash }}>DAILY CHECK</div>
        {rows.map((r, i) => {
          const p = prog(f, 4 + i * 5, 14 + i * 5, E.out);
          const tk = prog(f, 12 + i * 6, 20 + i * 6, E.out);
          return (
            <div key={r} style={{ height: RH, display: "flex", alignItems: "center", padding: "0 36px", borderTop: "1px solid rgba(250,250,250,0.08)", opacity: p, translate: `${(1 - p) * 30}px 0` }}>
              <span style={{ fontWeight: 600, fontSize: 40, color: C.fa, letterSpacing: "-0.01em", flex: 1 }}>{r}</span>
              <svg width={52} height={52} viewBox="0 0 24 24" style={{ scale: `${1.5 - 0.5 * tk}`, opacity: tk }}>
                <circle cx={12} cy={12} r={11} fill="#fafafa" />
                <path d="M6.5 12.5 10.5 16.5 17.5 8" fill="none" stroke="#0b0b0b" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          );
        })}
        {/* the one more question */}
        <div
          style={{
            height: RH * add,
            overflow: "hidden",
            opacity: add,
          }}
        >
          <div style={{ height: RH, display: "flex", alignItems: "center", padding: "0 36px", borderTop: `1.5px solid ${C.gold}`, background: `rgba(240,178,66,${0.08 + 0.06 * Math.sin(f * 0.2)})` }}>
            <span style={{ fontWeight: 700, fontSize: 40, color: C.gold, letterSpacing: "-0.01em", flex: 1 }}>Fire response</span>
            <div style={{ width: 52, height: 52, borderRadius: "50%", border: `3px dashed ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontSize: 34, color: C.gold, lineHeight: 1 }}>?</div>
          </div>
        </div>
      </div>
      <Stack top={380}>
        <TypeOn words={["Par", "ek", "sawaal", "aur"]} at={sa} out={me - 6} color={C.fa} />
        <Display words={[{ w: "ADD", c: C.gold }, "KARO:"]} at={ad} out={me - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Kya", "mera", "restaurant"]} at={me} color={C.fa} />
        <Display words={[{ w: "KHUD", c: C.gold }, "RESPOND"]} at={kh} />
        <TypeOn words={["kar", "sakta", "hai?"]} at={kh + 14} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9 END - "Usko protect karne ka decision kal par mat chhodiye. The Fire Knight." */
/* ------------------------------------------------------------------ */
const EMBLEM_H = 300;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 450;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

export const R9End: React.FC = () => {
  const f = useCurrentFrame();
  const dc = at("end", "decision");
  const kl = at("end", "kal");
  const mt = at("end", "mat");
  const lg = at("end", "logo");
  const dm = at("end", "dm");
  const out = prog(f, lg - 10, lg - 2);
  const em = prog(f, lg, lg + 16, E.out);
  const sheen = ip(f, [lg + 12, lg + 40], [-30, 130], E.inOut);
  const wm = prog(f, lg + 8, lg + 22, E.out);
  const tag = prog(f, lg + 20, lg + 32, E.out);
  const cta = prog(f, dm - 6, dm + 8, E.out);
  const num = prog(f, dm + 8, dm + 20, E.out);
  const emblemSrc = staticFile("brand/emblem.png");
  const top = 400;
  const tagTop = top + EMBLEM_H + 40 + WORD_H + 36;
  // the kitchen after closing: lights off, the unit awake on the ceiling
  const cam: Cam = { z: 1.0 + prog(f, 0, lg) * 0.06, cx: 620, cy: 1180, ay: 1236 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ opacity: 1 - out, filter: out > 0 ? `blur(${out * 12}px)` : undefined }}>
        <CamView cam={cam}>
          <Kitchen t={f + 2400} lights={0.2} gas={0} fryer={0} tandoor={0.25} steam={0} tickets={0} aside={1} protector={1} awake={1} sense={ip(f, [mt, mt + 12], [0, 0.7])} corner={0.6} />
        </CamView>
        <TopFade to={880} />
        <Stack top={380}>
          <TypeOn words={["Protect", "karne", "ka", "decision"]} at={dc} perLetter={0.8} color={C.fa} />
          <Display words={[{ w: "“KAL”", c: C.gold }, "PAR"]} at={kl} />
          <Display words={["MAT", "CHHODIYE."]} at={mt} />
        </Stack>
      </AbsoluteFill>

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
      {/* the script's own closing line */}
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop, textAlign: "center", fontFamily: FONT.sans, fontWeight: 500, fontSize: 36, lineHeight: 1.28, letterSpacing: "-0.01em", color: C.fa, opacity: tag, translate: `0 ${(1 - tag) * 14}px` }}>
        Because fire safety isn’t just
        <br />
        about saving the kitchen.
        <br />
        It’s about keeping the <span style={{ color: C.gold }}>business running.</span>
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop + 176, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: cta, translate: `0 ${(1 - cta) * 24}px` }}>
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

/** Ceiling line, for overlays. */
export const CEILING = CEIL;
