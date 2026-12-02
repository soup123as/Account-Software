import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, E, FONT, SAFE, TYPE, ip, noise1, prog } from "../fk/theme";
import { Display, Label, Reticle, Stack, TypeOn } from "../fk/ui";
import { Cam, CamView, toScreen } from "../shop/fx";
import { Phone } from "../shop/Phone";
import { TopFade } from "../shop/scenes1";
import { Chips, lerpCam } from "../server/scenes";
import { AC, FIRE, FRIDGE, FRYER, HOOD, HOT, KADHAI, Kitchen, LAMPS, PAN, UNIT } from "../resto/Kitchen";
import { Dining, Front, MANAGER, TABLES } from "./place";
import { Q_LEN, at } from "./timing";

const WIDE: Cam = { z: 0.88, cx: 690, cy: 1200, ay: 1236 };
const LOADC: Cam = { z: 0.9, cx: 790, cy: 1200, ay: 1236 };
const LINE: Cam = { z: 1.3, cx: 440, cy: 1180, ay: 1250 };
const CORNER: Cam = { z: 2.0, cx: HOT.x - 70, cy: HOT.y - 30, ay: 1270 };
const SPARKC: Cam = { z: 1.5, cx: 1120, cy: 1180, ay: 1256 };
// tight on the unit and the rack: the switchboard is out of frame while it discharges
const SYS: Cam = { z: 1.7, cx: 870, cy: 1070, ay: 1210 };
const STREET: Cam = { z: 1.0, cx: 540, cy: 1150, ay: 1270 };
const ROOM: Cam = { z: 1.12, cx: 540, cy: 1270, ay: 1300 };
/** A set shot with a soft bloom over it, so lamps, flames and screens glow the way they do on camera. */
const Shot: React.FC<{ cam: Cam; children: React.ReactNode; glow?: number }> = ({ cam, children, glow = 0.42 }) => (
  <>
    <CamView cam={cam}>{children}</CamView>
    <CamView cam={cam} style={{ filter: "contrast(2.6) brightness(0.62) saturate(1.35) blur(18px)", mixBlendMode: "screen", opacity: glow }}>
      {children}
    </CamView>
  </>
);

/** A small caps tag on a dark pill, for naming what the camera is looking at. */
const Tag: React.FC<{ x: number; y: number; p: number; children: React.ReactNode }> = ({ x, y, p, children }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: p, translate: `0 ${(1 - p) * 10}px`, background: "rgba(0,0,0,0.72)", border: `1.5px solid ${C.gold}`, borderRadius: 8, padding: "7px 14px 5px" }}>
    <Label style={{ color: C.fa, fontSize: 22 }}>{children}</Label>
  </div>
);

const flareAt = (f: number, a: number) => Math.max(0, Math.sin(prog(f, a, a + 26) * Math.PI));

