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

/**
 * The frames several cues are heard on, local to a scene. Every caption below is given these as `heard`,
 * one per word, so each word arrives as the voice says it; picture events use the same frames.
 */
const ats = (scene: Parameters<typeof at>[0], ...cues: Parameters<typeof at>[1][]) => cues.map((c) => at(scene, c));

/* ------------------------------------------------------------------ */
/* 1 HOOK - "Restaurant owner ho? Sabse dangerous cheez stove nahi ho... toh?" */
/* ------------------------------------------------------------------ */
export const Q1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sabse = ats("hook", "sabse", "dangerous", "cheez");
  const stove = ats("hook", "stove", "stoveNahi", "stoveHo");
  const sb = sabse[0];
  const st = stove[0];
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
            <Kitchen t={f} tickets={6} steam={0.9} flare={Math.max(flareAt(f, sb + 2) * 0.8, flareAt(f, st - 5) * 0.5)} hot={ip(f, [sb, LEN], [0.45, 0.9])} corner={drift} ac={1} chef={1} pass={1} />
          </Shot>
        </AbsoluteFill>
      )}
      <TopFade to={850} />
      <Reticle x={s.x - 170} y={s.y - 120} w={340} h={200} p={rp} color="rgba(250,250,250,0.85)" len={30} thick={3} />
      <Stack top={380}>
        <Display words={[{ w: "RESTAURANT", c: C.gold }]} at={-44} out={sb - 8} />
        <Display words={["OWNER", "HO?"]} at={-36} out={sb - 8} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Sabse", "dangerous", "cheez"]} heard={sabse} perLetter={0.8} color={C.fa} />
        <Display words={[{ w: "STOVE", c: C.gold }, "NAHI", "HO…"]} heard={stove} />
        <Display words={["TOH?"]} heard={[t2]} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2 FRIDAY - "Friday night. Restaurant full. Orders nonstop."          */
/* ------------------------------------------------------------------ */
export const Q2Friday: React.FC = () => {
  const f = useCurrentFrame();
  const friday = ats("friday", "friday", "nightW");
  const full = ats("friday", "full", "fullW");
  const orders = ats("friday", "orders", "nonstop");
  const fw = full[1]; // the word "full": the room fills on it
  const or = orders[0];
  const cam: Cam = { ...ROOM, z: 1.1 + prog(f, 0, Q_LEN.friday) * 0.09 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Dining t={f + 100} full={ip(f, [0, fw - 4, fw + 12], [0.45, 0.5, 1])} manager={prog(f, or - 6, or + 4)} />
      </Shot>
      <TopFade to={880} />
      <Stack top={380}>
        <TypeOn words={[{ w: "Friday", c: C.gold }, "night."]} heard={friday} color={C.fa} size={64} />
        <TypeOn words={["Restaurant", { w: "full.", c: C.gold }]} heard={full} color={C.fa} size={64} />
        <TypeOn words={["Orders", { w: "nonstop.", c: C.gold }]} heard={orders} color={C.fa} size={64} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3 LOAD - "Fryer, exhaust, AC, fridge, lights - sab ek saath load par." */
/* ------------------------------------------------------------------ */
export const Q3Load: React.FC = () => {
  const f = useCurrentFrame();
  const cues = ats("load", "fryer", "exhaust", "ac", "fridge", "lights");
  const sab = ats("load", "sab", "sabEk", "saath");
  const load = ats("load", "load", "loadPar");
  const sb = sab[0];
  const ld = load[0];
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
        <TypeOn words={["Fryer,", "exhaust,", "AC,"]} heard={cues.slice(0, 3)} out={sb - 7} color={C.fa} size={62} />
        <TypeOn words={["fridge,", "lights"]} heard={cues.slice(3)} out={sb - 7} color={C.fa} size={62} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["sab", "ek", "saath"]} heard={sab} color={C.fa} />
        <Display words={[{ w: "LOAD", c: C.gold }, "PAR."]} heard={load} />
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
  const peeche = ats("point", "peeche", "peecheEk");
  const elec = ats("point", "electrical", "pointW");
  const heat = ats("point", "heatW", "heatHo", "raha", "heatHai");
  const pe = peeche[0];
  const po = elec[0]; // "electrical": the camera lands on the socket and the viewfinder closes on it
  const hw = heat[0];
  const n1 = at("point", "naFlame");
  const n2 = at("point", "naSmoke");
  const n3 = at("point", "naSmell");
  const LEN = Q_LEN.point;
  const mv = prog(f, pe, po + 22, E.cam);
  const cam = lerpCam({ ...LOADC, z: 0.95 }, CORNER, mv);
  cam.z += prog(f, po + 22, LEN) * 0.16;
  cam.sx = noise1(f * 0.1, 4) * 1.2;
  const h = toScreen(cam, HOT.x, HOT.y);
  const rp = prog(f, po, po + 10, E.out) * (1 - prog(f, n1 - 10, n1 - 3));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Kitchen t={f + 600} pass={1 - mv} tickets={8} steam={1} flare={flareAt(f, 4) * 0.5} hot={ip(f, [0, hw, LEN], [0.5, 0.75, 1])} corner={0.6 + 0.2 * mv} ac={1} chef={1} />
      </Shot>
      <TopFade to={880} />
      <Reticle x={h.x - 110} y={h.y - 190} w={220} h={290} p={rp} color={C.gold} len={30} thick={3} />
      <Tag x={h.x - 330} y={h.y - 150} p={prog(f, hw - 4, hw + 6, E.out) * (1 - prog(f, n1 - 10, n1 - 3))}>
        Overloaded socket
      </Tag>
      <Stack top={380}>
        <TypeOn words={["Peeche", "ek"]} heard={peeche} out={hw - 10} color={C.fa} />
        <Display words={[{ w: "ELECTRICAL", c: C.gold }, "POINT…"]} heard={elec} out={hw - 10} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "HEAT", c: C.gold }, "HO", "RAHA", "HAI."]} heard={heat} out={n1 - 9} />
      </Stack>
      {/* each badge is up as its "Na" is said; the strike crosses it on the word that follows */}
      <Sense x={240} icon="flame" label="flame" f={f} a={n1 - 2} />
      <Sense x={540} icon="smoke" label="smoke" f={f} a={n2 - 2} />
      <Sense x={840} icon="smell" label="smell" f={f} a={n3 - 2} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5 WHO - "Notice kaun karega? Chef busy. Manager floor par. Customers ko pata nahi." */
