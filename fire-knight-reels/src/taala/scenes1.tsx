import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, E, prog } from "../fk/theme";
import { Display, Stack, TypeOn } from "../fk/ui";
import { toScreen } from "../shop/fx";
import { TopFade } from "../shop/scenes1";
import { ChargerShot, IronShot, KNOB, SOCKET, Stove, SwitchShot } from "./Checks";
import { Door } from "./Door";
import { Lift } from "./Lift";
import { Living, PLUGS } from "./Living";
import { BOARD_CAM, CLOSE, DOOR_WIDE, FRIDGE_C, INV_C, KNOB_C, LATCH, LIFT_C, LIFT_IN, LIFT_IND, LOCK_MID, LOCK_TIGHT, ROUTER_C, SOFA_C, move, push } from "./cams";
import { Shot, Spot, Tick, ats, leave } from "./kit";
import { D_LEN, D_START, at } from "./timing";

/** One pull on the padlock: down hard in two frames, back in six. */
export const pull = (f: number, t0: number) => (f < t0 ? 0 : f < t0 + 2 ? (f - t0) / 2 : Math.max(0, 1 - (f - t0 - 2) / 6));
/** The swing it is left with afterwards (degrees). */
export const sway = (f: number, t0: number, amp = 4) => (f < t0 ? 0 : amp * Math.sin((f - t0) * 0.55) * Math.exp(-(f - t0) / 14));

/* ------------------------------------------------------------------ */
/* 1 HOOK - "Taala laga ke do baar kheench ke dekhte ho?"               */
/* Frame 0 is the poster: the whole question over the brass padlock.    */
/* The lock is pulled twice, on "do" and on "baar".                     */
/* ------------------------------------------------------------------ */
export const D1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const d = at("hook", "doW");
  const b = at("hook", "baar");
  const LEN = D_LEN.hook;
  const tug = Math.max(pull(f, d - 1), pull(f, b));
  const cam = move(LOCK_TIGHT, LOCK_MID, f, 12, LEN + 4);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Door t={f} tug={tug} sway={sway(f, b + 2) + sway(f, -22, 1.6)} />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Taala", "laga", "ke"]} at={-70} out={LEN - 8} color={C.fa} />
        <Display words={[{ w: "DO", c: C.gold }, "BAAR"]} at={-50} out={LEN - 8} />
        <TypeOn words={["kheench", "ke", "dekhte", "ho?"]} at={-44} out={LEN - 8} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2 LIFT - "Phir lift mein jaate-jaate ek thought aata hai…"           */
