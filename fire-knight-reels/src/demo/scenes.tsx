import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Threads, Wisps } from "../corp/smoke";
import { C, E, FONT, REAL, SAFE, TYPE, ip, noise1, prog } from "../fk/theme";
import { Display, Label, Reticle, Stack, TypeOn } from "../fk/ui";
import { SHEET, StockRoom, TIP, emberAt } from "../seller/StockRoom";
import { Cam, toScreen } from "../shop/fx";
import { move, push } from "../taala/cams";
import { Shot, Tag, Tick, leave } from "../taala/kit";
import { Caption, Footage, TopBlack, WIN, WinTag, Window, ats } from "./kit";
import { StoreDoor } from "./StoreDoor";
import { M_LEN, M_START, at } from "./timing";

type Scene = Parameters<typeof at>[0];
type CueName = Parameters<typeof at>[1];
/**
 * Scenes that share one shot are built as one act, so the camera, the door and the window never have to be
 * handed from one component to the next. This gives cue frames local to an act that starts with `first`.
 */
const inAct =
  (first: Scene) =>
  (scene: Scene, ...cues: CueName[]) =>
    cues.map((c) => at(scene, c) + M_START[scene] - M_START[first]);

/* The store room's door from the shop, and the room behind it (both in the stock room set's coordinates). */
const POSTER: Cam = { z: 0.76, cx: 565, cy: 1200, ay: 1128 }; // the door from its name plate down; the sill at y 1447
const MID: Cam = { z: 1.1, cx: 545, cy: 1075, ay: 1150 }; // the plate, the bolt, and the edge the haze came out of
const LOW: Cam = { z: 1.0, cx: 545, cy: 1330, ay: 1150 }; // the bolted door from the bolt down to the sill (y 1440)
const COIL_C: Cam = { z: 3.2, cx: 404, cy: 1528, ay: 1196 }; // inside: the coil on the floor at the foot of the parcels
const FLAME_C: Cam = { z: 3.0, cx: 424, cy: 1516, ay: 1262 }; // the same corner, once the wrap has caught
const FIELD = 840; // where the caption field ends: the hook is five lines deep
const AJAR = 29; // degrees: a hand's width of dark at the latch side
const COIL_BOX = { x0: 316, x1: 428, y0: 1496, y1: 1582 }; // the coil and the corner of the wrap that lies across it

/** The knock a door or a bolt leaves in the leaf: `amp` px, gone in a third of a second. */
const knock = (f: number, t0: number, amp: number) => (f < t0 ? 0 : amp * Math.cos((f - t0) * 1.9) * Math.exp(-(f - t0) / 3.2));

/**
 * The light on the door: one soft pool from a lamp off screen, everything round it falling off to dark.
 * A wall lit evenly is a flat card that fills the frame, and the haze only shows where it crosses the dark.
 */
export const Pool: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 600, o = 1 }) => {
  if (o <= 0) return null;
  const at = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  return (
    <>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${(r * 0.9).toFixed(0)}px ${(r * 1.12).toFixed(0)}px at ${at}, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0.28) 50%, rgba(0,0,0,0.66) 72%, rgba(0,0,0,0.9) 90%, rgba(0,0,0,0.96) 100%)`,
          opacity: o,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${at}, rgba(255,232,196,0.15) 0px, rgba(255,232,196,0.05) ${(r * 0.38).toFixed(0)}px, rgba(255,232,196,0) ${(r * 0.66).toFixed(0)}px)`,
          mixBlendMode: "screen",
          opacity: o,
        }}
      />
    </>
  );
};

/**
 * The gold viewfinder on a thing in the set: `box` is a rectangle of the set, shown where the camera puts
 * it, so it can close while the camera is still on its way. It is the film pointing, not the unit sensing:
 * no Comodo is drawn in this room. `tag` names the thing, on the frame's top left corner.
 */
const Finder: React.FC<{ cam: Cam; box: { x0: number; x1: number; y0: number; y1: number }; p: number; tag?: string }> = ({ cam, box, p, tag }) => {
  if (p <= 0) return null;
  const a = toScreen(cam, box.x0, box.y0);
  const b = toScreen(cam, box.x1, box.y1);
  const k = 1 + (1 - p) * 0.5;
  const w = (b.x - a.x) * k;
  const h = (b.y - a.y) * k;
  const x = (a.x + b.x) / 2 - w / 2;
  const y = (a.y + b.y) / 2 - h / 2;
  return (
    <>
      <Reticle x={x} y={y} w={w} h={h} color={C.gold} p={p} len={Math.round(Math.min(w, h) * 0.2)} thick={4} />
      {tag && (
        <Tag x={x} y={y - 58} p={prog(p, 0.5, 1)}>
          {tag}
        </Tag>
      )}
    </>
  );
};