/* ------------------------------------------------------------------ */
/* 1 HOOK - "Restaurant owner ho? Sabse dangerous cheez stove nahi ho... toh?" */
/* ------------------------------------------------------------------ */
export const Q1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sb = at("hook", "sabse");
  const st = at("hook", "stove");
  const t2 = at("hook", "toh2");
  const LEN = Q_LEN.hook;
  const inK = prog(f, sb - 6, sb + 2);
  const street: Cam = { ...STREET, z: 1.0 + prog(f, 0, sb + 2, E.in) * 0.34 };
  const drift = prog(f, t2 - 8, LEN + 24, E.cam);
  const cam = lerpCam(LINE, { z: 1.3, cx: 1010, cy: 1196, ay: 1262 }, drift);
  cam.sx = noise1(f * 0.05, 3) * 2;
  const s = toScreen(cam, (KADHAI.x + PAN.x) / 2 - 30, 1262);
  const rp = prog(f, st - 4, st + 6, E.out) * (1 - prog(f, t2 - 2, t2 + 6));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {inK < 1 && (
        <AbsoluteFill style={{ opacity: 1 - inK }}>
          <Shot cam={street}>
            <Front t={f} open={1} />
          </Shot>
        </AbsoluteFill>
      )}
      {inK > 0 && (
        <AbsoluteFill style={{ opacity: inK }}>
          <Shot cam={cam}>
            <Kitchen t={f} tickets={6} steam={0.9} flare={Math.max(flareAt(f, sb + 2) * 0.8, flareAt(f, st + 12) * 0.5)} hot={ip(f, [sb, LEN], [0.45, 0.9])} corner={drift} ac={1} chef={1} pass={1} />
          </Shot>
        </AbsoluteFill>
      )}
      <TopFade to={850} />
      <Reticle x={s.x - 170} y={s.y - 120} w={340} h={200} p={rp} color="rgba(250,250,250,0.85)" len={30} thick={3} />
      <Stack top={380}>
        <Display words={[{ w: "RESTAURANT", c: C.gold }]} at={-44} out={sb - 7} />
        <Display words={["OWNER", "HO?"]} at={-36} out={sb - 7} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Sabse", "dangerous", "cheez"]} at={sb} perLetter={0.7} color={C.fa} />
        <Display words={[{ w: "STOVE", c: C.gold }, "NAHI", "HO…"]} at={st - 4} />
        <Display words={["TOH?"]} at={t2 - 3} />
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
  const cam: Cam = { ...ROOM, z: 1.1 + prog(f, 0, Q_LEN.friday) * 0.09 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Dining t={f + 100} full={ip(f, [0, fu - 4, fu + 14], [0.45, 0.5, 1])} manager={prog(f, or - 6, or + 4)} />
      </Shot>
      <TopFade to={880} />
      <Stack top={380}>
        <TypeOn words={[{ w: "Friday", c: C.gold }, "night."]} at={fr} color={C.fa} size={64} />
        <TypeOn words={["Restaurant", { w: "full.", c: C.gold }]} at={fu} color={C.fa} size={64} />
        <TypeOn words={["Orders", { w: "nonstop.", c: C.gold }]} at={or} color={C.fa} size={64} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3 LOAD - "Fryer, exhaust, AC, fridge, lights - sab ek saath load par." */
/* ------------------------------------------------------------------ */
export const Q3Load: React.FC = () => {
  const f = useCurrentFrame();
  const cues = [at("load", "fryer"), at("load", "exhaust"), at("load", "ac"), at("load", "fridge"), at("load", "lights")];
  const sb = at("load", "sab");
  const ld = at("load", "load");
  const LEN = Q_LEN.load;
  const cam: Cam = { ...LOADC, z: 0.9 + prog(f, 0, LEN) * 0.05 };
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
      <Shot cam={cam}>
        <Kitchen t={f + 300} tickets={7} steam={1} flare={flareAt(f, 6) * 0.5} hot={ip(f, [0, ld, LEN], [0.3, 0.6, 0.9])} corner={0.7} ac={1} chef={1} pass={1} />
      </Shot>
      <TopFade to={880} />
      {/* everything draws through the same point */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {pts.map((p, i) => {
          const s = toScreen(cam, p.x, p.y);
          const d = prog(f, cues[i], cues[i] + 10, E.out);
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
        <circle cx={H.x} cy={H.y} r={18 * pulse} fill="none" stroke={C.gold} strokeWidth={4} opacity={prog(f, cues[0] + 6, cues[0] + 12)} />
      </svg>
      <Stack top={380}>
        <TypeOn words={["Fryer,", "exhaust,", "AC,"]} at={cues[0]} out={sb - 5} perLetter={Math.max(0.8, (cues[2] - cues[0]) / 14)} color={C.fa} size={62} />
        <TypeOn words={["fridge,", "lights"]} at={cues[3]} out={sb - 5} perLetter={Math.max(0.8, (cues[4] - cues[3]) / 7)} color={C.fa} size={62} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["sab", "ek", "saath"]} at={sb} color={C.fa} />
        <Display words={[{ w: "LOAD", c: C.gold }, "PAR."]} at={ld - 3} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4 POINT - "Aur peeche ek electrical point... heat ho raha hai. Na flame. Na smoke. Na smell." */
/* ------------------------------------------------------------------ */
const ICON: Record<string, React.ReactNode> = {
  flame: <path d="M0 -46 C 22 -18, 34 -4, 30 18 C 28 38, 12 48, 0 48 C -14 48, -30 38, -30 16 C -30 2, -20 -6, -14 -18 C -10 -6, -4 -4, -2 -12 C 0 -24, -4 -34, 0 -46 Z" fill="#fafafa" />,
  smoke: (
    <g stroke="#fafafa" strokeWidth={8} fill="none" strokeLinecap="round">
      <path d="M-26 38 q16 -14 0 -28 q-16 -14 0 -28 q16 -12 0 -22" />
      <path d="M0 38 q16 -14 0 -28 q-16 -14 0 -28 q16 -12 0 -22" />
      <path d="M26 38 q16 -14 0 -28 q-16 -14 0 -28 q16 -12 0 -22" />
    </g>
  ),
  smell: (
    <g stroke="#fafafa" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-4 -44 C -6 -12, -38 6, -34 22 C -32 34, -14 38, -4 30" />
      <path d="M16 20 q10 -10 0 -20 q-10 -10 0 -20" />
      <path d="M38 26 q10 -10 0 -20 q-10 -10 0 -20" />
    </g>
  ),
};

/** One of the three ways a person would notice, struck out. */
const Sense: React.FC<{ x: number; icon: string; label: string; f: number; a: number }> = ({ x, icon, label, f, a }) => {
  const p = prog(f, a, a + 8, E.out);
  const k = prog(f, a + 5, a + 12, E.out);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 110, top: 392, width: 220, opacity: p, translate: `0 ${(1 - p) * 24}px`, scale: `${1.12 - 0.12 * p}`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined }}>
      <svg width={220} height={200} viewBox="-110 -100 220 200">
        <circle r={92} fill="rgba(250,250,250,0.05)" stroke="rgba(250,250,250,0.45)" strokeWidth={3} />
        <g opacity={1 - 0.6 * k}>{ICON[icon]}</g>
        <line x1={-62} y1={-62} x2={-62 + 124 * k} y2={-62 + 124 * k} stroke={C.gold} strokeWidth={11} strokeLinecap="round" opacity={k > 0 ? 1 : 0} />
      </svg>
      <div style={{ marginTop: 10, textAlign: "center", fontFamily: FONT.sans, fontWeight: 600, fontSize: 42, letterSpacing: "-0.02em", color: C.fa, whiteSpace: "nowrap" }}>
        <span style={{ color: C.gold }}>Na</span> {label}
      </div>
    </div>
  );
};

export const Q4Point: React.FC = () => {
  const f = useCurrentFrame();
  const pe = at("point", "peeche");
  const po = at("point", "point");
  const hw = at("point", "heatW");
  const n1 = at("point", "naFlame");
  const n2 = at("point", "naSmoke");
  const n3 = at("point", "naSmell");
  const LEN = Q_LEN.point;
  const mv = prog(f, pe, po + 22, E.cam);
  const cam = lerpCam({ ...LOADC, z: 0.95 }, CORNER, mv);
  cam.z += prog(f, po + 22, LEN) * 0.16;
  cam.sx = noise1(f * 0.1, 4) * 1.2;
  const h = toScreen(cam, HOT.x, HOT.y);
  const rp = prog(f, po, po + 10, E.out) * (1 - prog(f, n1 - 8, n1));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Kitchen t={f + 600} pass={1 - mv} tickets={8} steam={1} flare={flareAt(f, 4) * 0.5} hot={ip(f, [0, hw, LEN], [0.5, 0.75, 1])} corner={0.6 + 0.2 * mv} ac={1} chef={1} />
      </Shot>
      <TopFade to={880} />
      <Reticle x={h.x - 110} y={h.y - 190} w={220} h={290} p={rp} color={C.gold} len={30} thick={3} />
      <Tag x={h.x - 330} y={h.y - 150} p={prog(f, hw - 4, hw + 6, E.out) * (1 - prog(f, n1 - 8, n1))}>
        Overloaded socket
      </Tag>
      <Stack top={380}>
        <TypeOn words={["Peeche", "ek"]} at={pe} out={hw - 6} color={C.fa} />
        <Display words={[{ w: "ELECTRICAL", c: C.gold }, "POINT…"]} at={po - 3} out={hw - 6} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "HEAT", c: C.gold }, "HO", "RAHA", "HAI."]} at={hw} out={n1 - 6} />
      </Stack>
      <Sense x={240} icon="flame" label="flame" f={f} a={n1} />
      <Sense x={540} icon="smoke" label="smoke" f={f} a={n2} />
      <Sense x={840} icon="smell" label="smell" f={f} a={n3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5 WHO - "Notice kaun karega? Chef busy. Manager floor par. Customers ko pata nahi." */
/* ------------------------------------------------------------------ */
export const Q5Who: React.FC = () => {
  const f = useCurrentFrame();
  const no = at("who", "notice");
  const ch = at("who", "chef");
  const ma = at("who", "manager");
  const cu = at("who", "customers");
  const LEN = Q_LEN.who;
  const shot = f < ch - 2 ? 0 : f < ma - 2 ? 1 : f < cu - 2 ? 2 : 3;
  const corner: Cam = { ...CORNER, z: 2.16 + prog(f, 0, ch) * 0.1 };
  const chefCam: Cam = { z: 1.5 + prog(f, ch, ma) * 0.08, cx: 540, cy: 1220, ay: 1300 };
  const mgrCam: Cam = { z: 1.34 + prog(f, ma, cu) * 0.08, cx: MANAGER.x, cy: 1290, ay: 1310 };
  const custCam: Cam = { z: 1.5 + prog(f, cu, LEN) * 0.1, cx: TABLES[0], cy: 1300, ay: 1300 };
  const role = (word: string, rest: string[], a: number, out?: number) => (
    <Stack top={380}>
      <Display words={[{ w: word, c: C.gold }]} at={a - 2} out={out} />
      <TypeOn words={rest} at={a + 5} out={out} perLetter={0.7} color={C.fa} />
    </Stack>
  );
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {shot === 0 && (
        <Shot cam={corner}>
          <Kitchen t={f + 800} tickets={8} steam={1} hot={1} corner={0.8} ac={1} chef={1} />
        </Shot>
      )}
      {shot === 1 && (
        <Shot cam={chefCam}>
          <Kitchen t={f + 900} tickets={8} steam={1} flare={0.5 + 0.4 * Math.sin((f - ch) * 0.3)} chef={1} ac={1} />
        </Shot>
      )}
      {shot === 2 && (
        <Shot cam={mgrCam}>
          <Dining t={f + 400} full={1} manager={1} />
        </Shot>
      )}
      {shot === 3 && (
        <Shot cam={custCam}>
          <Dining t={f + 700} full={1} manager={0} />
        </Shot>
      )}
      <TopFade to={880} />
      <Stack top={380}>
        <Display words={[{ w: "NOTICE", c: C.gold }, "KAUN"]} at={no} out={ch - 6} />
        <Display words={["KAREGA?"]} at={no + 5} out={ch - 6} />
      </Stack>
      {role("CHEF", ["busy", "hai."], ch, ma - 5)}
      {role("MANAGER", ["floor", "par."], ma, cu - 5)}
      {role("CUSTOMERS", ["ko", "pata", "nahi."], cu)}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6 NIGHT - "Aur raat ko, band hone ke baad? Koi nahi."                */
/* ------------------------------------------------------------------ */
export const Q6Night: React.FC = () => {
  const f = useCurrentFrame();
  const ra = at("night", "raat");
  const bd = at("night", "band");
  const ko = at("night", "koi");
  const LEN = Q_LEN.night;
  const off = prog(f, ra - 4, ra + 12, E.inOut);
  const cam = lerpCam({ ...WIDE, z: 0.92 }, SPARKC, prog(f, bd - 8, bd + 22, E.cam));
  cam.z += prog(f, bd + 22, LEN) * 0.08;
  // the overloaded plug melts and smokes, a flame shows at the socket, the cloth beside it catches
  const ign = prog(f, bd - 2, LEN + 16);
  const h = toScreen(cam, HOT.x, HOT.y);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Kitchen
          t={f + 1300}
          lights={1 - 0.68 * off}
          gas={1 - off}
          fryer={1 - off}
          tandoor={1 - 0.75 * off}
          steam={0.8 * (1 - off)}
          tickets={7 * (1 - off)}
          chef={1 - prog(f, ra - 4, ra + 4)}
          hot={1}
          ignite={ign}
          spread={0}
          flame={ip(f, [LEN - 14, LEN + 10], [0, 0.4], E.inOut)}
          smoke={ip(f, [LEN - 20, LEN + 10], [0, 0.35])}
          corner={0.4 + 0.6 * off}
          ac={1 - 0.6 * off}
        />
      </Shot>
      <TopFade to={880} />
      <Tag x={h.x - 96} y={h.y + 120} p={prog(f, bd + 16, bd + 26, E.out) * (1 - prog(f, LEN - 8, LEN))}>
        Short circuit
      </Tag>
      <Stack top={380}>
        <Display words={[{ w: "RAAT", c: C.gold }, "KO,"]} at={ra - 3} out={ko - 8} />
        <TypeOn words={["band", "hone", "ke", "baad?"]} at={bd} out={ko - 8} perLetter={0.8} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <Display words={["KOI", { w: "NAHI.", c: C.gold }]} at={ko - 3} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7 GAP - "Yahin gap hai. Fire visible hone ka wait... ya system ko dekhne doge?" */
/* ------------------------------------------------------------------ */
export const Q7Gap: React.FC = () => {
  const f = useCurrentFrame();
  const yh = at("gap", "yahin");
  const vi = at("gap", "visible");
  const wa = at("gap", "wait");
  const ya = at("gap", "ya");
  const sy = at("gap", "system");
  const LEN = Q_LEN.gap;
  // the fire moves along the paper goods; then up to the ceiling: the unit is there, already watching
  const UP: Cam = { z: 1.5, cx: UNIT.x - 30, cy: 1040, ay: 1190 };
  const sprd = prog(f, 12, ya - 6, E.inOut);
  let cam = lerpCam({ ...SPARKC, z: 1.58 }, { z: 1.8, cx: FIRE.x + 10, cy: FIRE.y + 20, ay: 1290 }, sprd);
  cam = lerpCam(cam, UP, prog(f, ya - 6, ya + 12, E.cam));
  cam.sx = noise1(f * 0.15, 4) * 1.2;
  const unit = prog(f, ya - 2, ya + 8, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Kitchen t={f + 1600} lights={0.32} gas={0} fryer={0} tandoor={0.25} steam={0} tickets={0} hot={1} ignite={ip(f, [0, 14], [0.86, 1])} spread={sprd} flame={ip(f, [0, 10, ya, LEN], [0.24, 0.42, 0.8, 0.88])} smoke={ip(f, [0, LEN], [0.3, 0.7])} corner={0.95} ac={0.4} protector={unit} awake={1} sense={prog(f, sy, sy + 10)} />
      </Shot>
      <TopFade to={880} />
      <Stack top={380}>
        <Display words={["YAHIN", { w: "GAP", c: C.gold }, "HAI."]} at={yh} out={vi - 5} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Fire", "visible", "hone", "ka"]} at={vi} out={ya - 5} perLetter={0.7} color={C.fa} />
        <Display words={[{ w: "WAIT", c: C.gold }, "KAROGE…"]} at={wa - 3} out={ya - 5} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["ya"]} at={ya} color={C.fa} />
        <Display words={[{ w: "SYSTEM", c: C.gold }, "KO"]} at={sy - 3} />
        <TypeOn words={["dekhne", "doge?"]} at={sy + 8} perLetter={0.7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 8 PRODUCT - "The Protector. Ceiling-mounted."                        */
/* ------------------------------------------------------------------ */
export const Q8Product: React.FC = () => {
  const f = useCurrentFrame();
  const pr = at("product", "protector");
  const ce = at("product", "ceiling");
  const p = prog(f, -2, 9, E.out);
  const sweep = ip(f, [pr, pr + 26], [-30, 130], E.inOut);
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
          translate: `0 ${(1 - p) * 50}px`,
          scale: `${0.96 + 0.04 * p}`,
          filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
        }}
      >
        <Img src={staticFile("product/protector.webp")} style={{ position: "absolute", left: (CW - W) / 2, top: (CH - Hh) / 2 + 10, width: W, height: Hh, scale: `${1 + prog(f, 0, Q_LEN.product) * 0.03}` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.12) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.28) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 120, top: CT + CH + 34, opacity: prog(f, pr + 4, pr + 12) }}>
        <Label style={{ color: C.silver }}>
          The Protector <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={380}>
        <Display words={["THE", { w: "PROTECTOR.", c: C.gold }]} at={pr - 3} />
        <TypeOn words={["Ceiling-mounted."]} at={ce - 2} perLetter={0.6} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9 SYSTEM - "24/7 flame, heat, gas monitor. Photo capture. Phone par alert. Water-based */
/*             suppression, automatically."                              */
/* ------------------------------------------------------------------ */
export const Q9System: React.FC = () => {
  const f = useCurrentFrame();
  const tw = at("system", "tw");
  const fl = at("system", "flame");
  const he = at("system", "heat");
  const ga = at("system", "gas");
  const ph = at("system", "photo");
  const al = at("system", "alert");
  const pn = at("system", "phone");
  const wt = at("system", "water");
  const aw = at("system", "autoW");
  const LEN = Q_LEN.system;
  const cam: Cam = { ...SYS, z: SYS.z + prog(f, 0, LEN) * 0.08, sx: f >= wt ? noise1(f * 0.8, 2) * 1.1 : 0 };
  const flame = ip(f, [0, wt + 8, LEN + 10], [0.7, 0.8, 0.15], E.inOut);
  const sense = ip(f, [0, 6, wt - 6, wt + 2], [0.6, 1, 1, 0]);
  const mist = prog(f, wt + 4, wt + 20, E.out);
  const h = toScreen(cam, FIRE.x, FIRE.y - 40);
  const rp = prog(f, ga, ga + 8, E.out) * (1 - prog(f, al - 6, al));
  const flash = f >= ph ? Math.max(0, 1 - (f - ph) / 8) : 0;
  const card = prog(f, ph, ph + 9, E.out) * (1 - prog(f, al - 6, al - 1));
  const back = prog(f, ph, ph + 8, E.inOut) * (1 - prog(f, wt - 8, wt, E.inOut));
  const pp = prog(f, al - 5, al + 6, E.out) * (1 - prog(f, wt - 7, wt - 1, E.in));
  const note = prog(f, al + 5, al + 14, E.out);
  const tStill = 2100 + ph;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ filter: back > 0 ? `blur(${back * 9}px)` : undefined, opacity: 1 - back * 0.45 }}>
        <Shot cam={cam}>
          <Kitchen t={f + 2100} lights={0.34} gas={0} fryer={0} tandoor={0.25} steam={0} tickets={0} hot={1} ignite={1} spread={1} flame={flame} smoke={0.6} protector={1} sense={sense} alarm={f >= wt ? 1 : 0} mist={mist} corner={1} ac={0.4} />
        </Shot>
        {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.5})` }} />}
      </AbsoluteFill>
      <TopFade to={880} />
      <Reticle x={h.x - 96} y={h.y - 90} w={192} h={180} p={rp} color={C.gold} len={28} thick={3} />
      {/* the photo, taken before it acts */}
      {card > 0 && (
        <div style={{ position: "absolute", left: 540 - 260, top: 950, width: 520, height: 470, background: "#F4F2EC", borderRadius: 10, padding: 20, boxSizing: "border-box", boxShadow: "0 30px 80px rgba(0,0,0,0.75)", opacity: card, rotate: `${-4 + (1 - card) * 8}deg`, scale: `${0.86 + 0.14 * card}`, translate: `0 ${(1 - card) * 50}px` }}>
          <div style={{ position: "relative", width: 480, height: 360, overflow: "hidden", background: "#000" }}>
            <CamView cam={{ z: 0.9, cx: 1000, cy: 1150, ax: 240, ay: 200 }}>
              <Kitchen t={tStill} lights={0.6} gas={0} fryer={0} tandoor={0.25} steam={0} tickets={0} hot={1} flame={0.7} smoke={0.5} protector={0} corner={1} ac={0.4} spread={1} ignite={1} />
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
        <TypeOn words={[{ w: "24/7", c: C.gold }, "monitor:"]} at={tw} out={ph - 5} perLetter={0.7} color={C.fa} />
        <Chips names={["Flame", "Heat", "Gas"]} on={[fl, he, ga]} f={f} out={ph - 5} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "PHOTO", c: C.gold }, "CAPTURE."]} at={ph - 2} out={al - 6} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Alert", "seedha"]} at={al} out={wt - 5} color={C.fa} />
        <Display words={[{ w: "PHONE", c: C.gold }, "PAR."]} at={pn} out={wt - 5} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Water-based", "suppression,"]} at={wt} perLetter={Math.max(0.6, (aw - wt - 6) / 22)} color={C.fa} />
        <Display words={[{ w: "AUTOMATICALLY.", c: C.gold }]} at={aw - 3} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 10 BOTH - "Busy dinner ho ya empty restaurant - insaan ka wait nahi." */
/* ------------------------------------------------------------------ */
export const Q10Both: React.FC = () => {
  const f = useCurrentFrame();
  const bu = at("both", "busy");
  const em = at("both", "empty");
  const ins = at("both", "insaan");
  const wn = at("both", "waitNahi");
  const LEN = Q_LEN.both;
  const off = prog(f, em - 5, em + 9, E.inOut);
  const cam: Cam = { z: 0.9 + prog(f, 0, LEN) * 0.05, cx: 700, cy: 1190, ay: 1236 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Kitchen t={f + 2600} lights={1 - 0.66 * off} gas={1 - off} fryer={1 - off} tandoor={1 - 0.75 * off} steam={0.9 * (1 - off)} tickets={7 * (1 - off)} flare={flareAt(f, bu + 2) * 0.7 * (1 - off)} chef={1 - prog(f, em - 5, em + 2)} pass={1 - off} protector={1} sense={0.9} corner={0.5 + 0.3 * off} ac={1 - 0.6 * off} />
      </Shot>
      <TopFade to={880} />
      <Stack top={380}>
        <Display words={["BUSY", "DINNER"]} at={bu - 2} out={em - 5} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["ya"]} at={em - 3} out={ins - 5} color={C.fa} />
        <Display words={[{ w: "EMPTY", c: C.gold }, "RESTAURANT"]} at={em} out={ins - 5} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["insaan", "ka"]} at={ins} color={C.fa} />
        <Display words={["WAIT", { w: "NAHI.", c: C.gold }]} at={wn - 3} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 11 NEXT DAY - "Ek fire next day ka service bhi band kar sakti hai."  */
/* ------------------------------------------------------------------ */
export const Q11NextDay: React.FC = () => {
  const f = useCurrentFrame();
  const ef = at("nextday", "ekFire");
  const bw = at("nextday", "bandW");
  const LEN = Q_LEN.nextday;
  const cam: Cam = { ...STREET, z: 1.06 + prog(f, 0, LEN) * 0.08 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Front t={f} open={0} />
      </Shot>
      <TopFade to={850} />
      <Stack top={380}>
        <TypeOn words={["Ek", "fire", "next", "day", "ka", "service"]} at={ef} perLetter={Math.max(0.7, (bw - ef - 8) / 23)} color={C.fa} />
        <Display words={["BHI", { w: "BAND", c: C.gold }]} at={bw - 5} />
        <TypeOn words={["kar", "sakti", "hai."]} at={bw + 6} perLetter={0.7} color={C.fa} />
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
  const em = prog(f, lg, lg + 14, E.out);
  const sheen = ip(f, [lg + 10, lg + 36], [-30, 130], E.inOut);
  const wm = prog(f, lg + 6, lg + 18, E.out);
  const tag = prog(f, lg + 16, lg + 26, E.out);
  const cta = prog(f, dm - 6, dm + 6, E.out);
  const num = prog(f, dm + 6, dm + 16, E.out);
  const emblemSrc = staticFile("brand/emblem.png");
  const top = 470;
  const tagTop = top + EMBLEM_H + 40 + WORD_H + 40;
  const tpP = prog(f, tp, tp + 9, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {/* "The Protector" - then - "by The Fire Knight" */}
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: 330, textAlign: "center", opacity: tpP, translate: `0 ${(1 - tpP) * 20}px` }}>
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