/* The floors count down (one on "jaate-jaate", one after "thought");   */
/* on "thought" the car's light falls off and the camera closes on the  */
/* indicator.                                                           */
/* ------------------------------------------------------------------ */
export const D2Lift: React.FC = () => {
  const f = useCurrentFrame();
  const ph = ats("lift", "phir", "lift", "mein", "jaate");
  const ek = ats("lift", "ek", "thought");
  const aa = ats("lift", "aata", "aataHai");
  const th = ek[1];
  const floor = 2.999 - prog(f, ph[3] - 2, ph[3] + 8, E.inOut) - prog(f, th + 6, th + 16, E.inOut);
  const cam = move(LIFT_C, LIFT_IN, f, th - 12, th + 24);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Lift t={f} floor={floor} dim={prog(f, th - 4, th + 12) * 0.5} />
      </Shot>
      <TopFade to={720} />
      <Stack top={380}>
        <TypeOn words={["Phir", "lift", "mein", "jaate-jaate"]} heard={ph} color={C.fa} />
        <Display words={["EK", { w: "THOUGHT", c: C.gold }]} heard={ek} />
        <TypeOn words={["aata", "hai…"]} heard={aa} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3 GAS - "“Gas band ki thi na?”  Wapas jaake check."                  */
/* The thought is the kitchen in the dark: the knob cannot be read.     */
/* Then the lift going back up, the tube light, and the knob at OFF.    */
/* Three shots in two and a half seconds: each caption is mounted with  */
/* its shot and cuts with it.                                           */
/* ------------------------------------------------------------------ */
export const D3Gas: React.FC = () => {
  const f = useCurrentFrame();
  const g1 = ats("gas", "gas", "band");
  const g2 = ats("gas", "ki", "thi", "na");
  const wj = ats("gas", "wapas", "jaake");
  const ck = ats("gas", "check");
  const LEN = D_LEN.gas;
  const cutB = wj[0] - 8; // back up in the lift, in the pause after "na?"
  const cutC = ck[0] - 4; // the kitchen and the light switch: the tube is on as "check" is said
  const shot = f < cutB ? 0 : f < cutC ? 1 : 2;
  // a tube light never comes on at once
  const tube = shot < 2 ? 0.22 : f < cutC + 1 ? 0.5 : f < cutC + 3 ? 0.12 : f < cutC + 5 ? 0.8 : f < cutC + 6 ? 0.3 : 1;
  const kcam = shot === 0 ? push(KNOB_C, f, 0, cutB, 0.07) : push(KNOB_C, f, cutC, LEN, 0.03);
  const k = toScreen(kcam, KNOB.x, KNOB.y);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {shot !== 1 && (
        <Shot cam={kcam} glow={shot === 0 ? 0.3 : 0.42}>
          <Stove t={f} light={tube} read={shot === 2 ? 1 : 0} />
        </Shot>
      )}
      {shot === 1 && (
        <Shot cam={push(LIFT_IND, f, cutB, cutC, 0.05)}>
          <Lift t={f} dir={1} floor={1.001 + prog(f, cutB + 1, cutC - 1, E.inOut) * 1.98} move={1.6} />
        </Shot>
      )}
      <TopFade to={shot === 1 ? 780 : 820} />
      {shot === 0 && (
        <Stack top={380}>
          <Display words={[{ w: "“GAS", c: C.gold }, "BAND"]} heard={g1} />
          <Display words={["KI", "THI", "NA?”"]} heard={g2} />
        </Stack>
      )}
      {shot > 0 && (
        <Stack top={380}>
          <TypeOn words={["Wapas", "jaake"]} heard={wj} color={C.fa} />
          <Display words={[{ w: "CHECK.", c: C.gold }]} heard={ck} />
        </Stack>
      )}
      {shot === 2 && <Tick x={k.x + 172} y={k.y} f={f} on={ck[0] + 2} dur={6} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4 CHECKS - "Iron unplugged?  Lights off?  Charger nikala?"           */
/* Three looks, a hard cut each, a tick each. The list builds and stays, */
/* and cuts with the scene on "Sab".                                    */
/* ------------------------------------------------------------------ */
export const D4Checks: React.FC = () => {
  const f = useCurrentFrame();
  const ir = ats("checks", "iron", "unplugged");
  const li = ats("checks", "lights", "off");
  const ch = ats("checks", "charger", "nikala");
  const LEN = D_LEN.checks;
  const cut1 = li[0] - 2; // each look cuts in two frames before its first word is heard
  const cut2 = ch[0] - 2;
  const shot = f < cut1 ? 0 : f < cut2 ? 1 : 2;
  const flip = prog(f, li[1] - 1, li[1] + 2); // the last rocker goes off on "off"
  const room = 1 - 0.75 * prog(f, li[1] + 1, li[1] + 7, E.out);
  const cam = shot === 0 ? push(CLOSE, f, 0, cut1) : shot === 1 ? push(CLOSE, f, cut1, cut2) : push(CLOSE, f, cut2, LEN);
  const s = toScreen(cam, SOCKET.x + 250, SOCKET.y - 30);
  const w = toScreen(cam, 808, 846);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {shot === 0 && (
        <Shot cam={cam}>
          <IronShot t={f} />
        </Shot>
      )}
      {shot === 1 && (
        <Shot cam={cam}>
          <SwitchShot t={f} flip={flip} light={room} />
        </Shot>
      )}
      {shot === 2 && (
        <Shot cam={cam}>
          <ChargerShot t={f} />
        </Shot>
      )}
      <TopFade to={830} />
      <Stack top={380}>
        <TypeOn words={["Iron", { w: "unplugged?", c: C.gold }]} heard={ir} color={C.fa} size={64} />
        <TypeOn words={["Lights", { w: "off?", c: C.gold }]} heard={li} color={C.fa} size={64} />
        <TypeOn words={["Charger", { w: "nikala?", c: C.gold }]} heard={ch} color={C.fa} size={64} />
      </Stack>
      {shot === 0 && <Tick x={s.x} y={s.y} f={f} on={ir[1] + 4} dur={6} />}
      {shot === 1 && <Tick x={w.x} y={w.y} f={f} on={li[1] + 3} dur={6} />}
      {shot === 2 && <Tick x={s.x} y={s.y} f={f} on={ch[1] + 4} dur={6} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5 LEAVE - "Sab confirm karke finally nikle."                         */
/* The bolt and the padlock, two pulls on "confirm", and on "finally"   */
/* the door falls behind.                                               */
/* ------------------------------------------------------------------ */
export const D5Leave: React.FC = () => {
  const f = useCurrentFrame();
  const sab = ats("leave", "sab", "confirm", "karke");
  const fin = ats("leave", "finally");
  const nik = ats("leave", "nikle");
  const LEN = D_LEN.leave;
  const t1 = sab[1] + 2;
  const tug = Math.max(pull(f, 2) * 0.5, pull(f, t1), pull(f, t1 + 7));
  const cam = move(push(LATCH, f, 0, fin[0], 0.04), DOOR_WIDE, f, fin[0], LEN + 6, E.inOut);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Door t={f + 200} tug={tug} sway={sway(f, t1 + 9)} />
      </Shot>
      <TopFade to={820} />
      {/* the pull back brings the lit wall and the door's top edge up behind the caption: a second fade closes the field */}
      <TopFade to={800} o={prog(f, fin[0], fin[0] + 14)} />
      <Stack top={380}>
        <TypeOn words={["Sab", "confirm", "karke"]} heard={sab} out={LEN - 6} color={C.fa} />
        <Display words={[{ w: "FINALLY", c: C.gold }]} heard={fin} out={LEN - 6} />
        <TypeOn words={["nikle."]} heard={nik} out={LEN - 6} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6 STILL ON - "Lekin fridge? Woh on rahega. Wi-Fi router? On.         */
/*               Inverter? Connected."                                  */
/* One move along the dark room. Each thing is found by its own light.  */
/* ------------------------------------------------------------------ */
/** The last caption of this scene runs on with its shot into the next one, and finishes leaving there. */
export const InvLines: React.FC<{ heard?: number[][]; out?: number }> = ({ heard, out }) => {
  const t = (i: number) => (heard ? { heard: heard[i] } : { at: -200 });
  return (
    <Stack top={380}>
      <Display words={[{ w: "INVERTER?", c: C.gold }]} {...t(0)} out={out} />
      <TypeOn words={["Connected."]} {...t(1)} out={out} color={C.fa} size={64} />
    </Stack>
  );
};

export const D6Still: React.FC = () => {
  const f = useCurrentFrame();
  const lek = ats("still", "lekin");
  const fr = ats("still", "fridge");
  const woh = ats("still", "woh", "on", "rahega");
  const wf = ats("still", "wifi", "router");
  const on2 = ats("still", "on2");
  const inv = ats("still", "inverter");
  const con = ats("still", "connected");
  const LEN = D_LEN.still;
  const m1 = wf[0] - 10; // each move starts as the caption before it lets go
  const m2 = inv[0] - 8;
  let cam = move({ ...FRIDGE_C, z: 1.28, cx: FRIDGE_C.cx + 40 }, FRIDGE_C, f, 0, 36, E.out);
  cam = move(cam, ROUTER_C, f, m1, m1 + 20);
  cam = move(cam, INV_C, f, m2, m2 + 18);
  cam = push(cam, f, m2 + 18, LEN, 0.03);
  const lf = prog(f, fr[0] - 8, fr[0] + 6, E.out) * (1 - 0.85 * prog(f, m1, m1 + 12));
  const lr = prog(f, wf[1] - 10, wf[1] + 4, E.out) * (1 - 0.85 * prog(f, m2, m2 + 12));
  const lv = prog(f, inv[0] - 8, inv[0] + 6, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Living t={f + D_START.still} lit={{ fridge: lf, router: lr, inv: lv }} />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Lekin"]} heard={lek} out={leave(wf[0], true)} color={C.fa} />
        <Display words={[{ w: "FRIDGE?", c: C.gold }]} heard={fr} out={leave(wf[0], true)} />
        <TypeOn words={["Woh", "on", "rahega."]} heard={woh} out={leave(wf[0], true)} color={C.fa} size={64} />
      </Stack>
      <Stack top={380}>
        <Display words={["WI-FI", { w: "ROUTER?", c: C.gold }]} heard={wf} out={leave(inv[0], true)} />
        <TypeOn words={["On."]} heard={on2} out={leave(inv[0], true)} color={C.fa} size={64} />
      </Stack>
      <InvLines heard={[inv, con]} out={leave(at("still", "aur"))} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7 BOARD - "Aur woh extension board jo sofa ke peeche chhupa hai?     */
/*            Usko last time kab dekha tha?"                            */
/* On to the sofa; it turns to a ghost and the board is there. Then in. */
/* ------------------------------------------------------------------ */
/** The last caption of this scene runs on into the next one with its shot, and leaves there. */
export const LastTime: React.FC<{ heard?: number[][]; out?: number }> = ({ heard, out }) => {
  const t = (i: number) => (heard ? { heard: heard[i] } : { at: -200 });
  return (
    <Stack top={380}>
      <TypeOn words={["Usko"]} {...t(0)} out={out} color={C.fa} />
      <Display words={[{ w: "LAST", c: C.gold }, "TIME"]} {...t(1)} out={out} />
      <TypeOn words={["kab", "dekha", "tha?"]} {...t(2)} out={out} color={C.fa} />
    </Stack>
  );
};

export const D7Board: React.FC = () => {
  const f = useCurrentFrame();
  const l1 = ats("board", "aur", "woh2", "extension", "board");
  const l2 = ats("board", "jo", "sofa", "ke3", "peeche");
  const ch = ats("board", "chhupa", "chhupaHai");
  const us = ats("board", "usko");
  const lt = ats("board", "last", "time");
  const kd = ats("board", "kab", "dekha", "tha");
  const LEN = D_LEN.board;
  const u = us[0];
  let cam = move({ ...INV_C, z: INV_C.z * 1.03 }, SOFA_C, f, 0, 32);
  cam = move(cam, BOARD_CAM, f, u - 12, u + 22);
  cam = push(cam, f, u + 22, LEN, 0.03);
  const xray = prog(f, l2[1] + 2, l2[3] + 10, E.inOut);
  const b = toScreen(cam, PLUGS.x, PLUGS.y);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Living t={f + D_START.board} xray={xray} boardHeat={0.2 + 0.12 * prog(f, u, LEN)} lit={{ inv: 1 - prog(f, 0, 22), sofa: prog(f, 6, 32) * 0.5 }} />
      </Shot>
      <Spot x={b.x} y={b.y} r={860} o={prog(f, u - 6, u + 22) * 0.9} />
      <TopFade to={820} />
      {f < l1[0] && <InvLines out={leave(l1[0])} />}
      <Stack top={380}>
        <TypeOn words={["Aur", "woh", "extension", "board"]} heard={l1} out={leave(u)} color={C.fa} />
        <TypeOn words={["jo", "sofa", "ke", "peeche"]} heard={l2} out={leave(u)} color={C.fa} />
        <Display words={[{ w: "CHHUPA", c: C.gold }, "HAI?"]} heard={ch} out={leave(u)} />
      </Stack>
      <LastTime heard={[us, lt, kd]} out={leave(at("board", "problem"), true)} />
    </AbsoluteFill>
  );
};
