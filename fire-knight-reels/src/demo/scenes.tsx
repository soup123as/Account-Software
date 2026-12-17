import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, E, FONT, SAFE, TYPE, ip, noise1, prog } from "../fk/theme";
import { Display, Label, Reticle, Stack, TypeOn } from "../fk/ui";
import { Cam, toScreen } from "../shop/fx";
import { move, push } from "../taala/cams";
import { Shot, Spot, Tick, leave } from "../taala/kit";
import { Board, DOOR_C, HOT, TRIP } from "./Board";
import { Caption, Footage, TopBlack, WIN, WinTag, Window, ats } from "./kit";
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

/* The board, from the room. */
const HOOK0: Cam = { z: 3.3, cx: TRIP.x, cy: 1090, ay: 1100 }; // nine breakers across the frame, the one that tripped in the middle
const HOOK1: Cam = { z: 4.6, cx: TRIP.x, cy: 1068, ay: 1130 }; // its lever and the mark on the plate above it
const WIDE: Cam = { z: 0.95, cx: 540, cy: 1100, ay: 1090 }; // the whole box inside the safe width, its top edge at y 805
const XRAY_B: Cam = { z: 2.3, cx: HOT.x, cy: 1012, ay: 1200 }; // the wiring, the loose terminal low in the frame
const LEVER_C: Cam = { z: 4.2, cx: TRIP.x, cy: 1076, ay: 1150 };
const TERM_C: Cam = { z: 3.0, cx: HOT.x, cy: 1012, ay: 1250 };
const MOD_W = 35; // one breaker's width on the board (MOD in Board.tsx)

/** A tube light never comes on at once: `on` is the frame its starter fires. */
const tube = (f: number, on: number) => (f < on ? 0 : f < on + 1 ? 0.5 : f < on + 3 ? 0.12 : f < on + 5 ? 0.8 : f < on + 6 ? 0.3 : 1);
/** The knock a lever or a door leaves in the box: `amp` px, gone in a third of a second. */
const knock = (f: number, t0: number, amp: number) => (f < t0 ? 0 : amp * Math.cos((f - t0) * 1.9) * Math.exp(-(f - t0) / 3.2));

/**
 * The light on the board. While the room's breaker is off it is a hand-held torch: a tight pool that
 * drifts a little. Once the tube light is back (`lit` 0..1) it is still a pool, wider and softer (`rl`): the
 * board is a pale object, and lit evenly it turns into a flat card that fills the frame.
 */
