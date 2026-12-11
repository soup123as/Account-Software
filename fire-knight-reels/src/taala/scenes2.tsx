import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, E, FONT, SAFE, TYPE, ip, prog } from "../fk/theme";
import { Display, Label, Reticle, Stack, TypeOn } from "../fk/ui";
import { Chips } from "../server/scenes";
import { Cam, CamView, toScreen } from "../shop/fx";
import { Phone } from "../shop/Phone";
import { TopFade } from "../shop/scenes1";
import { BOARD_C, ChargerShot, IronShot, KNOB, Stove, SwitchShot } from "./Checks";
import { Door } from "./Door";
import { FRIDGE, GLOW, INV, Living, PLUGS, ROUTER } from "./Living";
import { ALARM_C, ALL_C, BOARD_CAM, DOOR_LOW, EXT_C, INSIDE_C, LOCK_MID, MON_C, PEEP_C, RESP_C, ROOM_C, SOFA_C, UNIT_C, mixCam, move, push } from "./cams";
import { Ask, ON_LEAD, ROW_A, ROW_D, Row, Shot, Small, Spot, Tick, ats, early, leave, said } from "./kit";
import { LastTime, pull, sway } from "./scenes1";
import { D_LEN, D_START, at } from "./timing";

/* ------------------------------------------------------------------ */
/* Captions that run on with their shot into the next scene             */
/* ------------------------------------------------------------------ */
const RiskLine: React.FC<{ heard?: number[][]; out?: number }> = ({ heard, out }) => {
  const t = (i: number) => (heard ? { heard: heard[i] } : { at: -200 });
  return (
    <Stack top={380}>
      <TypeOn words={["Fire", "risk", "zaroori", "nahi"]} {...t(0)} out={out} color={C.fa} />
      <Display words={[{ w: "WAHI", c: C.gold }, "SE", "AAYE."]} {...t(1)} out={out} />
    </Stack>
  );
};

const AutoLine: React.FC<{ heard?: number[][]; out?: number }> = ({ heard, out }) => {
  const t = (i: number) => (heard ? { heard: heard[i] } : { at: -200 });
  return (
    <Stack top={380}>
      <TypeOn words={["aur", "suppression"]} {...t(0)} out={out} color={C.fa} />
      <Display words={[{ w: "AUTOMATICALLY", c: C.gold }]} {...t(1)} out={out} />
      <TypeOn words={["activate", "ho", "sakta", "hai."]} {...t(2)} out={out} color={C.fa} />
    </Stack>
  );
};

/** "Ceiling se [Flame · Heat · Gas] MONITOR karta rehta hai." */
const MonLines: React.FC<{ f: number; heard?: number[][]; out: number }> = ({ f, heard, out }) => {
  const t = (i: number) => (heard ? { heard: heard[i] } : { at: -200 });
  return (
    <Stack top={380}>
      <TypeOn words={["Ceiling", "se"]} {...t(0)} out={out} color={C.fa} />
      <Chips names={["Flame", "Heat", "Gas"]} on={heard ? early(...heard[1]) : [-200, -200, -200]} f={f} out={out} />
      <Display words={[{ w: "MONITOR", c: C.gold }]} {...t(2)} out={out} />
      <TypeOn words={["karta", "rehta", "hai."]} {...t(3)} out={out} color={C.fa} />
    </Stack>
  );
};

/* ------------------------------------------------------------------ */
/* The four checks as tiles, and the things nobody checks as "?" marks  */
/* ------------------------------------------------------------------ */
const TW = 400;
const TH = 300;

/** One remembered check: a window onto its set, the script's words under it, and a tick. */
const CheckTile: React.FC<{ x: number; y: number; f: number; on: number; tick: number; out: number; label: string; cam: Cam; children: React.ReactNode }> = ({ x, y, f, on, tick, out, label, cam, children }) => {
  const p = prog(f, on, on + 10, E.out);
  const o = prog(f, out, out + 7, E.in);
  if (p <= 0 || o >= 1) return null;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: TW,
          height: TH,
          boxSizing: "border-box",
          borderRadius: 26,
          overflow: "hidden",
          background: "#050506",
          border: "1.5px solid rgba(250,250,250,0.14)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          opacity: p * (1 - o),
          translate: `0 ${(1 - p) * 40 - o * 20}px`,
          scale: `${0.94 + 0.06 * p}`,
          filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
        }}
      >
        <CamView cam={{ ...cam, ax: TW / 2, ay: 124 }}>{children}</CamView>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.9) 100%)" }} />
        <div style={{ position: "absolute", left: 24, bottom: 18, fontFamily: FONT.sans, fontWeight: 600, fontSize: 30, letterSpacing: "-0.01em", color: C.fa, whiteSpace: "nowrap" }}>{label}</div>
      </div>
      <Tick x={x + TW - 50} y={y + 50} f={f} on={tick} size={58} out={out} />
    </>
  );
};