/**
 * What the ember does once it is under the wrap, before anything flames (`p` 0..1): the corner browns, the
 * glow under it widens, and the one thread of smoke becomes several. Drawn over the room, in its coordinates.
 * The coil's own thread is drawn here too (`at` is the ember), finer than the set's, which is made for a
 * wider view.
 */
export const Smoulder: React.FC<{ t: number; p: number; at: { x: number; y: number }; o?: number }> = ({ t, p, at, o = 1 }) => (
  <g opacity={o}>
    <defs>
      <radialGradient id="dmSmW">
        <stop offset="0" stopColor={REAL.fireYellow} stopOpacity="0.75" />
        <stop offset="0.35" stopColor={REAL.fireOrange} stopOpacity="0.45" />
        <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
      </radialGradient>
      <filter id="dmSmB" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1.6" />
      </filter>
    </defs>
    {p > 0 && <ellipse cx={TIP.x + 6} cy={TIP.y - 0.5} rx={4 + 10 * p} ry={2 + 3.6 * p} fill="#241507" opacity={0.75 * p} filter="url(#dmSmB)" />}
    {p > 0 && <circle cx={TIP.x + 1} cy={TIP.y} r={9 + 22 * p} fill="url(#dmSmW)" opacity={(0.45 + 0.55 * p) * (0.82 + 0.18 * noise1(t * 0.3, 5))} style={{ mixBlendMode: "screen" }} />}
    <Threads id="dmSmT" t={t} amount={0.95} from={{ x: at.x + 1.5, y: at.y - 2, w: 1.5 }} rise={150} drift={7} width={3.6} n={2} sway={0.45} />
    <Threads id="dmSmS" t={t + 60} amount={1.1 * p} from={{ x: TIP.x + 7, y: TIP.y - 3, w: 12 }} rise={175} drift={12} width={7} n={5} sway={0.6} />
  </g>
);

/**
 * The room's floor falls off to dark towards the camera, so its front edge (the wall the camera came
 * through) never shows as a line across a close-up.
 */
const Fore: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <defs>
        <linearGradient id="dmFore" gradientUnits="userSpaceOnUse" x1={0} y1={1574} x2={0} y2={1622}>
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="1" />
        </linearGradient>
      </defs>
      <rect x={-700} y={1574} width={2500} height={520} fill="url(#dmFore)" />
    </g>
  );

/** Where the stock room set puts its first flame, on the sheet that lies on the floor (`burn` up to 0.25). */
const flameAt = (burn: number) => {
  const k = Math.min(1, burn / 0.25);
  return { x: ip(k, [0, 1], [TIP.x + 4, (SHEET.x0 + SHEET.x1) / 2]), y: ip(k, [0, 1], [TIP.y, SHEET.foot + 6]), h: ip(Math.min(1, burn * 1.7), [0, 1], [16, 128]) };
};

/* ------------------------------------------------------------------ */
/* ACT 1 - THE STORE ROOM DOOR: one shot, four lines                    */
/*  hook    "Jalne ki smell aayi, aapne ignore ki… par smell aayi       */
/*           kahan se, kabhi socha?"                                    */
/*  solved  "Smell chali gayi, toh lagta hai problem solve ho gayi."    */
/*  inside  "But agar issue store room ke andar abhi bhi build ho raha  */
/*           ho toh?"                                                   */
/*  talk    "Aur isi liye aaj hum sirf baat nahi karenge."              */
/* Frame 0 is the poster: the whole question over a store room door     */
/* that stands ajar, thin smoke leaving the gap.                        */
/* The door is pushed shut on "ignore"; the last thread of smoke goes   */
/* on "Smell chali gayi" and the bolt is shot on "solve"; on "ke andar" */
/* the wall and the door turn to glass and the camera goes through to   */
/* what the smell came from: a mosquito coil on the floor, its ember    */
/* under the corner of a sheet of bubble wrap. It glows and smokes more */
/* and more; nothing flames here.                                       */
/* The room holds nothing electrical (the Comodo is water-based), and   */
/* no product and no discharge is drawn: the real footage shows that.   */
/* ------------------------------------------------------------------ */
export const LEN_A = M_LEN.hook + M_LEN.solved + M_LEN.inside + M_LEN.talk;

