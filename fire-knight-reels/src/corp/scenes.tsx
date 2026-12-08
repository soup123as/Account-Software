import React from "react";
import { AbsoluteFill, Img, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { C, E, FONT, SAFE, TYPE, ip, noise1, prog } from "../fk/theme";
import { Display, HIT_LEAD, Label, Reticle, Stack, TYPE_LEAD, TypeOn } from "../fk/ui";
import { Cam, CamView, toScreen } from "../shop/fx";
import { Phone } from "../shop/Phone";
import { TopFade } from "../shop/scenes1";
import { lerpCam } from "../server/scenes";
import { CAB, ElecRoom, LUG, SCAP, SCYL } from "./Cabinet";
import { Desk, ElecDoor, LAPTOP, Meeting, OpsFloor } from "./office";
import { CONF, GLOW, Tower } from "./Tower";
import { Q_LEN, at } from "./timing";

/* cameras */
const STREET: Cam = { z: 0.9, cx: 540, cy: 1250, ay: 1290 };
const HOTWIN: Cam = { z: 2.3, cx: GLOW.x, cy: GLOW.y, ay: 1240 };
const CONFWIN: Cam = { z: 3.4, cx: CONF.x, cy: CONF.y, ay: 1220 };
const MEET: Cam = { z: 1.1, cx: 520, cy: 1230, ay: 1262 };
const DESKC: Cam = { z: 1.0, cx: 540, cy: 1200, ay: 1230 };
const DOORC: Cam = { z: 1.08, cx: 590, cy: 1230, ay: 1270 };
const WIDE: Cam = { z: 0.86, cx: 540, cy: 1200, ay: 1290 };
const RACKC: Cam = { z: 0.92, cx: 330, cy: 1180, ay: 1300 };
const INSIDE: Cam = { z: 1.9, cx: 760, cy: 905, ay: 1180 };
// the cabinet with the Sentinel on it: the cylinder's top edge is pinned under the caption list (four rows,
// ending near y 705), so a push in only moves what is below it; the loose connection stays on x 540
const FITTED: Cam = { z: 1.5, cx: LUG.x, cy: SCYL.y0, ay: 800 };
// the loose connection, right of centre so its tag has clear plate on the left
const MACRO: Cam = { z: 7, cx: LUG.x, cy: LUG.y - 4, ax: 700, ay: 1240 };

/**
 * A set shot with a soft bloom over it, so lamps, flames and screens glow the way they do on camera.
 * The blur is applied before the camera's scale, so it is divided by the zoom: at z 7 an 18 px blur
 * would turn the whole frame to fog.
 */
const Shot: React.FC<{ cam: Cam; children: React.ReactNode; glow?: number }> = ({ cam, children, glow = 0.42 }) => (
  <>
    <CamView cam={cam}>{children}</CamView>
    <CamView cam={cam} style={{ filter: `contrast(2.6) brightness(0.62) saturate(1.35) blur(${(18 / Math.max(1, cam.z / 1.3)).toFixed(2)}px)`, mixBlendMode: "screen", opacity: glow }}>
      {children}
    </CamView>
  </>
);

/** The close-ups are lit at one point: everything round it falls off to dark. */
const Spot: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) =>
  o <= 0 ? null : <AbsoluteFill style={{ background: `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(0,0,0,0) 0px, rgba(0,0,0,0) ${(r * 0.42).toFixed(1)}px, rgba(0,0,0,0.72) ${r.toFixed(1)}px)`, opacity: o }} />;

/** A small caps tag on a dark pill, for naming what the camera is looking at. */
const Tag: React.FC<{ x: number; y: number; p: number; children: React.ReactNode }> = ({ x, y, p, children }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: p, translate: `0 ${(1 - p) * 10}px`, background: "rgba(0,0,0,0.72)", border: `1.5px solid ${C.gold}`, borderRadius: 8, padding: "7px 14px 5px" }}>
    <Label style={{ color: C.fa, fontSize: 22 }}>{children}</Label>
  </div>
);

/**
 * The frames several cues are heard on, local to a scene. Every caption below is given these as `heard`,
 * one per word, so each word arrives as the voice says it; picture events use the same frames.
 */
const ats = (scene: Parameters<typeof at>[0], ...cues: Parameters<typeof at>[1][]) => cues.map((c) => at(scene, c));

/**
 * The frame an old caption group starts to leave, so that it has gone (the exit takes 7 frames) as the next
 * group's first word arrives. `hit`: that word is an Anton word, which starts rising 3 frames before it is
 * heard; a typed word starts 1 frame before.
 */
const leave = (nextHeard: number, hit = false) => nextHeard - (hit ? HIT_LEAD : TYPE_LEAD) - 7;

/*
 * Three captions run on across a scene boundary with their shot (the tower, the desk, the smoking door).
 * The scene they belong to types them; the next scene shows them complete and lets them leave just before
 * its own first word. The voice gives these lines no pause of their own, so they cannot leave any earlier.
 */
const HookTitle: React.FC<{ line?: number[]; out?: number }> = ({ line, out }) => (
  <Stack top={380}>
    <Display words={[{ w: "CORPORATE", c: C.gold }]} at={-44} out={out} />
    <Display words={["OWNERS,"]} at={-36} out={out} />
    <TypeOn words={["this", "one", "is", "for", "you…"]} {...(line ? { heard: line } : { at: -200 })} out={out} color={C.fa} />
  </Stack>
);