const CHECKS: { x: number; y: number; label: string; cam: Cam; set: (t: number) => React.ReactNode }[] = [
  { x: 130, y: 770, label: "Gas band", cam: { z: 0.6, cx: KNOB.x + 90, cy: KNOB.y - 30 }, set: (t) => <Stove t={t} /> },
  { x: 550, y: 770, label: "Iron unplugged", cam: { z: 0.46, cx: 540, cy: 1060 }, set: (t) => <IronShot t={t} /> },
  { x: 130, y: 1090, label: "Lights off", cam: { z: 0.62, cx: BOARD_C.x, cy: BOARD_C.y }, set: (t) => <SwitchShot t={t} flip={1} light={0.55} /> },
  { x: 550, y: 1090, label: "Charger nikala", cam: { z: 0.46, cx: 540, cy: 1070 }, set: (t) => <ChargerShot t={t} /> },
];

const PIN_X = [FRIDGE.x, ROUTER.x, INV.x, 540];
const FLOOR_Y = 1560;

/** "Not checked": a gold question mark under each thing left running, on a short stem from the floor line. */
const Pins: React.FC<{ cam: Cam; f: number; on: number[]; out?: number }> = ({ cam, f, on, out }) => (
  <>
    {PIN_X.map((x, i) => {
      const s = toScreen(cam, x, FLOOR_Y);
      const p = prog(f, on[i], on[i] + 8, E.out);
      const o = out === undefined ? 0 : prog(f, out, out + 6);
      if (p <= 0 || o >= 1) return null;
      return (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: s.x - 1, top: s.y + 8, width: 2, height: 20 * p, background: C.gold, opacity: 0.85 * p * (1 - o) }} />
          <Ask x={s.x} y={s.y + 58} f={f} on={on[i]} size={56} out={out} />
        </React.Fragment>
      );
    })}
  </>
);

