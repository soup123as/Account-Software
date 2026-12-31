import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, E, FONT, SAFE, TYPE, ip, noise1, prog } from "../fk/theme";
import { Display, Label, Stack, TypeOn } from "../fk/ui";
import { Cam, toScreen } from "../shop/fx";
import { TopFade } from "../shop/scenes1";
import { ON_LEAD, Shot, leave, move, push } from "../ghar/kit";
import { Tag } from "../taala/kit";
import { BOARD, Factory, HOT, PANEL } from "./Factory";
import { Exterior, Office } from "./Places";
import { R_LEN, R_START, w } from "./timing";

const WIDE: Cam = { z: 1, cx: 540, cy: 1180, ay: 1190 };
const GEN_C: Cam = { z: 2.2, cx: HOT.x, cy: HOT.y, ay: 1340 };
const RANGER_C: Cam = { z: 1.8, cx: 285, cy: 1275, ay: 1300 };
const DESK: Cam = { z: 1, cx: 540, cy: 1180, ay: 1180 };

/* ------------------------------------------------------------------ */
/* 1 HOOK - "New Year ki subah aapke business ka revenue zero ho       */
/* jaaye… lekin expenses wahi rahein, toh?"                            */
/* Frame 0 is the poster: 1 January on the wall calendar, the output   */
/* counter at 0000, the machine and the generator burnt out.           */
/* ------------------------------------------------------------------ */
export const ActHook: React.FC = () => {
  const f = useCurrentFrame();
  const a = w("hook", "a", 1, 16);
  const LEN = R_LEN.hook;
  let cam: Cam = push({ z: 1.3, cx: 600, cy: 1120, ay: 1220 }, f, 0, a[11] - 10, 0.04);
  cam = move(cam, WIDE, f, a[11] - 10, a[13] + 14);
  cam = push(cam, f, a[13] + 14, LEN, 0.03);
  const o1 = leave(a[11]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.3}>
        <Factory t={f} lights={0} run={0} gen={0} jan={1} count={0} burnt={1} dawn={1} smoke={0.3} uid="fh" />
      </Shot>
      <TopFade to={820} />
      <Stack top={380}>
        <TypeOn words={["New", "Year", "ki", "subah"]} at={-90} out={o1} color={C.fa} />
        <TypeOn words={["aapke", "business", "ka"]} at={-70} out={o1} color={C.fa} />
        <Display words={["REVENUE", { w: "ZERO", c: C.gold }]} at={-50} out={o1} />
        <TypeOn words={["ho", "jaaye…"]} at={-30} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["lekin", "expenses"]} heard={a.slice(11, 13)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "WAHI", c: C.gold }, "RAHEIN,"]} heard={a.slice(13, 15)} out={LEN - 7} />
        <TypeOn words={["toh?"]} heard={a.slice(15, 16)} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2-3 EVE - "31st December. Employees ghar ja chuke hain."            */