export const ActDoor: React.FC = () => {
  const f = useCurrentFrame();
  const A = inAct("hook");
  const [ig, par] = A("hook", "ignore", "par");
  const sm = A("solved", "smell3", "chali", "gayi");
  const tl = A("solved", "toh", "lagta", "lagtaHai");
  const ps = A("solved", "problem", "solve");
  const hg = A("solved", "solveHo", "solveGayi");
  const ba = A("inside", "but", "agar", "issue", "store", "room");
  const ka = A("inside", "ke", "andar");
  const ab = A("inside", "abhi", "bhi", "build");
  const hr = A("inside", "buildHo", "raha", "rahaHo", "rahaToh");
  const ai = A("talk", "aur", "isi", "liye", "aaj", "hum");
  const sb = A("talk", "sirf", "baat", "nahi");
  const kr = A("talk", "karenge");

  // the door is pushed shut: it lands as "ignore" is said
  const open = AJAR * (1 - prog(f, ig - 12, ig, E.in));
  // the bolt is shot: it lands as "solve" is said
  const slam = ps[1];
  const bolt = prog(f, slam - 8, slam, E.in);
  const jolt = knock(f, ig, 2.6) + knock(f, slam, 1.4);
  // the smoke: out of the gap while the door stands open, a last thread round its edges once it is shut,
  // and gone on "Smell chali gayi"
  const haze = 1 - prog(f, ig - 10, ig + 6);
  const seep = 1.15 * prog(f, ig - 4, ig + 10) * (1 - prog(f, sm[0] - 2, sm[2] + 10));
  // through the wall
  const glass = prog(f, ka[0] - 3, ka[1] + 8, E.inOut);
  const inA = par - 4; // the push towards the door, on "par smell aayi kahan se"
  const inX = ka[0] - 6; // the push through it
  const gone = prog(f, inX + 18, inX + 44);
  // The viewfinder closes on the coil on "build", but not before the camera has brought the coil up into the
  // safe box. It closes from half as large again as the coil, so that is 45 frames into the 62-frame move:
  // at 35 its lower corners were under the safe box (y 1460) for its first five frames, by up to 78 px.
  const find = Math.max(ab[2] - 4, inX + 45);
  const cam =
    f < inA
      ? push(POSTER, f, 0, inA, 0.03)
      : f < inX
        ? push(move({ ...POSTER, z: POSTER.z * 1.03 }, MID, f, inA, inA + 52), f, inA + 52, inX, 0.03)
        : f < inX + 62
          ? move({ ...MID, z: MID.z * 1.03 }, COIL_C, f, inX, inX + 62)
          : push(COIL_C, f, inX + 62, LEN_A, 0.05);
  // behind the door: the ember comes to the wrap, and the wrap starts to give
  const creep = 0.68 + 0.32 * prog(f, ab[0], kr[0]);
  const build = prog(f, ab[1], LEN_A - 10);
  const room = open > 0 || glass > 0;

  const toMid = prog(f, inA, inA + 52, E.cam);
  const lp = toScreen(cam, ip(toMid, [0, 1], [476, 500]), ip(toMid, [0, 1], [1196, 1090]));
  const tk = toScreen(cam, 565, 1262);

  const outH = leave(sm[0]);
  const outS = leave(ba[0]);
  const outI = leave(ai[0]);
  const outT = LEN_A - 8;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.34}>
        {room && <StockRoom t={f + 150} uid="dm" light={0} ember={1} creep={creep} moon={0.35} door={false} board={false} thread={false} spot={{ x: 394, y: 1530, r: 200, o: 0.55 * glass }} />}
        {room && <Smoulder t={f} p={glass * build} at={emberAt(creep)} />}
        <Fore o={gone} />
        <StoreDoor t={f} open={open} bolt={bolt} glass={glass} gone={gone} ghost={0.5 * glass * (1 - prog(f, inX + 14, inX + 40))} haze={haze} seep={seep} jolt={jolt} />
      </Shot>
      <Pool x={lp.x} y={lp.y} o={1 - glass} />
      <TopBlack to={FIELD} />
      <Tick x={tk.x} y={tk.y} f={f} on={slam + 2} size={150} out={ba[0] - 12} />
      <Finder cam={cam} box={COIL_BOX} p={prog(f, find, find + 12, E.out)} tag="Mosquito coil" />
      <Stack top={370}>
        <TypeOn words={["Jalne", "ki", "smell", "aayi,"]} at={-98} out={outH} color={C.fa} />
        <TypeOn words={["aapne", "ignore", "ki…"]} at={-80} out={outH} color={C.fa} />
        <TypeOn words={["par", "smell", "aayi"]} at={-64} out={outH} color={C.fa} />
        <Display words={[{ w: "KAHAN", c: C.gold }, "SE,"]} at={-46} out={outH} />
        <TypeOn words={["kabhi", "socha?"]} at={-34} out={outH} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Smell", "chali", "gayi,"]} heard={sm} out={outS} color={C.fa} />
        <TypeOn words={["toh", "lagta", "hai"]} heard={tl} out={outS} color={C.fa} />
        <Display words={["PROBLEM", { w: "SOLVE", c: C.gold }]} heard={ps} out={outS} />
        <TypeOn words={["ho", "gayi."]} heard={hg} out={outS} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["But", "agar", "issue", "store", "room"]} heard={ba} out={outI} color={C.fa} />
        <Display words={["KE", { w: "ANDAR", c: C.gold }]} heard={ka} out={outI} />
        <TypeOn words={["abhi", "bhi", "build"]} heard={ab} out={outI} color={C.fa} />
        <TypeOn words={["ho", "raha", "ho", "toh?"]} heard={hr} out={outI} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Aur", "isi", "liye", "aaj", "hum"]} heard={ai} out={outT} color={C.fa} />
        <Display words={["SIRF", { w: "BAAT", c: C.gold }, "NAHI"]} heard={sb} out={outT} />
        <TypeOn words={["karenge."]} heard={kr} out={outT} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* ACT 2 - THE REAL DEMO: one window, five lines                        */