const DeskLines: React.FC<{ heard?: number[][]; out?: number }> = ({ heard, out }) => {
  const t = (i: number) => (heard ? { heard: heard[i] } : { at: -200 });
  return (
    <Stack top={380}>
      <TypeOn words={["Laptop", { w: "on.", c: C.gold }]} {...t(0)} out={out} color={C.fa} size={64} />
      <TypeOn words={["Wi-Fi", { w: "on.", c: C.gold }]} {...t(1)} out={out} color={C.fa} size={64} />
      <TypeOn words={["Coffee", "bhi", { w: "aa", c: C.gold }, { w: "gayi.", c: C.gold }]} {...t(2)} out={out} color={C.fa} size={64} />
    </Stack>
  );
};

const SmokeLine: React.FC<{ heard?: number[][]; out?: number }> = ({ heard, out }) => (
  <Stack top={380}>
    <TypeOn words={["Aur", "electrical", "room", "se"]} {...(heard ? { heard: heard[0] } : { at: -200 })} out={out} color={C.fa} />
    <Display words={[{ w: "SMOKE.", c: C.gold }]} {...(heard ? { heard: heard[1] } : { at: -200 })} out={out} />
  </Stack>
);

/*
 * A list that builds. Where the voice runs several short things into one another ("Client waiting. Team
 * stuck. Operations stop." in under three seconds; the four things the unit does, a third of a second
 * apart), a caption per item would be gone before it could be read. So the items are rows of one group:
 * each arrives on its word and stays, and the viewer ends on the whole list. A row is an Anton word with
 * its small typed words on the same baseline. The gold word is the one being said; a finished row gives
 * the gold up and its small words fall back.
 */
const ROW_A = 84; // Anton
const ROW_D = 40; // DM Sans: the small words that only carry the sentence ("karta hai,")
const ROW_W = 52; // DM Sans: a word that carries meaning ("waiting.")
const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: "flex", alignItems: "flex-end", gap: Math.round(ROW_A * 0.22), height: Math.ceil(ROW_A * 1.02), marginBottom: 6 }}>{children}</div>
);
/**
 * The typed words of a row, set at `size`: on the Anton baseline, and falling back by `dim` once the voice
 * has moved on (`done`). With the boxes of a row bottom-aligned the typed words' baseline would sit above
 * the Anton baseline (by the difference of the two fonts' descent at their line heights): `top` undoes it.
 */
const Small: React.FC<{ f: number; size?: number; done?: number; dim?: number; children: React.ReactNode }> = ({ f, size = ROW_D, done, dim = 0.45, children }) => (
  <div style={{ position: "relative", top: 0.239 * size - 0.0864 * ROW_A, opacity: done === undefined ? 1 : 1 - dim * prog(f, done - 4, done + 4) }}>{children}</div>
);
/** Gold while its clause is being said, white once the voice has moved on to the next one. */
const said = (f: number, done: number) => interpolateColors(f, [done - 4, done + 4], [C.gold, C.white]);

/* ------------------------------------------------------------------ */
/* 1 HOOK - "Corporate owners, this one is for you..."                   */
/* Frame 0 is the poster: the title over one warm glow in a dark tower. */
/* ------------------------------------------------------------------ */
export const K1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const line = ats("hook", "thisW", "one", "isW", "forW", "you");
  const cam = lerpCam(HOTWIN, STREET, prog(f, 8, 64, E.cam));
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Tower t={f} day={0} lit={0.17} hot={1} />
      </Shot>
      <TopFade to={860} />
      {/* the title runs on into the morning with the tower, and leaves there */}
      <HookTitle line={line} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2 MONDAY - "Imagine Monday morning. Aaj company ki biggest client presentation hai. */