/* The calendar goes back a day: the floor is working, the counter is  */
/* climbing. Then the shift ends and the lamps go out one by one.      */
/* ------------------------------------------------------------------ */
export const EVE_LEN = R_LEN.date + R_LEN.gone;
export const ActEve: React.FC = () => {
  const f = useCurrentFrame();
  const b = w("date", "b", 1, 2);
  const c = w("date", "c", 1, 5);
  const cut = R_START.gone - R_START.date;
  const cam = push(WIDE, f, 0, EVE_LEN, 0.05);
  const off = prog(f, c[1] - 4, c[3] + 10, E.inOut);
  const o1 = leave(c[0]);
  const inside = f >= cut;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {!inside && (
        <Shot cam={push({ z: 1, cx: 540, cy: 1180, ay: 1180 }, f, 0, cut, 0.06)} glow={0.4}>
          <Exterior t={f} lit={1} fw={1} uid="xe" />
        </Shot>
      )}
      {inside && (
        <Shot cam={cam} glow={0.36}>
          <Factory t={f} lights={1 - 0.7 * off} run={1 - prog(f, cut + 2, c[1] + 6)} gen={1} jan={0} count={1846} uid="fe" />
        </Shot>
      )}
      <TopFade to={800} />
      <Stack top={380}>
        <Display words={["31ST", { w: "DECEMBER.", c: C.gold }]} heard={b} out={o1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Employees"]} heard={c.slice(0, 1)} out={EVE_LEN - 7} color={C.fa} />
        <Display words={[{ w: "GHAR", c: C.gold }, "JA", "CHUKE"]} heard={c.slice(1, 4)} out={EVE_LEN - 7} />
        <TypeOn words={["hain."]} heard={c.slice(4, 5)} out={EVE_LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4 PLAN - "Aap naye saal ke sales targets bana rahe ho."             */
/* ------------------------------------------------------------------ */
export const ActPlan: React.FC = () => {
  const f = useCurrentFrame();
  const d = w("plan", "d", 1, 9);
  const LEN = R_LEN.plan;
  const cam = push(DESK, f, 0, LEN, 0.05);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.3}>
        <Office t={f} title="2027 TARGETS" lines={["Sales", "New orders", "New clients"]} n={ip(f, [d[1], d[8] + 6], [0, 3])} chart={prog(f, d[4] - 4, d[8] + 8)} uid="p1" />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Aap", "naye", "saal", "ke"]} heard={d.slice(0, 4)} out={LEN - 7} color={C.fa} />
        <Display words={["SALES", { w: "TARGETS", c: C.gold }]} heard={d.slice(4, 6)} out={LEN - 7} />
        <TypeOn words={["bana", "rahe", "ho."]} heard={d.slice(6, 9)} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5-6 GENERATOR - "Lekin factory mein chal rahe generator ke andar ek */
/* fault develop ho raha hai. Overheating se aag lagti hai."           */
/* The dark floor, the set still running; the camera goes into its     */
/* engine bay, where the exhaust side is getting hotter. On "aag" the  */
/* loom beside it catches.                                             */
/* ------------------------------------------------------------------ */
export const GEN_LEN = R_LEN.fault + R_LEN.fire;
export const ActGen: React.FC = () => {
  const f = useCurrentFrame();
  const e = w("fault", "e", 1, 14);
  const g = w("fault", "f", 1, 5);
  let cam = push(WIDE, f, 0, e[3] - 6, 0.03);
  cam = move(cam, GEN_C, f, e[3] - 6, e[7] + 10);
  cam = push(cam, f, e[7] + 10, GEN_LEN, 0.05);
  const heat = ip(f, [e[8] - 6, g[0], g[2]], [0, 0.6, 1]);
  const fire = prog(f, g[2] - 3, GEN_LEN + 20, E.out) * 0.55;
  const o1 = leave(g[0], true);
  const hot = toScreen(cam, HOT.x, HOT.y);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.36}>
        <Factory t={f} lights={0.34} run={0} gen={1} jan={0} count={1846} heat={heat} fire={fire} smoke={0.5 * prog(f, g[0], GEN_LEN)} board={1 - prog(f, e[3] - 6, e[5])} uid="fg" />
      </Shot>
      <TopFade to={940} />
      <Tag x={hot.x + 70} y={hot.y - 150} p={prog(f, g[0] - ON_LEAD, g[0] + 8) * (1 - prog(f, g[2] + 6, g[2] + 14))}>
        Overheating
      </Tag>
      <Stack top={380}>
        <TypeOn words={["Lekin", "factory", "mein", "chal", "rahe"]} heard={e.slice(0, 5)} out={o1} color={C.fa} />
        <TypeOn words={["generator", "ke", "andar"]} heard={e.slice(5, 8)} out={o1} color={C.fa} />
        <Display words={["EK", { w: "FAULT", c: C.gold }]} heard={e.slice(8, 10)} out={o1} />
        <TypeOn words={["develop", "ho", "raha", "hai."]} heard={e.slice(10, 14)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Overheating", "se"]} heard={g.slice(0, 2)} out={GEN_LEN - 7} color={C.fa} />
        <Display words={[{ w: "AAG", c: C.gold }, "LAGTI", "HAI."]} heard={g.slice(2, 5)} out={GEN_LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7 DAMAGE - "Jab tak kisi ko pata chalta hai, machinery damage ho    */
/* chuki hai."                                                         */
/* ------------------------------------------------------------------ */
export const ActDamage: React.FC = () => {
  const f = useCurrentFrame();
  const g = w("damage", "g", 1, 12);
  const LEN = R_LEN.damage;
  const cam = push({ ...WIDE, cx: 520 }, f, 0, LEN, 0.05);
  const o1 = leave(g[7], true);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.4}>
        <Factory t={f + 200} lights={0.3} run={0} gen={1 - prog(f, 10, 40)} jan={0} count={1846} heat={1} fire={0.6 + 0.4 * prog(f, 0, g[4])} spread={ip(f, [g[1], g[10] + 10], [0, 1])} smoke={0.6 + 0.4 * prog(f, 0, LEN)} uid="fd" />
      </Shot>
      <TopFade to={820} />
      <Stack top={380}>
        <TypeOn words={["Jab", "tak", "kisi", "ko"]} heard={g.slice(0, 4)} out={o1} color={C.fa} />
        <TypeOn words={["pata", "chalta", "hai,"]} heard={g.slice(4, 7)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "MACHINERY", c: C.gold }]} heard={g.slice(7, 8)} out={LEN - 7} />
        <Display words={["DAMAGE"]} heard={g.slice(8, 9)} out={LEN - 7} />
        <TypeOn words={["ho", "chuki", "hai."]} heard={g.slice(9, 12)} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 8 EXPECT - "Naye saal mein naye targets, naye orders, nayi          */
/* achievements expect ki hongi…"                                      */
/* ------------------------------------------------------------------ */
export const ActExpect: React.FC = () => {
  const f = useCurrentFrame();
  const h = w("expect", "h", 1, 11);
  const LEN = R_LEN.expect;
  const cam = push({ ...DESK, z: 1.06 }, f, 0, LEN, 0.05);
  const n = prog(f, h[3], h[4] + 8) + prog(f, h[5], h[6] + 8) + prog(f, h[7], h[8] + 10);
  const o1 = leave(h[9], true);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.3}>
        <Office t={f + 300} title="NAYA SAAL 2027" lines={["Naye targets", "Naye orders", "Nayi achievements"]} n={n} uid="p2" />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Naye", "saal", "mein"]} heard={h.slice(0, 3)} out={o1} color={C.fa} />
        <TypeOn words={["naye", "targets,", "naye", "orders,"]} heard={h.slice(3, 7)} out={o1} color={C.fa} />
        <TypeOn words={["nayi", "achievements"]} heard={h.slice(7, 9)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "EXPECT", c: C.gold }, "KI"]} heard={h.slice(9, 11)} out={LEN - 7} />
        <Display words={["HONGI…"]} heard={[h[10] + 6]} out={LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9-10 AFTER - "…aisa nuksaan toh nahi. Aag toh bujh gayi. Lekin ab   */
/* production ka kya?"                                                 */
/* The morning after: the set and the machine burnt out, the counter   */
/* at 0000.                                                            */
/* ------------------------------------------------------------------ */
export const AFTER_LEN = R_LEN.loss + R_LEN.prod;
export const ActAfter: React.FC = () => {
  const f = useCurrentFrame();
  const h = w("loss", "h", 12, 15);
  const i = w("loss", "i", 1, 9);
  const cut = i[0] - 8;
  let cam: Cam = push({ z: 1.3, cx: 600, cy: 1120, ay: 1220 }, f, cut, i[4] - 10, 0.04);
  cam = move(cam, { z: 1.5, cx: 640, cy: 1090, ay: 1210 }, f, i[4] - 10, i[6] + 12);
  cam = push(cam, f, i[6] + 12, AFTER_LEN, 0.04);
  const o1 = leave(i[0]);
  const o2 = leave(i[4]);
  const bd = toScreen(cam, BOARD.x, BOARD.y);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {f < cut ? (
        <Shot cam={push({ z: 1, cx: 540, cy: 1180, ay: 1180 }, f, 0, cut, 0.05)} glow={0.36}>
          <Exterior t={f + 300} lit={0.12} dawn={1} smoke={0.9} uid="xa" />
        </Shot>
      ) : (
        <Shot cam={cam} glow={0.3}>
          <Factory t={f + 500} lights={0} run={0} gen={0} jan={1} count={0} burnt={1} dawn={1} smoke={ip(f, [0, AFTER_LEN], [0.4, 0.15])} uid="fa" />
        </Shot>
      )}
      <TopFade to={820} />
      <Stack top={380}>
        <TypeOn words={["aisa"]} heard={h.slice(0, 1)} out={o1} color={C.fa} />
        <Display words={[{ w: "NUKSAAN", c: C.gold }]} heard={h.slice(1, 2)} out={o1} />
        <TypeOn words={["toh", "nahi."]} heard={h.slice(2, 4)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Aag", "toh", "bujh", "gayi."]} heard={i.slice(0, 4)} out={o2} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Lekin", "ab"]} heard={i.slice(4, 6)} out={AFTER_LEN - 7} color={C.fa} />
        <Display words={[{ w: "PRODUCTION", c: C.gold }]} heard={i.slice(6, 7)} out={AFTER_LEN - 7} />
        <TypeOn words={["ka", "kya?"]} heard={i.slice(7, 9)} out={AFTER_LEN - 7} color={C.fa} />
      </Stack>
      <div style={{ position: "absolute", left: bd.x - 262, top: bd.y - 90, width: 540, height: 180, borderRadius: 14, border: `3px solid ${C.gold}`, opacity: prog(f, i[6] - ON_LEAD, i[6] + 8) * 0.9 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 11-12 BILLS - "Pending orders. Customer commitments. Employees ki   */
/* salaries. Machine ki EMI. Expenses ko toh chhutti nahi milti."      */
/* Four things that stay due while the floor is shut.                  */
/* ------------------------------------------------------------------ */
const TILE_W = 396;
const TILE_H = 262;
const Tile: React.FC<{ i: number; f: number; on: number; due: number; newest: boolean; children: React.ReactNode }> = ({ i, f, on, due, newest, children }) => {
  const p = prog(f, on - ON_LEAD, on + 10, E.out);
  const d = prog(f, due, due + 8, E.out);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 130 + (i % 2) * (TILE_W + 28), top: 800 + Math.floor(i / 2) * (TILE_H + 28), width: TILE_W, height: TILE_H, borderRadius: 22, background: `radial-gradient(120% 90% at 30% 0%, ${["#16365c", "#5a3312", "#12472f", "#3a2a66"][i]} 0%, #0d1016 70%)`, boxShadow: "0 18px 40px rgba(0,0,0,0.6)", border: `2px solid ${newest ? C.gold : "rgba(250,250,250,0.12)"}`, opacity: p, translate: `0 ${(1 - p) * 40}px`, scale: `${0.94 + 0.06 * p}`, overflow: "hidden" }}>
      <svg width={TILE_W} height={TILE_H} viewBox={`0 0 ${TILE_W} ${TILE_H}`} style={{ position: "absolute", inset: 0 }}>
        {children}
      </svg>
      <div style={{ position: "absolute", right: 16, top: 16, padding: "6px 14px 4px", borderRadius: 8, background: "#E3281C", fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, letterSpacing: "0.14em", color: "#fff", opacity: d, scale: `${1.5 - 0.5 * d}`, rotate: "-6deg" }}>DUE</div>
    </div>
  );
};

export const BILLS_LEN = R_LEN.bills + R_LEN.chhutti;
export const ActBills: React.FC = () => {
  const f = useCurrentFrame();
  const j = w("bills", "j", 1, 10);
  const k = w("bills", "k", 1, 6);
  const on = [j[0], j[2], j[4], j[7]];
  const newest = on.reduce((acc, h, i) => (f >= h - ON_LEAD ? i : acc), 0);
  const o1 = leave(k[0]);
  const due = (i: number) => k[0] - ON_LEAD + i * 4;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Tile i={0} f={f} on={on[0]} due={due(0)} newest={newest === 0 && f < k[0]}>
        {[0, 1, 2].map((n) => (
          <g key={n} transform={`translate(${96 + n * 22} ${62 + n * 26}) rotate(${-6 + n * 5})`}>
            <rect width={170} height={112} rx={6} fill="#efe9da" stroke="#b9b19c" strokeWidth={2} />
            <rect x={14} y={14} width={76} height={12} fill="#1b1b1b" />
            {[0, 1, 2, 3].map((r) => (
              <rect key={r} x={14} y={40 + r * 16} width={142 - r * 14} height={6} fill="#8a857a" />
            ))}
          </g>
        ))}
      </Tile>
      <Tile i={1} f={f} on={on[1]} due={due(1)} newest={newest === 1 && f < k[0]}>
        <rect x={62} y={96} width={170} height={96} rx={6} fill="#d8dde2" />
        <path d="M232 122 H292 L322 156 V192 H232 Z" fill="#c0392b" />
        <path d="M244 132 H286 L306 156 H244 Z" fill="#1c2630" />
        <circle cx={112} cy={198} r={24} fill="#111" stroke="#666" strokeWidth={6} />
        <circle cx={276} cy={198} r={24} fill="#111" stroke="#666" strokeWidth={6} />
        <rect x={84} y={118} width={126} height={10} fill="#9aa1a8" />
        <rect x={84} y={140} width={96} height={10} fill="#9aa1a8" />
        <circle cx={150} cy={62} r={30} fill="#111" stroke="#efe9da" strokeWidth={5} />
        <path d="M150 44 V62 L164 72" fill="none" stroke="#efe9da" strokeWidth={5} strokeLinecap="round" />
      </Tile>
      <Tile i={2} f={f} on={on[2]} due={due(2)} newest={newest === 2 && f < k[0]}>
        {[0, 1, 2].map((n) => (
          <g key={n} transform={`translate(${70 + n * 16} ${150 - n * 34})`}>
            <rect width={230} height={76} rx={8} fill="#7fae7a" stroke="#3f6b3c" strokeWidth={3} />
            <circle cx={115} cy={38} r={24} fill="#a9cfa4" stroke="#3f6b3c" strokeWidth={3} />
            <text x={115} y={52} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={38} fill="#2c5229">
              ₹
            </text>
            <rect x={14} y={14} width={30} height={10} fill="#3f6b3c" opacity={0.6} />
            <rect x={186} y={52} width={30} height={10} fill="#3f6b3c" opacity={0.6} />
          </g>
        ))}
      </Tile>
      <Tile i={3} f={f} on={on[3]} due={due(3)} newest={newest === 3 && f < k[0]}>
        <rect x={52} y={70} width={292} height={126} rx={18} fill="#f4f4f2" />
        <rect x={72} y={92} width={36} height={36} rx={9} fill="#2f6fd1" />
        <text x={122} y={112} fontFamily={FONT.sans} fontWeight={700} fontSize={22} letterSpacing={2} fill="#6b6f75">
          BANK
        </text>
        <text x={72} y={158} fontFamily={FONT.sans} fontWeight={700} fontSize={26} fill="#141414">
          EMI due on the 5th
        </text>
        <text x={72} y={184} fontFamily={FONT.sans} fontWeight={500} fontSize={22} fill="#6b6f75">
          Machine loan
        </text>
      </Tile>
      <Stack top={380}>
        <TypeOn words={["Pending", "orders."]} heard={j.slice(0, 2)} out={o1} color={C.fa} />
        <TypeOn words={["Customer", "commitments."]} heard={j.slice(2, 4)} out={o1} color={C.fa} />
        <TypeOn words={["Employees", "ki", "salaries."]} heard={j.slice(4, 7)} out={o1} color={C.fa} />
        <TypeOn words={["Machine", "ki", "EMI."]} heard={j.slice(7, 10)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Expenses", "ko", "toh"]} heard={k.slice(0, 3)} out={BILLS_LEN - 7} color={C.fa} />
        <Display words={[{ w: "CHHUTTI", c: C.gold }]} heard={k.slice(3, 4)} out={BILLS_LEN - 7} />
        <TypeOn words={["nahi", "milti."]} heard={k.slice(4, 6)} out={BILLS_LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 13 PRODUCT - "That's where The Ranger comes in."                    */
/* ------------------------------------------------------------------ */
export const ActProduct: React.FC = () => {
  const f = useCurrentFrame();
  const l = w("product", "l", 1, 6);
  const LEN = R_LEN.product;
  const p = prog(f, 0, 16, E.out);
  const sweep = ip(f, [l[3], l[3] + 34], [-30, 130], E.inOut);
  const W = 800;
  const Hh = Math.round((W * 653) / 1428);
  const src = staticFile("product/ranger-cylinder.png");
  const top = 880;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <div style={{ position: "absolute", left: 140, top: top + Hh - 40, width: 800, height: 120, borderRadius: "50%", background: "radial-gradient(ellipse at center, rgba(250,250,250,0.16) 0%, rgba(250,250,250,0) 70%)", opacity: p }} />
      <div style={{ position: "absolute", left: 540 - W / 2, top, width: W, height: Hh, opacity: p, translate: `0 ${(1 - p) * 70}px`, scale: `${1 + prog(f, 0, LEN) * 0.03}`, filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined }}>
        <Img src={src} style={{ width: "100%", height: "100%", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 12}%, rgba(255,255,255,0.5) ${sweep}%, rgba(255,255,255,0) ${sweep + 12}%)`, WebkitMaskImage: `url(${src})`, WebkitMaskSize: "100% 100%", mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 130, top: top + Hh + 70, opacity: prog(f, l[3] + 6, l[3] + 18) }}>
        <Label style={{ color: C.silver }}>
          The Ranger <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={380}>
        <TypeOn words={["That's", "where"]} heard={l.slice(0, 2)} out={LEN - 5} color={C.fa} />
        <Display words={["THE", { w: "RANGER", c: C.gold }]} heard={l.slice(2, 4)} out={LEN - 5} />
        <TypeOn words={["comes", "in."]} heard={l.slice(4, 6)} out={LEN - 5} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 14-16 RANGER - "Advanced heat detection, automatic targeted fire    */
/* suppression aur battery backup, taaki power interruption ke dauraan */
/* bhi system operate kar sake."                                       */
/* The same engine bay with The Ranger on it. The heat detection cable */
/* lights along its length on "heat", the sounder and light on         */
/* "automatic", the vapour from the two nozzles on "suppression". On   */
/* "power" the lamps go out and the panel stays lit.                   */
/* ------------------------------------------------------------------ */
export const RANGER_LEN = R_LEN.heat + R_LEN.spray + R_LEN.backup;
export const ActRanger: React.FC = () => {
  const f = useCurrentFrame();
  const m = w("heat", "m", 1, 20);
  let cam = push(RANGER_C, f, 0, m[7] - 6, 0.04);
  cam = move(cam, { ...RANGER_C, z: 1.66, cx: 300, cy: 1262 }, f, m[7] - 6, m[10] + 10);
  cam = push(cam, f, m[10] + 10, RANGER_LEN, 0.04);
  const agent = prog(f, m[5] - 2, m[5] + 28); // from "fire": the take runs straight on into "aur battery backup"
  const out = prog(f, m[6], m[6] + 42);
  const cutPower = prog(f, m[11] - 3, m[11] + 5);
  const flick = f > m[11] - 3 && f < m[11] + 5 ? 0.5 + 0.5 * noise1(f * 2.3, 3) : 1;
  const alarm = prog(f, m[3] - ON_LEAD, m[3] + 4) * (1 - prog(f, m[7] + 10, m[7] + 22));
  const o1 = leave(m[3]);
  const o2 = leave(m[7]);
  const o3 = leave(m[10]);
  const pn = toScreen(cam, PANEL.x, PANEL.y);
  const cy = toScreen(cam, 265, 1165);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.38}>
        <Factory t={f + 900} lights={0.36 * (1 - cutPower) * flick} run={0} gen={1 - cutPower} jan={0} count={1846} heat={0.9 * (1 - 0.8 * out)} fire={0.3 * (1 - out)} smoke={0.25 * (1 - out)} ranger={1} sense={prog(f, m[1] - ON_LEAD, m[2] + 12, E.inOut) * (1 - prog(f, m[7], m[7] + 12))} alarm={alarm} agent={agent * (1 - prog(f, m[8] + 8, m[10] + 6))} board={0} uid="fr" />
      </Shot>
      <TopFade to={880} />
      <Tag x={cy.x - 150} y={cy.y + 70} p={prog(f, 2, 12) * (1 - prog(f, m[3] - 8, m[3]))}>
        The Ranger
      </Tag>
      <Tag x={Math.min(pn.x - 60, 700)} y={pn.y + 90} p={prog(f, m[8] - ON_LEAD, m[8] + 8)}>
        Battery backup
      </Tag>
      <Stack top={380}>
        <TypeOn words={["Advanced"]} heard={m.slice(0, 1)} out={o1} color={C.fa} />
        <Display words={[{ w: "HEAT", c: C.gold }, "DETECTION,"]} heard={m.slice(1, 3)} out={o1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["automatic", "targeted"]} heard={m.slice(3, 5)} out={o2} color={C.fa} />
        <Display words={["FIRE", { w: "SUPPRESSION", c: C.gold }]} heard={m.slice(5, 7)} out={o2} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["aur"]} heard={m.slice(7, 8)} out={o3} color={C.fa} />
        <Display words={[{ w: "BATTERY", c: C.gold }, "BACKUP,"]} heard={m.slice(8, 10)} out={o3} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["taaki", "power", "interruption"]} heard={m.slice(10, 13)} out={RANGER_LEN - 7} color={C.fa} />
        <TypeOn words={["ke", "dauraan", "bhi"]} heard={m.slice(13, 16)} out={RANGER_LEN - 7} color={C.fa} />
        <Display words={["SYSTEM", { w: "OPERATE", c: C.gold }]} heard={m.slice(16, 18)} out={RANGER_LEN - 7} />
        <TypeOn words={["kar", "sake."]} heard={m.slice(18, 20)} out={RANGER_LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 17 HOMES - "Ek machine band hone se kitne gharon ki kamai ruk sakti */
/* hai, kabhi calculate kiya hai?"                                     */
/* One stopped machine at the bottom, the homes that live on it above. */
/* Their windows go dark from "kamai".                                 */
/* ------------------------------------------------------------------ */
export const ActHomes: React.FC = () => {
  const f = useCurrentFrame();
  const n = w("homes", "n", 1, 16);
  const LEN = R_LEN.homes;
  const o1 = leave(n[12]);
  const homes = Array.from({ length: 15 }, (_, i) => ({ x: 190 + (i % 5) * 175, y: 900 + Math.floor(i / 5) * 128, i }));
  const M = { x: 540, y: 1352 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="hmSky" cx="0.5" cy="0.62" r="0.6">
            <stop offset="0" stopColor="#14306a" stopOpacity="0.75" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x={0} y={740} width={1080} height={900} fill="url(#hmSky)" />
        {homes.map((h) => {
          const on = prog(f, n[5] - 4 + h.i * 1.6, n[5] + 6 + h.i * 1.6, E.out);
          const order = (h.i * 7) % 15;
          const offp = prog(f, n[8] - 2 + order * 2.2, n[8] + 8 + order * 2.2);
          if (on <= 0) return null;
          return (
            <g key={h.i} opacity={on}>
              <line x1={M.x} y1={M.y - 70} x2={h.x} y2={h.y + 44} stroke={C.gold} strokeWidth={1.5} opacity={0.4 * (1 - 0.75 * offp)} />
              <g transform={`translate(${h.x} ${h.y})`}>
                <path d="M-52 -8 L0 -50 L52 -8 Z" fill="#b5523a" />
                <rect x={-44} y={-8} width={88} height={52} fill="#e7dcc8" opacity={0.9 - 0.45 * offp} />
                <rect x={-30} y={4} width={26} height={26} fill={offp < 1 ? "#ffcf7a" : "#101214"} opacity={0.18 + 0.82 * (1 - offp)} style={offp < 0.6 ? { filter: "drop-shadow(0 0 8px rgba(255,200,110,0.8))" } : undefined} />
                <rect x={8} y={12} width={20} height={32} fill="#5a3a22" />
              </g>
            </g>
          );
        })}
        <g transform={`translate(${M.x} ${M.y})`} opacity={prog(f, n[1] - 6, n[1] + 6)}>
          <rect x={-130} y={-70} width={260} height={140} rx={10} fill="#e4e9ed" />
          <rect x={-130} y={24} width={260} height={46} fill="#1e6fb8" />
          <rect x={-104} y={-48} width={130} height={62} rx={6} fill="#0d1318" stroke="#5d646b" strokeWidth={4} />
          <rect x={52} y={-52} width={56} height={76} rx={5} fill="#2a2f35" />
          <rect x={58} y={-46} width={44} height={30} rx={3} fill="#0c1116" />
          <rect x={100} y={-112} width={14} height={42} rx={3} fill="#33383e" />
          <rect x={100} y={-110} width={14} height={13} fill={f >= n[2] ? "#ff3b2e" : "#7a1512"} style={f >= n[2] ? { filter: "drop-shadow(0 0 8px #ff3b2e)" } : undefined} />
          <rect x={100} y={-83} width={14} height={13} fill={f >= n[2] ? "#145224" : "#3ddc6a"} />
        </g>
      </svg>
      <Stack top={380}>
        <TypeOn words={["Ek", "machine", "band", "hone", "se"]} heard={n.slice(0, 5)} out={o1} color={C.fa} />
        <TypeOn words={["kitne", "gharon", "ki"]} heard={n.slice(5, 8)} out={o1} color={C.fa} />
        <Display words={[{ w: "KAMAI", c: C.gold }, "RUK"]} heard={n.slice(8, 10)} out={o1} />
        <TypeOn words={["sakti", "hai,"]} heard={n.slice(10, 12)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["kabhi"]} heard={n.slice(12, 13)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "CALCULATE", c: C.gold }]} heard={n.slice(13, 14)} out={LEN - 7} />
        <TypeOn words={["kiya", "hai?"]} heard={n.slice(14, 16)} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 18 NEW PLAN - "Iss New Year, sirf business badhane ka plan mat      */
/* banao. Use protect karne ka bhi banao."                             */
/* The planner again: one more line is written under the growth plan.  */
/* ------------------------------------------------------------------ */
export const ActNewPlan: React.FC = () => {
  const f = useCurrentFrame();
  const o = w("newplan", "o", 1, 16);
  const LEN = R_LEN.newplan;
  const cam = push({ ...DESK, z: 1.06 }, f, 0, LEN, 0.05);
  const o1 = leave(o[10]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.3}>
        <Office t={f + 700} title="2027 PLAN" lines={["Sales targets", "New orders", "New machine", "Fire protection"]} n={3 + prog(f, o[11] - 2, o[12] + 14)} mark={prog(f, o[14], o[15] + 10, E.inOut)} uid="p3" />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Iss", "New", "Year,"]} heard={o.slice(0, 3)} out={o1} color={C.fa} />
        <TypeOn words={["sirf", "business", "badhane", "ka"]} heard={o.slice(3, 7)} out={o1} color={C.fa} />
        <Display words={[{ w: "PLAN", c: C.gold }, "MAT", "BANAO."]} heard={o.slice(7, 10)} out={o1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Use"]} heard={o.slice(10, 11)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "PROTECT", c: C.gold }]} heard={o.slice(11, 12)} out={LEN - 7} />
        <TypeOn words={["karne", "ka", "bhi", "banao."]} heard={o.slice(12, 16)} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 19 END - "Happy and Safe New Year from The Fire Knight."            */
/* ------------------------------------------------------------------ */
const EMBLEM_H = 260;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 430;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

export const ActEnd: React.FC = () => {
  const f = useCurrentFrame();
  const p = w("end", "p", 1, 9);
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