/*  intro   "Hum aapko Comodo ka real product demo dikhayenge."         */
/*  product "Yeh hai Comodo — enclosed, high-value spaces ke liye       */
/*           automatic fire detection and suppression system."          */
/*  setup   "Ab dekhiye, jab controlled fire actually start hoti hai,   */
/*           system kaise respond karta hai."                           */
/*  take1   "Controlled ignition start hoti hai." … "Comodo responds."  */
/*           … "Suppression directly risk area par deploy hota hai."    */
/*  take2   "Aap real time mein dekh sakte ho ki flame quickly knock    */
/*           down hoti hai. Without waiting for someone to first open   */
/*           the door or reach for an extinguisher."                    */
/* The client's two clips play in one fixed window, cut hard inside it: */
/* the unit on its wall, the official render on a studio card (it names */
/* the product), the lighter at the rags, then the outdoor take and the */
/* indoor take, each uncut and at its own speed. A take's in-point is   */
/* set from the cue sheet so that one frame of it falls on the word     */
/* that names what it shows: outdoors the frame the mist enters the     */
/* picture ("responds"), indoors the last frame before the fire flares  */
/* under the discharge ("flame").                                       */
/* Nothing is drawn on the footage but a name tag on the unit.          */
/* ------------------------------------------------------------------ */
export const LEN_B = M_LEN.intro + M_LEN.product + M_LEN.setup + M_LEN.take1 + M_LEN.take2;
/* The shots (scripts/demo_footage.py): their lengths, and the frame each take's in-point is keyed to
   (B_HIT: the mist enters the picture. A_HIT: the last frame before the fire flares; the spray shows at
   the unit's nozzle from frame 53 of that take). */
const UNIT_LEN = 115;
const UNIT_IN = 66; // the tilt up has found the unit and holds it
const LIGHT_LEN = 130;
const LIGHT_PRE = 15; // its first half second: the unit in view, the camera not yet at rest. Used only by a slow voice
const LIGHT_UNIT_OUT = 61; // the camera has left the unit for the rags
const B_HIT = 582;
const A_HIT = 60;
/* The official render on its card. */
const CARD_W = 752;
const CARD_H = Math.round((CARD_W * 1122) / 1402);