/* ------------------------------------------------------------------ */
/* 8 PROBLEM - "Problem yahi hai. Hum ghar se nikalte waqt un cheezon   */
/*   ko check karte hain jo humein yaad aati hain. Fire risk zaroori    */
/*   nahi wahi se aaye."                                                */
/* Back from the board; the four checks as ticked tiles; then the whole */
/* room, and a question mark under everything that was not checked.     */
/* ------------------------------------------------------------------ */
export const D8Problem: React.FC = () => {
  const f = useCurrentFrame();
  const pr = ats("problem", "problem");
  const yh = ats("problem", "yahi", "yahiHai");
  const l1 = ats("problem", "hum", "ghar", "se", "nikalte", "waqt");
  const l2 = ats("problem", "un", "cheezon", "ko", "check2");
  const l3 = ats("problem", "karte", "hain", "jo2", "humein");
  const l4 = ats("problem", "yaad", "aati", "aatiHain");
  const fr = ats("problem", "fire", "risk", "zaroori", "nahi");
  const wh = ats("problem", "wahi", "wahiSe", "aaye");
  const LEN = D_LEN.problem;
  const outA = leave(l1[0]); // the room gives way to the four checks
  const outB = leave(fr[0]); // and comes back, whole
  const roomA = 1 - prog(f, outA, outA + 8);
  const roomC = prog(f, outB - 2, outB + 9);
  const camA = move({ ...BOARD_CAM, z: BOARD_CAM.z * 1.03 }, SOFA_C, f, 0, 30);
  const camC = push(ALL_C, f, outB - 2, LEN, 0.03);
  const b = toScreen(camA, PLUGS.x, PLUGS.y);
  const tileOn = early(l1[0], l1[2], l1[4], l2[1]); // "hum", "se", "waqt", "cheezon"
  const t = f + D_START.problem;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {roomA > 0 && (
        <AbsoluteFill style={{ opacity: roomA }}>
          <Shot cam={camA}>
            <Living t={t} xray={1 - prog(f, 4, 26, E.inOut)} boardHeat={0.32 - 0.07 * prog(f, 0, 30)} lit={{ sofa: 0.5 }} />
          </Shot>
          <Spot x={b.x} y={b.y} r={860} o={0.9 * (1 - prog(f, 0, 20))} />
        </AbsoluteFill>
      )}
      {roomC > 0 && (
        <AbsoluteFill style={{ opacity: roomC }}>
          <Shot cam={camC}>
            <Living t={t} boardHeat={0.25 + 0.35 * prog(f, wh[0] - 8, LEN)} lit={{ fridge: 0.7, router: 0.7, inv: 0.7, sofa: 0.25 }} />
          </Shot>
        </AbsoluteFill>
      )}
      <TopFade to={820} />
      {f < pr[0] && <LastTime out={leave(pr[0], true)} />}
      <Stack top={380}>
        <Display words={[{ w: "PROBLEM", c: C.gold }]} heard={pr} out={outA} />
        <TypeOn words={["yahi", "hai."]} heard={yh} out={outA} color={C.fa} />
      </Stack>
      {CHECKS.map((c, i) => (
        <CheckTile key={c.label} x={c.x} y={c.y} f={f} on={tileOn[i]} tick={l2[3] - ON_LEAD + i * 5} out={outB - 2} label={c.label} cam={c.cam}>
          {c.set(t)}
        </CheckTile>
      ))}
      <Stack top={380}>
        <TypeOn words={["Hum", "ghar", "se", "nikalte", "waqt"]} heard={l1} out={outB} color={C.fa} />
        <TypeOn words={["un", "cheezon", "ko", "check"]} heard={l2} out={outB} color={C.fa} />
        <TypeOn words={["karte", "hain", "jo", "humein"]} heard={l3} out={outB} color={C.fa} />
        <Display words={[{ w: "YAAD", c: C.gold }, "AATI", "HAIN."]} heard={l4} out={outB} />
      </Stack>
      {roomC > 0 && <Pins cam={camC} f={f} on={early(fr[0], fr[1], fr[2], wh[0])} />}
      <RiskLine heard={[fr, wh]} out={leave(at("problem", "aur2"))} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9 EMPTY - "Aur agar ghar khaali ho… smoke alarm baj bhi gaya, toh    */
/*   sunega kaun? Extinguisher rakha hai, toh use karega kaun?"         */
/* Nobody home. The board warms behind the sofa; the alarm rings to an  */
/* empty room; the extinguisher hangs where it was left.                */
/* ------------------------------------------------------------------ */
export const D9Empty: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = ats("empty", "aur2", "agar", "ghar2");
  const kh = ats("empty", "khaali", "khaaliHo");
  const s1 = ats("empty", "smoke", "alarm", "baj");
  const s2 = ats("empty", "bhi", "gaya", "toh");
  const su = ats("empty", "sunega", "kaun");
  const e1 = ats("empty", "ext", "rakha");
  const e2 = ats("empty", "rakhaHai", "toh2");
  const us = ats("empty", "use", "karega", "kaun2");
  const LEN = D_LEN.empty;
  const start: Cam = { ...ALL_C, z: ALL_C.z * 1.03 };
  let cam = move(start, ROOM_C, f, 0, 30);
  cam = move(cam, ALARM_C, f, s1[0] - 10, s1[0] + 14);
  cam = push(cam, f, s1[0] + 14, e1[0] - 9, 0.04);
  cam = move(cam, EXT_C, f, e1[0] - 9, e1[0] + 13);
  cam = push(cam, f, e1[0] + 13, LEN, 0.03);
  const fall = 1 - prog(f, 0, 30);
  const ring = prog(f, s1[1] - 1, s1[1] + 2);
  const out1 = leave(s1[0]);
  const out2 = leave(e1[0]);
  const out3 = LEN - 7;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Living
          t={f + D_START.empty}
          boardHeat={ip(f, [0, 50, LEN - 20], [0.6, 0.8, 0.95])}
          smoke={ip(f, [14, s1[1], LEN], [0, 0.5, 0.85])}
          alarm={ring}
          lit={{ fridge: 0.2 + 0.5 * fall, router: 0.2 + 0.5 * fall, inv: 0.2 + 0.5 * fall, sofa: 0.3, ext: prog(f, e1[0] - 9, e1[0] + 9, E.out) }}
        />
      </Shot>
      <TopFade to={820} />
      <Pins cam={cam} f={f} on={[-40, -40, -40, -40]} out={0} />
      {f < a1[0] && <RiskLine out={leave(a1[0])} />}
      <Stack top={380}>
        <TypeOn words={["Aur", "agar", "ghar"]} heard={a1} out={out1} color={C.fa} />
        <Display words={[{ w: "KHAALI", c: C.gold }, "HO…"]} heard={kh} out={out1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["smoke", "alarm", "baj"]} heard={s1} out={out2} color={C.fa} />
        <TypeOn words={["bhi", "gaya,", "toh"]} heard={s2} out={out2} color={C.fa} />
        <Display words={["SUNEGA", { w: "KAUN?", c: C.gold }]} heard={su} out={out2} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Extinguisher", "rakha"]} heard={e1} out={out3} color={C.fa} />
        <TypeOn words={["hai,", "toh"]} heard={e2} out={out3} color={C.fa} />
        <Display words={["USE", "KAREGA", { w: "KAUN?", c: C.gold }]} heard={us} out={out3} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 10 PRODUCT - "Yahin The Protector difference create karta hai."      */
/* The real render on its studio card.                                  */
/* ------------------------------------------------------------------ */
export const D10Product: React.FC = () => {
  const f = useCurrentFrame();
  const ya = ats("product", "yahin");
  const tp = ats("product", "the", "protector");
  const dc = ats("product", "difference", "create");
  const kh = ats("product", "karta", "kartaHai");
  const LEN = D_LEN.product;
  const p = prog(f, 0, 16, E.out);
  const sweep = ip(f, [tp[1], tp[1] + 34], [-30, 130], E.inOut);
  const CW = 820; // the safe width
  const CH = 560;
  const CT = 820;
  const W = 900;
  const Hh = (W * 1920) / 2560;
  const out = LEN - 5; // the dip into the next scene takes it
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
        <Img src={staticFile("product/protector.webp")} style={{ position: "absolute", left: (CW - W) / 2, top: (CH - Hh) / 2 + 10, width: W, height: Hh, scale: `${1 + prog(f, 0, LEN) * 0.035}` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.12) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.28) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 130, top: CT + CH + 34, opacity: prog(f, tp[1] + 8, tp[1] + 20) }}>
        <Label style={{ color: C.silver }}>
          The Protector <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={380}>
        <TypeOn words={["Yahin"]} heard={ya} out={out} color={C.fa} />
        <Display words={["THE", { w: "PROTECTOR", c: C.gold }]} heard={tp} out={out} />
        <TypeOn words={["difference", "create"]} heard={dc} out={out} color={C.fa} />
        <TypeOn words={["karta", "hai."]} heard={kh} out={out} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 11 MONITOR - "Ceiling se flame, heat aur gas monitor karta rehta hai." */