/*             Team ready. Presentation ready. Client 10 minutes mein join karega."     */
/* The sun comes up on the tower; in through the meeting room's window; then one thing  */
/* per line: the light on the team, the slide on the display, the join pill.            */
/* ------------------------------------------------------------------ */
export const K2Monday: React.FC = () => {
  const f = useCurrentFrame();
  const im = ats("monday", "imagine");
  const mo = ats("monday", "monday", "morning");
  const aaj = ats("monday", "aaj", "company", "ki");
  const big = ats("monday", "biggest", "client");
  const pres = ats("monday", "presentation", "presHai");
  const team = ats("monday", "team", "teamReady");
  const pr2 = ats("monday", "pres2", "presReady");
  const cl2 = ats("monday", "client2", "ten", "minutes", "mein");
  const jn = ats("monday", "join", "karega");
  const a0 = aaj[0];
  const LEN = Q_LEN.monday;
  const swap = prog(f, a0 - 13, a0 - 2, E.inOut);
  const tcam = lerpCam(STREET, CONFWIN, prog(f, im[0] + 4, a0 + 2, E.in));
  const mcam: Cam = { ...MEET, z: MEET.z + (1 - prog(f, a0 - 13, a0 + 18, E.out)) * 0.22 + prog(f, a0 + 18, LEN) * 0.06 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {swap < 1 && (
        <AbsoluteFill style={{ opacity: 1 - swap }}>
          <Shot cam={tcam}>
            <Tower t={f + Q_LEN.hook} day={prog(f, 0, a0 - 16, E.inOut)} lit={ip(f, [0, a0 - 12], [0.17, 0.75])} hot={ip(f, [0, a0 - 16], [1, 0.5])} />
          </Shot>
        </AbsoluteFill>
      )}
      {swap > 0 && (
        <AbsoluteFill style={{ opacity: swap }}>
          <Shot cam={mcam}>
            <Meeting t={f} ready={ip(f, [team[0] - 4, team[0] + 10], [0.2, 1])} gesture={prog(f, pr2[0] - 2, pr2[0] + 14, E.inOut)} on={prog(f, pr2[0] - 3, pr2[0] + 7)} join={prog(f, cl2[0] - 3, cl2[0] + 8, E.out)} />
          </Shot>
        </AbsoluteFill>
      )}
      <TopFade to={880} />
      {f < im[0] && <HookTitle out={leave(im[0])} />}
      <Stack top={380}>
        <TypeOn words={["Imagine"]} heard={im} out={leave(a0)} color={C.fa} />
        <Display words={[{ w: "MONDAY", c: C.gold }, "MORNING."]} heard={mo} out={leave(a0)} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Aaj", "company", "ki"]} heard={aaj} out={leave(team[0])} color={C.fa} />
        <Display words={[{ w: "BIGGEST", c: C.gold }, "CLIENT"]} heard={big} out={leave(team[0])} />
        <Display words={["PRESENTATION", "HAI."]} heard={pres} out={leave(team[0])} />
      </Stack>
      {/* the last line leaves under the dip that closes the scene */}
      <Stack top={380}>
        <TypeOn words={["Team", { w: "ready.", c: C.gold }]} heard={team} out={LEN - 5} color={C.fa} size={64} />
        <TypeOn words={["Presentation", { w: "ready.", c: C.gold }]} heard={pr2} out={LEN - 5} color={C.fa} size={64} />
        <TypeOn words={["Client", { w: "10", c: C.gold }, { w: "minutes", c: C.gold }, "mein"]} heard={cl2} out={LEN - 5} color={C.fa} size={64} />
        <TypeOn words={["join", "karega."]} heard={jn} out={LEN - 5} color={C.fa} size={64} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3 PROBLEM - "Bas ek problem hai... jo abhi kisi ko pata nahi. Server room ke electrical */
/*              cabinet mein ek connection raat se heat le raha hai."                       */
/* The shut door; then inside: the viewfinder closes on the cabinet on "electrical", the    */
/* door goes clear on "cabinet", and the camera lands on the loose lug on "connection".     */
/* ------------------------------------------------------------------ */
export const K3Problem: React.FC = () => {
  const f = useCurrentFrame();
  const bas = ats("problem", "bas", "basEk");
  const prob = ats("problem", "problem", "problemHai");
  const jo = ats("problem", "jo", "abhi", "kisi", "kisiKo");
  const pata = ats("problem", "pata", "pataNahi");
  const srv = ats("problem", "server", "room", "roomKe");
  const elec = ats("problem", "electrical");
  const cab = ats("problem", "cabinet", "cabMein");
  const ek = ats("problem", "ek", "connection", "raat", "raatSe");
  const heat = ats("problem", "heat", "heatLe", "raha", "rahaHai");
  const el = elec[0];
  const cb = cab[0];
  const co = ek[1];
  const ht = heat[0];
  const LEN = Q_LEN.problem;
  const cut = srv[0] - 8;
  const inside = f >= cut;
  const dcam: Cam = { ...DOORC, z: DOORC.z + prog(f, 0, cut) * 0.1 };
  let cam = lerpCam(WIDE, INSIDE, prog(f, cb - 8, cb + 20, E.cam));
  cam = lerpCam(cam, MACRO, prog(f, co - 8, co + 22, E.cam));
  cam.z *= 1 + prog(f, co + 22, LEN) * 0.035;
  const c0 = toScreen(cam, CAB.x0, CAB.y0);
  const c1 = toScreen(cam, CAB.x1, CAB.y1);
  const rp = prog(f, el - 5, el + 5, E.out) * (1 - prog(f, cb + 2, cb + 10));
  const l = toScreen(cam, LUG.x, LUG.y);
  const lp = prog(f, co + 16, co + 26, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {!inside && (
        <Shot cam={dcam}>
          <ElecDoor t={f} />
        </Shot>
      )}
      {inside && (
        <Shot cam={cam}>
          <ElecRoom t={f + 200} door={1 - prog(f, cb - 3, cb + 12, E.inOut)} heat={ip(f, [cut, co, ht, LEN], [0.3, 0.42, 0.56, 0.74])} char={ip(f, [co, LEN], [0.12, 0.3])} />
        </Shot>
      )}
      {inside && <Spot x={l.x} y={l.y + 40} r={760} o={prog(f, co - 2, co + 22)} />}
      {/* the close-up's cables run up out of frame: the black field deepens with the move in, so the
          caption's last line (it is four lines by then) stays on black and not on them */}
      <TopFade to={880 + 110 * prog(f, co - 8, co + 22, E.cam)} />
      {inside && <Reticle x={c0.x - 16} y={c0.y - 16} w={c1.x - c0.x + 32} h={Math.min(c1.y, 1430) - c0.y + 16} p={rp} color={C.gold} len={36} thick={3} />}
      {inside && <Reticle x={l.x - 96} y={l.y - 112} w={192} h={212} p={lp} color={C.gold} len={28} thick={3} />}
      {inside && <div style={{ position: "absolute", left: 440, top: l.y - 113, width: (l.x - 96 - 440) * lp, height: 2, background: C.gold, opacity: lp }} />}
      {inside && (
        <Tag x={132} y={l.y - 132} p={lp}>
          Loose connection
        </Tag>
      )}
      <Stack top={380}>
        <TypeOn words={["Bas", "ek"]} heard={bas} out={leave(jo[0])} color={C.fa} />
        <Display words={[{ w: "PROBLEM", c: C.gold }, "HAI…"]} heard={prob} out={leave(jo[0])} />
      </Stack>
      {!inside && (
        <Stack top={380}>
          <TypeOn words={["jo", "abhi", "kisi", "ko"]} heard={jo} color={C.fa} />
          <Display words={["PATA", { w: "NAHI.", c: C.gold }]} heard={pata} />
        </Stack>
      )}
      {/* the voice says this sentence in one breath (a third of a second between "mein" and "ek"), so it is
          one group that builds line by line: nothing has to leave while the next word is arriving */}
      {inside && (
        <Stack top={380}>
          <TypeOn words={["Server", "room", "ke"]} heard={srv} color={C.fa} />
          <Display words={["ELECTRICAL", "CABINET"]} heard={[elec[0], cab[0]]} />
          <TypeOn words={["mein", "ek", "connection", "raat", "se"]} heard={[cab[1], ...ek]} color={C.fa} />
          <Display words={[{ w: "HEAT", c: C.gold }, "LE", "RAHA", "HAI."]} heard={heat} />
        </Stack>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 4 NORMAL - "Bahar? Everything looks perfectly normal. Laptop on. Wi-Fi on. Coffee bhi aa gayi." */
/* The meeting room, all well; then one desk, where each thing answers on its word.               */
/* ------------------------------------------------------------------ */
const DESK_CUT = at("normal", "laptop") - 7;
/** The desk's caption leaves in the next scene, before "PHIR" (a frame local to that scene; it can be just before it). */
const DESK_OUT = leave(at("down", "phir"), true);
/** The desk shot runs on into the next scene: one slow push, counted from its first frame. */
const deskCam = (g: number): Cam => ({ ...DESKC, z: DESKC.z + prog(g, 0, 250) * 0.08 });

export const K4Normal: React.FC = () => {
  const f = useCurrentFrame();
  const bahar = ats("normal", "bahar");
  const ev = ats("normal", "everything", "looks");
  const pn = ats("normal", "perfectly", "normal");
  const lap = ats("normal", "laptop", "laptopOn");
  const wifi = ats("normal", "wifi", "wifiOn");
  const cof = ats("normal", "coffee", "coffeeBhi", "aa", "gayi");
  const LEN = Q_LEN.normal;
  const desk = f >= DESK_CUT;
  const mcam: Cam = { ...MEET, z: 1.1 + prog(f, 0, DESK_CUT) * 0.05 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {!desk && (
        <Shot cam={mcam}>
          <Meeting t={f + 400} ready={1} gesture={1} on={1} join={1} />
        </Shot>
      )}
      {desk && (
        <Shot cam={deskCam(f - DESK_CUT)}>
          <Desk t={f} laptop={prog(f, lap[0] - 3, lap[0] + 6)} wifi={prog(f, wifi[0] - 2, wifi[0] + 14)} coffee={prog(f, cof[0] - 4, cof[0] + 18, E.out)} />
        </Shot>
      )}
      <TopFade to={880} />
      {!desk && (
        <Stack top={380}>
          <TypeOn words={["Bahar?"]} heard={bahar} color={C.fa} />
          <TypeOn words={["Everything", "looks"]} heard={ev} color={C.fa} />
          <Display words={["PERFECTLY", { w: "NORMAL.", c: C.gold }]} heard={pn} />
        </Stack>
      )}
      {desk && <DeskLines heard={[lap, wifi, cof]} out={LEN + DESK_OUT} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5 DOWN - "Phir suddenly... network down. Systems offline. Aur electrical room se smoke." */
/* The same desk: the access point goes red on "network" and the laptop loses its connection on "down"; */
/* the racks go dark on "Systems"; the door on "electrical room", smoke on "smoke".           */
/* ------------------------------------------------------------------ */
const SMOKE_CUT = at("down", "aur") - 4;
/** The smoking door runs on into the next scene, counted from its first frame. */
const doorCam = (g: number): Cam => ({ ...DOORC, z: DOORC.z + prog(g, 0, 130) * 0.1 });
const doorLeak = (g: number) => ip(g, [0, 26, 110], [0.22, 0.7, 1]);

export const K5Down: React.FC = () => {
  const f = useCurrentFrame();
  const phir = ats("down", "phir", "suddenly");
  const net = ats("down", "network", "down");
  const sys = ats("down", "systems", "offline");
  const aur = ats("down", "aur", "elec2", "room2", "se");
  const smk = ats("down", "smoke");
  const shot = f < sys[0] - 4 ? 0 : f < SMOKE_CUT ? 1 : 2;
  const g = f - SMOKE_CUT;
  const rcam: Cam = { ...RACKC, z: RACKC.z + prog(f, sys[0] - 4, SMOKE_CUT) * 0.05 };
  const dark = (d: number) => ip(f, [sys[0] - 2 + d, sys[0] + 6 + d, sys[1] - 2 + d, sys[1] + 8 + d], [1, 0.5, 0.2, 0]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {shot === 0 && (
        <Shot cam={deskCam(f + Q_LEN.normal - DESK_CUT)}>
          <Desk t={f + Q_LEN.normal} laptop={1} wifi={1} coffee={1} down={prog(f, net[0] - 2, net[0] + 5)} lost={prog(f, net[1] - 2, net[1] + 5)} />
        </Shot>
      )}
      {shot === 1 && (
        <Shot cam={rcam}>
          <ElecRoom t={f + 900} door={1} racks={[dark(0), dark(5)]} flame={0.6} leak={ip(f, [sys[0] - 4, SMOKE_CUT], [0.35, 0.7])} />
        </Shot>
      )}
      {shot === 2 && (
        <Shot cam={doorCam(g)}>
          <ElecDoor t={f} leak={doorLeak(g)} glow={ip(g, [0, 40], [0.5, 0.9])} />
        </Shot>
      )}
      <TopFade to={880} />
      {f < phir[0] && <DeskLines out={DESK_OUT} />}
      {shot === 0 && (
        <>
          <Stack top={380}>
            <Display words={["PHIR", "SUDDENLY…"]} heard={phir} out={leave(net[0], true)} />
          </Stack>
          <Stack top={380}>
            <Display words={["NETWORK", { w: "DOWN.", c: C.gold }]} heard={net} />
          </Stack>
        </>
      )}
      {shot === 1 && (
        <Stack top={380}>
          <Display words={["SYSTEMS", { w: "OFFLINE.", c: C.gold }]} heard={sys} />
        </Stack>
      )}
      {shot === 2 && <SmokeLine heard={[aur, smk]} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6 STAKES - "Ab problem sirf IT issue nahi hai. Client waiting. Team stuck. Operations stop." */
/* "IT ISSUE" is struck out on "nahi"; then three shots, each cut on its word, under one list.  */
/* ------------------------------------------------------------------ */
export const K6Stakes: React.FC = () => {
  const f = useCurrentFrame();
  const ab = ats("stakes", "ab", "problem2", "sirf");
  const it = ats("stakes", "it", "issue");
  const nahi = ats("stakes", "nahi", "nahiHai");
  const cli = ats("stakes", "client3", "waiting");
  const team = ats("stakes", "team2", "stuck");
  const ops = ats("stakes", "operations", "stop");
  const LEN = Q_LEN.stakes;
  const shot = f < cli[0] - 3 ? 0 : f < team[0] - 3 ? 1 : f < ops[0] - 3 ? 2 : 3;
  const g = f + Q_LEN.down - SMOKE_CUT;
  const strike = prog(f, nahi[0] - 2, nahi[0] + 6, E.out);
  const ccam: Cam = { z: 1.28 + prog(f, cli[0] - 3, team[0] - 3) * 0.06, cx: LAPTOP.x + 20, cy: 1200, ay: 1290 };
  const tcam: Cam = { ...MEET, z: 1.12 + prog(f, team[0] - 3, ops[0] - 3) * 0.05 };
  const ocam: Cam = { z: 1.02 + prog(f, ops[0] - 3, LEN) * 0.06, cx: 540, cy: 1220, ay: 1270 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {shot === 0 && (
        <Shot cam={doorCam(g)}>
          <ElecDoor t={f + Q_LEN.down} leak={doorLeak(g)} glow={0.9} />
        </Shot>
      )}
      {shot === 1 && (
        <Shot cam={ccam}>
          <Desk t={f + 300} client={1} laptop={1} />
        </Shot>
      )}
      {shot === 2 && (
        <Shot cam={tcam}>
          <Meeting t={f + 700} ready={0.55} gesture={0} worry={1} back={1} on={1} lost={1} />
        </Shot>
      )}
      {shot === 3 && (
        <Shot cam={ocam}>
          <OpsFloor t={f} on={1 - prog(f, ops[0] - 1, ops[1] + 4)} />
        </Shot>
      )}
      <TopFade to={880} />
      {/* the door runs on from the scene before, so its caption does too: it leaves here, before "Ab" */}
      {f < ab[0] && <SmokeLine out={leave(ab[0])} />}
      {shot === 0 && (
        <Stack top={380}>
          <TypeOn words={["Ab", "problem", "sirf"]} heard={ab} color={C.fa} />
          <div style={{ position: "relative", display: "inline-block" }}>
            <Display words={["IT", "ISSUE"]} heard={it} />
            <div style={{ position: "absolute", left: -12, top: "44%", height: 11, borderRadius: 6, width: `calc(${strike * 100}% + ${strike * 24}px)`, background: C.gold, opacity: strike > 0 ? 1 : 0 }} />
          </div>
          <TypeOn words={["nahi", "hai."]} heard={nahi} color={C.fa} />
        </Stack>
      )}
      {/* three shots in under three seconds, each cut on its word: their captions build as one list over
          them, so every line can still be read on the last shot */}
      {shot > 0 && (
        <Stack top={380}>
          <Row>
            <Display words={[{ w: "CLIENT", c: said(f, team[0]) }]} heard={cli.slice(0, 1)} out={LEN - 5} size={ROW_A} />
            <Small f={f} size={ROW_W} done={team[0]} dim={0.25}>
              <TypeOn words={["waiting."]} heard={cli.slice(1)} out={LEN - 5} color={C.fa} size={ROW_W} />
            </Small>
          </Row>
          <Row>
            <Display words={[{ w: "TEAM", c: said(f, ops[0]) }]} heard={team.slice(0, 1)} out={LEN - 5} size={ROW_A} />
            <Small f={f} size={ROW_W} done={ops[0]} dim={0.25}>
              <TypeOn words={["stuck."]} heard={team.slice(1)} out={LEN - 5} color={C.fa} size={ROW_W} />
            </Small>
          </Row>
          <Row>
            <Display words={[{ w: "OPERATIONS", c: C.gold }]} heard={ops.slice(0, 1)} out={LEN - 5} size={ROW_A} />
            <Small f={f} size={ROW_W}>
              <TypeOn words={["stop."]} heard={ops.slice(1)} out={LEN - 5} color={C.fa} size={ROW_W} />
            </Small>
          </Row>
        </Stack>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7 FAULT - "Aur sab ek aise fault ki wajah se... jo cabinet ke andar quietly build ho raha tha." */
/* What it has become; then the night played back at the lug: warm, glowing, charring, a wisp,   */
/* the first flame.                                                                               */
/* ------------------------------------------------------------------ */
export const K7Fault: React.FC = () => {
  const f = useCurrentFrame();
  const aur = ats("fault", "aurSab", "sab", "sabEk", "aise");
  const fault = ats("fault", "fault");
  const ki = ats("fault", "faultKi", "wajah", "wajahSe");
  const jo = ats("fault", "jo2", "cabinet2", "cabKe", "andar");
  const quiet = ats("fault", "quietly", "build");
  const ho = ats("fault", "buildHo", "raha2", "tha");
  const j0 = jo[0];
  const LEN = Q_LEN.fault;
  const swap = prog(f, j0 - 8, j0 + 3, E.inOut);
  const icam: Cam = { ...INSIDE, z: INSIDE.z + prog(f, 0, j0 + 3) * 0.14, sx: noise1(f * 0.3, 3) * 1.2 };
  const mcam: Cam = { ...MACRO, z: 6.2 + prog(f, j0 - 8, LEN + 12) * 1.1 };
  const b = prog(f, j0 - 8, LEN + 10);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {swap < 1 && (
        <AbsoluteFill style={{ opacity: 1 - swap }}>
          <Shot cam={icam}>
            <ElecRoom id="fa" t={f + 1400} door={0} heat={1} char={1} flame={ip(f, [0, j0], [0.62, 0.8])} smoke={0.85} />
          </Shot>
        </AbsoluteFill>
      )}
      {swap > 0 && (
        <AbsoluteFill style={{ opacity: swap }}>
          <Shot cam={mcam}>
            <ElecRoom id="fb" t={f + 1700} door={0} heat={ip(b, [0, 0.55, 0.85, 1], [0.28, 0.7, 1, 1])} char={ip(b, [0.2, 0.9], [0.05, 1])} smoke={ip(b, [0.5, 1], [0, 0.5])} flame={ip(b, [0.8, 1], [0, 0.34])} />
          </Shot>
        </AbsoluteFill>
      )}
      <Spot x={MACRO.ax ?? 540} y={(MACRO.ay ?? 960) + 40} r={760} o={swap} />
      <TopFade to={880} />
      <Stack top={380}>
        <TypeOn words={["Aur", "sab", "ek", "aise"]} heard={aur} out={leave(j0)} color={C.fa} />
        <Display words={[{ w: "FAULT", c: C.gold }]} heard={fault} out={leave(j0)} />
        <TypeOn words={["ki", "wajah", "se…"]} heard={ki} out={leave(j0)} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["jo", "cabinet", "ke", "andar"]} heard={jo} color={C.fa} />
        <Display words={["QUIETLY", { w: "BUILD", c: C.gold }]} heard={quiet} />
        <TypeOn words={["ho", "raha", "tha."]} heard={ho} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 8 PRODUCT - "Yahin The Sentinel ka role aata hai. Sentinel ka clean agent variant..." */
/* The Sentinel as the client's brochure shows it (cylinder, braided hoses, four sensor modules) on a */
/* studio card. The voice runs straight on into the next sentence, so the card holds through its first */
/* five words, which are about the product itself: they are the card's second caption, and the cut to  */
/* the cabinet lands on "enclosed".                                                                    */
/* ------------------------------------------------------------------ */
export const K8Product: React.FC = () => {
  const f = useCurrentFrame();
  const yahin = ats("product", "yahin");
  const name = ats("product", "the", "sentinel");
  const ka = ats("product", "ka", "role", "aata", "aataHai");
  const sen = ats("product", "sentinel2", "senKa");
  const clean = ats("product", "clean", "agent");
  const variant = ats("product", "variant");
  const co = name[1];
  const s2 = sen[0];
  const p = prog(f, -2, 10, E.out);
  const sweep = ip(f, [co, co + 30], [-30, 130], E.inOut);
  const CW = 840;
  const CH = 560;
  const CT = 830;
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
        <Img src={staticFile("product/sentinel-brochure.png")} style={{ position: "absolute", left: (CW - W) / 2, top: (CH - Hh) / 2 - 6, width: W, height: Hh, scale: `${1 + prog(f, 0, Q_LEN.product) * 0.035}` }} />
        {/* the render sits on white: grade the card to a studio light grey */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #e4e4e4 0%, #d6d6d6 55%, #bdbdbd 100%)", mixBlendMode: "multiply" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.28) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 120, top: CT + CH + 34, opacity: prog(f, co + 4, co + 14) }}>
        <Label style={{ color: C.silver }}>
          The Sentinel <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={380}>
        <TypeOn words={["Yahin"]} heard={yahin} out={leave(s2)} color={C.fa} />
        <Display words={["THE", { w: "SENTINEL", c: C.gold }]} heard={name} out={leave(s2)} />
        <TypeOn words={["ka", "role", "aata", "hai."]} heard={ka} out={leave(s2)} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Sentinel", "ka"]} heard={sen} color={C.fa} />
        <Display words={[{ w: "CLEAN", c: C.gold }, { w: "AGENT", c: C.gold }]} heard={clean} />
        <TypeOn words={["variant"]} heard={variant} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9 SYSTEM - "(Sentinel ka clean agent variant) enclosed electrical spaces ko monitor karta hai, */
/*             threat detect karta hai, alert bhejta hai - aur automatic suppression initiate     */
/*             kar sakta hai."                                                                    */
/* The same cabinet with the Sentinel fitted: the steel cylinder on the wall above it, one braided */
/* hose in through the roof, one sensor module inside, top left, looking at the incomer. Word by  */
/* word: sensing arcs from the module on "monitor"; the connection flares, the viewfinder locks   */
/* on "detect" and the module's light turns red; the cylinder's end cap sends on "alert"; a white */
/* clean agent vapour leaves the module's nozzle on "suppression".                                */
/* The brochure: an IR flame sensor and rate-of-rise heat sensing in each module, alerts by SMS,  */
/* email and app, automatic discharge from the module that triggered. The Sentinel has no camera, */
/* so nothing is photographed here. That it is a clean agent is the client's statement.           */
/* ------------------------------------------------------------------ */
const LIST_OUT = Q_LEN.system - 7;

export const K9System: React.FC = () => {
  const f = useCurrentFrame();
  const enc = ats("system", "enclosed");
  const spaces = ats("system", "elec3", "spaces", "spacesKo");
  const mon = ats("system", "monitor");
  const mk = ats("system", "monKarta", "monHai");
  const thr = ats("system", "threat", "detect");
  const dk = ats("system", "detKarta", "detHai");
  const alert = ats("system", "alert");
  const bh = ats("system", "bhejta", "bhejHai");
  const aur = ats("system", "aur3");
  const auto = ats("system", "automatic");
  const sup = ats("system", "suppression");
  const ini = ats("system", "initiate", "kar", "sakta", "saktaHai");
  const mo = mon[0];
  const th = thr[0];
  const de = thr[1];
  const al = alert[0];
  const a3 = aur[0];
  const su = sup[0];
  const LEN = Q_LEN.system;
  const cam: Cam = { ...FITTED, z: 1.46 + 0.12 * prog(f, 0, mo + 6, E.out) + 0.06 * prog(f, mo + 6, LEN) };
  const out = prog(f, su + 6, su + 40, E.inOut); // the fire going out
  const heat = ip(f, [0, th - 8, th + 6], [0.5, 0.55, 1]) * (1 - 0.82 * out);
  const flame = ip(f, [th - 2, th + 10, su + 4], [0, 0.3, 0.38]) * (1 - out);
  const smoke = ip(f, [th, th + 20], [0, 0.3]) * (1 - 0.7 * out);
  const sense = prog(f, mo - 4, mo + 6) * (1 - prog(f, su - 6, su + 2));
  const fog = prog(f, su - 1, su + 44, E.out);
  const l = toScreen(cam, LUG.x, LUG.y);
  const lock = f >= de ? Math.max(0, 1 - (f - de) / 10) : 0;
  const rp = prog(f, th - 3, de, E.out) * (1 - prog(f, al - 9, al - 2));
  const a = toScreen(cam, SCAP.x, SCAP.y);
  const wave = prog(f, al - 2, al + 4) * (1 - prog(f, a3 - 8, a3 - 1));
  // on the bare wall between the two strap brackets, clear of both and of the cabinet's roof
  const tag = toScreen(cam, SCYL.x0 + 224, SCYL.y1 + 20);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <ElecRoom t={f + 2200} door={0} sentinel={1} active={f >= de ? 1 : 0} heat={heat} char={ip(f, [0, th, th + 30], [0.3, 0.35, 0.8])} flame={flame} smoke={smoke} sense={sense} fog={fog} />
      </Shot>
      {/* The list is four rows and ends near y 705, and the trunking runs up the wall behind it: a top field that
          is solid down to the last row and clear by the cylinder's top edge (y 800), so no object shows behind
          a caption. The usual TopFade is still half clear at y 700. */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, #000 0px, #000 708px, rgba(0,0,0,0.9) 728px, rgba(0,0,0,0.55) 756px, rgba(0,0,0,0.18) 782px, rgba(0,0,0,0) 800px)",
        }}
      />
      <Reticle x={l.x - 64 - lock * 12} y={l.y - 96 - lock * 12} w={128 + lock * 24} h={150 + lock * 24} p={rp} color={C.gold} len={24} thick={3 + lock * 2} />
      {wave > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((i) => {
            const ph = ((f - al) * 0.045 + i / 3 + 1) % 1;
            const r = 26 + ph * 110;
            const a0 = (188 * Math.PI) / 180;
            const a1 = (292 * Math.PI) / 180;
            return <path key={i} d={`M${a.x + r * Math.cos(a0)} ${a.y + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${a.x + r * Math.cos(a1)} ${a.y + r * Math.sin(a1)}`} stroke={C.gold} strokeWidth={4} fill="none" strokeLinecap="round" opacity={wave * (1 - ph)} />;
          })}
        </svg>
      )}
      {/* names what is leaving the nozzle: the point of the client's product change */}
      <Tag x={tag.x} y={tag.y} p={prog(f, su - 2, su + 8, E.out)}>
        Clean agent
      </Tag>
      <Stack top={380}>
        <TypeOn words={["enclosed"]} heard={enc} out={leave(th, true)} color={C.fa} />
        <TypeOn words={["electrical", "spaces", "ko"]} heard={spaces} out={leave(th, true)} color={C.fa} />
        <Display words={[{ w: "MONITOR", c: C.gold }]} heard={mon} out={leave(th, true)} />
        <TypeOn words={["karta", "hai,"]} heard={mk} out={leave(th, true)} color={C.fa} />
      </Stack>
      {/* The voice runs the three things the system does into one another, so they are one list that builds
          row by row and stays: nothing has to leave while the next clause is arriving, and the viewer ends
          on the whole list. The gold word is the one being said; a finished row gives it up and its small
          words fall back. */}
      <Stack top={380}>
        <Row>
          <Display words={["THREAT", { w: "DETECT", c: said(f, al) }]} heard={thr} out={LIST_OUT} size={ROW_A} />
          <Small f={f} done={al}>
            <TypeOn words={["karta", "hai,"]} heard={dk} out={LIST_OUT} color={C.fa} size={ROW_D} />
          </Small>
        </Row>
        <Row>
          <Display words={[{ w: "ALERT", c: said(f, auto[0]) }]} heard={alert} out={LIST_OUT} size={ROW_A} />
          <Small f={f} done={auto[0]}>
            <TypeOn words={["bhejta", "hai,", "aur"]} heard={[...bh, ...aur]} out={LIST_OUT} color={C.fa} size={ROW_D} />
          </Small>
        </Row>
        <Row>
          <Display words={[{ w: "AUTOMATIC", c: C.gold }, "SUPPRESSION"]} heard={[...auto, ...sup]} out={LIST_OUT} size={ROW_A} />
        </Row>
        <TypeOn words={["initiate", "kar", "sakta", "hai."]} heard={ini} out={LIST_OUT} color={C.fa} size={ROW_D} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 10 SIGN - "So problem ka first sign smoke nahi... system ka alert ho sakta hai." */
/* The same door with nothing coming out of it; then the phone, the alert landing on "alert". */
/* ------------------------------------------------------------------ */
export const K10Sign: React.FC = () => {
  const f = useCurrentFrame();
  const so = ats("sign", "so", "problem3", "probKa", "first", "sign");
  const sm = ats("sign", "smoke2", "smokeNahi");
  const sys = ats("sign", "system", "sysKa");
  const alert = ats("sign", "alert2");
  const ho = ats("sign", "ho", "sakta2", "sakta2Hai");
  const s0 = sys[0];
  const al = alert[0];
  const LEN = Q_LEN.sign;
  const cam: Cam = { ...DOORC, z: DOORC.z + prog(f, 0, LEN) * 0.1 };
  const back = prog(f, s0 - 10, s0 - 1, E.inOut);
  const pp = prog(f, s0 - 9, s0 + 3, E.out);
  const note = prog(f, al - 2, al + 7, E.out);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ filter: back > 0 ? `blur(${back * 9}px)` : undefined, opacity: 1 - back * 0.5 }}>
        <Shot cam={cam}>
          <ElecDoor t={f + 60} />
        </Shot>
      </AbsoluteFill>
      <TopFade to={880} />
      {pp > 0 && (
        <div style={{ position: "absolute", left: 540 - 190, top: 880, opacity: pp, translate: `0 ${(1 - pp) * 70}px` }}>
          <Phone mode="alert" t={f} note={note} day="Monday" time="9:48" app="SENTINEL" title="Alert: Server room" body="Threat detected · electrical cabinet" danger />
        </div>
      )}
      <Stack top={380}>
        <TypeOn words={["So", "problem", "ka", "first", "sign"]} heard={so} out={leave(s0)} color={C.fa} />
        <Display words={["SMOKE", { w: "NAHI…", c: C.gold }]} heard={sm} out={leave(s0)} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["system", "ka"]} heard={sys} color={C.fa} />
        <Display words={[{ w: "ALERT", c: C.gold }]} heard={alert} />
        <TypeOn words={["ho", "sakta", "hai."]} heard={ho} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 11 BUSINESS - "Because corporate fire safety sirf office bachane ke liye nahi hai. */
/*                Business ko rukne se bachane ke liye hai."                           */
/* The tower in the morning; then the meeting, running.                               */
/* ------------------------------------------------------------------ */
export const K11Business: React.FC = () => {
  const f = useCurrentFrame();
  const bec = ats("business", "because", "corporate2");
  const fire = ats("business", "fire", "safety", "sirf2");
  const office = ats("business", "office");
  const bach = ats("business", "bachane", "ke", "liye", "nahi2", "nahi2Hai");
  const biz = ats("business", "business", "bizKo");
  const ruk = ats("business", "rukne", "rukneSe", "bachane2");
  const ke = ats("business", "ke2", "liye2", "hai2");
  const b0 = biz[0];
  const LEN = Q_LEN.business;
  const swap = prog(f, b0 - 12, b0 - 1, E.inOut);
  const tcam = lerpCam({ ...STREET, z: 0.94 }, CONFWIN, prog(f, b0 - 30, b0 + 2, E.in) * 0.9 + prog(f, 0, b0) * 0.03);
  const mcam: Cam = { ...MEET, z: MEET.z + 0.04 + (1 - prog(f, b0 - 12, b0 + 16, E.out)) * 0.2 + prog(f, b0 + 16, LEN) * 0.05 };
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {swap < 1 && (
        <AbsoluteFill style={{ opacity: 1 - swap }}>
          <Shot cam={tcam}>
            <Tower t={f + 300} day={1} lit={1} hot={0} />
          </Shot>
        </AbsoluteFill>
      )}
      {swap > 0 && (
        <AbsoluteFill style={{ opacity: swap }}>
          <Shot cam={mcam}>
            <Meeting t={f + 900} ready={1} gesture={1} on={1} live={1} />
          </Shot>
        </AbsoluteFill>
      )}
      <TopFade to={880} />
      <Stack top={380}>
        <TypeOn words={["Because", "corporate"]} heard={bec} out={leave(b0, true)} color={C.fa} />
        <TypeOn words={["fire", "safety", "sirf"]} heard={fire} out={leave(b0, true)} color={C.fa} />
        <Display words={[{ w: "OFFICE", c: C.gold }]} heard={office} out={leave(b0, true)} />
        <TypeOn words={["bachane", "ke", "liye", "nahi", "hai."]} heard={bach} out={leave(b0, true)} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <Display words={[{ w: "BUSINESS", c: C.gold }, "KO"]} heard={biz} />
        <Display words={["RUKNE", "SE", "BACHANE"]} heard={ruk} />
        <TypeOn words={["ke", "liye", "hai."]} heard={ke} color={C.fa} />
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

export const K12End: React.FC = () => {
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