const Light: React.FC<{ f: number; x: number; y: number; lit: number; r?: number; rl?: number }> = ({ f, x, y, lit, r = 520, rl = 700 }) => {
  const tx = x + 16 * noise1(f * 0.045, 3) + 5 * noise1(f * 0.21, 4);
  const ty = y + 11 * noise1(f * 0.05, 7) + 4 * noise1(f * 0.19, 8);
  const torch = 1 - lit;
  return (
    <>
      <Spot x={tx} y={ty} r={r} o={torch} edge={0.95} />
      {torch > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${tx.toFixed(1)}px ${ty.toFixed(1)}px, rgba(255,236,200,0.2) 0px, rgba(255,236,200,0.06) ${(r * 0.36).toFixed(0)}px, rgba(255,236,200,0) ${(r * 0.62).toFixed(0)}px)`,
            mixBlendMode: "screen",
            opacity: torch,
          }}
        />
      )}
      <Spot x={540 + (x - 540) * 0.5} y={y + 24} r={rl} o={lit * 0.95} edge={0.93} />
    </>
  );
};

/**
 * The gold viewfinder that locks on the hot terminal: `x`, `y` is the terminal's screw on screen and `u` the
 * width of one breaker there. The frame takes in the terminal and the browned wire above it, and stops
 * short of the rating labels of the breakers either side, so it never looks as if it marks those.
 */
const Lock: React.FC<{ x: number; y: number; p: number; u: number }> = ({ x, y, p, u }) => {
  if (p <= 0) return null;
  const k = 1 + (1 - p) * 0.5;
  const w = u * 1.86 * k;
  const h = u * 2.46 * k;
  return <Reticle x={x - w / 2} y={y - u * 0.56 - h / 2} w={w} h={h} color={C.gold} p={p} len={Math.round(u * 0.42)} thick={4} />;
};

/* ------------------------------------------------------------------ */
/* ACT 1 - THE BOARD: one shot, four lines                              */
/*  hook    "MCB trip hui, aapne reset ki… par trip hui kyun,           */
/*           kabhi socha?"                                              */
/*  solved  "Power wapas aa gayi, toh lagta hai problem solve ho gayi." */
/*  inside  "But agar issue cabinet ke andar abhi bhi build ho raha ho  */
/*           toh?"                                                      */
/*  talk    "Aur isi liye aaj hum sirf baat nahi karenge."              */
/* Frame 0 is the poster: the whole question over a torch-lit row of    */
/* breakers, one lever down, a heat mark on the plate above it.         */
/* The lever goes up on "reset" and the room's light comes back; the    */
/* camera pulls back and the door is swung shut on "solve"; on "cabinet */
/* ke andar" the door and the cover turn to glass and the camera goes   */
/* to the one terminal that is still heating. Nothing burns here, and   */
/* no product and no water is drawn at the board.                       */
/* ------------------------------------------------------------------ */
export const LEN_A = M_LEN.hook + M_LEN.solved + M_LEN.inside + M_LEN.talk;

export const ActBoard: React.FC = () => {
  const f = useCurrentFrame();
  const A = inAct("hook");
  const [reset, par, kyun] = A("hook", "reset", "par", "kyun");
  const pw = A("solved", "power", "wapas", "aa", "gayi");
  const tl = A("solved", "toh", "lagta", "lagtaHai");
  const ps = A("solved", "problem", "solve");
  const hg = A("solved", "solveHo", "solveGayi");
  const ba = A("inside", "but", "agar", "issue");
  const ck = A("inside", "cabinet", "ke", "andar");
  const ab = A("inside", "abhi", "bhi", "build");
  const hr = A("inside", "buildHo", "raha", "rahaHo", "rahaToh");
  const ai = A("talk", "aur", "isi", "liye", "aaj", "hum");
  const sb = A("talk", "sirf", "baat", "nahi");
  const kr = A("talk", "karenge");
  const sol = M_LEN.hook; // where "Power wapas aa gayi" starts

  // the lever goes up on "reset", and the room's tube light follows it
  const lever = prog(f, reset - 1, reset + 2, E.out);
  const lit = tube(f, reset + 3);
  // the door is swung shut: it lands as "solve" is said
  const slam = ps[1];
  const door = 105 * (1 - prog(f, slam - 16, slam, E.in));
  const jolt = knock(f, reset + 1, 1.2) + knock(f, slam, 3.2);
  // behind the door
  const xray = prog(f, ck[0] - 3, ck[2] + 6, E.inOut);
  const heat = 0.32 + 0.52 * prog(f, ck[0], kr[0]);
  const tell = 0.55 + 0.45 * prog(f, par, kyun);

  const inA = par - 4; // the push to the lever, on "par trip hui kyun"
  const outA = sol - 6; // the pull back, in the pause before "Power"
  const inX = ck[0] - 8; // the push through the door
  const cam =
    f < inA
      ? push(HOOK0, f, 0, inA, 0.03)
      : f < outA
        ? move({ ...HOOK0, z: HOOK0.z * 1.03 }, HOOK1, f, inA, inA + 50)
        : f < inX
          ? move(HOOK1, WIDE, f, outA, outA + 58)
          : f < inX + 62
            ? move(WIDE, XRAY_B, f, inX, inX + 62)
            : push(XRAY_B, f, inX + 62, LEN_A, 0.05);
  const lp = toScreen(cam, TRIP.x, ip(xray, [0, 1], [TRIP.y - 6, HOT.y + 30]));
  const dc = toScreen(cam, DOOR_C.x, DOOR_C.y);
  const hot = toScreen(cam, HOT.x, HOT.y + 4);

  const outH = leave(pw[0]);
  const outS = leave(ba[0]);
  const outI = leave(ai[0]);
  const outT = LEN_A - 8;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.42 - 0.2 * lit * (1 - xray)}>
        <Board t={f} lever={lever} door={door} xray={xray} heat={heat} tell={tell} jolt={jolt} />
      </Shot>
      <Light f={f} x={lp.x} y={lp.y} lit={lit} />
      <TopBlack />
      <Tick x={dc.x} y={dc.y} f={f} on={slam + 2} size={150} out={ba[0] - 12} />
      <Lock x={hot.x} y={hot.y} u={MOD_W * cam.z} p={prog(f, ck[2] + 2, ck[2] + 14, E.out)} />
      <Stack top={380}>
        <TypeOn words={["MCB", "trip", "hui,"]} at={-84} out={outH} color={C.fa} />
        <TypeOn words={["aapne", "reset", "ki…", "par"]} at={-68} out={outH} color={C.fa} />
        <Display words={["TRIP", "HUI", { w: "KYUN,", c: C.gold }]} at={-46} out={outH} />
        <TypeOn words={["kabhi", "socha?"]} at={-34} out={outH} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Power", "wapas", "aa", "gayi,"]} heard={pw} out={outS} color={C.fa} />
        <TypeOn words={["toh", "lagta", "hai"]} heard={tl} out={outS} color={C.fa} />
        <Display words={["PROBLEM", { w: "SOLVE", c: C.gold }]} heard={ps} out={outS} />
        <TypeOn words={["ho", "gayi."]} heard={hg} out={outS} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["But", "agar", "issue"]} heard={ba} out={outI} color={C.fa} />
        <Display words={["CABINET", "KE", { w: "ANDAR", c: C.gold }]} heard={ck} out={outI} />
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
/*           the cabinet or reach for an extinguisher."                 */
/* The client's two clips play in one fixed window, cut hard inside it: */
/* the unit on its wall, the official render on a studio card (it names */
/* the product), the lighter at the rags, then the outdoor take and the */
/* indoor take, each uncut and at its own speed. A take's in-point is   */
/* set from the cue sheet so that the frame on which the discharge is   */
/* first seen falls on the word that names it ("responds", "flame").    */
/* Nothing is drawn on the footage but a name tag on the unit.          */
/* ------------------------------------------------------------------ */
export const LEN_B = M_LEN.intro + M_LEN.product + M_LEN.setup + M_LEN.take1 + M_LEN.take2;
/* The shots (scripts/demo_footage.py): their lengths, and the frame the discharge is first seen on. */
const UNIT_LEN = 94;
const UNIT_IN = 45; // the tilt up has found the unit and holds it
const LIGHT_LEN = 115;
const LIGHT_UNIT_OUT = 46; // the camera has left the unit for the rags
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
  const ds = B("take2", "dekh", "sakte", "sakteHo", "ki2");
  const fq = B("take2", "flame2", "quickly");
  const kd = B("take2", "knock", "down");
  const h3 = B("take2", "hoti3", "hoti3Hai");
  const ww = B("take2", "without", "waiting", "for", "someone");
  const tf = B("take2", "to", "first");
  const oc = B("take2", "open", "the", "cabinet2");
  const ex = B("take2", "or", "reach", "for2", "an", "extinguisher");

  /* The cuts inside the window. */
  const cutCard = yh[0] - 2; // the render, as "Yeh hai" starts
  const uOpen = Math.max(0, cutCard - UNIT_LEN); // the first shot is 94 frames long and is never held
  const uFrom = Math.max(0, UNIT_LEN - cutCard);
  const cutB = adj[2] - 3; // the lighter at the rags, in the pause after "Ab dekhiye,"
  const lFrom = Math.max(0, Math.min(4, LIGHT_LEN - (T1 - cutB)));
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
  const q1 = leave(fq[0]);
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
        <TypeOn words={["dekh", "sakte", "ho", "ki"]} heard={ds} out={q1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["flame", "quickly"]} heard={fq} out={q2} color={C.fa} />
        <Display words={[{ w: "KNOCK", c: C.gold }, { w: "DOWN", c: C.gold }]} heard={kd} out={q2} />
        <TypeOn words={["hoti", "hai."]} heard={h3} out={q2} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Without", "waiting", "for", "someone"]} heard={ww} out={q3} color={C.fa} />
        <TypeOn words={["to", "first"]} heard={tf} out={q3} color={C.fa} />
        <Display words={[{ w: "OPEN", c: C.gold }, "THE", "CABINET"]} heard={oc} out={q3} />
        <TypeOn words={["or", "reach", "for", "an", "extinguisher."]} heard={ex} out={q3} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* CLOSE - "MCB reset karna easy hai. Lekin andar kya ho raha hai, woh  */
/*          jaanna zyada important hai."                                */
/* The lever is down again. It goes up on "reset" and the light comes   */
/* back, as in the hook; on "andar" the cover turns to glass and the    */
/* camera goes to the terminal behind it.                               */
/* ------------------------------------------------------------------ */
export const Close: React.FC = () => {
  const f = useCurrentFrame();
  const mr = ats("close", "mcb2", "reset2", "karna");
  const eh = ats("close", "easy", "easyHai");
  const la = ats("close", "lekin", "andar2", "kya");
  const hr = ats("close", "ho2", "raha2", "raha2Hai");
  const wj = ats("close", "woh2", "jaanna", "zyada2");
  const im = ats("close", "important", "importantHai");
  const LEN = M_LEN.close;
  const reset = mr[1];
  const lever = prog(f, reset - 1, reset + 2, E.out);
  const lit = tube(f, reset + 3);
  const xray = prog(f, la[0] - 2, la[1] + 10, E.inOut);
  const up = la[0] - 6;
  const cam = f < up ? push(LEVER_C, f, 0, up, 0.03) : f < up + 58 ? move({ ...LEVER_C, z: LEVER_C.z * 1.03 }, TERM_C, f, up, up + 58) : push(TERM_C, f, up + 58, LEN, 0.03);
  const lp = toScreen(cam, TRIP.x, ip(xray, [0, 1], [TRIP.y - 6, HOT.y + 30]));
  const hot = toScreen(cam, HOT.x, HOT.y + 4);
  const out1 = leave(la[0]);
  const out2 = LEN - 8;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.42 - 0.2 * lit * (1 - xray)}>
        <Board t={f + 500} lever={lever} door={105} xray={xray} heat={0.86 + 0.14 * prog(f, la[0], la[0] + 60)} tell={1} jolt={knock(f, reset + 1, 1.2)} />
      </Shot>
      <Light f={f + 500} x={lp.x} y={lp.y} lit={lit} />
      <TopBlack />
      <Lock x={hot.x} y={hot.y} u={MOD_W * cam.z} p={prog(f, la[2], la[2] + 12, E.out)} />
      <Stack top={380}>
        <TypeOn words={["MCB", "reset", "karna"]} heard={mr} out={out1} color={C.fa} />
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