/* The same room, calm, with the unit on the ceiling and its arcs.      */
/* The caption finishes leaving in the next scene: the shot runs on.    */
/* ------------------------------------------------------------------ */
export const D11Monitor: React.FC = () => {
  const f = useCurrentFrame();
  const ce = ats("monitor", "ceiling", "ceilSe");
  const [fl, ht, gs] = ats("monitor", "flame", "heat", "gas2");
  const mo = ats("monitor", "monitor");
  const kr = ats("monitor", "monKarta", "rehta", "rehtaHai");
  const LEN = D_LEN.monitor;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={push(MON_C, f, 0, LEN, 0.05)}>
        <Living t={f + D_START.monitor} protector={1} sense={prog(f, fl - 4, fl + 8)} boardHeat={0.2} lit={{ sofa: 0.35, fridge: 0.2, router: 0.2, inv: 0.2 }} />
      </Shot>
      <TopFade to={800} />
      <MonLines f={f} heard={[ce, [fl, ht, gs], mo, kr]} out={leave(at("monitor", "threat"), true)} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 12 RESPOND - "Threat confirm ho toh alert aapke phone par aa sakta   */
/*   hai, photo capture hoti hai— aur suppression automatically         */
/*   activate ho sakta hai."                                            */
/* The board warms, the viewfinder locks; the phone; the photo; the     */
/* unit's light and siren; then the door from outside, still locked.    */
/* No flame and no spray are drawn: the thing warming is electrical.    */
/* The voice runs "…confirm ho toh" straight into "alert" (three frames) */
/* and on into "photo", so the three things are rows of one list that   */
/* builds and stays; it leaves in the one pause, before "aur".          */
/* ------------------------------------------------------------------ */
export const D12Respond: React.FC = () => {
  const f = useCurrentFrame();
  const th = ats("respond", "threat", "confirm2");
  const ht = ats("respond", "confHo", "confToh");
  const al = ats("respond", "alert");
  const ap = ats("respond", "aapke", "phone", "par", "aa", "sakta", "saktaHai");
  const ph = ats("respond", "photo", "capture");
  const hh = ats("respond", "hoti", "hotiHai");
  const su = ats("respond", "aur4", "suppression");
  const au = ats("respond", "automatically");
  const ac = ats("respond", "activate", "actHo", "sakta2", "sakta2Hai");
  const LEN = D_LEN.respond;
  const cutDoor = ac[0] + 9; // outside: the door is still locked
  const toUnit = [su[0] - 8, su[1] + 8];
  let cam = move({ ...MON_C, z: MON_C.z * 1.05 }, RESP_C, f, 0, 22);
  cam = push(cam, f, 22, toUnit[0], 0.03);
  cam = move(cam, UNIT_C, f, toUnit[0], toUnit[1]);
  cam = push(cam, f, toUnit[1], cutDoor, 0.04);
  const t = f + D_START.respond;
  const heat = ip(f, [0, 16], [0.2, 1], E.inOut);
  const lock = prog(f, th[1] - 3, th[1] + 7, E.out) * (1 - prog(f, al[0] - 9, al[0] - 3));
  const g = toScreen(cam, GLOW.x, GLOW.y - 14);
  const back = prog(f, al[0] - 8, al[0] + 2, E.inOut) * (1 - prog(f, ph[0] - 12, ph[0] - 3, E.inOut));
  const phP = prog(f, al[0] - 8, al[0] + 4, E.out);
  const phO = prog(f, ph[0] - 12, ph[0] - 4, E.in);
  const note = prog(f, al[0] - ON_LEAD, al[0] + 9, E.out); // the banner is down as "alert" starts
  const flash = ip(f, [ph[0] - 1, ph[0] + 1, ph[0] + 8], [0, 0.6, 0]);
  const card = prog(f, ph[0] + 1, ph[0] + 12, E.out);
  const cardO = prog(f, su[0] - 8, su[0] - 1, E.in); // leaves with its caption (the list's own exit frames)
  const act = prog(f, su[1] - 3, su[1] + 5);
  const outside = f >= cutDoor;
  const listOut = leave(su[0]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {!outside && (
        <AbsoluteFill style={{ filter: back > 0 ? `blur(${(back * 9).toFixed(2)}px)` : undefined, opacity: 1 - back * 0.5 }}>
          <Shot cam={cam}>
            <Living t={t} protector={1} sense={1 - act} act={act} boardHeat={heat} smoke={ip(f, [4, 30, cutDoor], [0, 0.45, 0.6])} lit={{ sofa: 0.35, fridge: 0.2, router: 0.2, inv: 0.2 }} />
          </Shot>
        </AbsoluteFill>
      )}
      {outside && (
        <Shot cam={push(DOOR_LOW, f, cutDoor, LEN, 0.015)}>
          <Door t={t} under={1} />
        </Shot>
      )}
      <TopFade to={outside ? 820 : 780 + 40 * prog(f, toUnit[0], toUnit[1])} />
      {/* the door's top edge and frame would ghost through behind the caption: a second, shorter fade closes it */}
      {outside && <TopFade to={800} />}
      {lock > 0 && <Reticle x={g.x - (300 - 70 * lock) / 2} y={g.y - (210 - 50 * lock) / 2} w={300 - 70 * lock} h={210 - 50 * lock} color={C.gold} p={lock} len={34} thick={3} />}
      {phP > 0 && phO < 1 && (
        <div style={{ position: "absolute", left: 540 - 190, top: 770, opacity: phP * (1 - phO), translate: `0 ${((1 - phP) * 70 + phO * 50).toFixed(1)}px` }}>
          <Phone mode="alert" t={f} note={note} time="8:52" day="Saturday" app="PROTECTOR" title="Alert: Living room" body="Threat confirmed · tap to view" danger />
        </div>
      )}
      {card > 0 && cardO < 1 && (
        <div
          style={{
            position: "absolute",
            left: 340,
            top: 880,
            width: 400,
            height: 300,
            boxSizing: "border-box",
            borderRadius: 16,
            overflow: "hidden",
            background: "#050506",
            border: "3px solid rgba(250,250,250,0.92)",
            boxShadow: "0 30px 80px rgba(0,0,0,0.75)",
            opacity: card * (1 - cardO),
            scale: `${1.22 - 0.22 * card}`,
            translate: `0 ${(-cardO * 24).toFixed(1)}px`,
          }}
        >
          <CamView cam={{ z: 0.66, cx: GLOW.x - 30, cy: GLOW.y - 20, ax: 200, ay: 150 }}>
            <Living t={D_START.respond + ph[0]} uid="p" boardHeat={1} smoke={0.5} lit={{ sofa: 0.6 }} />
          </CamView>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.8) 100%)" }} />
          <div style={{ position: "absolute", left: 18, bottom: 14 }}>
            <Label style={{ color: C.fa, fontSize: 20 }}>Image captured</Label>
          </div>
        </div>
      )}
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
      {f < th[0] && <MonLines f={f} out={leave(th[0], true)} />}
      <Stack top={380}>
        <Row>
          <Display words={["THREAT", { w: "CONFIRM", c: said(f, al[0]) }]} heard={th} out={listOut} size={ROW_A} />
          <Small f={f} done={al[0]}>
            <TypeOn words={["ho", "toh"]} heard={ht} out={listOut} color={C.fa} size={ROW_D} />
          </Small>
        </Row>
        <Row>
          <Display words={[{ w: "ALERT", c: said(f, ph[0]) }]} heard={al} out={listOut} size={ROW_A} />
          <Small f={f} done={ph[0]}>
            <TypeOn words={["aapke", "phone", "par", "aa", "sakta", "hai,"]} heard={ap} out={listOut} color={C.fa} size={ROW_D} />
          </Small>
        </Row>
        <Row>
          <Display words={[{ w: "PHOTO", c: C.gold }, "CAPTURE"]} heard={ph} out={listOut} size={ROW_A} />
          <Small f={f}>
            <TypeOn words={["hoti", "hai—"]} heard={hh} out={listOut} color={C.fa} size={ROW_D} />
          </Small>
        </Row>
      </Stack>
      <AutoLine heard={[su, au, ac]} out={leave(at("respond", "ghar3"))} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 13 LOCK - "Ghar se nikalte waqt hum taala check karte hain. Shayad   */
/*   ab yeh bhi check karna chahiye ki andar koi dekh raha hai ya nahi." */
/* The lock again, pulled twice. Up the door to the viewer, through it, */
/* and into the dark room: the unit on the ceiling, awake.              */
/* The second sentence has no pause in it (five frames between "ki" and */
/* "andar"), so it is one stack of four lines that builds, with its one */
/* Anton line on "dekh raha hai".                                       */
/* ------------------------------------------------------------------ */
const GLASS_R = 5; // the door viewer's glass, in set pixels

export const D13Lock: React.FC = () => {
  const f = useCurrentFrame();
  const g1 = ats("lock", "ghar3", "se2", "nikalte2", "waqt2", "hum2");
  const tc = ats("lock", "taala2", "check3");
  const kh = ats("lock", "karte2", "hain2");
  const sh = ats("lock", "shayad", "ab", "yeh", "bhi2", "check4", "karna");
  const cq = ats("lock", "chahiye", "kiW", "andar", "koi");
  const dk = ats("lock", "dekh", "raha", "rahaHai");
  const yn = ats("lock", "ya", "yaNahi");
  const LEN = D_LEN.lock;
  const t = f + D_START.lock;
  const t1 = tc[0];
  const tug = Math.max(pull(f, t1 - 1), pull(f, t1 + 7));
  const rise = [sh[0] - 8, sh[4] + 4]; // up the door to the viewer, from "Shayad" to "check"
  const dive = [cq[2] - 12, dk[0] + 2]; // and through it, from "andar" to "dekh"
  const rp = prog(f, rise[0], rise[1], E.inOut);
  const dp = prog(f, dive[0], dive[1], E.in);
  let cam = move({ ...DOOR_LOW, z: DOOR_LOW.z * 1.015 }, LOCK_MID, f, 4, t1 - 2);
  cam = push(cam, f, t1 - 2, rise[0], 0.03);
  cam = mixCam(cam, PEEP_C, rp);
  cam = push(cam, f, rise[1], dive[0], 0.03);
  cam = { ...cam, z: cam.z * (1 - 0.5 * Math.sin(Math.PI * rp)) * Math.pow(30, dp) };
  const R = GLASS_R * cam.z; // the glass on screen: the room is seen through it, then fills the frame
  const through = R >= 1240;
  // The room is cut to the glass with a mask, not with `clip-path: circle()`: under a clip-path, rectangles of
  // the room set were painted outside the circle at full size (found on the cover, where it showed as a faint
  // box round the loupe).
  const hole = through ? undefined : `radial-gradient(circle at 540px ${PEEP_C.ay ?? 960}px, #000 0px, #000 ${Math.max(0, R - 0.5).toFixed(1)}px, transparent ${(R + 0.5).toFixed(1)}px)`;
  const inP = prog(f, dive[0] + 4, dive[0] + 15);
  const inCam = push(move({ ...INSIDE_C, z: 1.5 }, INSIDE_C, f, dive[0] + 4, dive[1] + 16, E.out), f, dive[1] + 16, LEN, 0.03);
  const out1 = leave(sh[0]);
  const out2 = LEN - 7;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {!through && (
        <Shot cam={cam} glow={cam.z > 30 ? 0 : 0.42}>
          <Door t={t} tug={tug} sway={sway(f, t1 + 9)} under={1 - prog(f, 0, 12)} />
        </Shot>
      )}
      {inP > 0 && (
        <AbsoluteFill style={{ maskImage: hole, WebkitMaskImage: hole, opacity: inP }}>
          <Shot cam={inCam}>
            <Living t={t} protector={1} sense={prog(f, dive[1] - 6, dive[1] + 8)} boardHeat={0.2} lit={{ sofa: 0.35, fridge: 0.3, router: 0.3, inv: 0.3 }} />
          </Shot>
          {!through && <AbsoluteFill style={{ background: `radial-gradient(circle ${R.toFixed(1)}px at 540px ${PEEP_C.ay ?? 960}px, rgba(0,0,0,0) 55%, rgba(0,0,0,0.9) 100%)`, opacity: 1 - prog(R, 260, 1240) }} />}
        </AbsoluteFill>
      )}
      <TopFade to={through ? 820 : 800} />
      {f < 26 && <TopFade to={800} o={1 - prog(f, 6, 26)} />}
      {f < g1[0] && <AutoLine out={leave(g1[0])} />}
      <Stack top={380}>
        <TypeOn words={["Ghar", "se", "nikalte", "waqt", "hum"]} heard={g1} out={out1} color={C.fa} />
        <Display words={[{ w: "TAALA", c: C.gold }, "CHECK"]} heard={tc} out={out1} />
        <TypeOn words={["karte", "hain."]} heard={kh} out={out1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Shayad", "ab", "yeh", "bhi", "check", "karna"]} heard={sh} out={out2} color={C.fa} />
        <TypeOn words={["chahiye", "ki", "andar", "koi"]} heard={cq} out={out2} color={C.fa} />
        <Display words={[{ w: "DEKH", c: C.gold }, "RAHA", "HAI"]} heard={dk} out={out2} />
        <TypeOn words={["ya", "nahi."]} heard={yn} out={out2} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 14 END - "The Protector by The Fire Knight."                         */
/* ------------------------------------------------------------------ */
const EMBLEM_H = 300;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 450;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

export const D14End: React.FC = () => {
  const f = useCurrentFrame();
  const [tp, lg, fk, nm] = ats("end", "tp", "logo", "fireKnight", "num");
  const em = prog(f, lg - 2, lg + 12, E.out);
  const sheen = ip(f, [lg + 10, lg + 36], [-30, 130], E.inOut);
  const wm = prog(f, fk - 2, fk + 10, E.out);
  const tag = prog(f, fk + 12, fk + 22, E.out);
  const num = prog(f, nm - 4, nm + 8, E.out);
  const emblemSrc = staticFile("brand/emblem.png");
  const top = 470;
  const tagTop = top + EMBLEM_H + 40 + WORD_H + 40;
  const tpP = prog(f, tp - 3, tp + 6, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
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
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop + 96, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: num, translate: `0 ${(1 - num) * 18}px` }}>
        <Label style={{ fontSize: 22 }}>WhatsApp {WHATSAPP}</Label>
        <Label style={{ fontSize: 20 }}>thefireknight.in</Label>
      </div>
    </AbsoluteFill>
  );
};