/* ------------------------------------------------------------------ */
export const Q5Who: React.FC = () => {
  const f = useCurrentFrame();
  const [no, ka, kr] = ats("who", "notice", "kaun", "karega");
  const chef = ats("who", "chef", "chefBusy", "chefHai");
  const mgr = ats("who", "manager", "floor", "floorPar");
  const cust = ats("who", "customers", "custKo", "pata", "pataNahi");
  const ch = chef[0];
  const ma = mgr[0];
  const cu = cust[0];
  const LEN = Q_LEN.who;
  // each person's shot cuts in three frames before the name, with the name already rising; the caption
  // belongs to its shot and cuts with it
  const shot = f < ch - 3 ? 0 : f < ma - 3 ? 1 : f < cu - 3 ? 2 : 3;
  const corner: Cam = { ...CORNER, z: 2.16 + prog(f, 0, ch) * 0.1 };
  const chefCam: Cam = { z: 1.5 + prog(f, ch, ma) * 0.08, cx: 540, cy: 1220, ay: 1300 };
  const mgrCam: Cam = { z: 1.34 + prog(f, ma, cu) * 0.08, cx: MANAGER.x, cy: 1290, ay: 1310 };
  const custCam: Cam = { z: 1.5 + prog(f, cu, LEN) * 0.1, cx: TABLES[0], cy: 1300, ay: 1300 };
  const role = (word: string, rest: string[], heard: number[]) => (
    <Stack top={380}>
      <Display words={[{ w: word, c: C.gold }]} heard={heard.slice(0, 1)} />
      <TypeOn words={rest} heard={heard.slice(1)} perLetter={0.8} color={C.fa} />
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
      {shot === 0 && (
        <Stack top={380}>
          <Display words={[{ w: "NOTICE", c: C.gold }, "KAUN"]} heard={[no, ka]} />
          <Display words={["KAREGA?"]} heard={[kr]} />
        </Stack>
      )}
      {shot === 1 && role("CHEF", ["busy", "hai."], chef)}
      {shot === 2 && role("MANAGER", ["floor", "par."], mgr)}
      {shot === 3 && role("CUSTOMERS", ["ko", "pata", "nahi."], cust)}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6 NIGHT - "Aur raat ko, band hone ke baad? Koi nahi."                */
/* ------------------------------------------------------------------ */
export const Q6Night: React.FC = () => {
  const f = useCurrentFrame();
  const raat = ats("night", "raat", "raatKo");
  const band = ats("night", "band", "hone", "ke", "baad");
  const koi = ats("night", "koi", "koiNahi");
  const ra = raat[0];
  const bd = band[0];
  const ko = koi[0];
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
        <Display words={[{ w: "RAAT", c: C.gold }, "KO,"]} heard={raat} out={ko - 10} />
        <TypeOn words={["band", "hone", "ke", "baad?"]} heard={band} out={ko - 10} perLetter={0.8} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <Display words={["KOI", { w: "NAHI.", c: C.gold }]} heard={koi} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7 GAP - "Yahin gap hai. Fire visible hone ka wait... ya system ko dekhne doge?" */
/* ------------------------------------------------------------------ */
export const Q7Gap: React.FC = () => {
  const f = useCurrentFrame();
  const yahin = ats("gap", "yahin", "gap", "gapHai");
  const fire = ats("gap", "fireV", "visible", "visHone", "visKa");
  const wait = ats("gap", "wait", "karoge");
  const sys = ats("gap", "system", "sysKo");
  const dekhne = ats("gap", "dekhne", "doge");
  const ya = at("gap", "ya");
  const sy = sys[0];
  const LEN = Q_LEN.gap;
  // the fire moves along the paper goods; then up to the ceiling: the Sentinel is there, already watching
  const UP: Cam = { z: 1.5, cx: UNIT.x - 30, cy: 1040, ay: 1190 };
  const sprd = prog(f, 12, ya - 6, E.inOut);
  let cam = lerpCam({ ...SPARKC, z: 1.58 }, { z: 1.8, cx: FIRE.x + 10, cy: FIRE.y + 20, ay: 1290 }, sprd);
  cam = lerpCam(cam, UP, prog(f, ya - 6, ya + 12, E.cam));
  cam.sx = noise1(f * 0.15, 4) * 1.2;
  const unit = prog(f, ya - 2, ya + 8, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Kitchen t={f + 1600} lights={0.32} gas={0} fryer={0} tandoor={0.25} steam={0} tickets={0} hot={1} ignite={ip(f, [0, 14], [0.86, 1])} spread={sprd} flame={ip(f, [0, 10, ya, LEN], [0.24, 0.42, 0.8, 0.88])} smoke={ip(f, [0, LEN], [0.3, 0.7])} corner={0.95} ac={0.4} product="sentinel" protector={unit} awake={1} sense={prog(f, sy, sy + 10)} />
      </Shot>
      <TopFade to={880} />
      <Stack top={380}>
        <Display words={["YAHIN", { w: "GAP", c: C.gold }, "HAI."]} heard={yahin} out={fire[0] - 8} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Fire", "visible", "hone", "ka"]} heard={fire} out={ya - 8} perLetter={0.8} color={C.fa} />
        <Display words={[{ w: "WAIT", c: C.gold }, "KAROGE…"]} heard={wait} out={ya - 8} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["ya"]} heard={[ya]} color={C.fa} />
        <Display words={[{ w: "SYSTEM", c: C.gold }, "KO"]} heard={sys} />
        <TypeOn words={["dekhne", "doge?"]} heard={dekhne} perLetter={0.8} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 8 PRODUCT - "The Sentinel. Clean agent variant."                     */
/* ------------------------------------------------------------------ */
export const Q8Product: React.FC = () => {
  const f = useCurrentFrame();
  const name = ats("product", "pname", "sentinel");
  const clean = ats("product", "clean", "agent", "variant");
  const pr = name[0];
  const p = prog(f, -2, 9, E.out);
  const sweep = ip(f, [pr, pr + 26], [-30, 130], E.inOut);
  const CW = 840;
  const CH = 560;
  const CT = 820;
  // the brochure's own render of the system: cylinder, braided hoses, four sensor modules
  const W = 780;
  const Hh = (W * 343) / 941;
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
          background: "#ffffff",
          boxShadow: "0 40px 120px rgba(0,0,0,0.75), 0 0 0 1px rgba(250,250,250,0.08)",
          opacity: p,
          translate: `0 ${(1 - p) * 50}px`,
          scale: `${0.96 + 0.04 * p}`,
          filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
        }}
      >
        <div style={{ position: "absolute", left: CW / 2 - 330, top: CH / 2 + 122, width: 660, height: 44, borderRadius: "50%", background: "rgba(0,0,0,0.3)", filter: "blur(22px)" }} />
        <Img src={staticFile("product/sentinel-brochure.png")} style={{ position: "absolute", left: (CW - W) / 2, top: (CH - Hh) / 2 - 6, width: W, height: Hh, scale: `${1 + prog(f, 0, Q_LEN.product) * 0.03}` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #e4e4e4 0%, #d6d6d6 55%, #bdbdbd 100%)", mixBlendMode: "multiply" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.28) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 120, top: CT + CH + 34, opacity: prog(f, pr + 4, pr + 12) }}>
        <Label style={{ color: C.silver }}>
          The Sentinel <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={380}>
        <Display words={["THE", { w: "SENTINEL.", c: C.gold }]} heard={name} />
        <TypeOn words={["Clean", "agent", "variant."]} heard={clean} perLetter={0.8} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9 SYSTEM - "24/7 flame, heat monitor. Fire detected. Alert seedha phone par. Clean agent */
/*             suppression, automatically."                              */
/* The Sentinel senses flame (IR) and heat (rate of rise): no gas sensing, no camera, no siren.      */
/* Word by word: "24/7" - chip "Flame" - chip "Heat" - "monitor:"; the viewfinder closes on "Fire"   */
/* and locks on "detected"; the phone comes up and the alert lands on "Alert", "PHONE PAR." on       */
/* "phone"; the agent leaves the nozzle on "Clean agent suppression".                                */
/* ------------------------------------------------------------------ */
export const Q9System: React.FC = () => {
  const f = useCurrentFrame();
  const [tw, fl, he, mo] = ats("system", "tw", "flame", "heat", "monitor");
  const fireDet = ats("system", "fireDet", "detected");
  const alert = ats("system", "alert", "seedha");
  const phone = ats("system", "phone", "phonePar");
  const sup = ats("system", "cleanSup", "agent2", "suppression");
  const [fd, de] = fireDet;
  const al = alert[0];
  const wt = sup[0];
  const aw = at("system", "autoW");
  const LEN = Q_LEN.system;
  const cam: Cam = { ...SYS, z: SYS.z + prog(f, 0, LEN) * 0.08, sx: f >= wt ? noise1(f * 0.8, 2) * 1.1 : 0 };
  const flame = ip(f, [0, wt + 8, LEN + 10], [0.7, 0.8, 0.15], E.inOut);
  const sense = ip(f, [0, 6, wt - 6, wt + 2], [0.6, 1, 1, 0]);
  const mist = prog(f, wt + 4, wt + 20, E.out);
  const h = toScreen(cam, FIRE.x, FIRE.y - 40);
  // "Fire": the viewfinder closes on the flame; "detected": it locks, pulsing once; then the phone
  const rp = prog(f, fd - 5, fd + 4, E.out) * (1 - prog(f, al - 6, al));
  const lock = f >= de ? Math.max(0, 1 - (f - de) / 10) : 0;
  const back = prog(f, al - 6, al + 3, E.inOut) * (1 - prog(f, wt - 8, wt, E.inOut));
  const pp = prog(f, al - 5, al + 6, E.out) * (1 - prog(f, wt - 7, wt - 1, E.in));
  const note = prog(f, al + 5, al + 14, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ filter: back > 0 ? `blur(${back * 9}px)` : undefined, opacity: 1 - back * 0.45 }}>
        <Shot cam={cam}>
          <Kitchen t={f + 2100} lights={0.34} gas={0} fryer={0} tandoor={0.25} steam={0} tickets={0} hot={1} ignite={1} spread={1} flame={flame} smoke={0.6} product="sentinel" protector={1} sense={sense} alarm={f >= wt ? 1 : 0} mist={mist} corner={1} ac={0.4} />
        </Shot>
      </AbsoluteFill>
      <TopFade to={880} />
      <Reticle x={h.x - 96 - lock * 14} y={h.y - 90 - lock * 14} w={192 + lock * 28} h={180 + lock * 28} p={rp} color={C.gold} len={28} thick={3 + lock * 2} />
      {pp > 0 && (
        <div style={{ position: "absolute", left: 540 - 190, top: 880, opacity: pp, translate: `0 ${(1 - pp) * 70}px` }}>
          <Phone mode="alert" t={f} note={note} time="2:10" app="SENTINEL" title="Fire alert: Kitchen" body="Fire detected · tap to open" danger />
        </div>
      )}
      <Stack top={380}>
        <TypeOn words={[{ w: "24/7", c: C.gold }, "monitor:"]} heard={[tw, mo]} out={fd - 10} perLetter={0.7} color={C.fa} />
        <Chips names={["Flame", "Heat"]} on={[fl - 2, he - 2]} f={f} out={fd - 10} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "FIRE", c: C.gold }, "DETECTED."]} heard={fireDet} out={al - 8} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Alert", "seedha"]} heard={alert} out={wt - 8} color={C.fa} />
        <Display words={[{ w: "PHONE", c: C.gold }, "PAR."]} heard={phone} out={wt - 8} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Clean", "agent", "suppression,"]} heard={sup} perLetter={0.9} color={C.fa} />
        <Display words={[{ w: "AUTOMATICALLY.", c: C.gold }]} heard={[aw]} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 10 BOTH - "Busy dinner ho ya empty restaurant - insaan ka wait nahi." */
/* ------------------------------------------------------------------ */
export const Q10Both: React.FC = () => {
  const f = useCurrentFrame();
  const busy = ats("both", "busy", "dinner");
  const empty = ats("both", "empty", "restaurantW");
  const insaan = ats("both", "insaan", "insaanKa");
  const waitNahi = ats("both", "waitNahi", "nahi2");
  const y2 = at("both", "ya2");
  const bu = busy[0];
  const em = empty[0];
  const ins = insaan[0];
  const LEN = Q_LEN.both;
  const off = prog(f, em - 5, em + 9, E.inOut);
  const cam: Cam = { z: 0.9 + prog(f, 0, LEN) * 0.05, cx: 700, cy: 1190, ay: 1236 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Kitchen t={f + 2600} lights={1 - 0.66 * off} gas={1 - off} fryer={1 - off} tandoor={1 - 0.75 * off} steam={0.9 * (1 - off)} tickets={7 * (1 - off)} flare={flareAt(f, bu + 2) * 0.7 * (1 - off)} chef={1 - prog(f, em - 5, em + 2)} pass={1 - off} product="sentinel" protector={1} sense={0.9} corner={0.5 + 0.3 * off} ac={1 - 0.6 * off} />
      </Shot>
      <TopFade to={880} />
      <Stack top={380}>
        <Display words={["BUSY", "DINNER"]} heard={busy} out={y2 - 8} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["ya"]} heard={[y2]} out={ins - 8} color={C.fa} />
        <Display words={[{ w: "EMPTY", c: C.gold }, "RESTAURANT"]} heard={empty} out={ins - 8} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["insaan", "ka"]} heard={insaan} color={C.fa} />
        <Display words={["WAIT", { w: "NAHI.", c: C.gold }]} heard={waitNahi} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 11 NEXT DAY - "Ek fire next day ka service bhi band kar sakti hai."  */
/* ------------------------------------------------------------------ */
export const Q11NextDay: React.FC = () => {
  const f = useCurrentFrame();
  const ek = ats("nextday", "ekFire", "fire2", "nextDay", "day", "dayKa", "service");
  const bhi = ats("nextday", "bhi", "bandW");
  const kar = ats("nextday", "kar", "sakti", "saktiHai");
  const LEN = Q_LEN.nextday;
  const cam: Cam = { ...STREET, z: 1.06 + prog(f, 0, LEN) * 0.08 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Front t={f} open={0} />
      </Shot>
      <TopFade to={850} />
      <Stack top={380}>
        <TypeOn words={["Ek", "fire", "next", "day", "ka", "service"]} heard={ek} perLetter={0.8} color={C.fa} />
        <Display words={["BHI", { w: "BAND", c: C.gold }]} heard={bhi} />
        <TypeOn words={["kar", "sakti", "hai."]} heard={kar} perLetter={0.8} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 12 END - "The Sentinel by The Fire Knight."                          */
/* ------------------------------------------------------------------ */
const EMBLEM_H = 300;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 450;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

export const Q12End: React.FC = () => {
  const f = useCurrentFrame();
  const tp = at("end", "tp");
  const lg = at("end", "logo"); // "by": the emblem
  const fk = at("end", "fireKnight"); // "The Fire Knight": the wordmark wipes on
  const dm = at("end", "dm");
  const em = prog(f, lg - 2, lg + 12, E.out);
  const sheen = ip(f, [lg + 10, lg + 36], [-30, 130], E.inOut);
  const wm = prog(f, fk - 2, fk + 10, E.out);
  const tag = prog(f, fk + 12, fk + 22, E.out);
  const cta = prog(f, dm - 6, dm + 6, E.out);
  const num = prog(f, dm + 6, dm + 16, E.out);
  const emblemSrc = staticFile("brand/emblem.png");
  const top = 470;
  const tagTop = top + EMBLEM_H + 40 + WORD_H + 40;
  const tpP = prog(f, tp - 3, tp + 6, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {/* "The Sentinel" - then - "by The Fire Knight" */}
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: 330, textAlign: "center", opacity: tpP, translate: `0 ${(1 - tpP) * 20}px` }}>
        <div style={{ fontFamily: FONT.display, fontSize: 84, lineHeight: 1.02, letterSpacing: "0.01em", color: C.white }}>
          THE <span style={{ color: C.gold }}>SENTINEL</span>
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