export const ActDemo: React.FC = () => {
  const f = useCurrentFrame();
  const B = inAct("intro");
  const start = (k: Scene) => M_START[k] - M_START.intro;
  const T1 = start("take1");
  const T2 = start("take2");

  /* intro */
  const hm = B("intro", "hum2", "aapko", "comodo", "ka");
  const rp = B("intro", "real", "product", "demo");
  const dk = B("intro", "dikhayenge");
  /* product */
  const yh = B("product", "yeh", "yehHai");
  const cm = B("product", "comodo2");
  const en = B("product", "enclosed", "high");
  const sp = B("product", "spaces", "keLiye", "liye2");
  const au = B("product", "automatic", "fire", "detection");
  const sn = B("product", "and", "suppression");
  const sy = B("product", "system");
  /* setup */
  const adj = B("setup", "ab", "dekhiye", "jab");
  const cf = B("setup", "controlled", "fire2");
  const st = B("setup", "actually", "start");
  const hh = B("setup", "hoti", "hotiHai");
  const sk = B("setup", "system2", "kaise");
  const rs = B("setup", "respond");
  const kh = B("setup", "karta", "kartaHai");
  /* take 1 */
  const c2 = B("take1", "controlled2");
  const ig = B("take1", "ignition");
  const sh = B("take1", "start2", "hoti2", "hoti2Hai");
  const inf = B("take1", "initially", "flame");
  const sm = B("take1", "small", "smallHai");
  const ya = B("take1", "yahi", "woh", "stage", "stageHai", "jahan");
  const ed = B("take1", "early", "detection2");
  const sz = B("take1", "sabse", "zyada", "matter");
  const kt = B("take1", "karti", "kartiHai");
  const cp = B("take1", "comodo3", "protected", "zone", "ko");
  const cn = B("take1", "continuously");
  const mo = B("take1", "monitor");
  const mk = B("take1", "monKarta", "monHai");
  const td = B("take1", "threat", "detect", "aur2");
  const vf = B("take1", "verify");
  const hb = B("take1", "hone", "keBaad", "baad");
  const s3 = B("take1", "system3");
  const ar = B("take1", "automatic2", "response");
  const ik = B("take1", "initiate", "kar", "sakta", "saktaHai");
  const aad = B("take1", "aur3", "ab2", "dekhiye2");
  const cr = B("take1", "comodo4", "responds");
  const sd = B("take1", "suppression2", "directly");
  const ra = B("take1", "risk", "area", "par2");
  const dh = B("take1", "deploy", "hota", "hotaHai");
  /* take 2 */
  const aap = B("take2", "aap");
  const rt = B("take2", "real2", "time", "mein");
  const ds = B("take2", "dekh", "sakte", "sakteHo");
  // "…dekh sakte ho ki flame quickly…" is said without a break. "ki" is a tenth of a second before "flame", too
  // little to read it and leave, so it never ends a caption: it opens the next one when the line before it can
  // leave after "ho" has been heard. A quicker voice leaves no room there (the client's take: "ho" to "ki" is
  // seven frames, and a line needs eight to go), so the caption then changes after "flame", before "quickly".
  const ki = B("take2", "ki2");
  const fq = B("take2", "flame2", "quickly");
  const late = leave(ki[0]) <= ds[2];
  const kd = B("take2", "knock", "down");
  const h3 = B("take2", "hoti3", "hoti3Hai");
  const ww = B("take2", "without", "waiting", "for", "someone");
  const tf = B("take2", "to", "first");
  const oc = B("take2", "open", "the", "door");
  const ex = B("take2", "or", "reach", "for2", "an", "extinguisher");

  /* The cuts inside the window. */
  const cutCard = yh[0] - 2; // the render, as "Yeh hai" starts
  const uOpen = Math.max(0, cutCard - UNIT_LEN); // the first shot is 115 frames long and is never held
  const uFrom = Math.max(0, UNIT_LEN - cutCard);
  // the lighter at the rags: three frames before the first of "jab", "controlled", "fire", "actually", "start" from
  // which the shot's 130 frames reach the take's cut ("jab", in the pause after "Ab dekhiye,", unless the voice is
  // slower than three words a second). A voice that needs 111 frames or more gets the shot from an earlier frame,
  // down to its first, and it ends on its last, the lighter at the rags. A quicker voice gets it from frame 19
  // (four frames after the camera has come to rest on the unit) and the take's cut ends it early.
  const cutB = ([adj[2], cf[0], cf[1], st[0], st[1]].find((w) => T1 - (w - 3) <= LIGHT_LEN) ?? st[1]) - 3;
  const lFrom = Math.max(0, Math.min(LIGHT_PRE + 4, LIGHT_LEN - (T1 - cutB)));
  const bFrom = Math.max(0, B_HIT - (cr[1] - T1)); // the mist arrives on "responds"
  const aFrom = Math.max(0, A_HIT - (fq[0] - T2)); // the discharge starts on "flame"
  const hit2 = T2 + A_HIT - aFrom;
  const shot = f < cutCard ? 0 : f < cutB ? 1 : f < T1 ? 2 : f < T2 ? 3 : 4;

  const p = prog(f, uOpen, uOpen + 16, E.out);
  const sweep = ip(f, [cm[0], cm[0] + 34], [-30, 130], E.inOut);
  const unitOn = uOpen + UNIT_IN - uFrom; // the unit is in the window and still
  const lightOff = cutB + LIGHT_UNIT_OUT - lFrom;

  // a caption that ends at a hard cut has gone by the cut: text and picture change on the same frame
  const outIn = Math.min(leave(yh[0]), cutCard - 7);
  const outP1 = leave(au[0]);
  const outP2 = leave(adj[0]);
  const outS1 = leave(sk[0]);
  const outS2 = Math.min(leave(c2[0]), T1 - 7);
  const o1 = leave(inf[0]);
  const o2 = leave(ya[0]);
  const o3 = leave(cp[0]);
  const o4 = leave(td[0]);
  const o5 = leave(s3[0]);
  const o6 = leave(aad[0]);
  const o7 = leave(sd[0]);
  const o8 = Math.min(leave(aap[0]), T2 - 7);
  const q1 = leave(late ? fq[1] : ki[0]);
  const q2 = leave(ww[0]);
  const q3 = LEN_B - 8;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Window p={p} bg={shot === 1 ? "#ffffff" : "#0b0b0c"}>
        {shot === 0 && (
          <Sequence from={uOpen} durationInFrames={cutCard - uOpen} layout="none">
            <Footage shot="a_unit" from={uFrom} />
          </Sequence>
        )}
        {shot === 1 && (
          <>
            <Img
              src={staticFile("product/comodo.webp")}
              style={{ position: "absolute", left: (WIN.w - CARD_W) / 2, top: (WIN.h - CARD_H) / 2 + 4, width: CARD_W, height: CARD_H, scale: `${1 + prog(f, cutCard, cutB) * 0.035}` }}
            />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #e2e2e2 0%, #d2d2d2 60%, #bcbcbc 100%)", mixBlendMode: "multiply" }} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.3) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
          </>
        )}
        {shot === 2 && (
          <Sequence from={cutB} durationInFrames={T1 - cutB} layout="none">
            <Footage shot="b_light" from={lFrom} />
          </Sequence>
        )}
        {shot === 3 && (
          <Sequence from={T1} durationInFrames={T2 - T1} layout="none">
            <Footage shot="b_take" from={bFrom} />
          </Sequence>
        )}
        {shot === 4 && (
          <Sequence from={T2} durationInFrames={LEN_B - T2} layout="none">
            <Footage shot="a_take" from={aFrom} />
          </Sequence>
        )}
      </Window>
      {/* the name on the unit, wherever it is in the shot */}
      {shot === 0 && (
        <WinTag x={56} y={150} p={prog(f, unitOn, unitOn + 8, E.out)}>
          Comodo
        </WinTag>
      )}
      {shot === 2 && (
        <WinTag x={540} y={196} p={prog(f, cutB + 2, cutB + 9, E.out) * (1 - prog(f, lightOff - 8, lightOff))}>
          Comodo
        </WinTag>
      )}
      {shot === 4 && (
        <WinTag x={430} y={30} p={prog(f, T2 + 4, T2 + 11, E.out) * (1 - prog(f, hit2 - 12, hit2 - 5))}>
          Comodo
        </WinTag>
      )}
      <Caption
        p={prog(f, uOpen + 10, uOpen + 22)}
        fresh={shot === 3 ? prog(f, T1 + 2, T1 + 12) : 1}
        parts={
          shot === 0
            ? ["Real demo", "The unit on test"]
            : shot === 1
              ? ["The Comodo", "fire suppression aid"]
              : shot === 2
                ? ["Real demo", "Outdoor test"]
                : shot === 3
                  ? ["Real demo", "Outdoor test", "Real time"]
                  : ["Real demo", "Indoor test", "Real time"]
        }
      />

      {/* intro */}
      <Stack top={380}>
        <TypeOn words={["Hum", "aapko", "Comodo", "ka"]} heard={hm} out={outIn} color={C.fa} />
        <Display words={[{ w: "REAL", c: C.gold }, "PRODUCT", "DEMO"]} heard={rp} out={outIn} />
        <TypeOn words={["dikhayenge."]} heard={dk} out={outIn} color={C.fa} />
      </Stack>
      {/* product */}
      <Stack top={380}>
        <TypeOn words={["Yeh", "hai"]} heard={yh} out={outP1} color={C.fa} />
        <Display words={[{ w: "COMODO", c: C.gold }, "—"]} heard={cm} out={outP1} />
        <TypeOn words={["enclosed,", "high-value"]} heard={en} out={outP1} color={C.fa} />
        <TypeOn words={["spaces", "ke", "liye"]} heard={sp} out={outP1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["automatic", "fire", "detection"]} heard={au} out={outP2} color={C.fa} />
        <Display words={["AND", { w: "SUPPRESSION", c: C.gold }]} heard={sn} out={outP2} />
        <TypeOn words={["system."]} heard={sy} out={outP2} color={C.fa} />
      </Stack>
      {/* setup */}
      <Stack top={380}>
        <TypeOn words={["Ab", "dekhiye,", "jab"]} heard={adj} out={outS1} color={C.fa} />
        <TypeOn words={["controlled", "fire"]} heard={cf} out={outS1} color={C.fa} />
        <Display words={["ACTUALLY", { w: "START", c: C.gold }]} heard={st} out={outS1} />
        <TypeOn words={["hoti", "hai,"]} heard={hh} out={outS1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["system", "kaise"]} heard={sk} out={outS2} color={C.fa} />
        <Display words={[{ w: "RESPOND", c: C.gold }]} heard={rs} out={outS2} />
        <TypeOn words={["karta", "hai."]} heard={kh} out={outS2} color={C.fa} />
      </Stack>
      {/* take 1 */}
      <Stack top={380}>
        <TypeOn words={["Controlled"]} heard={c2} out={o1} color={C.fa} />
        <Display words={[{ w: "IGNITION", c: C.gold }]} heard={ig} out={o1} />
        <TypeOn words={["start", "hoti", "hai."]} heard={sh} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Initially", "flame"]} heard={inf} out={o2} color={C.fa} />
        <Display words={[{ w: "SMALL", c: C.gold }, "HAI."]} heard={sm} out={o2} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Yahi", "woh", "stage", "hai", "jahan"]} heard={ya} out={o3} color={C.fa} />
        <Display words={[{ w: "EARLY", c: C.gold }, "DETECTION"]} heard={ed} out={o3} />
        <TypeOn words={["sabse", "zyada", "matter"]} heard={sz} out={o3} color={C.fa} />
        <TypeOn words={["karti", "hai."]} heard={kt} out={o3} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Comodo", "protected", "zone", "ko"]} heard={cp} out={o4} color={C.fa} />
        <TypeOn words={["continuously"]} heard={cn} out={o4} color={C.fa} />
        <Display words={[{ w: "MONITOR", c: C.gold }]} heard={mo} out={o4} />
        <TypeOn words={["karta", "hai."]} heard={mk} out={o4} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Threat", "detect", "aur"]} heard={td} out={o5} color={C.fa} />
        <Display words={[{ w: "VERIFY", c: C.gold }]} heard={vf} out={o5} />
        <TypeOn words={["hone", "ke", "baad,"]} heard={hb} out={o5} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["system"]} heard={s3} out={o6} color={C.fa} />
        <Display words={[{ w: "AUTOMATIC", c: C.gold }, "RESPONSE"]} heard={ar} out={o6} />
        <TypeOn words={["initiate", "kar", "sakta", "hai."]} heard={ik} out={o6} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Aur", "ab", "dekhiye—"]} heard={aad} out={o7} color={C.fa} />
        <Display words={["COMODO", { w: "RESPONDS.", c: C.gold }]} heard={cr} out={o7} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Suppression", "directly"]} heard={sd} out={o8} color={C.fa} />
        <Display words={[{ w: "RISK", c: C.gold }, { w: "AREA", c: C.gold }, "PAR"]} heard={ra} out={o8} />
        <TypeOn words={["deploy", "hota", "hai."]} heard={dh} out={o8} color={C.fa} />
      </Stack>
      {/* take 2 */}
      <Stack top={380}>
        <TypeOn words={["Aap"]} heard={aap} out={q1} color={C.fa} />
        <Display words={[{ w: "REAL", c: C.gold }, { w: "TIME", c: C.gold }, "MEIN"]} heard={rt} out={q1} />
        <TypeOn words={late ? ["dekh", "sakte", "ho", "ki", "flame"] : ["dekh", "sakte", "ho"]} heard={late ? [...ds, ...ki, fq[0]] : ds} out={q1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={late ? ["quickly"] : ["ki", "flame", "quickly"]} heard={late ? [fq[1]] : [...ki, ...fq]} out={q2} color={C.fa} />
        <Display words={[{ w: "KNOCK", c: C.gold }, { w: "DOWN", c: C.gold }]} heard={kd} out={q2} />
        <TypeOn words={["hoti", "hai."]} heard={h3} out={q2} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Without", "waiting", "for", "someone"]} heard={ww} out={q3} color={C.fa} />
        <TypeOn words={["to", "first"]} heard={tf} out={q3} color={C.fa} />
        <Display words={[{ w: "OPEN", c: C.gold }, "THE", "DOOR"]} heard={oc} out={q3} />
        <TypeOn words={["or", "reach", "for", "an", "extinguisher."]} heard={ex} out={q3} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* CLOSE - "Smell ignore karna easy hai. Lekin andar kya ho raha hai,   */
/*          woh jaanna zyada important hai."                            */
/* The same door, bolted. The smoke is back round its edges and there   */
/* is firelight under it; on "andar" the wall turns to glass again and  */
/* the camera goes to the coil: the wrap has caught, a small flame on   */
/* the floor. The end card answers it.                                  */
/* ------------------------------------------------------------------ */
export const Close: React.FC = () => {
  const f = useCurrentFrame();
  const si = ats("close", "smell4", "ignore2", "karna");
  const eh = ats("close", "easy", "easyHai");
  const la = ats("close", "lekin", "andar2", "kya");
  const hr = ats("close", "ho2", "raha2", "raha2Hai");
  const wj = ats("close", "woh2", "jaanna", "zyada2");
  const im = ats("close", "important", "importantHai");
  const LEN = M_LEN.close;
  const up = la[0] - 6; // the push through the door
  const glass = prog(f, la[0] - 2, la[1] + 10, E.inOut);
  const gone = prog(f, up + 18, up + 44);
  const cam = f < up ? push(LOW, f, 0, up, 0.03) : f < up + 58 ? move({ ...LOW, z: LOW.z * 1.03 }, FLAME_C, f, up, up + 58) : push(FLAME_C, f, up + 58, LEN, 0.04);
  const burn = 0.1 + 0.09 * prog(f, 0, LEN);
  const fire = flameAt(burn);
  const lp = toScreen(cam, 470, 1390);
  const out1 = leave(la[0]);
  const out2 = LEN - 8;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.34}>
        {glass > 0 && <StockRoom t={f + 700} uid="dm" light={0} ember={1} creep={1} burn={burn} moon={0.5} door={false} board={false} spot={{ x: 410, y: 1520, r: 230, o: 0.5 * glass }} />}
        <Fore o={gone} />
        {glass > 0 && <Wisps id="dmFv" t={f} amount={0.5 * glass} from={{ x: fire.x + 2, y: fire.y - fire.h * 0.9, w: 14 }} rise={210} drift={20} size={11} n={46} tone="#aeb1b7" warm={0.4} />}
        {glass > 0 && <Threads id="dmFs" t={f} amount={1.15 * glass} from={{ x: fire.x + 1, y: fire.y - fire.h * 0.72, w: 12 }} rise={250} drift={22} width={9} n={5} sway={0.7} tone="#c9ccd1" />}
        <StoreDoor t={f + 700} bolt={1} glass={glass} gone={gone} ghost={0.5 * glass * (1 - prog(f, up + 14, up + 40))} seep={0.9 * (1 - glass)} under={0.85 * (1 - glass)} />
      </Shot>
      <Pool x={lp.x} y={lp.y} o={1 - glass} />
      <TopBlack to={FIELD} />
      <Finder cam={cam} box={{ x0: fire.x - 48, x1: fire.x + 48, y0: fire.y - fire.h - 20, y1: fire.y + 16 }} p={prog(f, la[2], la[2] + 12, E.out)} />
      <Stack top={380}>
        <TypeOn words={["Smell", "ignore", "karna"]} heard={si} out={out1} color={C.fa} />
        <Display words={[{ w: "EASY", c: C.gold }, "HAI."]} heard={eh} out={out1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Lekin", "andar", "kya"]} heard={la} out={out2} color={C.fa} />
        <TypeOn words={["ho", "raha", "hai,"]} heard={hr} out={out2} color={C.fa} />
        <TypeOn words={["woh", "jaanna", "zyada"]} heard={wj} out={out2} color={C.fa} />
        <Display words={[{ w: "IMPORTANT", c: C.gold }, "HAI."]} heard={im} out={out2} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* END - "Comodo by The Fire Knight."                                   */
/* ------------------------------------------------------------------ */
const EMBLEM_H = 300;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 450;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

export const End: React.FC = () => {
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
        <div style={{ fontFamily: FONT.display, fontSize: 84, lineHeight: 1.02, letterSpacing: "0.01em", color: C.gold }}>COMODO</div>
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
